const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatThread = document.querySelector("#chat-thread");
const locationStatus = document.querySelector("#location-status");
const demoFxBadge = document.querySelector("#demo-fx-badge");
const demoFxRate = document.querySelector("#demo-fx-rate");
let selectedMarketCode = null;

const markets = [
  {
    code: "IN", name: "India", city: "Mumbai", aliases: ["mumbai", "bombay"],
    currency: "INR", demoFxRate: "1.00",
    center: [19.076, 72.8777],
    merchants: [
      { name: "Harbour Demo Cafe", lat: 18.943, lng: 72.8238 },
      { name: "Bandra Sample Bazaar", lat: 19.0596, lng: 72.8295 },
      { name: "Gateway UPI Demo Store", lat: 18.922, lng: 72.8347 }
    ]
  },
  {
    code: "NP", name: "Nepal", city: "Kathmandu", aliases: [],
    currency: "NPR", demoFxRate: "1.60",
    center: [27.7152, 85.3124],
    merchants: [
      { name: "Himal Demo Cafe", lat: 27.7157, lng: 85.3129 },
      { name: "Thamel Sample Mart", lat: 27.7116, lng: 85.3174 }
    ]
  },
  {
    code: "BT", name: "Bhutan", city: "Thimphu", aliases: [],
    currency: "BTN", demoFxRate: "1.00",
    center: [27.4728, 89.639],
    merchants: [
      { name: "Mountain Demo Cafe", lat: 27.4732, lng: 89.6394 },
      { name: "Clocktower Sample Shop", lat: 27.4708, lng: 89.6398 }
    ]
  },
  {
    code: "SG", name: "Singapore", city: "Singapore", aliases: [],
    currency: "SGD", demoFxRate: "0.017",
    center: [1.3048, 103.8318],
    merchants: [
      { name: "Orchard Demo Cafe", lat: 1.3042, lng: 103.8321 },
      { name: "Riverfront Sample Shop", lat: 1.2895, lng: 103.8467 }
    ]
  },
  {
    code: "AE", name: "United Arab Emirates", city: "Dubai", aliases: ["uae", "dubai"],
    currency: "AED", demoFxRate: "0.044",
    center: [25.2048, 55.2708],
    merchants: [
      { name: "Desert Demo Cafe", lat: 25.2051, lng: 55.2712 },
      { name: "Creekside Sample Store", lat: 25.2123, lng: 55.2796 }
    ]
  },
  {
    code: "MU", name: "Mauritius", city: "Port Louis", aliases: [],
    currency: "MUR", demoFxRate: "0.55",
    center: [-20.1609, 57.5012],
    merchants: [
      { name: "Harbour Demo Cafe", lat: -20.1612, lng: 57.5015 },
      { name: "Caudan Sample Shop", lat: -20.1588, lng: 57.5005 }
    ]
  },
  {
    code: "LK", name: "Sri Lanka", city: "Colombo", aliases: [],
    currency: "LKR", demoFxRate: "3.20",
    center: [6.9271, 79.8612],
    merchants: [
      { name: "Colombo Demo Cafe", lat: 6.9274, lng: 79.8616 },
      { name: "Fort Sample Store", lat: 6.9345, lng: 79.8428 }
    ]
  },
  {
    code: "FR", name: "France", city: "Paris", aliases: [],
    currency: "EUR", demoFxRate: "0.010",
    center: [48.8566, 2.3522],
    merchants: [
      { name: "Paris Demo Cafe", lat: 48.8569, lng: 2.3525 },
      { name: "Rive Sample Market", lat: 48.8602, lng: 2.3376 }
    ]
  }
];

const appGuides = [
  { name: "PhonePe", aliases: [], path: "Profile picture → Payment Settings → UPI International → Activate an eligible bank account" },
  { name: "Google Pay", aliases: ["gpay"], path: "Profile picture → Bank account / UPI settings → UPI International" },
  { name: "Paytm", aliases: [], path: "Profile or UPI & Payment Settings → UPI International" },
  { name: "BHIM", aliases: [], path: "Look for UPI Global / international payments" }
];

const enableSteps = [
  {
    title: "Open your TPAP",
    description: "Open your UPI app and tap Profile or Settings.",
    alt: "Illustration of opening a UPI app profile",
    type: "profile"
  },
  {
    title: "Find international UPI",
    description: "Choose UPI International, UPI Global, or a similar option.",
    alt: "Illustration of the international UPI menu option",
    type: "international"
  },
  {
    title: "Enable your bank account",
    description: "Select an eligible account and approve the in-app prompt.",
    alt: "Illustration of enabling a linked bank account",
    type: "account"
  }
];

const phonePeSteps = [
  {
    title: "Open PhonePe settings",
    description: "Tap your profile picture, then open Payment Settings.",
    alt: "Illustration of the PhonePe profile and Payment Settings path",
    type: "profile"
  },
  {
    title: "Choose UPI International",
    description: "Open UPI International and select an eligible linked bank account.",
    alt: "Illustration of the UPI International setting",
    type: "international"
  },
  {
    title: "Activate the account",
    description: "Tap Activate and confirm using your UPI PIN inside PhonePe.",
    alt: "Illustration of confirming international UPI for a bank account",
    type: "account"
  }
];

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function addSvgElement(svg, name, attributes, text) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  if (text) element.textContent = text;
  svg.append(element);
  return element;
}

function createStepImage(step) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 140 92");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", step.alt);
  addSvgElement(svg, "rect", { x: 42, y: 3, width: 56, height: 86, rx: 8, fill: "#fff", stroke: "#d0ceef", "stroke-width": 2 });
  addSvgElement(svg, "rect", { x: 48, y: 13, width: 44, height: 7, rx: 2, fill: "#efedff" });
  addSvgElement(svg, "circle", { cx: 70, cy: 8, r: 1.5, fill: "#aaa6d2" });

  if (step.type === "profile") {
    addSvgElement(svg, "circle", { cx: 70, cy: 35, r: 8, fill: "#dedaff" });
    addSvgElement(svg, "path", { d: "M56 54c2-9 26-9 28 0", fill: "#dedaff" });
    addSvgElement(svg, "rect", { x: 53, y: 62, width: 34, height: 13, rx: 4, fill: "#fff0e6", stroke: "#f4c3a6" });
    addSvgElement(svg, "text", { x: 70, y: 70, "text-anchor": "middle", fill: "#9b5b39", "font-size": 5, "font-family": "sans-serif" }, "PROFILE");
  } else if (step.type === "international") {
    addSvgElement(svg, "rect", { x: 51, y: 27, width: 38, height: 13, rx: 3, fill: "#f1f0fa" });
    addSvgElement(svg, "text", { x: 55, y: 35, fill: "#81809b", "font-size": 5, "font-family": "sans-serif" }, "Payments");
    addSvgElement(svg, "rect", { x: 49, y: 45, width: 42, height: 19, rx: 4, fill: "#e7f5f2", stroke: "#61b69e" });
    addSvgElement(svg, "text", { x: 70, y: 53, "text-anchor": "middle", fill: "#26745f", "font-size": 4.5, "font-family": "sans-serif" }, "UPI");
    addSvgElement(svg, "text", { x: 70, y: 59, "text-anchor": "middle", fill: "#26745f", "font-size": 4.5, "font-family": "sans-serif" }, "INTERNATIONAL");
    addSvgElement(svg, "path", { d: "m83 50 3 3 4-5", fill: "none", stroke: "#328d71", "stroke-width": 1.5 });
    addSvgElement(svg, "rect", { x: 53, y: 70, width: 34, height: 5, rx: 2, fill: "#f1f0fa" });
  } else {
    addSvgElement(svg, "rect", { x: 50, y: 28, width: 40, height: 28, rx: 4, fill: "#f7f6fc", stroke: "#e5e3f1" });
    addSvgElement(svg, "text", { x: 55, y: 38, fill: "#565778", "font-size": 5, "font-family": "sans-serif" }, "BANK ACCOUNT");
    addSvgElement(svg, "text", { x: 55, y: 48, fill: "#8d8ca5", "font-size": 5, "font-family": "sans-serif" }, "•••• 2841");
    addSvgElement(svg, "rect", { x: 69, y: 63, width: 19, height: 10, rx: 5, fill: "#48ad8c" });
    addSvgElement(svg, "circle", { cx: 82, cy: 68, r: 3.5, fill: "#fff" });
    addSvgElement(svg, "text", { x: 66, y: 81, "text-anchor": "middle", fill: "#6d718e", "font-size": 4.5, "font-family": "sans-serif" }, "ENABLED");
  }
  return svg;
}

function addUserMessage(text) {
  const message = document.createElement("article");
  message.className = "user-message";
  message.append(createTextElement("p", "", text));
  chatThread.append(message);
  chatThread.scrollTop = chatThread.scrollHeight;
}

function appendAnswerCard(content, cardData) {
  const card = document.createElement("div");
  card.className = "bot-answer-card";
  card.append(createTextElement("strong", "", cardData.title));
  (cardData.lines || []).forEach((line) => card.append(createTextElement("p", "", line)));
  (cardData.links || []).forEach((item) => {
    const link = document.createElement("a");
    link.href = item.href;
    link.textContent = item.label;
    if (item.external) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    card.append(link);
  });
  content.append(card);
}

function appendPhonePeBrand(content) {
  const brand = document.createElement("div");
  brand.className = "guide-brand";
  const logo = document.createElement("img");
  logo.src = "static/phonepe-logo.svg";
  logo.alt = "PhonePe wordmark";
  brand.append(
    logo,
    createTextElement("span", "", "PhonePe TPAP · The step illustrations below are original guides, not app screenshots.")
  );
  content.append(brand);
}

function appendMerchantList(content, reply) {
  const list = document.createElement("div");
  list.className = "merchant-demo-list";
  list.append(createTextElement("p", "merchant-demo-warning", "DEMO DATA ONLY · These fictional pins cannot accept payment."));

  reply.merchants.forEach((merchant, index) => {
    const row = document.createElement("article");
    row.className = "merchant-demo-row";
    const origin = reply.origin === "shared location" ? "your shared location" : `${reply.city} demo centre`;
    row.append(
      createTextElement("span", "merchant-demo-rank", `${index + 1}`),
      createTextElement("strong", "", merchant.name),
      createTextElement("small", "", `${merchant.distanceKm.toFixed(2)} km from ${origin} · dummy merchant`)
    );
    row.append(createTextElement("code", "", `${merchant.lat.toFixed(4)}, ${merchant.lng.toFixed(4)}`));

    const mapLink = document.createElement("a");
    mapLink.href = mapsUrl(merchant.lat, merchant.lng);
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "Google Maps ↗";
    row.append(mapLink);
    list.append(row);
  });

  content.append(list);
}

function addBotMessage(reply) {
  const message = document.createElement("article");
  message.className = "bot-message";
  const avatar = createTextElement("div", "message-avatar", "N");
  avatar.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "message-body";
  content.append(createTextElement("p", "bubble", reply.text));

  if (reply.phonePeBrand) appendPhonePeBrand(content);
  if (reply.countryChoices) {
    const choices = document.createElement("div");
    appendCountryOptions(choices);
    content.append(choices);
  }
  if (reply.card) appendAnswerCard(content, reply.card);

  if (reply.steps) {
    const stepList = document.createElement("div");
    stepList.className = "bot-steps";
    reply.steps.forEach((step, index) => {
      const item = document.createElement("section");
      item.className = "bot-step";
      item.append(
        createTextElement("span", "bot-step-number", `STEP 0${index + 1}`),
        createStepImage(step),
        createTextElement("strong", "", step.title),
        createTextElement("p", "", step.description)
      );
      stepList.append(item);
    });
    content.append(stepList);
  }

  if (reply.merchants) appendMerchantList(content, reply);

  (reply.actions || []).forEach((action) => {
    const button = createTextElement("button", "chat-action", action.label);
    button.type = "button";
    button.dataset.chatAction = action.type;
    content.append(button);
  });

  const time = document.createElement("time");
  time.dateTime = new Date().toISOString();
  time.textContent = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());
  content.append(time);
  message.append(avatar, content);
  chatThread.append(message);
  chatThread.scrollTop = chatThread.scrollHeight;
}

function appendCountryOptions(container) {
  container.className = "country-options";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", "Choose the country you're visiting");

  markets.forEach((market) => {
    const label = market.code === "IN" ? "India · Mumbai demo" : market.name;
    const button = createTextElement("button", "country-option", label);
    button.type = "button";
    button.dataset.chatAction = "select-market";
    button.dataset.marketCode = market.code;
    button.setAttribute("aria-pressed", String(market.code === selectedMarketCode));
    container.append(button);
  });
}

function mapsUrl(latitude, longitude) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`;
}

function distanceKm(from, to) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latitudeDelta = radians(to[0] - from[0]);
  const longitudeDelta = radians(to[1] - from[1]);
  const arc = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(from[0])) * Math.cos(radians(to[0])) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}

function findMarket(text) {
  return markets.find((market) => [market.name, ...market.aliases].some((name) => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, "i").test(text);
  }));
}

function findApp(text) {
  return appGuides.find((app) => [app.name, ...app.aliases].some((name) => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, "i").test(text);
  }));
}

function selectedMarket() {
  return markets.find((market) => market.code === selectedMarketCode) || null;
}

function updateDemoFxBadge(market = selectedMarket()) {
  if (!market) {
    demoFxRate.textContent = "Choose a country";
    demoFxBadge.setAttribute("aria-label", "Demo exchange rate. Choose a country.");
    return;
  }

  const rate = `1 INR ≈ ${market.demoFxRate} ${market.currency}`;
  demoFxRate.textContent = rate;
  demoFxBadge.setAttribute("aria-label", `Dummy, not-live rate for ${market.name}: ${rate}.`);
}

function selectMarket(market) {
  selectedMarketCode = market.code;
  document.querySelectorAll(".country-option").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.marketCode === market.code));
  });
  updateDemoFxBadge(market);
}

function sortedMerchants(market, origin) {
  return market.merchants
    .map((merchant) => ({
      ...merchant,
      distanceKm: distanceKm(origin, [merchant.lat, merchant.lng])
    }))
    .sort((left, right) => left.distanceKm - right.distanceKm);
}

function marketDemoReply(market, origin, originLabel) {
  const merchants = sortedMerchants(market, origin);
  const nearest = merchants[0];
  const noNearbyDemo = originLabel === "shared location" && nearest.distanceKm > 80;
  const text = noNearbyDemo
    ? `I couldn't find a demo pin within 80 km of your shared coordinates. The closest sample in the ${market.city} directory is ${nearest.distanceKm.toFixed(1)} km away. These are fictional pins, not real businesses or confirmed UPI merchants.`
    : `Here are the closest sample merchant pins for ${market.city}, ${market.name}, sorted by distance from ${originLabel === "shared location" ? "your shared coordinates" : "the example city centre"}. Names and coordinates are fictional test data; these aren't real places to pay.`;

  const userLocationLink = originLabel === "shared location"
    ? [{ label: "Open your shared coordinates in Google Maps ↗", href: mapsUrl(origin[0], origin[1]), external: true }]
    : [];
  const contextLine = market.code === "IN"
    ? "Mumbai pins are domestic UPI examples, not cross-border payments."
    : "A country being listed here does not mean every shop or app accepts UPI.";

  return {
    text,
    city: market.city,
    origin: originLabel,
    merchants,
    card: {
      title: `${market.city} sample directory · ${market.name}`,
      lines: [contextLine, "To check a real payment, confirm current country and merchant support in your TPAP and with your bank."],
      links: userLocationLink
    },
    actions: originLabel === "shared location" ? [] : [{ type: "location", label: "Share my location & sort nearby" }]
  };
}

function locationPromptReply(market) {
  return {
    text: `I can sort the ${market.city} sample directory from your device coordinates. Tap below to let your browser ask for location permission. Your coordinates are used only in this page and aren't sent to a server.`,
    card: {
      title: "Demo listings only",
      lines: ["The merchant names and coordinates are fictional and cannot accept payments.", "If you prefer not to share location, I can show pins from the example city centre instead."]
    },
    actions: [
      { type: "location", label: "Share my location & find nearest demo" },
      { type: "city-demo", label: `Show ${market.city} sample pins` }
    ]
  };
}

function setupReply(app) {
  const isPhonePe = app && app.name === "PhonePe";
  const appText = app
    ? `For ${app.name}, look for this starting point: ${app.path}.`
    : "The exact menus vary by TPAP. In your UPI app, open Profile or Settings and look for UPI International, UPI Global, or International payments.";

  return {
    text: `${appText} The pictures show a general flow; follow the current prompts in your own app and bank.`,
    phonePeBrand: isPhonePe,
    steps: isPhonePe ? phonePeSteps : enableSteps,
    card: {
      title: isPhonePe ? "PhonePe international UPI" : "Before you travel",
      lines: isPhonePe
        ? [
          "PhonePe's official terms say activation uses your UPI PIN and automatically turns off after 3 months by default.",
          "Eligibility and availability depend on PhonePe, your bank account, destination, and merchant. This guide is independent and not an official PhonePe service."
        ]
        : [
          "International UPI must be available for your specific app, bank, account, and destination.",
          "Only enter your UPI PIN inside your trusted app to approve a payment you initiated. Never share your PIN or OTP."
        ],
      links: isPhonePe
        ? [
          { label: "PhonePe UPI terms ↗", href: "https://www.phonepe.com/terms-conditions/upi/", external: true },
          { label: "PhonePe app and current screenshots ↗", href: "https://play.google.com/store/apps/details?id=com.phonepe.app&hl=en_IN", external: true },
          { label: "Menu-path reference (India TV, 2024) ↗", href: "https://www.indiatvnews.com/technology/news/how-to-activate-upi-international-on-phonepe-google-pay-and-bhim-a-step-by-step-guide-2024-03-28-923535", external: true }
        ]
        : []
    }
  };
}

function countrySummaryReply(market) {
  const crossBorderMarkets = markets.filter((item) => item.code !== "IN").map((item) => item.name);
  return {
    text: `${market.name} selected. I can show fictional map pins near ${market.city}, or—if you choose—use your device location to sort sample pins. Which would you like?`,
    card: {
      title: "Cross-Border UPI Transaction Guide",
      lines: [
        "Examples of markets with UPI QR acceptance announcements include: " + crossBorderMarkets.join(", ") + ". Coverage changes and depends on the TPAP, bank, route, and merchant.",
        market.code === "IN" ? "Mumbai examples are domestic UPI test data." : `The ${market.city} listings below are fictional, not verified acceptance points.`
      ]
    },
    actions: [
      { type: "location", label: "Share my location & find nearest demo" },
      { type: "city-demo", label: `Show ${market.city} sample pins` }
    ]
  };
}

function countryChoicesReply() {
  return {
    text: "Which country are you visiting? Select an option below.",
    countryChoices: true
  };
}

function chooseCountryReply() {
  return {
    text: "Tell me which country you're visiting first. Choose an option below, or ask about TPAP setup without selecting a country.",
    countryChoices: true,
    card: {
      title: "Demo FX only",
      lines: ["The chat-header exchange value is illustrative, not live, and must not be used for a payment."]
    }
  };
}

function getReply(question) {
  const text = question.toLowerCase();
  const market = findMarket(question);
  const app = findApp(question);
  const enableIntent = /\b(enable|activate|turn on|setup|set up|international option|how to switch)\b/.test(text);

  if (market) selectMarket(market);
  if (enableIntent || app) return setupReply(app);

  if (/\b(show country options|country options|choose (a |another )?country|change country|switch country|which country are you visiting)\b/.test(text)) {
    return countryChoicesReply();
  }

  if (market) {
    const merchantIntent = /\b(merchant|store|shop|nearby|nearest|map|coordinate|mumbai|bombay)\b/.test(text);
    if (merchantIntent) return marketDemoReply(market, market.center, "city centre");
    return countrySummaryReply(market);
  }

  if (/\b(nearby|nearest|near me|my location|coordinates|gps|find merchants)\b/.test(text)) {
    const currentMarket = selectedMarket();
    return currentMarket ? locationPromptReply(currentMarket) : chooseCountryReply();
  }

  if (/\b(country|countries|where|acceptance|accepted|available|markets)\b/.test(text)) {
    return {
      text: "Choose a country from the options in this chat or type its name. I can show sample pins for India (Mumbai), Nepal, Bhutan, Singapore, the UAE, Mauritius, Sri Lanka, and France.",
      card: {
        title: "A quick availability note",
        lines: ["These are informational examples, not a live list of merchants. Check your TPAP and bank for current country support."]
      }
    };
  }

  if (/\b(nipl|npci|network|cross.border)\b/.test(text)) {
    return {
      text: "NPCI International Payments Limited (NIPL) is NPCI’s international arm. It works with partners to expand acceptance of Indian payment systems, including UPI, outside India. This independent demo explains the idea; it is not an official NIPL service.",
      card: {
        title: "What this guide can do",
        lines: ["Explain common TPAP setup steps, show sample country data, and sort fictional merchant pins after you share location. It cannot activate an account or process a payment."],
        links: [{ label: "Visit NIPL ↗", href: "https://www.nipl.com/", external: true }]
      }
    };
  }

  if (/\b(fee|fees|charge|charges|exchange|rate|currency|limit|cost)\b/.test(text)) {
    return {
      text: "International payment fees and exchange rates depend on your TPAP, bank, merchant, and payment route. Check the final amount and any fee shown in your app before approving.",
      card: {
        title: "Never approve an unclear amount",
        lines: ["If the displayed currency conversion or INR debit is unclear, cancel and contact your bank or app provider."]
      }
    };
  }

  if (/\b(pay|payment|scan|qr|how does|how to use)\b/.test(text)) {
    return {
      text: "At a real participating merchant, scan its supported UPI QR in your TPAP, check the merchant name and amount, review the conversion and fees, then approve in your app. Never use a demo pin from this guide to make a payment.",
      card: {
        title: "Safe payment reminder",
        lines: ["Use only the merchant's official QR. Enter your UPI PIN only in your trusted app for a payment you initiated."]
      }
    };
  }

  return {
    text: "I can show TPAP enablement steps, country information, and sample merchant pins. Try “Enable PhonePe”, type a country, or ask “Find nearby merchants”.",
    card: {
      title: "Your location stays private",
      lines: ["This page requests device location only after you tap a Share my location button. No location is saved or sent to a server."]
    }
  };
}

function locationErrorMessage(error) {
  if (error.code === 1) {
    return "Location permission was denied. To try again, allow location access for this site in your browser settings.";
  }
  if (error.code === 2) {
    return "Your device couldn't determine a location. Check device location services and try again.";
  }
  if (error.code === 3) {
    return "The location request timed out. Try again when your device has a clearer location signal.";
  }
  return "Your browser couldn't provide a location. You can still view sample pins from the selected city's demo centre.";
}

function requestDeviceLocation(button) {
  const market = selectedMarket();
  if (!market) {
    addBotMessage(chooseCountryReply());
    return;
  }

  if (!navigator.geolocation) {
    addBotMessage({
      text: "This browser doesn't support location sharing. You can still explore sample pins from the selected city's demo centre."
    });
    return;
  }

  button.disabled = true;
  button.textContent = "Waiting for location permission…";
  locationStatus.textContent = "Waiting for your browser's location permission.";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      button.disabled = false;
      button.textContent = "Share my location & find nearest demo";
      const { latitude, longitude } = position.coords;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
        || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        locationStatus.textContent = "Your browser returned invalid coordinates.";
        addBotMessage({ text: "I couldn't use the coordinates returned by your browser. Please retry or view the city demo pins." });
        return;
      }

      locationStatus.textContent = `Location shared for this search only · ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      const reply = marketDemoReply(market, [latitude, longitude], "shared location");
      reply.card.lines.unshift(`Your device coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}. They remain in this page unless you open a map link.`);
      addBotMessage(reply);
    },
    (error) => {
      button.disabled = false;
      button.textContent = "Share my location & find nearest demo";
      const message = locationErrorMessage(error);
      locationStatus.textContent = message;
      addBotMessage({ text: message });
    },
    { enableHighAccuracy: false, maximumAge: 0, timeout: 15000 }
  );
}

function submitQuestion(question) {
  const trimmed = question.trim();
  if (!trimmed) return;
  addUserMessage(trimmed);
  addBotMessage(getReply(trimmed));
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitQuestion(chatInput.value);
  chatInput.value = "";
  chatInput.focus();
});

appendCountryOptions(document.querySelector("#initial-country-options"));

document.querySelectorAll(".shortcut").forEach((button) => {
  button.addEventListener("click", () => submitQuestion(button.dataset.prompt));
});

chatThread.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const button = target ? target.closest("[data-chat-action]") : null;
  if (!button) return;

  if (button.dataset.chatAction === "select-market") {
    const market = markets.find((item) => item.code === button.dataset.marketCode);
    if (!market) return;
    selectMarket(market);
    locationStatus.textContent = "Location has not been shared.";
    addUserMessage(`I'm visiting ${market.name}.`);
    addBotMessage(countrySummaryReply(market));
  } else if (button.dataset.chatAction === "location") {
    requestDeviceLocation(button);
  } else if (button.dataset.chatAction === "city-demo") {
    const market = selectedMarket();
    if (market) {
      addBotMessage(marketDemoReply(market, market.center, "city centre"));
    } else {
      addBotMessage(chooseCountryReply());
    }
  }
});

updateDemoFxBadge();
