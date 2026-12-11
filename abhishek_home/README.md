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
- The FX badge shows invented sample values, not live exchange rates or amounts
  to use for a payment.
- Location is requested only after the visitor taps the button. Coordinates
  are processed in the browser and are not saved or sent to a server. Opening
  a Google Maps link sends the selected map coordinates to Google Maps.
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

The root `render.yaml` publishes this folder as a static site. Sync the
repository's Render Blueprint to deploy updates.
