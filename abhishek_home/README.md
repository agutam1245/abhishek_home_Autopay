# Cross-Border UPI Transaction Guide

A lightweight, static chatbot-style guide to NIPL cross-border UPI. It shows
illustrated TPAP setup steps and fictional Google Maps merchant pins. The
browser can sort those demo pins using device location after the user taps the
location-sharing button and grants permission. Mumbai sample merchants are
domestic UPI demo data.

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
  actual merchants or payment-accepting locations. The location feature only
  sorts this local sample data; it does not search for real merchants.
- Location is requested only after the visitor taps the button. Coordinates
  are processed in the browser and are not saved or sent to a server. Opening
  a Google Maps link sends the selected map coordinates to Google Maps.
- Mumbai samples represent domestic UPI examples, not cross-border payments.
- This guide does not initiate, route, or confirm payments. Never share a UPI
  PIN, OTP, password, or bank credentials in a chat.

## Deploy to Render

The root `render.yaml` publishes this folder as a static site. Sync the
repository's Render Blueprint to deploy updates.
