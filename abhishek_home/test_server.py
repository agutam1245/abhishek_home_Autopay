import io
import json
import os
import unittest
from contextlib import nullcontext
from unittest.mock import patch

import server


class ChatApiTests(unittest.TestCase):
    def setUp(self):
        self.client = server.app.test_client()

    def test_rejects_invalid_message_payload(self):
        response = self.client.post("/api/chat", json={"messages": []})

        self.assertEqual(response.status_code, 400)
        self.assertIn("messages", response.get_json()["error"].lower())

    def test_reports_missing_server_key(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
            response = self.client.post(
                "/api/chat",
                json={"messages": [{"role": "user", "content": "Hello"}]}
            )

        self.assertEqual(response.status_code, 503)
        self.assertIn("GEMINI_API_KEY", response.get_json()["error"])

    def test_calls_gemini_without_returning_the_api_key(self):
        gemini_response = {
            "candidates": [{
                "content": {"parts": [{"text": "Hello! How can I help?"}]}
            }]
        }
        response_bytes = json.dumps(gemini_response).encode("utf-8")
        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "test-secret", "GEMINI_MODEL": "gemini-test"}),
            patch("server.urlopen", return_value=nullcontext(io.BytesIO(response_bytes))) as urlopen
        ):
            response = self.client.post(
                "/api/chat",
                json={"messages": [
                    {"role": "user", "content": "Hi"},
                    {"role": "assistant", "content": "Hello"},
                    {"role": "user", "content": "How are you?"}
                ]}
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), {"reply": "Hello! How can I help?"})
        self.assertNotIn("test-secret", response.get_data(as_text=True))
        request = urlopen.call_args.args[0]
        self.assertEqual(request.get_header("X-goog-api-key"), "test-secret")
        upstream_body = json.loads(request.data)
        self.assertEqual(
            [message["role"] for message in upstream_body["contents"]],
            ["user", "model", "user"]
        )
        self.assertIn("UPI PIN", upstream_body["systemInstruction"]["parts"][0]["text"])


if __name__ == "__main__":
    unittest.main()
