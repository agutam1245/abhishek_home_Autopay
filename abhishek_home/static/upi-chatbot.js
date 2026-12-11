const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatThread = document.querySelector("#chat-thread");

const mapPins = [
  { title: "Demo merchant", place: "Thamel · test pin only", coords: "27.7152, 85.3124", query: "27.7152%2C85.3124" },
  { title: "Demo store", place: "Durbar Marg · test pin only", coords: "27.7116, 85.3174", query: "27.7116%2C85.3174" }
];

const appGuides = [
  ["PhonePe", "Profile → Payment methods / UPI settings → UPI International"],
  ["Google Pay", "Profile picture → Bank account / UPI settings → UPI International"],
  ["Paytm", "Profile or UPI & Payment Settings → UPI International"],
  ["BHIM", "Look for UPI Global / international payments"]
];

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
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

  const time = document.createElement("time");
  time.dateTime = new Date().toISOString();
  time.textContent = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());
  content.append(time);
  message.append(avatar, content);
  chatThread.append(message);
  chatThread.scrollTop = chatThread.scrollHeight;
}

function mapReply() {
  return {
    text: "Here are two illustrative Kathmandu test pins. They are map examples only—not real businesses, live payment locations, or a promise that UPI is accepted there.",
    card: {
      title: "Kathmandu, Nepal · demo coordinates",
      lines: mapPins.map((pin) => `${pin.title} — ${pin.coords} (${pin.place})`),
      links: mapPins.map((pin) => ({
        label: `Open ${pin.title.toLowerCase()} pin in Google Maps ↗`,
        href: `https://www.google.com/maps/search/?api=1&query=${pin.query}`,
        external: true
      }))
    }
  };
}

function setupReply(question) {
  const normalized = question.toLowerCase();
  const selectedApp = appGuides.find(([name]) => normalized.includes(name.toLowerCase()));
  if (selectedApp) {
    return {
      text: `For ${selectedApp[0]}, start here: ${selectedApp[1]}. Select the eligible linked bank account and follow the app’s activation prompt.`,
      card: {
        title: "Before you travel",
        lines: ["The exact menu and eligibility can vary by app version, bank, and account. If you cannot find the option, check the app’s help centre or ask your bank.", "Only enter your UPI PIN inside your trusted UPI app when you are approving a payment you initiated."]
      }
    };
  }
  return {
    text: "Start in your UPI app’s profile, bank-account, or payment settings and look for “UPI International”, “UPI Global”, or “International payments”. Turn it on for the eligible bank account and complete any in-app authorization.",
    card: {
      title: "Apps to check",
      lines: appGuides.map(([name, path]) => `${name}: ${path}`),
      links: [{ label: "See the app setup guide on this page ↓", href: "#app-title" }]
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
  if (/\b(country|countries|where|acceptance|accepted|available|market|abroad)\b/.test(text)) {
    return {
      text: "UPI QR merchant acceptance has been announced in selected markets including Nepal, Bhutan, Singapore, the UAE, Mauritius, Sri Lanka, and France. This is a changing, non-exhaustive guide—not a guarantee that every shop or every app works there.",
      card: {
        title: "Confirm the specific payment",
        lines: ["Check your UPI app and bank’s current international country list.", "At the store, ask whether they accept UPI from your app and confirm the amount shown before entering your PIN."],
        links: [{ label: "See the Kathmandu map demo ↓", href: "#map-demo" }]
      }
    };
  }
  if (/\b(map|store|merchant|coordinate|coordinates|google maps|pin|location)\b/.test(text)) return mapReply();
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
    text: "I can help with enabling international UPI, app setup, selected acceptance markets, merchant payment steps, NIPL, fees, or the Nepal map demo. What would you like to explore?",
    card: {
      title: "Quick starts",
      lines: ["Try “How do I enable PhonePe international UPI?”, “Where is UPI accepted?”, or “Show me the Nepal demo coordinates”."]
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
