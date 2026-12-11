# UPI Travel Guide

A lightweight chatbot for general questions and NIPL cross-border UPI
information. It shows illustrated TPAP setup steps, famous city attractions,
fictional city-centre sample pins, and nearby businesses from Google Places
when the visitor chooses to share their location.

## Run locally

Install the chatbot service dependencies from the repository root:

```powershell
python -m pip install -r abhishek_home/requirements.txt
```

Set a Gemini API key in the server environment and start the app:

```powershell
$env:GEMINI_API_KEY = "your-Gemini-API-key"
$env:GOOGLE_MAPS_API_KEY = "your-Google-Maps-Places-key"
python abhishek_home/server.py
```

Open <http://127.0.0.1:8000>. The key is used only by the Python server and is
never sent to the browser. Gemini defaults to the fast
`gemini-3.1-flash-lite` model; `GEMINI_MODEL` can override it. Nearby Google
Places search requires Places API (New) enabled in a billing-enabled Google
Cloud project; the Maps key is separate from the Gemini key.

## Important limitations

- International availability depends on the country, merchant, UPI app, bank,
  account, and payment route. The country examples and app menu paths are
  informational and may change; verify them with your provider.
- City-centre sample pins remain fictional and cannot accept payments. The
  “Find nearby merchant” action uses Google Places to search nearby businesses
  after location permission is granted; those results do not confirm UPI
  acceptance. Verify with the business and in your UPI app.
- The displayed 10% discount is illustrative only and cannot be redeemed.
- The FX badge shows invented sample values, not live exchange rates or amounts
  to use for a payment.
- Chat questions are sent to Google Gemini through this server. Coordinates
  from nearby searches are sent to this server and Google Places, not Gemini;
  they are not stored by this app. Opening a Google Maps place link opens
  Google Maps.
- Gemini-generated answers can be incomplete or out of date. Confirm payment
  support, fees, and terms in your UPI app and with your bank.
- Location is requested only after the visitor taps the nearby-search button.
- Mumbai samples represent domestic UPI examples, not cross-border payments.
- This guide does not initiate, route, or confirm payments. Never share a UPI
  PIN, OTP, password, or bank credentials in a chat.

## UPI activation sources and images

The PhonePe, Google Pay, and BHIM activation guides link to this
[TechPP setup reference from 2024](https://techpp.com/2024/03/30/enable-upi-international-on-bhim-phonepe-google-pay/).
The steps in this project are concise original summaries, not copied article
text or screenshots. PhonePe activation details also reference
[PhonePe's UPI terms](https://www.phonepe.com/terms-conditions/upi/).
The PhonePe guide states that UPI International stays enabled for 90 days,
then disables automatically; verify the current duration and eligibility in
the app. Menu names can change. The current PhonePe listing and its screenshots
are available on [Google Play](https://play.google.com/store/apps/details?id=com.phonepe.app&hl=en_IN).

`static/phonepe-logo.svg` is the PhonePe wordmark from
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:PhonePe_Logo.svg),
identified there as a public-domain text logo; the PhonePe trademark remains
with its owner. The step illustrations in this guide are original diagrams,
not screenshots. Proprietary app screenshots are linked to their official
listing rather than copied into this repository.

## Deploy to Render

The `abhishek-render` service in the root `render.yaml` serves the chatbot and
Google APIs from one Python web service. Add `GEMINI_API_KEY` and
`GOOGLE_MAPS_API_KEY` as secret environment variables in Render; never put
either key in source control or browser code. Enable Places API (New) and
billing in the Google Cloud project, and restrict the Maps key to Places API.
The blueprint sets `GEMINI_MODEL` to `gemini-3.1-flash-lite`.
