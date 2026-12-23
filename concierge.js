/* =========================================================
   GEHNE BY JIPPY: CONCIERGE
   A guided help panel. No AI and no server: every answer comes
   from this website. FAQs are read from the page, so editing an
   FAQ in index.html updates the concierge too.

   1 Helpers   2 Answers   3 Understanding a question
   4 Views   5 Guided design   6 Ring size   7 Panel
========================================================= */
(() => {
  "use strict";

  /* ============ 1 HELPERS ============ */

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const panel = $("#concierge"), body = $("#c-body"), form = $("#c-form"), input = $("#c-input"), back = $("#c-back"), home = $("#c-home");

  const WA = $(".dock-wa").href.split("?")[0];
  const wa = text => `${WA}?text=${encodeURIComponent(text)}`;
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  // el("p", { class: "x" }, "text", node…)
  function el(tag, props = {}, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "html") node.innerHTML = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    node.append(...kids.filter(k => k != null));
    return node;
  }

  const POSTERS = {
    rings: ["ring-58", "ring-74", "ring-69", "ring-87"],
    necklaces: ["necklace-02", "necklace-06", "necklace-01", "necklace-03"],
    earrings: ["earring-01", "earring-03", "earring-02", "earring-08"],
    bangles: ["bangle-01", "bangle-03", "bangle-02"],
    pendants: ["pendant-01"]
  };


  /* ============ 2 ANSWERS ============ */

  // q: the question   a: the answer   keys: extra words people use for it
  // acts: buttons     more: questions to suggest next
  // lead: a small head start when two answers match equally well
  // person: true means the website does not cover it, so a person should answer.
  const TOPICS = [
    { id: "price", lead: .25, q: "How much will my piece cost?",
      a: "Every piece is made to order, so the price depends on your design, the gold and the diamonds you choose. Lab-grown diamonds cost 30–50% less than natural diamonds of the same size and quality, and the gold rate is fixed on the day you book.",
      keys: "price quote estimate budget total design ring necklace earring bangle pendant gold",
      acts: [{ t: "Ask for a price", wa: "Hello Gehne by Jippy! I would like to know the price of a custom piece. Here is what I have in mind:" }, { t: "Design it first", view: "guide" }],
      more: ["pay", "smart", "What is the price difference?"] },

    { id: "pay", q: "How do I pay?",
      a: "You pay 50% as an advance when you book, and the gold rate is fixed that day. The remaining 50% is payable on delivery.",
      keys: "pay balance half booking term",
      acts: [{ t: "See the order terms", go: "#terms" }], more: ["delivery", "cancel", "price"] },

    { id: "delivery", q: "How long will it take?",
      a: "Once your booking is confirmed, your jewellery is scheduled for delivery after 21 working days. Shipping is free.",
      keys: "delivery day time week month make ready shipping when",
      acts: [{ t: "See how ordering works", go: "#order-process" }], more: ["steps", "pay", "cancel"] },

    { id: "steps", q: "How does a custom order work?",
      list: () => $$("#order-process .process li").map(li => [$("h3", li).textContent, $("p", li).textContent]),
      keys: "order process step custom buy place start work procedure",
      acts: [{ t: "Start my design", view: "guide" }], more: ["delivery", "pay", "Can I bring my own design or reference?"] },

    { id: "cancel", q: "Can I cancel my order?",
      a: "Custom orders are made only for you, so they are non-cancellable once booked. Please take your time over the design before you confirm. We are happy to go through every detail with you first.",
      keys: "cancel change mind order policy",
      acts: [{ t: "See the order terms", go: "#terms" }, { t: "Talk to us first", wa: "Hello Gehne by Jippy! I have a question before I confirm my order." }], more: ["pay", "Do you provide shipping and a buy-back policy?"] },

    { id: "status", q: "Where is my order?",
      a: "Order details are private, so they are not kept on this website. Send us your name and booking date on WhatsApp and the team will update you.",
      keys: "order status track update existing booked ready piece late",
      acts: [{ t: "Ask for an update", wa: "Hello Gehne by Jippy! I would like an update on my order.\nName:\nBooking date:" }], more: ["delivery"] },

    { id: "visit", q: "Where can I find you?",
      a: () => $(".contact-visit address").textContent + " Please message us before you come, so someone is ready to help you.",
      keys: "address find come office direction",
      acts: [{ t: "Open in Google Maps", href: $(".visit-text a").href }, { t: "Tell us you are coming", wa: "Hello Gehne by Jippy! I would like to visit you. When would be a good time?" }], more: ["contact", "Can I discuss my design over a video call?"] },

    { id: "contact", q: "How can I talk to someone?", view: "contact",
      keys: "contact phone call number whatsapp talk person human agent team speak message email" },

    { id: "smart", q: "Why are your prices better value?",
      a: "Your money goes into your jewellery. You are not paying for showroom rent, celebrity campaigns, large sales teams or a chain of stores.",
      keys: "price value why better cheap overhead brand difference smart buyer discount offer",
      acts: [{ t: "See what you don't pay for", go: "#smart-buyer" }], more: ["price", "Do you provide certification?"] },

    { id: "grades", q: "What do the diamond grades mean?",
      a: "Colour runs from D, which is icy white, to M, which has a soft warmth. Clarity runs from FL, with no inclusions seen, to I3, where marks can often be seen without a loupe. For most people, a near colourless diamond that is clean to the eye looks beautiful.",
      keys: "grade colour clarity scale cut carat 4c 4cs vvs vs si fl if chart",
      acts: [{ t: "Try the diamond guide", go: "#grader" }], more: ["Do you provide certification?", "Which is better — natural or lab-grown?"] },

    { id: "care", q: "How do I look after my jewellery?",
      a: "Put it on last and take it off first. Keep it away from perfume, swimming pools and cleaning products. Wipe it with a soft cloth, store each piece separately, and have the settings checked if a stone ever feels loose.",
      keys: "care clean wash polish store maintain shine look after wear daily", more: ["contact"] },

    { id: "bot", q: "Am I talking to a person?",
      a: "This is an automated guide that answers from our website, so it is quick but it can't think for itself. For advice from a person, message or call the team.",
      keys: "bot robot ai chatbot human automated person",
      acts: [{ t: "Message the team", wa: "Hello Gehne by Jippy! I would like to talk to someone." }, { t: "Call us", href: "tel:+917710551617" }], more: ["about"] },

    { id: "about", q: "Who are Gehne by Jippy?",
      a: "We make custom gold and diamond jewellery in Mohali. We believe jewellery should be as individual as the person wearing it, so every piece begins with your idea.",
      keys: "about who company brand gehne jippy story",
      acts: [{ t: "Read our story", go: "#about" }], more: ["steps", "visit"] },

    { id: "size", q: "What is my ring size?", view: "size", keys: "ring size measure finger fit number chart mm" },
    { id: "guide", q: "Help me design a piece", view: "guide", keys: "help design choose create suggest idea gift wife husband mother girlfriend anniversary wedding engagement birthday recommend" },

    ...Object.entries({ rings: "ring", necklaces: "necklace", earrings: "earring", bangles: "bangle", pendants: "pendant" }).map(([key, one]) =>
      ({ id: key, lead: .3, q: `Show me your ${key}`, collection: key, keys: `${one} show see design photo picture collection latest` })),

    { id: "designs", q: "Show me your designs", view: "designs", keys: "show see design photo picture collection catalogue latest new jewellery video" },

    // Not covered on the website: be honest and hand over.
    { q: "When are you open?", keys: "open close hour timing sunday today", person: true },
    { q: "Do you offer EMI or instalments?", keys: "emi installment monthly finance loan", person: true },
    { q: "Can I pay by UPI or card?", keys: "upi card cash gpay paytm bank transfer method pay", person: true },
    { q: "Is your gold hallmarked?", keys: "real pure hallmark bis huid purity karat 14k 18k 22k gold", person: true },
    { q: "Can I exchange my old gold?", keys: "exchange old gold jewellery", person: true },
    { q: "Do you repair or resize jewellery?", keys: "repair resize fix broken loose stone alter", person: true },
    { q: "Can I return my jewellery or get a refund?", keys: "return money back", person: true },
    { q: "Do you give a warranty?", keys: "warranty guarantee", person: true },
    { q: "Do you ship outside India?", keys: "international abroad outside india usa uk canada dubai country shipping", person: true }
  ];

  // Extra words people use for the FAQs that are written on the page.
  const FAQ_KEYS = [
    [/lab-grown diamonds real/i, "lab real fake"],
    [/which is better/i, "lab natural difference compare better versus vs choose"],
    [/price difference/i, "lab natural price difference cheap"],
    [/offer natural and lab/i, "lab natural sell available"],
    [/quality of a diamond/i, "quality check 4cs good"],
    [/provide certification/i, "certificate gia proof genuine trust"],
    [/good investment/i, "investment value future sell"],
    [/^can i customise/i, "custom make"],
    [/what jewellery can/i, "make custom type mangalsutra chain bracelet nose pin kada kid men anklet watch solitaire"],
    [/own design/i, "own reference picture photo pinterest instagram copy bring"],
    [/gold colours/i, "gold colour yellow white rose metal"],
    [/video call/i, "video call online meeting zoom"],
    [/is it safe/i, "safe trust online genuine fraud"],
    [/payment and delivery/i, "term condition policy"],
    [/shipping and a buy-back/i, "shipping free buyback sell"],
    [/start a custom/i, "start enquiry begin"]
  ];

  $$(".faq-group").forEach(group => {
    const items = $$("details", group).map(d => {
      const q = $("summary", d).textContent.trim();
      return { q, html: $("p", d).innerHTML, keys: (FAQ_KEYS.find(([r]) => r.test(q)) || [, ""])[1] };
    });
    items.forEach((t, i) => { t.more = [1, 2, 3].map(k => items[(i + k) % items.length].q); });
    TOPICS.push(...items);
  });

  const find = ref => TOPICS.find(t => t.id === ref || t.q === ref);


  /* ============ 3 UNDERSTANDING A QUESTION ============ */

  // Everyday, Hinglish and misspelt words, each pointing to one common word.
  const SAME = {
    price: "cost costs costing rate rates pricing prices expensive kitna kitne kitni keemat kimat daam dam charge charges paisa paise rupees rs amount",
    pay: "payment payments paying advance deposit",
    delivery: "deliver delivered deliveries milega milegi arrive receive",
    when: "kab long",
    day: "days din duration",
    shipping: "ship shipped courier post",
    address: "wher dukan dukaan location located where kahan kaha kidhar shop store showroom visit map maps directions mohali chandigarh",
    ring: "rings anguthi angoothi band",
    necklace: "necklaces haar choker",
    earring: "earrings jhumka jhumke jhumki tops studs bali",
    bangle: "bangles kangan chudi churi kadas",
    pendant: "pendants locket",
    gold: "sona sone golden",
    diamond: "diamonds heera hira heere",
    lab: "labgrown cvd hpht synthetic artificial",
    natural: "mined",
    real: "asli original",
    fake: "nakli duplicate",
    buyback: "resale resell",
    cancel: "cancellation cancelled cancellable",
    return: "returns returned refund refunds wapas",
    certificate: "certified certification certificates certify igi",
    custom: "customise customize customised customized customisation customization bespoke personalise personalised personalized",
    colour: "color colors colours coloured",
    show: "dikhao dikha dikhaye view browse",
    bracelet: "bracelets",
    make: "making made banao banate banwana banwa manufacture",
    design: "designs designing styles style models model",
    talk: "baat chat connect",
    help: "madad assist assistance",
    size: "sizes sizing naap",
    open: "opening timings",
    installment: "installments instalment instalments kist",
    track: "tracking",
    clean: "cleaning",
    order: "orders ordering",
    quality: "best",
    invest: "investment",
    ha: "han haan"
  };
  const canon = {};
  for (const [word, others] of Object.entries(SAME)) others.split(" ").forEach(o => { canon[o] = word; });

  const SKIP = new Set(("a an the is are was be am do does did i me my mine you your yours we us our it its this that these those of on in at to for from and or with can could would will shall should " +
    "please what which how who have has had get got want need like tell know about any some there if so just give much many more very really also not no yes hai he ho hain ka ki ke ko kya mujhe mera meri aap apka aapka se me mein main ur u r chahiye karo kar krna karna batao bataye dena dene kaise pata kare karte abhi koi bhi milta sakta sakte available sell sir madam mam bhai ji jewellery jewelry").split(" "));

  const words = text => (text.toLowerCase().replace(/how much(?! (time|long|advance|days))/g, "price").replace(/lab[\s-]?grown/g, "lab").replace(/buy[\s-]?back/g, "buyback").replace(/['’]/g, "").match(/[a-z0-9]+/g) || [])
    .map(w => canon[w] || canon[w.replace(/s$/, "")] || (w.length > 3 ? w.replace(/ies$/, "y").replace(/([^s])s$/, "$1") : w))
    .filter(w => !SKIP.has(w));

  // Rare words say more about a question than common ones.
  const seen = {};
  TOPICS.forEach(t => {
    t.main = new Set(words(`${t.q} ${t.keys || ""}`));
    t.rest = new Set(words(t.html ? t.html.replace(/<[^>]+>/g, " ") : typeof t.a === "string" ? t.a : ""));
    t.main.forEach(w => { seen[w] = (seen[w] || 0) + 1; });
  });
  const vocabulary = Object.keys(seen);
  const weight = w => Math.log(1 + TOPICS.length / (seen[w] || 3));

  // True when two words differ by a small typing slip.
  function near(a, b) {
    const max = a.length > 7 ? 2 : a.length > 4 ? 1 : 0;
    if (!max || Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i), before = [];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
      }
      before = row; row = next;
    }
    return row[b.length] <= max;
  }

  const spelling = [...new Set([...vocabulary, ...Object.keys(canon)])];
  const correct = w => {
    if (seen[w]) return w;
    const hit = spelling.find(v => near(w, v));
    return hit ? canon[hit] || hit : w;
  };

  // Best answers first. `sure` is false when the match is too weak to present as the answer.
  function search(text, typing = false) {
    const asked = [...new Set(words(text).map(correct))];
    if (!asked.length) return { hits: [], sure: false };
    const last = typing && !/\s$/.test(text) ? asked[asked.length - 1] : null;
    const total = asked.reduce((s, w) => s + weight(w), 0);
    const hits = TOPICS.map(t => {
      let score = 0;
      asked.forEach(w => {
        if (t.main.has(w) || (w === last && w.length > 1 && [...t.main].some(m => m.startsWith(w)))) score += weight(w);
        else if (t.rest.has(w)) score += weight(w) * .35;
      });
      return { t, cover: score / total, score: score / total + .12 * score / Math.sqrt(t.main.size) + (t.lead || (t.id ? .15 : 0)) };
    }).filter(h => h.cover > .3).sort((a, b) => b.score - a.score);
    const best = hits.findIndex(h => h.cover >= .55);
    if (best > 0) hits.unshift(...hits.splice(best, 1));
    return { hits: hits.map(h => h.t), sure: best >= 0 };
  }

  // "What is VS1?" or "H colour": explained with the same words as the diamond guide.
  function gradeAsked(text) {
    const clarity = text.match(/\b(fl|if|vvs[12]?|vs[12]?|si[12]?|i[123])\b/i);
    const colour = text.match(/\b(?:colou?r|grade)\s+([d-m])\b/i) || text.match(/\b([d-hj-m])\s+(?:colou?r|grade)\b/i) || text.match(/\b(i)\s+colou?r\b/i);
    const real = clarity && !(/^if$/i.test(clarity[0]) && clarity[0] !== "IF") && !(/^vs$/i.test(clarity[0]) && /lab|natural/i.test(text));
    if (!real && !colour) return null;
    const g = (real ? clarity[1] : colour[1]).toUpperCase();
    const group = real ? { F: 0, V: 1, S: 2, I: g === "IF" ? 0 : 3 }[g[0]] : "DEF".includes(g) ? 0 : "GHIJ".includes(g) ? 1 : 2;
    const pick = $$(`#grader input[name=${real ? "clarity" : "colour"}]`)[group];
    return {
      q: `${g} ${real ? "clarity" : "colour"}`,
      a: `${$("b", pick.parentElement).textContent}. ${pick.dataset.note}`,
      acts: [{ t: "See it on the diamond", run: () => { pick.click(); leave("#grader"); } }], more: ["grades", "Do you provide certification?"]
    };
  }


  /* ============ 4 VIEWS ============ */

  const heading = text => el("h2", { tabindex: "-1" }, text);
  const row = (title, note, run) => el("button", { type: "button", class: "c-row", onclick: run }, el("span", {}, el("b", {}, title), note ? el("small", {}, note) : null), el("span", { class: "c-go", html: icon("arrow") }));

  const tile = (photo, title, note, run, on) => el("button", { type: "button", onclick: run, "aria-pressed": on == null ? null : String(on) },
    el("img", { src: `assets/images/posters/${photo}.jpg`, alt: "", loading: "lazy" }), el("b", {}, title, note ? el("small", {}, note) : null));
  const way = (symbol, title, note, href) => el("a", { class: "c-row c-way", href, ...(href.startsWith("tel") ? {} : { target: "_blank", rel: "noopener noreferrer" }) },
    el("span", { class: "c-mark", html: icon(symbol) }), el("span", {}, el("b", {}, title), el("small", {}, note)), el("span", { class: "c-go", html: icon("arrow") }));

  function action(a, i) {
    const style = `btn ${i ? "c-line" : "btn-dark"}`;
    const href = a.wa ? wa(a.wa) : a.href;
    if (href) return el("a", { class: style, href, ...(href.startsWith("tel") ? {} : { target: "_blank", rel: "noopener noreferrer" }), html: (a.wa ? icon("wa") : "") + a.t });
    return el("button", { type: "button", class: style, onclick: a.run || (() => a.go ? leave(a.go) : show(a.view)) }, a.t);
  }
  const actions = list => list && list.length ? el("div", { class: "c-acts" }, ...list.map(action)) : null;

  const suggest = (title, refs) => {
    const list = (refs || []).map(find).filter(Boolean).slice(0, 3);
    return list.length ? el("div", { class: "c-more" }, el("h3", {}, title), ...list.map(t => row(t.q, "", () => open(t)))) : null;
  };

  // Tapping a photo opens the design viewer on top; closing it returns here.
  const photos = key => el("div", { class: "c-photos" }, ...POSTERS[key].map((id, i) =>
    el("button", { type: "button", "aria-label": `View design ${i + 1}`, onclick: () => {
      history.replaceState(null, "", location.pathname + location.search);
      location.hash = id;
    } }, el("img", { src: `assets/images/posters/${id}.jpg`, alt: "", loading: "lazy" }))));
  const seeAll = key => ({ t: `See all ${key}`, run: () => $(`[data-open=${key}]`).click() });

  const VIEWS = {
    home: () => [
      el("div", { class: "c-welcome" }, window.gehneFestival ? el("p", { class: "c-fest" }, window.gehneFestival.chat) : null, heading("How may we help you?")),
      el("div", { class: "c-cols" },
        tile("ring-58", "Design your piece", "Four quick questions", () => { chosen.clear(); show("guide"); }),
        tile("necklace-06", "See our designs", "", () => show("designs")),
        tile("ring-69", "My ring size", "", () => show("size"))),
      suggest("Popular questions", ["price", "delivery", "Are lab-grown diamonds real?"]),
      row("Talk to us or visit", "", () => show("contact"))
    ],
    contact: () => [
      heading("Talk to us"),
      el("p", {}, "Choose whatever suits you best."),
      way("wa", "Message on WhatsApp", "Send pictures and ideas", wa("Hello Gehne by Jippy! I have a question.")),
      way("phone", "Call us", "+91 77105 51617", "tel:+917710551617"),
      way("video", "Arrange a video call", "Talk through your design face to face", wa("Hello Gehne by Jippy! I would like to arrange a video call about my design. A good time for me is:")),
      way("pin", "Visit us", $(".contact-visit address").textContent, $(".visit-text a").href),
      el("p", { class: "c-fine" }, "Coming to see us? Please message first, so someone is ready to help you.")
    ],
    designs: () => [
      heading("What would you like to see?"),
      el("div", { class: "c-cols" }, ...Object.keys(POSTERS).map(key => tile(POSTERS[key][0], key[0].toUpperCase() + key.slice(1), "", () => open(find(key)))))
    ],
    guide: () => guide(0),
    size: () => ringSize()
  };

  function answer(t) {
    if (t.collection) return [
      heading(t.collection[0].toUpperCase() + t.collection.slice(1)), el("p", {}, "A few favourites. Tap one to see it move, or ask us to make it your own."),
      photos(t.collection), actions([seeAll(t.collection), { t: "Design my own", view: "guide" }])
    ];
    const text = t.person ? "Our website doesn't cover this yet, and we would rather not guess. The team can answer you directly." : typeof t.a === "function" ? t.a() : t.a;
    return [
      heading(t.q),
      t.html ? el("p", { html: t.html }) : text ? el("p", {}, text) : null,
      t.list ? el("ol", { class: "c-steps" }, ...t.list().map(([h, p]) => el("li", {}, el("b", {}, h), el("span", {}, p)))) : null,
      actions(t.person ? [{ t: "Ask the team", wa: `Hello Gehne by Jippy! ${t.asked || t.q}` }] : t.acts || [{ t: "Ask more on WhatsApp", wa: `Hello Gehne by Jippy! I have a question: ${t.q}` }]),
      suggest(t.person ? "We can also help with" : "You may also like to know", t.more || ["price", "delivery", "steps"])
    ];
  }

  function unsure(text, hits) {
    return [
      heading("Let us ask the team"),
      el("p", {}, `We don't have a ready answer for “${text}”. Send it to us on WhatsApp and a person will reply.`),
      actions([{ t: "Send my question", wa: `Hello Gehne by Jippy! ${text}` }]),
      suggest(hits.length ? "Or did you mean" : "We can help with", hits.length ? hits.map(t => t.q) : ["price", "delivery", "size"])
    ];
  }

  function ask(text) {
    const clean = text.trim().replace(/\s+/g, " ");
    if (!clean) return;
    if (/^(hi+|hey+|hello+|namaste|namaskar|sat sri akal|good (morning|afternoon|evening))\b[\s!.,]*$/i.test(clean)) return go(() => [heading("Hello, and welcome"), el("p", {}, "It is lovely to have you here. What can we help you with today?"), suggest("People often ask", ["guide", "price", "size"])]);
    if (/^(ok(ay)?|thanks?|thank you|thx|shukriya|dhanyavaad|great|nice|perfect|bye)\b[\s!.,a-z]{0,12}$/i.test(clean)) return go(() => [heading("You're very welcome"), el("p", {}, "We are here whenever you need us."), actions([{ t: "See our designs", view: "designs" }])]);
    if (/^(who|what) (are|r) (you|u)\b/i.test(clean)) return open(find("about"));
    const grade = gradeAsked(clean);
    if (grade) return open(grade);
    const { hits, sure } = search(clean);
    if (sure) open(hits[0].person ? { ...hits[0], asked: clean } : hits[0]);
    else go(() => unsure(clean, hits));
  }


  /* ============ 5 GUIDED DESIGN ============ */

  // Uses the same choices as the design studio on the page, so both always agree.
  const STEPS = [["piece", "What would you love to create?", "Piece"], ["metal", "Which gold do you prefer?", "Gold"], ["stone", "Which diamonds?", "Diamonds"], ["occasion", "What is it for?", "Occasion"]];
  const LIKE = [[/ring|solitaire/i, "rings"], [/necklace|chain|mangalsutra/i, "necklaces"], [/earring/i, "earrings"], [/bangle|kada|bracelet/i, "bangles"], [/pendant/i, "pendants"]];
  const PHOTO = { Ring: "ring-74", Necklace: "necklace-02", Earring: "earring-03", Bangles: "bangle-01", Pendant: "necklace-04" };
  const STONE = { "Natural diamonds": "Rare by nature, formed beneath the earth", "Lab-grown diamonds": "Real diamonds, for 30–50% less", "Help me choose": "Our team will talk you through both" };
  const chosen = new Set();
  const radios = name => $$(`#builder input[name=${name}]`);
  const labelOf = r => ($("b", r.parentElement) || $("span", r.parentElement)).textContent;
  const SIZE = /Ring size: (\d+) \(Indian\)/;

  // `once` is set when one answer is being changed: picking returns straight to the summary.
  function guide(step, once) {
    const [name, title] = STEPS[step];
    const on = r => chosen.has(name) && r.checked;
    const pick = r => () => {
      r.click();
      chosen.add(name);
      if (once) { trail.pop(); render(); } else go(() => step + 1 < STEPS.length ? guide(step + 1) : brief());
    };
    const chips = list => el("div", { class: "c-picks" }, ...list.map(r => el("button", { type: "button", "aria-pressed": String(on(r)), onclick: pick(r) }, labelOf(r))));
    const all = radios(name);
    let choices;
    if (name === "piece") {
      const main = Object.keys(PHOTO).map(k => all.find(r => labelOf(r) === k)).filter(Boolean);
      choices = [el("div", { class: "c-cols" }, ...main.map(r => tile(PHOTO[labelOf(r)], labelOf(r), "", pick(r), on(r)))),
        el("div", { class: "c-more" }, el("h3", {}, "Something else"), chips(all.filter(r => !main.includes(r))))];
    } else if (name === "occasion") choices = [chips(all)];
    else choices = [el("div", { class: "c-opts" }, ...all.map(r => {
      const photo = $("img", r.parentElement), note = $("small", r.parentElement);
      return el("button", { type: "button", "aria-pressed": String(on(r)), onclick: pick(r) },
        photo ? el("img", { src: photo.getAttribute("src"), alt: "" }) : null,
        el("span", {}, el("b", {}, labelOf(r)), el("small", {}, note ? note.textContent : STONE[labelOf(r)] || "")));
    }))];
    return [
      once ? null : el("div", { class: "c-bar", role: "img", "aria-label": `Question ${step + 1} of ${STEPS.length}` }, ...STEPS.map((_, i) => el("i", { class: i <= step ? "on" : null }))),
      heading(title), ...choices
    ];
  }

  function brief() {
    const piece = $("#builder input[name=piece]:checked").value;
    const like = (LIKE.find(([r]) => r.test(piece === "Earrings" ? "earring" : piece.replace(/earring/i, ""))) || [])[1];
    const ring = /ring$|solitaire/i.test(piece) && piece !== "Earrings", size = ($("#note").value.match(SIZE) || [])[1];
    const line = (label, value, verb, run) => el("div", {}, el("dt", {}, label), el("dd", {}, value), el("button", { type: "button", "aria-label": `${verb} ${label.toLowerCase()}`, onclick: run }, verb));
    return [
      heading("Your design is ready"),
      el("p", { class: "c-brief" }, $("#brief").textContent),
      el("dl", { class: "c-sum" },
        ...STEPS.map(([name, , label], i) => line(label, labelOf(radios(name).find(r => r.checked)), "Change", () => go(() => guide(i, true)))),
        ring ? line("Ring size", size || "Not added yet", size ? "Change" : "Add", () => show("size")) : null),
      el("div", { class: "c-acts c-wide" }, el("a", { class: "btn btn-dark", href: $("#brief-send").href, target: "_blank", rel: "noopener noreferrer", html: icon("wa") + "Send to our team" })),
      el("p", { class: "c-fine" }, "Opens WhatsApp with your design written out. You can add photos there before you send it."),
      like ? el("div", { class: "c-more" }, el("h3", {}, "For inspiration"), photos(like)) : null
    ];
  }


  /* ============ 6 RING SIZE ============ */

  // Indian ring sizes: the inside circumference in millimetres, minus 40.
  function ringSize() {
    const ways = {
      finger: { t: "My finger", how: "Wrap a thin strip of paper around your finger, mark where it meets, and measure that length in millimetres.", min: 44, max: 70, step: .5, at: 54, mm: v => v, unit: "around" },
      ring: { t: "A ring I own", how: "Measure straight across the inside of a ring that fits you, from edge to edge, in millimetres.", min: 14, max: 22.2, step: .1, at: 17.2, mm: v => v * Math.PI, unit: "across" }
    };
    let way = "finger", size = 0;
    const how = el("p"), out = el("output", { class: "c-size", for: "c-range" }), read = el("b"), range = el("input", { type: "range", id: "c-range", "aria-label": "Measurement in millimetres" });
    const nudge = (d, label, sign) => el("button", { type: "button", class: "c-nudge", "aria-label": label, onclick: () => { range.value = Number(range.value) + d * Number(range.step); update(); } }, sign);
    const tabs = Object.entries(ways).map(([k, w]) => el("button", { type: "button", "aria-pressed": String(k === way), onclick: () => set(k) }, w.t));
    function update() {
      const v = Number(range.value);
      size = Math.min(30, Math.max(4, Math.round(ways[way].mm(v) - 40)));
      out.textContent = size;
      read.textContent = `${v.toFixed(1)} mm ${ways[way].unit}`;
      range.setAttribute("aria-valuetext", `${v.toFixed(1)} millimetres, Indian ring size ${size}`);
    }
    function set(k) {
      way = k;
      const w = ways[k];
      Object.assign(range, { min: w.min, max: w.max, step: w.step });
      range.value = w.at;
      how.textContent = w.how;
      tabs.forEach((t, i) => t.setAttribute("aria-pressed", String(Object.keys(ways)[i] === k)));
      update();
    }
    range.addEventListener("input", update);
    set("finger");
    return [
      heading("Find your ring size"),
      el("div", { class: "c-tabs", role: "group", "aria-label": "What will you measure?" }, ...tabs), how,
      el("div", { class: "c-dial" }, el("span", {}, "Indian ring size"), out, read, el("div", {}, nudge(-1, "Smaller", "−"), range, nudge(1, "Larger", "+"))),
      actions([{ t: "Save this size", run: () => {
        const note = $("#note"), line = `Ring size: ${size} (Indian)`;
        note.value = SIZE.test(note.value) ? note.value.replace(SIZE, line) : [note.value.trim(), line].filter(Boolean).join("\n");
        note.dispatchEvent(new Event("input", { bubbles: true }));
        if (chosen.size === STEPS.length) { trail.pop(); return trail.push(brief) && render(); }
        const saved = size;
        go(() => [heading(`Size ${saved} is saved`), el("p", {}, "It will be included when you send us your design."),
          actions([{ t: "Design my ring", run: () => { radios("piece").find(r => labelOf(r) === "Ring").click(); chosen.add("piece"); go(() => guide(1)); } }, { t: "Ask about this size", wa: `Hello Gehne by Jippy! My Indian ring size is ${saved}. I would like to ask about a ring.` }])]);
      } }]),
      el("p", { class: "c-fine" }, "Measure in the evening, when fingers are at their largest. This is a guide, so we will confirm the size with you before we make your ring.")
    ];
  }


  /* ============ 7 PANEL ============ */

  let trail = [];

  function render(focus = true) {
    body.replaceChildren(...trail[trail.length - 1]().filter(Boolean));
    body.scrollTop = 0;
    body.classList.remove("in");
    void body.offsetWidth; // restarts the entrance
    body.classList.add("in");
    back.hidden = home.hidden = trail.length < 2;
    if (focus) $("h2", body).focus({ preventScroll: true });
  }
  function go(view) { trail.push(view); input.value = ""; render(); }
  const show = name => go(VIEWS[name]);
  const open = t => t.view ? show(t.view) : go(() => answer(t));

  // Close the panel and move to a part of the page.
  function leave(hash) {
    panel.close();
    $(hash).scrollIntoView();
  }

  $$("[data-concierge]").forEach(b => b.addEventListener("click", () => {
    if (!trail.length) trail = [VIEWS.home];
    render(false);
    panel.showModal();
    $("h2", body).focus({ preventScroll: true });
  }));
  back.addEventListener("click", () => {
    if (input.value) input.value = ""; // was typing: return to the view underneath
    else trail.pop();
    render();
  });
  home.addEventListener("click", () => { trail = [VIEWS.home]; input.value = ""; render(); });
  form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });

  // Matching questions appear while typing.
  input.addEventListener("input", () => {
    const text = input.value;
    if (text.trim().length < 2) return render(false);
    const { hits } = search(text, true);
    body.classList.remove("in");
    body.replaceChildren(
      el("h2", { class: "c-small", tabindex: "-1" }, hits.length ? "Is this your question?" : "Press enter to ask"),
      ...hits.slice(0, 5).map(t => row(t.q, "", () => t.person ? open({ ...t, asked: t.q }) : open(t))));
    back.hidden = false;
  });

  // Keeps the question box above the on-screen keyboard.
  const view = window.visualViewport;
  if (view) ["resize", "scroll"].forEach(e => view.addEventListener(e, () => {
    if (!panel.open) return;
    panel.style.setProperty("--h", `${view.height}px`);
    panel.style.setProperty("--y", `${view.offsetTop}px`);
  }));

  panel.addEventListener("click", e => {
    if (e.target === panel) return panel.close();
    const link = e.target.closest("a[href^='#']");
    if (link) { e.preventDefault(); leave(link.hash); }
  });
})();
