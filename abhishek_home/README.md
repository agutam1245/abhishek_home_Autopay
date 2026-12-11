# UPI Around Abhishek

A lightweight, static chatbot-style guide to international UPI. It covers
illustrated app setup starting points, selected overseas merchant acceptance
markets, payment safety, NIPL, and country-specific Google Maps demo pins.
Typing a supported country name returns fictional merchant examples near a
representative city centre.

## Run locally

From the repository root, start Python's static file server:

```powershell
python -m http.server 8000 --directory abhishek_home
```

Open <http://127.0.0.1:8000>. The guide requires no backend, API key, or
third-party JavaScript package.

## Important limitations

- International availability depends on the country, merchant, UPI app, bank,
  account, and payment route. The country examples and app menu paths are
  informational and may change; verify them with your provider.
- All chatbot merchant names and map coordinates are fictional demo data, not
  actual merchants or payment-accepting locations. Country results use a
  representative city centre, not the visitor's live location. Google Maps
  links only open the dummy coordinates.
- The Google Maps search link is not a verified merchant directory.
- This guide does not initiate, route, or confirm payments. Never share a UPI
  PIN, OTP, password, or bank credentials in a chat.

## Deploy to Render

The root `render.yaml` publishes this folder as a static site. Sync the
repository's Render Blueprint to deploy updates.
