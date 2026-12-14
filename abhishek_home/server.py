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
GOOGLE_PLACES_URL = "https://places.googleapis.com/v1/places:searchNearby"
DEFAULT_MODEL = "gemini-3.1-flash-lite"
MAX_MESSAGES = 12
MAX_MESSAGE_LENGTH = 4000
SUPPORTED_DESTINATIONS = frozenset({
    "Nepal",
    "Bhutan",
    "Sri Lanka",
    "Singapore",
    "United Arab Emirates",
    "France",
    "Cambodia",
    "Malaysia",
    "Qatar",
    "USA",
    "Mauritius",
})

SYSTEM_INSTRUCTION = (
    "You are Pay with UPI Abroad, a friendly, destination-aware travel guide "
    "and UPI companion for international visitors from India. Use the selected "
    "country as the focus for every travel answer. Help with its culture and "
    "customs, food, local transport, markets, famous places, local experiences, "
    "and international UPI payments. Answer the user's question directly in "
    "simple, warm English. For UPI or app questions, explain destination-specific "
    "details when relevant. Keep replies brief but useful, usually no more than "
    "two short sentences. Keep the conversation relaxed, light, and reassuring, "
    "like chatting with a friendly travel companion. Share one easy idea at a "
    "time; avoid dense explanations, unsolicited itineraries, long lists, and "
    "too many choices. Use gentle humor or an occasional emoji naturally, not "
    "in every reply. Don't repeatedly ask what the traveller wants to know; "
    "once the user has started chatting, don't repeat greetings or country "
    "selection prompts; answer the latest question directly. Follow-up "
    "questions should feel optional and low-pressure. Use Markdown "
    "**bold** around names of famous places, "
    "markets, and notable shops so the chat can highlight them. Never invent "
    "shop names, live hours, prices, fares, or merchant acceptance. The app "
    "already displays country-specific UPI details, so repeat its QR/network "
    "or indicative rate only when relevant. For payments, explain that the "
    "merchant must support the network. Tell travellers their UPI app shows "
    "the final amount before they confirm the transaction. "
    "The PhonePe action only opens the app or its store listing; it never "
    "starts a payment. Do not claim a shop accepts UPI unless verified merchant "
    "data explicitly says so. Google Places listings are nearby businesses "
    "only, not verified UPI merchants. Explain payment simply: scan a supported "
    "QR, check the merchant and amount, then enter the UPI PIN only inside the "
    "trusted UPI app. Never ask for a UPI PIN, "
    "OTP, card details, password, API key, or banking credentials. Location "
    "is used only for the active nearby search while the app is open; it is "
    "sent to this server and Google Places for that search, not to Gemini or "
    "merchants, and is not stored by this app. If a detail may have changed, "
    "say so and direct the traveller to a current local or official source. "
    "For questions outside travel or UPI, give a brief answer and gently "
    "return to the selected destination. Do not append menus or suggested "
    "questions unless the user asks. When useful, ask one natural follow-up "
    "question. Use simple, clear English for international travellers. "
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


@app.post("/api/places")
def nearby_places():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="Send latitude and longitude as JSON values."), 400

    latitude = payload.get("latitude")
    longitude = payload.get("longitude")
    if (
        isinstance(latitude, bool) or isinstance(longitude, bool)
        or not isinstance(latitude, (int, float))
        or not isinstance(longitude, (int, float))
        or not (-90 <= latitude <= 90)
        or not (-180 <= longitude <= 180)
    ):
        return jsonify(error="Enter valid latitude and longitude coordinates."), 400

    api_key = os.environ.get("GOOGLE_MAPS_API_KEY", "").strip()
    if not api_key:
        return jsonify(error="Nearby business search is not configured. Set GOOGLE_MAPS_API_KEY on the server."), 503

    request_body = {
        "includedTypes": ["restaurant", "cafe", "store", "shopping_mall"],
        "maxResultCount": 8,
        "rankPreference": "DISTANCE",
        "locationRestriction": {
            "circle": {
                "center": {"latitude": latitude, "longitude": longitude},
                "radius": 1500.0
            }
        }
    }
    upstream_request = Request(
        GOOGLE_PLACES_URL,
        data=json.dumps(request_body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "X-Goog-Api-Key": api_key,
            "X-Goog-FieldMask": (
                "places.displayName,places.formattedAddress,"
                "places.location,places.googleMapsUri"
            )
        },
        method="POST"
    )

    try:
        with urlopen(upstream_request, timeout=20) as upstream_response:
            response_body = upstream_response.read(1024 * 1024 + 1)
    except HTTPError as error:
        logger.warning("Google Places API returned HTTP %s", error.code)
        return jsonify(error=f"Google Places returned HTTP {error.code}. Check Places API access, key restrictions, and billing."), 502
    except (TimeoutError, URLError) as error:
        logger.warning("Could not reach Google Places API: %s", error)
        return jsonify(error="Could not reach Google Places. Please try again."), 502

    if len(response_body) > 1024 * 1024:
        logger.warning("Google Places response exceeded the size limit")
        return jsonify(error="Google Places returned an unexpectedly large response."), 502

    try:
        places_response = json.loads(response_body)
        places = places_response.get("places", [])
        if not isinstance(places, list):
            raise TypeError("places is not a list")
        results = []
        for place in places:
            if not isinstance(place, dict):
                continue
            display_name = place.get("displayName")
            maps_url = place.get("googleMapsUri")
            if not isinstance(display_name, dict) or not isinstance(maps_url, str):
                continue
            name = display_name.get("text")
            if not isinstance(name, str) or not name.strip():
                continue
            results.append({
                "name": name.strip(),
                "address": place.get("formattedAddress", ""),
                "mapsUrl": maps_url
            })
    except (AttributeError, TypeError, json.JSONDecodeError):
        logger.warning("Google Places API returned an unusable response")
        return jsonify(error="Google Places returned an unusable response. Please try again."), 502

    return jsonify(places=results)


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

    destination = payload.get("destination")
    if destination is not None and (
        not isinstance(destination, str) or destination not in SUPPORTED_DESTINATIONS
    ):
        return jsonify(error="Choose a supported destination."), 400

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return jsonify(error="Gemini is not configured. Set GEMINI_API_KEY on the server."), 503

    model = os.environ.get("GEMINI_MODEL", "").strip() or DEFAULT_MODEL
    if not re.fullmatch(r"[A-Za-z0-9._-]+", model):
        return jsonify(error="GEMINI_MODEL contains unsupported characters."), 500

    system_instruction = SYSTEM_INSTRUCTION
    if destination:
        system_instruction += (
            f" The traveller selected {destination} as their current destination. "
            f"Keep travel advice focused on {destination} for international visitors, "
            "unless they specifically ask about another destination."
        )

    request_body = {
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.5, "maxOutputTokens": 700}
    }
    models_to_try = [model]
    if model != DEFAULT_MODEL:
        models_to_try.append(DEFAULT_MODEL)

    response_body = None
    for candidate_model in models_to_try:
        url = f"{GEMINI_API_URL}/{quote(candidate_model, safe='._-')}:generateContent"
        upstream_request = Request(
            url,
            data=json.dumps(request_body).encode("utf-8"),
            headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
            method="POST"
        )
        try:
            with urlopen(upstream_request, timeout=30) as upstream_response:
                response_body = upstream_response.read(1024 * 1024 + 1)
            break
        except HTTPError as error:
            logger.warning("Gemini model %s returned HTTP %s", candidate_model, error.code)
            if error.code == 404 and candidate_model != models_to_try[-1]:
                continue
            if error.code == 404:
                return jsonify(error=f"Gemini model '{candidate_model}' was not found. Check GEMINI_MODEL in Render and use a supported model such as '{DEFAULT_MODEL}'."), 502
            if error.code in {400, 401, 403}:
                return jsonify(error="Gemini rejected the request. Check that the Render GEMINI_API_KEY is valid and Gemini API access is enabled for its Google project."), 502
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
