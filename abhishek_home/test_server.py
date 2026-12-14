import io
import json
import os
import unittest
from contextlib import nullcontext
from urllib.error import HTTPError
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
                ], "destination": "Mauritius"}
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
        self.assertIn("before they confirm the transaction", upstream_body["systemInstruction"]["parts"][0]["text"])
        self.assertIn("conversation relaxed, light, and reassuring", upstream_body["systemInstruction"]["parts"][0]["text"])
        self.assertIn("don't repeat greetings or country selection prompts", upstream_body["systemInstruction"]["parts"][0]["text"])
        self.assertIn("The traveller selected Mauritius", upstream_body["systemInstruction"]["parts"][0]["text"])

    def test_rejects_unsupported_chat_destination(self):
        response = self.client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "What should I see?"}],
                "destination": "Atlantis"
            }
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("supported destination", response.get_json()["error"].lower())

    def test_rejects_removed_india_destination(self):
        response = self.client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "What should I see?"}],
                "destination": "India"
            }
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("supported destination", response.get_json()["error"].lower())

    def test_defaults_to_the_fast_flash_lite_model(self):
        self.assertEqual(server.DEFAULT_MODEL, "gemini-3.1-flash-lite")

    def test_explains_when_gemini_model_is_not_found(self):
        error = HTTPError("https://example.test", 404, "Not Found", None, io.BytesIO(b""))
        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "test-secret", "GEMINI_MODEL": "retired-model"}),
            patch("server.urlopen", side_effect=[error, error]) as urlopen
        ):
            response = self.client.post(
                "/api/chat",
                json={"messages": [{"role": "user", "content": "Hello"}]}
            )

        self.assertEqual(response.status_code, 502)
        self.assertIn("Gemini model 'gemini-3.1-flash-lite' was not found", response.get_json()["error"])
        self.assertIn("gemini-3.1-flash-lite", response.get_json()["error"])
        self.assertEqual(urlopen.call_count, 2)

    def test_retries_light_default_if_configured_model_is_retired(self):
        error = HTTPError("https://example.test", 404, "Not Found", None, io.BytesIO(b""))
        gemini_response = {
            "candidates": [{
                "content": {"parts": [{"text": "The light model is ready."}]}
            }]
        }
        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "test-secret", "GEMINI_MODEL": "retired-model"}),
            patch(
                "server.urlopen",
                side_effect=[error, nullcontext(io.BytesIO(json.dumps(gemini_response).encode("utf-8")))]
            ) as urlopen
        ):
            response = self.client.post(
                "/api/chat",
                json={"messages": [{"role": "user", "content": "Hello"}]}
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), {"reply": "The light model is ready."})
        retry_request = urlopen.call_args_list[1].args[0]
        self.assertIn("/gemini-3.1-flash-lite:generateContent", retry_request.full_url)

    def test_nearby_places_requires_a_server_key(self):
        with patch.dict(os.environ, {"GOOGLE_MAPS_API_KEY": ""}):
            response = self.client.post(
                "/api/places",
                json={"latitude": 25.2, "longitude": 55.27}
            )

        self.assertEqual(response.status_code, 503)
        self.assertIn("GOOGLE_MAPS_API_KEY", response.get_json()["error"])

    def test_nearby_places_validates_coordinates(self):
        response = self.client.post(
            "/api/places",
            json={"latitude": 100, "longitude": 55.27}
        )

        self.assertEqual(response.status_code, 400)

    def test_searches_google_places_and_returns_map_links(self):
        places_response = {
            "places": [{
                "displayName": {"text": "Test Cafe"},
                "formattedAddress": "1 Example Road",
                "location": {"latitude": 25.2, "longitude": 55.27},
                "googleMapsUri": "https://maps.google.com/?q=test"
            }]
        }
        response_bytes = json.dumps(places_response).encode("utf-8")
        with (
            patch.dict(os.environ, {"GOOGLE_MAPS_API_KEY": "places-test-secret"}),
            patch("server.urlopen", return_value=nullcontext(io.BytesIO(response_bytes))) as urlopen
        ):
            response = self.client.post(
                "/api/places",
                json={"latitude": 25.2, "longitude": 55.27}
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["places"][0]["name"], "Test Cafe")
        self.assertEqual(response.get_json()["places"][0]["mapsUrl"], "https://maps.google.com/?q=test")
        upstream_request = urlopen.call_args.args[0]
        self.assertEqual(upstream_request.get_header("X-goog-api-key"), "places-test-secret")
        self.assertIn("places.googleMapsUri", upstream_request.get_header("X-goog-fieldmask"))
        request_body = json.loads(upstream_request.data)
        self.assertEqual(request_body["maxResultCount"], 8)
        self.assertEqual(request_body["rankPreference"], "DISTANCE")


if __name__ == "__main__":
    unittest.main()
