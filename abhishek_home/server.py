import json
import logging
import os
import re
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from flask import Flask, jsonify, request, send_from_directory


APP_DIR = Path(__file__).resolve().parent
GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models"
DEFAULT_MODEL = "gemini-2.5-flash"
MAX_MESSAGES = 12
MAX_MESSAGE_LENGTH = 4000

SYSTEM_INSTRUCTION = (
    "You are a friendly, concise assistant for general questions and Indian "
    "UPI travel/payment information. Answer general chat normally. For UPI, "
    "give practical informational guidance, but never claim a merchant, "
    "country, app, fee, exchange rate, or offer is currently supported unless "
    "the user has supplied reliable evidence. Tell users to verify current "
    "availability, fees, and terms in their UPI app and with their bank. "
    "Never ask for or reveal a UPI PIN, OTP, password, API key, or banking "
    "credentials; remind users to enter a PIN only inside their trusted app. "
    "The app's sample merchant listings, coordinates, exchange rates, and "
    "discounts are fictional and not redeemable. Do not describe them as real. "
    "This is an independent guide, not an official NIPL or bank service. "
    "Keep replies conversational and reasonably brief."
)

app = Flask(__name__, static_folder=str(APP_DIR / "static"), static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 48 * 1024
logger = logging.getLogger(__name__)


@app.get("/")
def home():
    return send_from_directory(APP_DIR, "index.html")


@app.get("/api/health")
def health():
    return jsonify(status="ok")


def validated_messages(payload):
    if not isinstance(payload, dict) or not isinstance(payload.get("messages"), list):
        return None, "Send a messages list."

    messages = payload["messages"]
    if not messages or len(messages) > MAX_MESSAGES:
        return None, f"Send between 1 and {MAX_MESSAGES} messages."

    normalized = []
    total_characters = 0
    for message in messages:
        if not isinstance(message, dict) or message.get("role") not in {"user", "assistant"}:
            return None, "Each message needs a user or assistant role."
        content = message.get("content")
        if not isinstance(content, str) or not content.strip():
            return None, "Message content cannot be empty."
        content = content.strip()
        if len(content) > MAX_MESSAGE_LENGTH:
            return None, f"Each message must be {MAX_MESSAGE_LENGTH} characters or fewer."
        total_characters += len(content)
        if total_characters > 16000:
            return None, "The conversation is too long. Start a new chat."
        normalized.append({
            "role": "model" if message["role"] == "assistant" else "user",
            "parts": [{"text": content}]
        })

    if normalized[-1]["role"] != "user":
        return None, "The latest message must be from the user."
    return normalized, None


@app.post("/api/chat")
def chat():
    payload = request.get_json(silent=True)
    contents, validation_error = validated_messages(payload)
    if validation_error:
        return jsonify(error=validation_error), 400

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return jsonify(error="Gemini is not configured. Set GEMINI_API_KEY on the server."), 503

    model = os.environ.get("GEMINI_MODEL", DEFAULT_MODEL).strip()
    if not re.fullmatch(r"[A-Za-z0-9._-]+", model):
        return jsonify(error="GEMINI_MODEL contains unsupported characters."), 500

    request_body = {
        "systemInstruction": {"parts": [{"text": SYSTEM_INSTRUCTION}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.5, "maxOutputTokens": 700}
    }
    url = f"{GEMINI_API_URL}/{quote(model, safe='._-')}:generateContent"
    upstream_request = Request(
        url,
        data=json.dumps(request_body).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST"
    )

    try:
        with urlopen(upstream_request, timeout=30) as upstream_response:
            response_body = upstream_response.read(1024 * 1024 + 1)
    except HTTPError as error:
        logger.warning("Gemini API returned HTTP %s", error.code)
        return jsonify(error=f"Gemini returned HTTP {error.code}. Check the server API key, model, and quota."), 502
    except (TimeoutError, URLError) as error:
        logger.warning("Could not reach Gemini API: %s", error)
        return jsonify(error="Could not reach Gemini. Check the server connection and try again."), 502

    if len(response_body) > 1024 * 1024:
        logger.warning("Gemini response exceeded the size limit")
        return jsonify(error="Gemini returned an unexpectedly large response."), 502

    try:
        gemini_response = json.loads(response_body)
        parts = gemini_response["candidates"][0]["content"]["parts"]
        reply = "".join(
            part["text"] for part in parts
            if isinstance(part, dict) and isinstance(part.get("text"), str)
        ).strip()
    except (IndexError, KeyError, TypeError, json.JSONDecodeError):
        logger.warning("Gemini API returned an unusable response")
        return jsonify(error="Gemini could not provide a text reply. Please rephrase and try again."), 502

    if not reply:
        return jsonify(error="Gemini returned an empty reply. Please try again."), 502
    return jsonify(reply=reply)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "8000")))
