const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatInputLabel = document.querySelector("#chat-input-label");
const chatThread = document.querySelector("#chat-thread");
const chatPanel = document.querySelector("#chat-panel");
const chatTabs = document.querySelector(".chat-tabs");
const chatTab = document.querySelector("#chat-tab");
const merchantTab = document.querySelector("#merchant-tab");
const merchantPanel = document.querySelector("#merchant-panel");
const merchantDirectoryContent = document.querySelector("#merchant-directory-content");
const merchantShortcuts = document.querySelector(".merchant-shortcuts");
const merchantSearchToggle = document.querySelector("#merchant-search-toggle");
const merchantSearchField = document.querySelector("#merchant-search-field");
const merchantSearchInput = document.querySelector("#merchant-search-input");
const merchantSearchEmpty = document.querySelector("#merchant-search-empty");
const sendButton = chatForm.querySelector('button[type="submit"]');
const locationStatus = document.querySelector("#location-status");
const demoFxBadge = document.querySelector("#demo-fx-badge");
const demoFxRate = document.querySelector("#demo-fx-rate");
const fxBar = demoFxBadge.closest(".fx-bar");
const isAppleMobileDevice = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let selectedMarketCode = null;
let travelChatActive = false;
const pendingBotReplies = [];
const conversation = [];
let botIsTyping = false;

const markets = [
  {
    code: "US", name: "USA", city: "New York", aliases: ["united states", "america"],
    currency: "USD", demoFxRate: "0.012", qrName: "QR payment methods shown in your UPI app",
    shopTypes: ["cafes", "restaurants", "local shops"],
    attractions: ["Central Park", "the Statue of Liberty", "the Metropolitan Museum of Art"],
    center: [40.758, -73.9855],
    merchants: [
      { name: "Midtown Sample Cafe", lat: 40.7584, lng: -73.9849 },
      { name: "Times Square Sample Shop", lat: 40.759, lng: -73.9845 },
      { name: "Bryant Park Sample Books", lat: 40.7536, lng: -73.9832 },
      { name: "Central Park Sample Gifts", lat: 40.7681, lng: -73.9819 },
      { name: "Chelsea Sample Bakery", lat: 40.7422, lng: -74.0064 },
      { name: "SoHo Sample Tea House", lat: 40.7233, lng: -73.999 },
      { name: "Grand Central Sample Market", lat: 40.7527, lng: -73.9772 },
      { name: "Flatiron Sample Food Stop", lat: 40.7411, lng: -73.9897 },
      { name: "Hudson Yards Sample Cafe", lat: 40.7505, lng: -74.005 },
      { name: "Upper West Sample Crafts", lat: 40.787, lng: -73.975 }
    ]
  },
  {
    code: "QA", name: "Qatar", city: "Doha", aliases: [],
    currency: "QAR", demoFxRate: "0.044", qrName: "QR payment methods shown in your UPI app",
    shopTypes: ["cafes", "restaurants", "souvenir shops"],
    attractions: ["Souq Waqif", "Museum of Islamic Art", "the Doha Corniche"],
    center: [25.2854, 51.531],
    merchants: [
      { name: "Corniche Sample Cafe", lat: 25.2858, lng: 51.5316 },
      { name: "Souq Sample Crafts", lat: 25.2867, lng: 51.5331 },
      { name: "Msheireb Sample Bookshop", lat: 25.2851, lng: 51.5282 },
      { name: "Museum Park Sample Gifts", lat: 25.2959, lng: 51.5392 },
      { name: "West Bay Sample Bakery", lat: 25.3218, lng: 51.5314 },
      { name: "Katara Sample Tea House", lat: 25.3602, lng: 51.4859 },
      { name: "The Pearl Sample Market", lat: 25.3718, lng: 51.5507 },
      { name: "Lusail Sample Snack Bar", lat: 25.4206, lng: 51.4903 },
      { name: "Al Sadd Sample Grocer", lat: 25.2852, lng: 51.4987 },
      { name: "Education City Sample Cafe", lat: 25.3141, lng: 51.4389 }
    ]
  },
  {
    code: "KH", name: "Cambodia", city: "Phnom Penh", aliases: ["cambodja"],
    currency: "KHR", demoFxRate: "49.0", qrName: "QR payment methods shown in your UPI app",
    shopTypes: ["cafes", "restaurants", "local markets"],
    attractions: ["Royal Palace", "Wat Phnom", "Tuol Sleng Genocide Museum"],
    center: [11.5564, 104.9282],
    merchants: [
      { name: "Riverside Sample Cafe", lat: 11.5682, lng: 104.9301 },
      { name: "Central Market Sample Stall", lat: 11.5715, lng: 104.9217 },
      { name: "Palace Sample Gift Shop", lat: 11.5621, lng: 104.9314 },
      { name: "Wat Phnom Sample Books", lat: 11.5767, lng: 104.9232 },
      { name: "BKK Sample Bakery", lat: 11.5488, lng: 104.9249 },
      { name: "Toul Tom Poung Sample Crafts", lat: 11.5426, lng: 104.9158 },
      { name: "Bassac Lane Sample Tea House", lat: 11.5501, lng: 104.9311 },
      { name: "Olympic Market Sample Shop", lat: 11.5552, lng: 104.9189 },
      { name: "Independence Monument Sample Cafe", lat: 11.5569, lng: 104.9288 },
      { name: "Russian Market Sample Snacks", lat: 11.5411, lng: 104.9166 }
    ]
  },
  {
    code: "MY", name: "Malaysia", city: "Kuala Lumpur", aliases: ["malaysia"],
    currency: "MYR", demoFxRate: "0.054", qrName: "QR payment methods shown in your UPI app",
    shopTypes: ["cafes", "restaurants", "local markets"],
    attractions: ["Petronas Twin Towers", "Batu Caves", "Central Market"],
    center: [3.139, 101.6869],
    merchants: [
      { name: "KLCC Sample Cafe", lat: 3.1579, lng: 101.7116 },
      { name: "Central Market Sample Crafts", lat: 3.1457, lng: 101.6958 },
      { name: "Bukit Bintang Sample Bakery", lat: 3.1466, lng: 101.7102 },
      { name: "Chinatown Sample Tea Shop", lat: 3.1421, lng: 101.6977 },
      { name: "Merdeka Square Sample Books", lat: 3.1488, lng: 101.6935 },
      { name: "KL Tower Sample Gifts", lat: 3.1528, lng: 101.7038 },
      { name: "Brickfields Sample Market", lat: 3.1319, lng: 101.6864 },
      { name: "Kampung Baru Sample Food Stop", lat: 3.1612, lng: 101.7057 },
      { name: "Bangsar Sample Grocer", lat: 3.1292, lng: 101.6713 },
      { name: "TRX Sample Snack Bar", lat: 3.1414, lng: 101.7198 }
    ]
  },
  {
    code: "NP", name: "Nepal", city: "Kathmandu", aliases: [],
    currency: "NPR", demoFxRate: "1.60", qrName: "Fonepay QR",
    shopTypes: ["cafes", "restaurants", "souvenir shops"],
    attractions: ["Swayambhunath Stupa", "Boudhanath Stupa", "Pashupatinath Temple"],
    center: [27.7152, 85.3124],
    merchants: [
      { name: "Himal Sample Cafe", lat: 27.7157, lng: 85.3129 },
      { name: "Thamel Sample Mart", lat: 27.7116, lng: 85.3174 },
      { name: "Durbar Square Sample Crafts", lat: 27.7048, lng: 85.3076 },
      { name: "Patan Sample Tea House", lat: 27.6767, lng: 85.3251 },
      { name: "Boudha Sample Souvenirs", lat: 27.7215, lng: 85.3622 },
      { name: "Lazimpat Sample Bakery", lat: 27.7237, lng: 85.3219 },
      { name: "Garden Sample Kitchen", lat: 27.7128, lng: 85.3186 },
      { name: "Kantipath Sample Books", lat: 27.7094, lng: 85.3152 },
      { name: "Swayambhu Sample Snacks", lat: 27.7148, lng: 85.2908 },
      { name: "Asan Sample Market Stall", lat: 27.7079, lng: 85.3096 }
    ]
  },
  {
    code: "BT", name: "Bhutan", city: "Thimphu", aliases: [],
    currency: "BTN", demoFxRate: "1.00", qrName: "BQR",
    shopTypes: ["cafes", "restaurants", "local shops"],
    attractions: ["Buddha Dordenma", "Tashichho Dzong", "Memorial Chorten"],
    center: [27.4728, 89.639],
    merchants: [
      { name: "Mountain Sample Cafe", lat: 27.4732, lng: 89.6394 },
      { name: "Clocktower Sample Shop", lat: 27.4708, lng: 89.6398 },
      { name: "Norzin Sample Bookshop", lat: 27.4717, lng: 89.6382 },
      { name: "Changlimithang Sample Cafe", lat: 27.4659, lng: 89.6421 },
      { name: "Motithang Sample Crafts", lat: 27.4774, lng: 89.6317 },
      { name: "Memorial Sample Tea House", lat: 27.4782, lng: 89.6385 },
      { name: "Tashichho Sample Gifts", lat: 27.4871, lng: 89.6392 },
      { name: "Weekend Market Sample Stall", lat: 27.4691, lng: 89.6371 },
      { name: "Babesa Sample Bakery", lat: 27.4337, lng: 89.6578 },
      { name: "Olakha Sample Grocer", lat: 27.4458, lng: 89.6586 }
    ]
  },
  {
    code: "SG", name: "Singapore", city: "Singapore", aliases: [],
    currency: "SGD", demoFxRate: "0.017", qrName: "NETS QR",
    shopTypes: ["cafes", "restaurants", "souvenir shops"],
    attractions: ["Gardens by the Bay", "Merlion Park", "National Museum of Singapore"],
    center: [1.3048, 103.8318],
    merchants: [
      { name: "Orchard Sample Cafe", lat: 1.3042, lng: 103.8321 },
      { name: "Riverfront Sample Shop", lat: 1.2895, lng: 103.8467 },
      { name: "Botanic Sample Bookstore", lat: 1.3138, lng: 103.8159 },
      { name: "Kampong Sample Bakery", lat: 1.3026, lng: 103.8597 },
      { name: "Marina Sample Souvenirs", lat: 1.2839, lng: 103.8607 },
      { name: "Little India Sample Cafe", lat: 1.3062, lng: 103.8518 },
      { name: "Chinatown Sample Tea Shop", lat: 1.2837, lng: 103.8444 },
      { name: "Civic District Sample Gifts", lat: 1.2942, lng: 103.8511 },
      { name: "Tiong Bahru Sample Market", lat: 1.2848, lng: 103.8321 },
      { name: "Bugis Sample Snack House", lat: 1.3008, lng: 103.8551 }
    ]
  },
  {
    code: "AE", name: "United Arab Emirates", city: "Dubai", aliases: ["uae", "dubai"],
    currency: "AED", demoFxRate: "0.044", qrName: "Network International / Mashreq NEOPAY QR",
    shopTypes: ["cafes", "restaurants", "local shops"],
    attractions: ["Burj Khalifa", "Museum of the Future", "Dubai Creek"],
    center: [25.2048, 55.2708],
    merchants: [
      { name: "Desert Sample Cafe", lat: 25.2051, lng: 55.2712, offer: "10% off · illustrative only, not redeemable" },
      { name: "Creekside Sample Store", lat: 25.2123, lng: 55.2796 },
      { name: "Downtown Sample Bookshop", lat: 25.1974, lng: 55.2742 },
      { name: "Jumeirah Sample Bakery", lat: 25.2043, lng: 55.2408 },
      { name: "Al Fahidi Sample Crafts", lat: 25.2637, lng: 55.2972 },
      { name: "Marina Sample Coffee Stop", lat: 25.0806, lng: 55.1403 },
      { name: "Deira Sample Market Stall", lat: 25.2706, lng: 55.3092 },
      { name: "Business Bay Sample Deli", lat: 25.1878, lng: 55.2654 },
      { name: "City Walk Sample Gifts", lat: 25.2107, lng: 55.2616 },
      { name: "Al Seef Sample Tea House", lat: 25.2615, lng: 55.3001 }
    ]
  },
  {
    code: "LK", name: "Sri Lanka", city: "Colombo", aliases: [],
    currency: "LKR", demoFxRate: "3.20", qrName: "LankaQR",
    shopTypes: ["cafes", "restaurants", "local shops"],
    attractions: ["Gangaramaya Temple", "Galle Face Green", "Colombo National Museum"],
    center: [6.9271, 79.8612],
    merchants: [
      { name: "Colombo Sample Cafe", lat: 6.9274, lng: 79.8616 },
      { name: "Fort Sample Store", lat: 6.9345, lng: 79.8428 },
      { name: "Galle Face Sample Snacks", lat: 6.9225, lng: 79.8452 },
      { name: "Pettah Sample Market Stall", lat: 6.9361, lng: 79.8504 },
      { name: "Cinnamon Gardens Sample Books", lat: 6.9107, lng: 79.8618 },
      { name: "Kollupitiya Sample Tea Shop", lat: 6.9004, lng: 79.8537 },
      { name: "Bambalapitiya Sample Bakery", lat: 6.8932, lng: 79.8561 },
      { name: "Slave Island Sample Gifts", lat: 6.9215, lng: 79.8532 },
      { name: "Town Hall Sample Cafe", lat: 6.9148, lng: 79.8663 },
      { name: "Dutch Hospital Sample Crafts", lat: 6.9342, lng: 79.8437 }
    ]
  },
  {
    code: "FR", name: "France", city: "Paris", aliases: [],
    currency: "EUR", demoFxRate: "0.010", qrName: "the QR supported in your UPI app",
    shopTypes: ["cafes", "restaurants", "souvenir shops"],
    attractions: ["Eiffel Tower", "Louvre Museum", "Notre-Dame Cathedral"],
    center: [48.8566, 2.3522],
    merchants: [
      { name: "Paris Sample Cafe", lat: 48.8569, lng: 2.3525 },
      { name: "Rive Sample Market", lat: 48.8602, lng: 2.3376 },
      { name: "Louvre Sample Bookshop", lat: 48.8613, lng: 2.3358 },
      { name: "Latin Quarter Sample Bakery", lat: 48.8509, lng: 2.3431 },
      { name: "Marais Sample Tea House", lat: 48.8571, lng: 2.3624 },
      { name: "Montmartre Sample Crafts", lat: 48.8868, lng: 2.3431 },
      { name: "Opera Sample Gift Shop", lat: 48.8718, lng: 2.3322 },
      { name: "Bastille Sample Cafe", lat: 48.8532, lng: 2.3691 },
      { name: "Saint-Germain Sample Market", lat: 48.8536, lng: 2.3338 },
      { name: "Trocadero Sample Snack Bar", lat: 48.8627, lng: 2.2874 }
    ]
  },
  {
    code: "MU", name: "Mauritius", city: "Port Louis", aliases: [],
    currency: "MUR", demoFxRate: "0.55", qrName: "MauCAS QR",
    shopTypes: ["cafes", "restaurants", "souvenir shops"],
    attractions: ["Aapravasi Ghat", "Fort Adelaide", "Caudan Waterfront"],
    center: [-20.1609, 57.5012],
    merchants: [
      { name: "Harbour Sample Cafe", lat: -20.1612, lng: 57.5015 },
      { name: "Caudan Sample Shop", lat: -20.1588, lng: 57.5005 },
      { name: "Market Square Sample Crafts", lat: -20.1628, lng: 57.5041 },
      { name: "Jummah Sample Bookshop", lat: -20.1602, lng: 57.5027 },
      { name: "Waterfront Sample Bakery", lat: -20.1579, lng: 57.4992 },
      { name: "China Town Sample Tea House", lat: -20.1637, lng: 57.5072 },
      { name: "Champ de Mars Sample Snacks", lat: -20.1648, lng: 57.5032 },
      { name: "Port Louis Sample Gift Shop", lat: -20.1594, lng: 57.4981 },
      { name: "Le Pouce Sample Cafe", lat: -20.1657, lng: 57.5102 },
      { name: "Rivulet Sample Market", lat: -20.1568, lng: 57.5036 }
    ]
  }
];

const marketOrder = ["NP", "BT", "LK", "SG", "AE", "FR", "KH", "MY", "QA", "US", "MU"];
markets.sort((left, right) => marketOrder.indexOf(left.code) - marketOrder.indexOf(right.code));

const marketCards = {
  US: { flag: "🇺🇸" },
  QA: { flag: "🇶🇦" },
  KH: { flag: "🇰🇭" },
  MY: { flag: "🇲🇾" },
  NP: { flag: "🇳🇵" },
  BT: { flag: "🇧🇹" },
  SG: { flag: "🇸🇬" },
  AE: { flag: "🇦🇪" },
  LK: { flag: "🇱🇰" },
  FR: { flag: "🇫🇷" },
  MU: { flag: "🇲🇺" }
};

const appGuides = [
  { name: "PhonePe", aliases: [], path: "Latest app → profile picture (top-left) → scroll to UPI International", source: "techpp" },
  { name: "Google Pay", aliases: ["gpay"], path: "Profile picture (top-right) → Bank account → select an account → Manage international payments → enable Pay with UPI International → confirm with your 6-digit UPI PIN", source: "techpp" },
  { name: "Paytm", aliases: [], path: "Profile or UPI & Payment Settings → UPI International" },
  { name: "BHIM", aliases: [], path: "Open UPI Global / international payments", source: "techpp" }
];

const enableSteps = [
  {
    title: "Open your UPI app",
    description: "Go to your profile, bank account, or payment settings.",
    alt: "Illustration of opening a UPI app profile",
    type: "profile"
  },
  {
    title: "Find UPI International",
    description: "Choose UPI International, UPI Global, or the equivalent option.",
    alt: "Illustration of the international UPI menu option",
    type: "international"
  },
  {
    title: "Activate an eligible account",
    description: "Select your linked account and complete the activation in your UPI app.",
    alt: "Original illustration of activating an eligible bank account in a UPI app",
    type: "activate"
  }
];

const phonePeSteps = [
  {
    title: "Open your PhonePe profile",
    description: "Launch the latest PhonePe app and tap your profile picture in the top-left corner.",
    alt: "Original diagram pointing to the top-left profile picture in a phone app",
    type: "profile-top-left"
  },
  {
    title: "Select UPI International",
    description: "Scroll down in the profile area and tap UPI International.",
    alt: "Original diagram highlighting the UPI International menu option",
    type: "international"
  },
  {
    title: "Check the 90-day activation",
    description: "PhonePe says UPI International stays enabled for 90 days, then switches off automatically.",
    alt: "Original diagram showing international UPI active for 90 days with automatic expiry",
    type: "duration"
  }
];

const googlePaySteps = [
  {
    title: "Open your Google Pay profile",
    description: "Launch Google Pay and tap your profile picture at the top-right.",
    alt: "Original diagram pointing to the top-right profile picture in a phone app",
    type: "profile-top-right"
  },
  {
    title: "Choose your bank account",
    description: "Tap Bank account, then select the account you want to use for international UPI.",
    alt: "Original diagram highlighting a bank account in an app",
    type: "bank-account"
  },
  {
    title: "Manage international payments",
    description: "Choose Manage international payments for the selected bank account.",
    alt: "Original diagram highlighting the Manage international payments option",
    type: "manage-international"
  },
  {
    title: "Enable UPI International",
    description: "Turn on Pay with UPI International and enter your 6-digit UPI PIN in Google Pay to confirm.",
    alt: "Original diagram showing the international UPI toggle and secure in-app PIN confirmation",
    type: "pin-confirmation"
  }
];

const paytmSteps = [
  {
    title: "Open UPI settings",
    description: "Open your profile or UPI & Payment Settings in Paytm.",
    alt: "Original illustration of opening Paytm UPI settings",
    type: "profile"
  },
  {
    title: "Find UPI International",
    description: "Choose UPI International and select an eligible linked bank account.",
    alt: "Original illustration of selecting UPI International in Paytm",
    type: "international"
  },
  {
    title: "Activate in Paytm",
    description: "Tap Activate and complete the confirmation shown in Paytm.",
    alt: "Original illustration of activating UPI International in Paytm",
    type: "activate"
  }
];

const bhimSteps = [
  {
    title: "Open BHIM settings",
    description: "Open BHIM and find UPI Global or international payments.",
    alt: "Original illustration of opening international payment settings in BHIM",
    type: "profile"
  },
  {
    title: "Select a linked account",
    description: "Choose an eligible bank account and review the options shown in the app.",
    alt: "Original illustration of selecting a linked bank account",
    type: "international"
  },
  {
    title: "Activate in BHIM",
    description: "Follow BHIM's activation prompts and approve only inside the app.",
    alt: "Original illustration of activating international UPI in BHIM",
    type: "activate"
  }
];

const appActivationSteps = {
  PhonePe: phonePeSteps,
  "Google Pay": googlePaySteps,
  Paytm: paytmSteps,
  BHIM: bhimSteps
};

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function appendFormattedText(element, text) {
  const boldPattern = /\*\*([^*]+)\*\*/g;
  let cursor = 0;
  let match;
  while ((match = boldPattern.exec(text)) !== null) {
    element.append(document.createTextNode(text.slice(cursor, match.index)));
    element.append(createTextElement("strong", "", match[1]));
    cursor = boldPattern.lastIndex;
  }
  element.append(document.createTextNode(text.slice(cursor)));
}

function scrollChatToLatest(behavior) {
  window.requestAnimationFrame(() => {
    if (behavior === "auto") {
      const previousBehavior = chatThread.style.scrollBehavior;
      chatThread.style.scrollBehavior = "auto";
      chatThread.scrollTop = chatThread.scrollHeight;
      chatThread.style.scrollBehavior = previousBehavior;
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    chatThread.scrollTo({
      top: chatThread.scrollHeight,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  });
}

function resizeChatInput() {
  chatInput.style.height = "auto";
  chatInput.style.height = `${Math.min(chatInput.scrollHeight, 144)}px`;
  chatInput.style.overflowY = chatInput.scrollHeight > 144 ? "auto" : "hidden";
}

function updateAppViewportHeight() {
  const viewport = window.visualViewport;
  const viewportHeight = viewport ? viewport.height : window.innerHeight;
  const viewportTop = viewport ? viewport.offsetTop : 0;
  document.documentElement.style.setProperty("--app-height", `${viewportHeight}px`);
  document.documentElement.style.setProperty("--app-offset-top", `${viewportTop}px`);
  document.documentElement.style.setProperty("--app-layout-height", `${viewportHeight + viewportTop}px`);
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

  if (step.type === "profile-top-left") {
    addSvgElement(svg, "rect", { x: 48, y: 13, width: 44, height: 12, rx: 2, fill: "#3b2bb5" });
    addSvgElement(svg, "circle", { cx: 56, cy: 19, r: 3.5, fill: "#fff" });
    addSvgElement(svg, "path", { d: "M51 24c1-3 9-3 10 0", fill: "#fff" });
    addSvgElement(svg, "path", { d: "M76 45 60 27", fill: "none", stroke: "#ff8a1f", "stroke-width": 3, "stroke-linecap": "round" });
    addSvgElement(svg, "path", { d: "m55 22 7 2-4 5", fill: "#ff8a1f" });
    addSvgElement(svg, "rect", { x: 52, y: 34, width: 36, height: 8, rx: 3, fill: "#f1f0fa" });
    addSvgElement(svg, "rect", { x: 52, y: 49, width: 36, height: 8, rx: 3, fill: "#f1f0fa" });
    addSvgElement(svg, "rect", { x: 52, y: 64, width: 36, height: 8, rx: 3, fill: "#f1f0fa" });
  } else if (step.type === "profile-top-right") {
    addSvgElement(svg, "rect", { x: 48, y: 13, width: 44, height: 12, rx: 2, fill: "#252331" });
    addSvgElement(svg, "rect", { x: 52, y: 17, width: 22, height: 4, rx: 2, fill: "#686579" });
    addSvgElement(svg, "circle", { cx: 84, cy: 19, r: 4, fill: "#d8d4ff" });
    addSvgElement(svg, "path", { d: "M60 46 79 27", fill: "none", stroke: "#ff8a1f", "stroke-width": 3, "stroke-linecap": "round" });
    addSvgElement(svg, "path", { d: "m83 23-2 7-5-5", fill: "#ff8a1f" });
    addSvgElement(svg, "rect", { x: 52, y: 37, width: 36, height: 8, rx: 3, fill: "#f1f0fa" });
    addSvgElement(svg, "rect", { x: 52, y: 52, width: 36, height: 8, rx: 3, fill: "#f1f0fa" });
    addSvgElement(svg, "rect", { x: 52, y: 67, width: 36, height: 8, rx: 3, fill: "#f1f0fa" });
  } else if (step.type === "profile") {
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
  } else if (step.type === "bank-account") {
    addSvgElement(svg, "text", { x: 54, y: 29, fill: "#565778", "font-size": 4.5, "font-family": "sans-serif" }, "PAYMENT METHODS");
    addSvgElement(svg, "rect", { x: 50, y: 34, width: 40, height: 27, rx: 4, fill: "#f7f6fc", stroke: "#cfc9f4" });
    addSvgElement(svg, "path", { d: "M55 43h8v8h-8zM54 52h10", fill: "none", stroke: "#3b2bb5", "stroke-width": 1.5 });
    addSvgElement(svg, "text", { x: 67, y: 44, fill: "#565778", "font-size": 4.5, "font-family": "sans-serif" }, "BANK");
    addSvgElement(svg, "text", { x: 67, y: 52, fill: "#565778", "font-size": 4.5, "font-family": "sans-serif" }, "ACCOUNT");
    addSvgElement(svg, "path", { d: "m78 54 3 3 5-6", fill: "none", stroke: "#18764f", "stroke-width": 1.5 });
    addSvgElement(svg, "rect", { x: 54, y: 68, width: 32, height: 7, rx: 3, fill: "#e7e4ff" });
    addSvgElement(svg, "path", { d: "M56 80 66 64", fill: "none", stroke: "#ff8a1f", "stroke-width": 2, "stroke-linecap": "round" });
    addSvgElement(svg, "path", { d: "m63 63 5-2-1 6", fill: "#ff8a1f" });
  } else if (step.type === "manage-international") {
    addSvgElement(svg, "text", { x: 53, y: 29, fill: "#565778", "font-size": 4.5, "font-family": "sans-serif" }, "BANK ACCOUNT");
    addSvgElement(svg, "rect", { x: 50, y: 34, width: 40, height: 13, rx: 3, fill: "#f1f0fa" });
    addSvgElement(svg, "text", { x: 54, y: 42, fill: "#565778", "font-size": 4, "font-family": "sans-serif" }, "LINKED ACCOUNT");
    addSvgElement(svg, "rect", { x: 49, y: 51, width: 42, height: 21, rx: 4, fill: "#e7f5f2", stroke: "#61b69e" });
    addSvgElement(svg, "text", { x: 70, y: 59, "text-anchor": "middle", fill: "#26745f", "font-size": 3.8, "font-family": "sans-serif" }, "MANAGE");
    addSvgElement(svg, "text", { x: 70, y: 66, "text-anchor": "middle", fill: "#26745f", "font-size": 3.8, "font-family": "sans-serif" }, "INTERNATIONAL");
    addSvgElement(svg, "path", { d: "M54 81 63 73", fill: "none", stroke: "#ff8a1f", "stroke-width": 2, "stroke-linecap": "round" });
    addSvgElement(svg, "path", { d: "m61 72 5-1-2 5", fill: "#ff8a1f" });
  } else if (step.type === "duration") {
    addSvgElement(svg, "circle", { cx: 70, cy: 35, r: 8, fill: "#e5f4ed" });
    addSvgElement(svg, "path", { d: "m66 35 3 3 6-7", fill: "none", stroke: "#18764f", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" });
    addSvgElement(svg, "text", { x: 70, y: 51, "text-anchor": "middle", fill: "#18764f", "font-size": 5, "font-family": "sans-serif", "font-weight": "700" }, "ACTIVE");
    addSvgElement(svg, "rect", { x: 53, y: 57, width: 34, height: 13, rx: 4, fill: "#fff0e6", stroke: "#f4c3a6" });
    addSvgElement(svg, "text", { x: 70, y: 66, "text-anchor": "middle", fill: "#59300c", "font-size": 5, "font-family": "sans-serif", "font-weight": "700" }, "90 DAYS");
    addSvgElement(svg, "text", { x: 70, y: 79, "text-anchor": "middle", fill: "#625f74", "font-size": 4.5, "font-family": "sans-serif" }, "AUTO OFF");
  } else if (step.type === "pin-confirmation") {
    addSvgElement(svg, "rect", { x: 50, y: 29, width: 40, height: 19, rx: 4, fill: "#f7f6fc", stroke: "#e5e3f1" });
    addSvgElement(svg, "text", { x: 53, y: 37, fill: "#565778", "font-size": 3.8, "font-family": "sans-serif" }, "PAY UPI INTL");
    addSvgElement(svg, "rect", { x: 78, y: 39, width: 10, height: 5, rx: 2.5, fill: "#18764f" });
    addSvgElement(svg, "circle", { cx: 85, cy: 41.5, r: 1.8, fill: "#fff" });
    addSvgElement(svg, "rect", { x: 52, y: 53, width: 36, height: 22, rx: 4, fill: "#efedff", stroke: "#cfc9f4" });
    addSvgElement(svg, "text", { x: 70, y: 61, "text-anchor": "middle", fill: "#2d218d", "font-size": 4.2, "font-family": "sans-serif", "font-weight": "700" }, "6-DIGIT UPI PIN");
    for (let index = 0; index < 6; index += 1) {
      addSvgElement(svg, "circle", { cx: 58 + index * 4.8, cy: 68, r: 1.2, fill: "#3b2bb5" });
    }
    addSvgElement(svg, "text", { x: 70, y: 83, "text-anchor": "middle", fill: "#625f74", "font-size": 4.5, "font-family": "sans-serif" }, "APP ONLY");
  } else if (step.type === "activate") {
    addSvgElement(svg, "rect", { x: 50, y: 29, width: 40, height: 24, rx: 4, fill: "#f7f6fc", stroke: "#e5e3f1" });
    addSvgElement(svg, "text", { x: 54, y: 39, fill: "#565778", "font-size": 4.5, "font-family": "sans-serif" }, "LINKED ACCOUNT");
    addSvgElement(svg, "text", { x: 54, y: 47, fill: "#8d8ca5", "font-size": 4.5, "font-family": "sans-serif" }, "ELIGIBLE");
    addSvgElement(svg, "rect", { x: 53, y: 60, width: 34, height: 14, rx: 4, fill: "#3b2bb5" });
    addSvgElement(svg, "text", { x: 70, y: 69, "text-anchor": "middle", fill: "#fff", "font-size": 4.5, "font-family": "sans-serif", "font-weight": "700" }, "ACTIVATE");
    addSvgElement(svg, "text", { x: 70, y: 82, "text-anchor": "middle", fill: "#625f74", "font-size": 4.5, "font-family": "sans-serif" }, "IN YOUR APP");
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
  conversation.push({ role: "user", content: text });
  if (conversation.length > 12) conversation.shift();
  const message = document.createElement("article");
  message.className = "user-message";
  message.append(createTextElement("p", "", text));
  chatThread.append(message);
  scrollChatToLatest();
}

function addTypingIndicator() {
  const message = document.createElement("article");
  message.className = "bot-message";
  const avatar = createTextElement("div", "message-avatar", "N");
  avatar.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "message-body";
  const bubble = createTextElement("p", "bubble chat-typing", "");
  bubble.setAttribute("role", "status");
  bubble.setAttribute("aria-label", "Assistant is typing");
  const dots = document.createElement("span");
  dots.className = "typing-dots";
  dots.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 3; index += 1) dots.append(document.createElement("span"));
  bubble.append(dots);
  content.append(bubble);
  message.append(avatar, content);
  chatThread.append(message);
  scrollChatToLatest();
  return message;
}

function showNextBotReply() {
  if (botIsTyping || pendingBotReplies.length === 0) return;

  botIsTyping = true;
  const indicator = addTypingIndicator();
  window.setTimeout(async () => {
    const makeReply = pendingBotReplies.shift();
    try {
      if (makeReply) addBotMessage(await makeReply());
    } catch (error) {
      console.error("Chat response failed", error);
      addBotMessage({ text: "I couldn't get a reply just now. Please try again shortly." });
    } finally {
      indicator.remove();
      botIsTyping = false;
      showNextBotReply();
    }
  }, 420);
}

function queueBotReply(makeReply) {
  pendingBotReplies.push(makeReply);
  showNextBotReply();
}

function appendAnswerCard(content, cardData) {
  const card = document.createElement("div");
  card.className = "bot-answer-card";
  card.append(createTextElement("strong", "", cardData.title));
  (cardData.lines || []).forEach((line) => {
    const paragraph = createTextElement("p", "", "");
    appendFormattedText(paragraph, line);
    card.append(paragraph);
  });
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
  list.append(createTextElement("p", "merchant-demo-warning", "FICTIONAL LOCATIONS · These sample pins are not real merchants and cannot accept payment."));

  reply.merchants.forEach((merchant, index) => {
    const row = document.createElement("article");
    row.className = "merchant-demo-row";
    const origin = reply.origin === "shared location" ? "your shared location" : `${reply.city} city centre`;
    const heading = document.createElement("div");
    heading.className = "merchant-heading";
    heading.append(createTextElement("strong", "", merchant.name));
    if (merchant.offer) {
      heading.append(createTextElement("span", "merchant-offer", merchant.offer));
    }
    row.append(
      createTextElement("span", "merchant-demo-rank", `${index + 1}`),
      heading,
      createTextElement("small", "", `${merchant.distanceKm.toFixed(2)} km from ${origin} · fictional listing`)
    );
    row.append(createTextElement("code", "", `${merchant.lat.toFixed(4)}, ${merchant.lng.toFixed(4)}`));

    const mapLink = document.createElement("a");
    mapLink.href = directionsUrl(merchant.lat, merchant.lng);
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "Directions";
    row.append(mapLink);
    list.append(row);
  });

  content.append(list);
}

function renderMerchantTab() {
  const market = selectedMarket();
  merchantDirectoryContent.replaceChildren();
  merchantSearchEmpty.hidden = true;
  if (!market) {
    merchantDirectoryContent.append(createTextElement("p", "merchant-panel-empty", "Choose a country in the Chat tab to view sample merchant names and directions."));
    return;
  }

  merchantDirectoryContent.append(
    createTextElement("h2", "", `Sample test locations in ${market.city}`),
    createTextElement("p", "", "Open Directions to view each sample pin in Google Maps.")
  );
  appendMerchantList(merchantDirectoryContent, marketDemoReply(market, market.center, "city centre"));
  filterMerchantListings();
}

function filterMerchantListings() {
  const query = merchantSearchInput.value.trim().toLocaleLowerCase();
  const rows = Array.from(merchantDirectoryContent.querySelectorAll(".merchant-demo-row"));
  let visibleCount = 0;
  rows.forEach((row) => {
    const matches = !query || row.textContent.toLocaleLowerCase().includes(query);
    row.hidden = !matches;
    if (matches) visibleCount += 1;
  });
  merchantSearchEmpty.hidden = !query || visibleCount > 0;
}

function activateChatTab(tabName) {
  const showMerchants = tabName === "merchants";
  chatTab.setAttribute("aria-selected", String(!showMerchants));
  chatTab.tabIndex = showMerchants ? -1 : 0;
  merchantTab.setAttribute("aria-selected", String(showMerchants));
  merchantTab.tabIndex = showMerchants ? 0 : -1;
  chatThread.hidden = showMerchants;
  merchantPanel.hidden = !showMerchants;
  if (showMerchants) renderMerchantTab();
}

function appendPlacesList(content, places) {
  const list = document.createElement("div");
  list.className = "merchant-demo-list";
  list.append(createTextElement("p", "merchant-demo-warning", "Nearby Google Maps business listings · UPI acceptance is not verified. Confirm with the merchant and your UPI app."));

  places.forEach((place, index) => {
    const row = document.createElement("article");
    row.className = "merchant-demo-row";
    const heading = document.createElement("div");
    heading.className = "merchant-heading";
    heading.append(createTextElement("strong", "", place.name));
    row.append(
      createTextElement("span", "merchant-demo-rank", `${index + 1}`),
      heading,
      createTextElement("small", "", place.address || "Address not provided")
    );

    const mapLink = document.createElement("a");
    mapLink.href = place.mapsUrl;
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "Google Maps";
    row.append(mapLink);
    list.append(row);
  });

  list.append(createTextElement("p", "google-maps-attribution", "Places data from Google Maps"));
  content.append(list);
}

function addBotMessage(reply) {
  const historyText = [
    reply.text,
    reply.card && reply.card.title,
    ...(reply.card && reply.card.lines ? reply.card.lines.filter((line) => !line.startsWith("Your device coordinates:")) : []),
    ...(reply.steps ? reply.steps.map((step) => `${step.title}: ${step.description}`) : []),
    ...(reply.merchants ? reply.merchants.map((merchant) => `${merchant.name}, ${merchant.distanceKm.toFixed(2)} km away${merchant.offer ? `; ${merchant.offer}` : ""}`) : [])
  ].filter(Boolean).join("\n");
  if (historyText) {
    conversation.push({ role: "assistant", content: historyText.slice(0, 4000) });
    if (conversation.length > 12) conversation.shift();
  }

  const message = document.createElement("article");
  message.className = "bot-message";
  const avatar = createTextElement("div", "message-avatar", "N");
  avatar.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "message-body";
  if (reply.welcome) {
    const bubble = document.createElement("p");
    bubble.className = "bubble country-welcome";
    const title = createTextElement("strong", "country-welcome-title", reply.welcome.title);
    const flag = document.createElement("img");
    flag.className = "country-welcome-flag";
    flag.src = `static/flags/${reply.welcome.countryCode.toLowerCase()}.svg`;
    flag.alt = "";
    flag.setAttribute("aria-hidden", "true");
    title.append(" ", flag);
    bubble.append(title, createTextElement("span", "country-welcome-copy", reply.welcome.copy));
    content.append(bubble);
  } else {
    const bubble = createTextElement("p", "bubble", "");
    appendFormattedText(bubble, reply.text);
    content.append(bubble);
  }

  if (reply.phonePeBrand) appendPhonePeBrand(content);
  if (reply.countryChoices) {
    const choices = document.createElement("div");
    appendCountryOptions(choices);
    content.append(choices);
  }
  if (reply.card) appendAnswerCard(content, reply.card);

  if (reply.steps) {
    const stepList = document.createElement("div");
    stepList.className = reply.steps.length === 4 ? "bot-steps bot-steps-four" : "bot-steps";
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
  if (reply.places) appendPlacesList(content, reply.places);

  const visibleActions = travelChatActive
    ? (reply.actions || []).filter((action) => action.type !== "prompt" && action.type !== "start-chat")
    : reply.actions || [];
  if (visibleActions.length > 0) {
    const actionGroup = document.createElement("div");
    actionGroup.className = "chat-action-group";
    visibleActions.forEach((action) => {
      if (action.href) {
        const link = createTextElement("a", "chat-action", action.label);
        link.href = action.href;
        link.setAttribute("aria-label", action.ariaLabel || action.label);
        if (action.title) link.title = action.title;
        if (action.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        actionGroup.append(link);
      } else {
        const button = createTextElement("button", "chat-action", action.label);
        button.type = "button";
        button.dataset.chatAction = action.type;
        if (action.prompt) button.dataset.prompt = action.prompt;
        actionGroup.append(button);
      }
    });
    content.append(actionGroup);
  }

  const time = document.createElement("time");
  time.dateTime = new Date().toISOString();
  time.textContent = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());
  content.append(time);
  message.append(avatar, content);
  chatThread.append(message);
  scrollChatToLatest();
}

function appendCountryOptions(container) {
  container.className = "country-options";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", "Choose the country you're visiting");
  container.replaceChildren();

  markets.forEach((market) => {
    const card = marketCards[market.code];
    const button = document.createElement("button");
    button.className = "country-option";
    button.type = "button";
    button.dataset.chatAction = "select-market";
    button.dataset.marketCode = market.code;
    button.setAttribute("aria-pressed", String(market.code === selectedMarketCode));
    const flag = document.createElement("img");
    flag.className = "country-flag";
    flag.src = `static/flags/${market.code.toLowerCase()}.svg`;
    flag.alt = "";
    flag.setAttribute("aria-hidden", "true");
    const title = document.createElement("span");
    title.className = "country-title";
    title.append(flag, createTextElement("span", "country-name", market.name));
    button.append(title);
    container.append(button);
  });
}

function mapsUrl(latitude, longitude) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`;
}

function directionsUrl(latitude, longitude) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${latitude},${longitude}`)}`;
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
  return markets.find((market) => [market.name, market.city, ...market.aliases].some((name) => {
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
  fxBar.hidden = !market;
  if (!market) {
    demoFxRate.textContent = "Choose a country";
    demoFxBadge.setAttribute("aria-label", "Illustrative exchange rate. Choose a country.");
    return;
  }

  const rate = `1 INR ≈ ${market.demoFxRate} ${market.currency}`;
  demoFxRate.textContent = rate;
  demoFxBadge.setAttribute("aria-label", `Illustrative, not-live rate for ${market.name}: ${rate}.`);
}

function selectMarket(market) {
  selectedMarketCode = market.code;
  setLocationStatus("");
  document.querySelectorAll('[data-chat-action="select-market"]').forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.marketCode === market.code));
  });
  updateDemoFxBadge(market);
  updateShortcuts();
}

function updateShortcuts() {
  merchantShortcuts.hidden = false;
  const prompts = [
    { label: "Nearby Merchant", prompt: "Find nearby merchants", icon: "location" },
    { label: "Pay with UPI", action: "pay-with-upi" }
  ];

  merchantShortcuts.replaceChildren(...prompts.map((item) => {
    const button = document.createElement("button");
    button.className = "shortcut";
    button.type = "button";
    if (item.icon === "location") {
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.classList.add("shortcut-icon");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      const pin = document.createElementNS("http://www.w3.org/2000/svg", "path");
      pin.setAttribute("d", "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z");
      pin.setAttribute("fill", "none");
      pin.setAttribute("stroke", "currentColor");
      pin.setAttribute("stroke-width", "2");
      const center = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      center.setAttribute("cx", "12");
      center.setAttribute("cy", "10");
      center.setAttribute("r", "2.5");
      center.setAttribute("fill", "none");
      center.setAttribute("stroke", "currentColor");
      center.setAttribute("stroke-width", "2");
      icon.append(pin, center);
      button.append(icon);
    }
    button.append(document.createTextNode(item.label));
    if (item.action) button.dataset.shortcutAction = item.action;
    else button.dataset.prompt = item.prompt;
    return button;
  }));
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
  const isDubai = market.code === "AE";
  const text = noNearbyDemo
    ? `I couldn't find a sample listing within 80 km of your shared coordinates. The closest listing in the ${market.city} directory is ${nearest.distanceKm.toFixed(1)} km away. These are fictional locations, not real businesses or confirmed UPI merchants.`
    : isDubai
      ? `Here are Dubai merchant listings, sorted by distance from ${originLabel === "shared location" ? "your shared coordinates" : "the example city centre"}. These locations are fictional and are not verified UPI merchants.`
      : `Here are the closest sample merchant pins for ${market.city}, ${market.name}, sorted by distance from ${originLabel === "shared location" ? "your shared coordinates" : "the example city centre"}. Names and coordinates are fictional test data; these aren't real places to pay.`;

  const userLocationLink = originLabel === "shared location"
    ? [{ label: "Open your shared coordinates in Google Maps ↗", href: mapsUrl(origin[0], origin[1]), external: true }]
    : [];
  const contextLine = isDubai
    ? "These Dubai listings are fictional examples, not verified businesses."
    : "A country being listed here does not mean every shop or app accepts UPI.";

  return {
    text,
    city: market.city,
    origin: originLabel,
    merchants,
    card: {
      title: isDubai ? "Dubai merchant information" : `${market.city} sample directory · ${market.name}`,
      lines: [contextLine, "To check a real payment, confirm current country and merchant support in your TPAP and with your bank."],
      links: userLocationLink
    },
    actions: originLabel === "shared location" ? [] : [{ type: "location", label: "Share my location and search nearby businesses" }]
  };
}

function locationPromptReply(market) {
  return {
    text: `Share your location to search Google Maps for nearby businesses in ${market.name}. Your coordinates are sent to this server and Google for the search, not to Gemini, and are not saved here. These listings cannot confirm UPI acceptance; verify with the merchant and your UPI app.`,
    card: {
      title: "Nearby business search",
      lines: ["Google Maps results are places nearby, not verified UPI-accepting merchants.", "Location permission is optional; coordinates are used for this search only."]
    },
    actions: [
      { type: "location", label: "Share my location and search nearby" },
      { type: "city-demo", label: market.code === "AE" ? "Dubai merchant information" : `Show ${market.city} sample pins` }
    ]
  };
}

function setLocationStatus(message) {
  locationStatus.textContent = message;
  locationStatus.hidden = !message;
}

function setupReply(app) {
  const isPhonePe = app && app.name === "PhonePe";
  const activationSteps = app ? appActivationSteps[app.name] || enableSteps : enableSteps;
  const appText = app
    ? `For ${app.name}, look for this starting point: ${app.path}.`
    : "In your UPI app, open Profile or Settings and look for UPI International, UPI Global, or International payments.";
  const links = app && app.source === "techpp"
    ? [{
      label: "TechPP activation guide (2024) ↗",
      href: "https://techpp.com/2024/03/30/enable-upi-international-on-bhim-phonepe-google-pay/",
      external: true
    }]
    : [];

  if (isPhonePe) {
    links.push(
      { label: "PhonePe UPI terms ↗", href: "https://www.phonepe.com/terms-conditions/upi/", external: true },
      { label: "PhonePe app and current screenshots ↗", href: "https://play.google.com/store/apps/details?id=com.phonepe.app&hl=en_IN", external: true }
    );
  }

  return {
    text: `${appText} These original illustrations show the activation flow, not app screenshots. Menu names and eligibility can change, so confirm the current steps in your app.`,
    phonePeBrand: isPhonePe,
    steps: activationSteps,
    card: {
      title: app ? `${app.name} UPI activation` : "UPI International activation",
      lines: [
        ...(isPhonePe ? ["PhonePe UPI International stays enabled for 90 days, then is disabled automatically. Check the latest in-app notice for current details."] : []),
        "Availability depends on your UPI app, bank account, destination, and merchant. This guide cannot activate your account.",
        "Only enter your UPI PIN inside your trusted app when you initiate an activation or payment. Never share your PIN or OTP."
      ],
      links
    }
  };
}

function countrySummaryReply(market) {
  const rate = `1 INR ≈ ${market.demoFxRate} ${market.currency}`;
  const title = `Absolutely! 😊 I'm your travel buddy for ${market.name}!`;
  const copy = "Ask me anything about the country, its famous places, local experiences or where you can pay using UPI. Let's explore!";
  return {
    text: `${title}\n${copy}`,
    welcome: {
      countryCode: market.code,
      title,
      copy
    },
    card: {
      title: `${market.name} at a glance`,
      lines: [
        `QR to look for: ${market.qrName}.`,
        `Famous places: ${market.attractions.map((place) => `**${place}**`).join(", ")}.`,
        `Nearby shops to check: ${market.shopTypes.map((shop) => `**${shop}**`).join(", ")}; UPI support varies by shop.`,
        `Indicative guide rate: ${rate} (not live). Your UPI app shows the final amount before you confirm the transaction.`
      ]
    },
    actions: [
      { type: "location", label: "Find UPI shops near me" },
      {
        type: "start-chat",
        label: "Let's chat",
      }
    ]
  };
}

function startTravelChat(button) {
  if (!selectedMarket()) return;

  travelChatActive = true;
  conversation.length = 0;
  chatThread.replaceChildren();
  updateShortcuts();
  const actionGroup = button.closest(".chat-action-group");
  if (actionGroup) actionGroup.remove();
  chatInput.placeholder = "Message your travel guide";
  chatInputLabel.textContent = "Message your travel guide";
  chatInput.focus();
}

function payWithUpiReply() {
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const phonePeStore = "https://play.google.com/store/apps/details?id=com.phonepe.app";
  const googlePayStore = "https://play.google.com/store/apps/details?id=com.google.android.apps.nbu.paisa.user";
  const phonePeHref = isAndroid
    ? `intent://#Intent;scheme=phonepe;package=com.phonepe.app;S.browser_fallback_url=${encodeURIComponent(phonePeStore)};end`
    : isIos ? "phonepe://" : phonePeStore;
  const googlePayHref = isAndroid
    ? `intent://#Intent;scheme=tez;package=com.google.android.apps.nbu.paisa.user;S.browser_fallback_url=${encodeURIComponent(googlePayStore)};end`
    : isIos ? "tez://" : googlePayStore;

  return {
    text: "Choose your UPI app to continue.",
    card: {
      title: "Pay with UPI",
      lines: ["This opens the selected app only; no payment is started. Scan a merchant QR in the app when you're ready to pay."],
      links: [
        { label: "Open PhonePe", href: phonePeHref },
        { label: "Open Google Pay", href: googlePayHref }
      ]
    }
  };
}

function countryChoicesReply() {
  return {
    text: "No problem—we can take it one step at a time. Which country are you visiting? Choose one below, and I’ll tailor the guidance to your trip.",
    countryChoices: true
  };
}

function chooseCountryReply() {
  return {
    text: "I can help with that. To make the guidance relevant to your trip, which country are you visiting? Choose one below, or ask about TPAP setup without selecting a country.",
    countryChoices: true,
    card: {
      title: "Illustrative FX only",
      lines: ["The chat-header exchange value is illustrative, not live, and must not be used for a payment."]
    }
  };
}

function tpapActivationGuideReply() {
  return {
    text: "Please follow these steps to enable PhonePe and GPay (Google Pay) International UPI.",
    card: {
      title: "TPAP Activation Guide",
      lines: ["Menu names and eligibility can vary by app version, bank, and account. Confirm the current steps in your UPI app and never share your UPI PIN or OTP."],
      links: [{
        label: "TechPP activation guide (2024) ↗",
        href: "https://techpp.com/2024/03/30/enable-upi-international-on-bhim-phonepe-google-pay/",
        external: true
      }]
    }
  };
}

function getLocalReply(question) {
  const text = question.toLowerCase();
  const market = findMarket(question);
  const app = findApp(question);
  const enableIntent = /\b(enable|activate|turn on|setup|set up|international option|how to switch)\b/.test(text);
  const isMarketNameOnly = market && [market.name, market.city, ...market.aliases]
    .some((name) => name.toLowerCase() === text.trim());
  const isTravelingInMarket = /\b(i am in|i'm in|we are in|we're in|visiting|traveling to|travelling to|going to|headed to|travel to)\b/.test(text);
  const hasMarketContext = market && (
    isTravelingInMarket
    || /\b(upi|payment|merchant|shop|store|nearby|nearest|map|coordinates|pins|qr|fees|exchange|rate|available|travel|visiting|visit|trip|abroad|international)\b/.test(text)
  );

  if (market && (isMarketNameOnly || hasMarketContext)) selectMarket(market);
  if (/\b(tpap activation guide|activation guide)\b/.test(text)) return tpapActivationGuideReply();
  if (enableIntent || app) return setupReply(app);

  if (/\b(show country options|country options|choose (a |another )?country|change country|switch country|which country are you visiting)\b/.test(text)) {
    return countryChoicesReply();
  }

  if (market && (isMarketNameOnly || hasMarketContext)) {
    const merchantIntent = /\b(merchants?|stores?|shops?|nearby|nearest|map|coordinates?|pins?)\b/.test(text);
    if (merchantIntent) return marketDemoReply(market, market.center, "city centre");
    if (!travelChatActive) return countrySummaryReply(market);
  }

  if (/\b(nearby|nearest|near me|my location|coordinates|gps|find merchants)\b/.test(text)) {
    const currentMarket = selectedMarket();
    return currentMarket ? locationPromptReply(currentMarket) : chooseCountryReply();
  }

  if (/\b(country options|show countries|which countries (support|accept)|where can i (use|pay with) upi|upi available in which countries)\b/.test(text)) {
    return {
      text: "Choose a country from the options in this chat or type its name. I can show sample pins for Nepal, Bhutan, Sri Lanka, Singapore, the UAE, France, Cambodia, Malaysia, Qatar, the USA, and Mauritius.",
      card: {
        title: "A quick availability note",
        lines: ["These are informational examples, not a live list of merchants. Check your TPAP and bank for current country support."]
      }
    };
  }

  if (/\b(nipl|npci|network|cross.border)\b/.test(text)) {
    return {
      text: "NPCI International Payments Limited (NIPL) is NPCI’s international arm. It works with partners to make Indian payment systems, including UPI, available outside India. This independent guide is informational and is not an official NIPL service.",
      card: {
        title: "What this guide can do",
        lines: ["Explain common TPAP setup steps, show sample country data, and sort fictional merchant pins after you share location. It cannot activate an account or process a payment."],
        links: [{ label: "Visit NIPL ↗", href: "https://www.nipl.com/", external: true }]
      }
    };
  }

  if (/\b(fee|fees|charge|charges|exchange|rate|currency|limit|cost)\b/.test(text)) {
    return {
      text: "International payment fees and exchange rates depend on your TPAP, bank, merchant, and payment route. Check the final amount and any fee shown in your app before you confirm the transaction.",
      card: {
        title: "Never approve an unclear amount",
        lines: ["If the displayed currency conversion or INR debit is unclear, cancel and contact your bank or app provider."]
      }
    };
  }

  if (/\b(pay|payment|scan|qr|how does|how to use)\b/.test(text)) {
    return {
      text: "At a real participating merchant, scan its supported UPI QR in your TPAP, check the merchant name and amount, review the conversion and fees, then approve in your app. Never use a fictional location from this guide to make a payment.",
      card: {
        title: "Safe payment reminder",
        lines: ["Use only the merchant's official QR. Enter your UPI PIN only in your trusted app for a payment you initiated."]
      }
    };
  }

  return null;
}

async function requestGeminiReply(messages) {
  try {
    const market = selectedMarket();
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, destination: market ? market.name : null })
    });
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("The chat service returned an unreadable response.");
    }
    if (!response.ok) {
      throw new Error(payload.error || `Chat request failed (${response.status}).`);
    }
    if (typeof payload.reply !== "string" || !payload.reply.trim()) {
      throw new Error("The chat service returned an empty reply.");
    }
    return { text: payload.reply.trim() };
  } catch (error) {
    console.error("Gemini chat request failed", error);
    const detail = error instanceof Error && error.message ? ` ${error.message}` : "";
    return { text: `I couldn't get an AI reply.${detail} Please try again shortly.` };
  }
}

async function getReply(question, messages) {
  const localReply = getLocalReply(question);
  return localReply || requestGeminiReply(messages);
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
  return "Your browser couldn't provide a location. You can still choose a city-centre sample list.";
}

async function searchGooglePlaces(latitude, longitude, market) {
  const response = await fetch("/api/places", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ latitude, longitude })
  });
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new Error("The nearby search returned an unreadable response.");
  }
  if (!response.ok) {
    throw new Error(payload.error || `Nearby search failed (${response.status}).`);
  }
  if (!Array.isArray(payload.places)) {
    throw new Error("The nearby search returned no usable place list.");
  }

  const count = payload.places.length;
  addBotMessage({
    text: count
      ? `I found ${count} nearby businesses around your shared location in ${market.name}. These Google Maps listings are not verified UPI-accepting merchants.`
      : `Google Maps didn't return nearby businesses for this search in ${market.name}. Try again in a busier area.`,
    card: {
      title: "Nearby Google Maps businesses",
      lines: ["These are nearby business listings, not confirmation of international UPI acceptance. Confirm the payment QR and support in your UPI app before paying."]
    },
    places: payload.places
  });
}

function requestDeviceLocation(button) {
  const market = selectedMarket();
  if (!market) {
    queueBotReply(() => chooseCountryReply());
    return;
  }

  if (!navigator.geolocation) {
    queueBotReply(() => ({
      text: "This browser doesn't support location sharing. Enable location permissions to search Google Maps for nearby businesses, or explore the city-centre sample list."
    }));
    return;
  }

  button.disabled = true;
  button.textContent = "Waiting for location permission…";
  setLocationStatus("Waiting for your browser's location permission.");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
        || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        button.disabled = false;
        button.textContent = "Share my location and search nearby";
        setLocationStatus("Your browser returned invalid coordinates.");
        addBotMessage({ text: "I couldn't use the coordinates returned by your browser. Please retry or explore the city-centre sample list." });
        return;
      }

      setLocationStatus("Searching Google Maps for nearby businesses. Your coordinates are not sent to Gemini.");
      button.textContent = "Searching nearby businesses…";
      try {
        await searchGooglePlaces(latitude, longitude, market);
        setLocationStatus("Nearby results loaded. Check UPI acceptance with the merchant and in your app.");
      } catch (error) {
        console.error("Nearby Google Maps search failed", error);
        const detail = error instanceof Error && error.message ? ` ${error.message}` : "";
        setLocationStatus("Nearby business search failed.");
        addBotMessage({ text: `I couldn't search Google Maps just now.${detail}` });
      } finally {
        button.disabled = false;
        button.textContent = "Share my location and search nearby";
      }
    },
    (error) => {
      button.disabled = false;
      button.textContent = "Share my location and search nearby";
      const message = locationErrorMessage(error);
      setLocationStatus(message);
      addBotMessage({ text: message });
    },
    { enableHighAccuracy: false, maximumAge: 0, timeout: 15000 }
  );
}

function submitQuestion(question) {
  const trimmed = question.trim();
  if (!trimmed) return;
  chatPanel.classList.replace("chat-panel--welcome", "chat-panel--conversation");
  addUserMessage(trimmed);
  const messages = conversation.slice(-12);
  queueBotReply(() => getReply(trimmed, messages));
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitQuestion(chatInput.value);
  chatInput.value = "";
  resizeChatInput();
  updateSendButton();
  if (isAppleMobileDevice) chatInput.blur();
  else chatInput.focus();
});

function updateSendButton() {
  sendButton.disabled = chatInput.value.trim().length === 0;
}

chatInput.addEventListener("input", () => {
  resizeChatInput();
  updateSendButton();
});
chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

chatTabs.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("[data-chat-tab]") : null;
  if (target) activateChatTab(target.dataset.chatTab);
});
chatTabs.addEventListener("keydown", (event) => {
  const tabs = Array.from(chatTabs.querySelectorAll("[role='tab']"));
  const currentIndex = tabs.indexOf(document.activeElement);
  if (currentIndex < 0) return;

  let nextIndex = currentIndex;
  if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
  else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = tabs.length - 1;
  else return;

  event.preventDefault();
  const nextTab = tabs[nextIndex];
  activateChatTab(nextTab.dataset.chatTab);
  nextTab.focus();
});
merchantSearchToggle.addEventListener("click", () => {
  const shouldOpen = merchantSearchField.hidden;
  merchantSearchField.hidden = !shouldOpen;
  merchantSearchToggle.setAttribute("aria-expanded", String(shouldOpen));
  if (shouldOpen) {
    merchantSearchInput.focus();
  } else {
    merchantSearchInput.value = "";
    filterMerchantListings();
  }
});
merchantSearchInput.addEventListener("input", filterMerchantListings);
merchantSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    merchantSearchToggle.click();
    merchantSearchToggle.focus();
  }
});
appendCountryOptions(document.querySelector("#initial-country-options"));
updateShortcuts();

merchantShortcuts.addEventListener("click", (event) => {
  const target = event.target instanceof Element
    ? event.target.closest("[data-prompt], [data-shortcut-action]")
    : null;
  if (!target) return;
  activateChatTab("chat");
  if (target.dataset.shortcutAction === "pay-with-upi") {
    chatPanel.classList.replace("chat-panel--welcome", "chat-panel--conversation");
    addBotMessage(payWithUpiReply());
  } else if (target.dataset.prompt) {
    submitQuestion(target.dataset.prompt);
  }
});

chatThread.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const button = target ? target.closest("[data-chat-action]") : null;
  if (!button) return;

  if (button.dataset.chatAction === "select-market") {
    const market = markets.find((item) => item.code === button.dataset.marketCode);
    if (!market) return;
    selectMarket(market);
    chatPanel.classList.replace("chat-panel--welcome", "chat-panel--conversation");
    addUserMessage(`I'm visiting ${market.name}.`);
    queueBotReply(() => countrySummaryReply(market));
  } else if (button.dataset.chatAction === "location") {
    requestDeviceLocation(button);
  } else if (button.dataset.chatAction === "city-demo") {
    const market = selectedMarket();
    if (market) {
      addBotMessage(marketDemoReply(market, market.center, "city centre"));
    } else {
      addBotMessage(chooseCountryReply());
    }
  } else if (button.dataset.chatAction === "prompt") {
    submitQuestion(button.dataset.prompt || "");
  } else if (button.dataset.chatAction === "start-chat") {
    startTravelChat(button);
  } else if (button.dataset.chatAction === "activation-guide") {
    addBotMessage(tpapActivationGuideReply());
  }
});

updateDemoFxBadge();
updateSendButton();
updateAppViewportHeight();
window.addEventListener("resize", updateAppViewportHeight);
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    updateAppViewportHeight();
    if (document.activeElement === chatInput) scrollChatToLatest("auto");
  });
  window.visualViewport.addEventListener("scroll", updateAppViewportHeight);
}
