const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatThread = document.querySelector("#chat-thread");

const demoMarkets = [
  {
    name: "Nepal", aliases: [], city: "Kathmandu", center: [27.7152, 85.3124],
    merchants: [
      { name: "Himal Demo Cafe", lat: 27.7157, lng: 85.3129 },
      { name: "Thamel Sample Mart", lat: 27.7116, lng: 85.3174 }
    ]
  },
  {
    name: "Bhutan", aliases: [], city: "Thimphu", center: [27.4728, 89.6390],
    merchants: [
      { name: "Mountain Demo Cafe", lat: 27.4732, lng: 89.6394 },
      { name: "Clocktower Sample Shop", lat: 27.4708, lng: 89.6398 }
    ]
  },
  {
    name: "Singapore", aliases: [], city: "Singapore", center: [1.3048, 103.8318],
    merchants: [
      { name: "Orchard Demo Cafe", lat: 1.3042, lng: 103.8321 },
      { name: "Riverfront Sample Shop", lat: 1.2895, lng: 103.8467 }
    ]
  },
  {
    name: "United Arab Emirates", aliases: ["UAE"], city: "Dubai", center: [25.2048, 55.2708],
    merchants: [
      { name: "Desert Demo Cafe", lat: 25.2051, lng: 55.2712 },
      { name: "Creekside Sample Store", lat: 25.2123, lng: 55.2796 }
    ]
  },
  {
    name: "Mauritius", aliases: [], city: "Port Louis", center: [-20.1609, 57.5012],
    merchants: [
      { name: "Harbour Demo Cafe", lat: -20.1612, lng: 57.5015 },
      { name: "Caudan Sample Shop", lat: -20.1588, lng: 57.5005 }
    ]
  },
  {
    name: "Sri Lanka", aliases: [], city: "Colombo", center: [6.9271, 79.8612],
    merchants: [
      { name: "Colombo Demo Cafe", lat: 6.9274, lng: 79.8616 },
      { name: "Fort Sample Store", lat: 6.9345, lng: 79.8428 }
    ]
  },
  {
    name: "France", aliases: [], city: "Paris", center: [48.8566, 2.3522],
    merchants: [
      { name: "Paris Demo Cafe", lat: 48.8569, lng: 2.3525 },
      { name: "Rive Sample Market", lat: 48.8602, lng: 2.3376 }
    ]
  }
];

const appGuides = [
  { name: "PhonePe", path: "Profile → Payment methods / UPI settings → UPI International" },
  { name: "Google Pay", path: "Profile picture → Bank account / UPI settings → UPI International" },
  { name: "Paytm", path: "Profile or UPI & Payment Settings → UPI International" },
  { name: "BHIM", path: "Look for UPI Global / international payments" }
];

const stepIllustrations = [
  {
    title: "Open your UPI app",
    description: "Open your app and tap your profile or account menu.",
    imageLabel: "Illustration of a UPI app profile menu",
    screen: "profile"
  },
  {
    title: "Find international UPI",
    description: "Choose UPI International, UPI Global, or a similarly named setting.",
    imageLabel: "Illustration of an international UPI settings option",
    screen: "international"
  },
  {
    title: "Enable your bank account",
    description: "Select an eligible account, switch it on, and approve the in-app authorization.",
    imageLabel: "Illustration of enabling a linked bank account",
    screen: "account"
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
  svg.setAttribute("aria-label", step.imageLabel);
  addSvgElement(svg, "rect", { x: 42, y: 3, width: 56, height: 86, rx: 8, fill: "#fffefa", stroke: "#cbd8cc", "stroke-width": 2 });
  addSvgElement(svg, "rect", { x: 48, y: 13, width: 44, height: 7, rx: 2, fill: "#eaf1e7" });
  addSvgElement(svg, "circle", { cx: 70, cy: 8, r: 1.5, fill: "#a9b8aa" });

  if (step.screen === "profile") {
    addSvgElement(svg, "circle", { cx: 70, cy: 34, r: 8, fill: "#dce9d9" });
    addSvgElement(svg, "path", { d: "M56 54c2-9 26-9 28 0", fill: "#dce9d9" });
    addSvgElement(svg, "rect", { x: 53, y: 61, width: 34, height: 14, rx: 4, fill: "#f8eee6", stroke: "#edc9b3" });
    addSvgElement(svg, "text", { x: 70, y: 70, "text-anchor": "middle", fill: "#815f4c", "font-size": 5, "font-family": "sans-serif" }, "PROFILE");
  } else if (step.screen === "international") {
    addSvgElement(svg, "rect", { x: 51, y: 27, width: 38, height: 13, rx: 3, fill: "#f2f4ef" });
    addSvgElement(svg, "text", { x: 55, y: 35, fill: "#87948a", "font-size": 5, "font-family": "sans-serif" }, "Payments");
    addSvgElement(svg, "rect", { x: 49, y: 45, width: 42, height: 19, rx: 4, fill: "#e7f0e5", stroke: "#91b59a" });
    addSvgElement(svg, "text", { x: 70, y: 53, "text-anchor": "middle", fill: "#42634b", "font-size": 4.5, "font-family": "sans-serif" }, "UPI");
    addSvgElement(svg, "text", { x: 70, y: 59, "text-anchor": "middle", fill: "#42634b", "font-size": 4.5, "font-family": "sans-serif" }, "INTERNATIONAL");
    addSvgElement(svg, "path", { d: "m83 50 3 3 4-5", fill: "none", stroke: "#4b8a5d", "stroke-width": 1.5 });
    addSvgElement(svg, "rect", { x: 53, y: 70, width: 34, height: 5, rx: 2, fill: "#f2f4ef" });
  } else {
    addSvgElement(svg, "rect", { x: 50, y: 28, width: 40, height: 28, rx: 4, fill: "#f4f6f1", stroke: "#e4e9e1" });
    addSvgElement(svg, "text", { x: 55, y: 38, fill: "#516457", "font-size": 5, "font-family": "sans-serif" }, "BANK ACCOUNT");
    addSvgElement(svg, "text", { x: 55, y: 48, fill: "#87948a", "font-size": 5, "font-family": "sans-serif" }, "•••• 2841");
    addSvgElement(svg, "rect", { x: 69, y: 63, width: 19, height: 10, rx: 5, fill: "#4d8c60" });
    addSvgElement(svg, "circle", { cx: 82, cy: 68, r: 3.5, fill: "#fffefa" });
    addSvgElement(svg, "text", { x: 66, y: 81, "text-anchor": "middle", fill: "#68796d", "font-size": 4.5, "font-family": "sans-serif" }, "ENABLED");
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

function addBotMessage(reply) {
  const message = document.createElement("article");
  message.className = "bot-message";
  const avatar = createTextElement("div", "message-avatar", "u");
  avatar.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "message-content";
  content.append(createTextElement("p", "", reply.text));

  if (reply.card) {
    const card = document.createElement("div");
    card.className = "bot-answer-card";
    card.append(createTextElement("strong", "", reply.card.title));
    if (reply.card.lines) {
      reply.card.lines.forEach((line) => card.append(createTextElement("p", "", line)));
    }
    if (reply.card.links) {
      reply.card.links.forEach((item) => {
        const link = document.createElement("a");
        link.href = item.href;
        link.textContent = item.label;
        if (item.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        card.append(link);
      });
    }
    content.append(card);
  }

  if (reply.steps) {
    const steps = document.createElement("div");
    steps.className = "bot-steps";
    reply.steps.forEach((step, index) => {
      const item = document.createElement("section");
      item.className = "bot-step";
      item.append(
        createTextElement("span", "bot-step-number", `STEP 0${index + 1}`),
        createStepImage(step),
        createTextElement("strong", "", step.title),
        createTextElement("p", "", step.description)
      );
      steps.append(item);
    });
    content.append(steps);
  }

  if (reply.merchants) {
    const list = document.createElement("div");
    list.className = "merchant-demo-list";
    list.append(createTextElement("p", "merchant-demo-warning", "DEMO DATA ONLY · Not a verified place to pay."));
    reply.merchants.forEach((merchant, index) => {
      const row = document.createElement("article");
      row.className = "merchant-demo-row";
      row.append(
        createTextElement("span", "merchant-demo-rank", `${index + 1}`),
        createTextElement("strong", "", merchant.name),
        createTextElement("small", "", `${merchant.distanceKm.toFixed(2)} km from ${reply.city} demo center · dummy pin`)
      );
      const coordinates = createTextElement("code", "", `${merchant.lat.toFixed(4)}, ${merchant.lng.toFixed(4)}`);
      row.append(coordinates);

      const link = document.createElement("a");
      link.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${merchant.lat},${merchant.lng}`)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Google Maps ↗";
      row.append(link);
      list.append(row);
    });
    content.append(list);
  }

  const time = document.createElement("time");
  time.dateTime = new Date().toISOString();
  time.textContent = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());
  content.append(time);
  message.append(avatar, content);
  chatThread.append(message);
  chatThread.scrollTop = chatThread.scrollHeight;
}

function distanceKm(from, to) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;
  const latitudeDelta = radians(lat2 - lat1);
  const longitudeDelta = radians(lon2 - lon1);
  const arc = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}

function findMarket(question) {
  return demoMarkets.find((market) => [market.name, ...market.aliases].some((name) => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, "i").test(question);
  }));
}

function marketReply(market) {
  const merchants = market.merchants
    .map((merchant) => ({
      ...merchant,
      distanceKm: distanceKm(market.center, [merchant.lat, merchant.lng])
    }))
    .sort((left, right) => left.distanceKm - right.distanceKm);

  return {
    text: `You typed ${market.name}, so I found the closest sample pins near ${market.city}’s demo center. They simulate UPI-accepting merchant listings for UI testing only: the names and coordinates are fictional, they cannot take payments, and they are not matched to your live location.`,
    city: market.city,
    merchants,
    card: {
      title: `Nearest demo pins · ${market.city}, ${market.name}`,
      lines: ["For a real payment, check your UPI app’s current country support and ask the merchant to confirm UPI acceptance before scanning."]
    }
  };
}

function mapReply() {
  return marketReply(demoMarkets[0]);
}

function setupReply(question) {
  const normalized = question.toLowerCase();
  const selectedApp = appGuides.find(({ name }) => normalized.includes(name.toLowerCase()))
    || (/\bgpay\b/.test(normalized) ? appGuides[1] : null);
  const steps = stepIllustrations.map((step) => ({ ...step }));
  if (selectedApp) {
    return {
      text: `For ${selectedApp.name}, start at ${selectedApp.path}. The pictures below show the general flow; labels vary across app versions and banks.`,
      steps,
      card: {
        title: "Before you travel",
        lines: ["Select an eligible linked bank account and complete any in-app authorization. If the setting is missing, check your app’s help centre or ask your bank.", "Only enter your UPI PIN in your trusted app to approve a payment you initiated."]
      }
    };
  }
  return {
    text: "The exact screens vary by app. Here’s the usual enablement flow: open your UPI app, find its international UPI setting, then choose an eligible bank account and authorize it.",
    steps,
    card: {
      title: "Look for these settings",
      lines: appGuides.map(({ name, path }) => `${name}: ${path}`)
    }
  };
}

function getReply(question) {
  const text = question.toLowerCase();
  if (/\b(fee|fees|charge|charges|exchange|rate|currency|limit|cost)\b/.test(text)) {
    return {
      text: "The amount you see can include currency conversion and provider or bank charges. These depend on your app, bank, payment route, and merchant currency, so I can’t quote a universal fee or limit.",
      card: {
        title: "Check before approving",
        lines: ["Review the displayed foreign-currency amount and INR debit amount in the app.", "Check your bank’s international UPI charges, transaction limits, and any applicable exchange-rate markup.", "If the final amount is unclear, cancel and ask your bank or app provider."]
      }
    };
  }
  if (/\b(nipl|npci|network|international payments limited)\b/.test(text)) {
    return {
      text: "NPCI International Payments Limited (NIPL) is the international arm of NPCI. It works with international payment networks and partners to expand acceptance of Indian payment systems, including UPI, outside India. Your UPI app and bank provide the actual customer-facing service.",
      card: {
        title: "The important distinction",
        lines: ["NIPL works on cross-border network partnerships and acceptance; this guide is not an NIPL product and cannot enable payments or confirm a merchant."],
        links: [
          { label: "Visit NIPL ↗", href: "https://www.nipl.com/", external: true },
          { label: "NPCI UPI Global ↗", href: "https://www.npci.org.in/what-we-do/upi-global", external: true }
        ]
      }
    };
  }
  if (/\b(enable|activate|setup|set up|turn on|phonepe|google pay|gpay|paytm|bhim|app|eligible|bank)\b/.test(text)) return setupReply(question);
  const market = findMarket(question);
  if (market) return marketReply(market);
  if (/\b(country|countries|where|acceptance|accepted|available|market|abroad)\b/.test(text)) {
    return {
      text: "UPI QR merchant acceptance has been announced in selected markets including Nepal, Bhutan, Singapore, the UAE, Mauritius, Sri Lanka, and France. Type one of those country names and I’ll show dummy map pins near its example city.",
      card: {
        title: "Demo only—not live merchant listings",
        lines: ["Names and coordinates in this guide are fictional. They are not verified places to pay; check your UPI app and ask the merchant before making a real payment."]
      }
    };
  }
  if (/\b(map|store|merchant|coordinate|coordinates|google maps|pin|location)\b/.test(text)) return mapReply();
  if (/\b(pay|payment|scan|qr|how does|how to use|how do i use)\b/.test(text)) {
    return {
      text: "At a participating overseas merchant, scan its supported UPI QR in your UPI app, enter the amount if requested, and check the merchant name, currency conversion, and INR debit amount. Approve only if everything looks right.",
      card: {
        title: "A safer payment checklist",
        lines: ["Enable international UPI for the eligible account before you need it.", "Use the merchant’s official QR; never share your UPI PIN or OTP.", "Enter your PIN only in your UPI app to approve a payment you initiated.", "Save the receipt and contact your bank/app promptly if something looks wrong."]
      }
    };
  }
  return {
    text: "I can help with illustrated enablement steps, app setup, acceptance markets, demo merchant locations, payment safety, NIPL, and fees. Type Nepal, Bhutan, Singapore, UAE, Mauritius, Sri Lanka, or France to see fictional pins near an example city.",
    card: {
      title: "Quick starts",
      lines: ["Try “How do I enable PhonePe international UPI?”, “France”, or “Show me demo merchant coordinates in Singapore”."]
    }
  };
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

document.querySelectorAll(".suggestion-chip").forEach((button) => {
  button.addEventListener("click", () => submitQuestion(button.dataset.prompt));
});
