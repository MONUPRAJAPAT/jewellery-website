/* =========================================================
   GEHNE BY JIPPY — FESTIVAL GREETINGS
   Around each festival a greeting card opens the home page films,
   and the chat welcomes visitors with the same greeting.
   It goes by the date on the visitor's own phone or computer.

   Preview any card:  index.html?festival=diwali
   (christmas, lohri, holi, baisakhi, akshaya, teeyan, rakhi,
    navratri, karva, diwali, gurpurab). ?festival=off hides it.
   Try a date:        index.html?date=2027-10-20
========================================================= */
(() => {
  "use strict";

  // Festival days, checked against Drik Panchang (New Delhi) and a second calendar.
  // Add the next year before the last one here runs out; nothing breaks if it does,
  // those cards simply stop appearing (Christmas and New Year never need a date).
  const DATES = {
    2027: { lohri: "2027-01-14", sankranti: "2027-01-15", holi: "2027-03-22", baisakhi: "2027-04-14", akshaya: "2027-05-09", teej: "2027-08-04", rakhi: "2027-08-17",
            navratri: "2027-09-30", dussehra: "2027-10-09", karva: "2027-10-18", dhanteras: "2027-10-27", diwali: "2027-10-29", bhaidooj: "2027-10-31", gurpurab: "2027-11-14" },
    2028: { lohri: "2028-01-14", sankranti: "2028-01-15", holi: "2028-03-11", baisakhi: "2028-04-13", akshaya: "2028-04-27", teej: "2028-07-24", rakhi: "2028-08-05",
            navratri: "2028-09-19", dussehra: "2028-09-27", karva: "2028-10-07", dhanteras: "2028-10-15", diwali: "2028-10-17", bhaidooj: "2028-10-19", gurpurab: "2028-11-02" },
    2029: { lohri: "2029-01-13", sankranti: "2029-01-14", holi: "2029-03-01", baisakhi: "2029-04-14", akshaya: "2029-05-16", teej: "2029-08-12", rakhi: "2029-08-23",
            navratri: "2029-10-08", dussehra: "2029-10-16", karva: "2029-10-26", dhanteras: "2029-11-04", diwali: "2029-11-05", bhaidooj: "2029-11-07", gurpurab: "2029-11-21" },
    2030: { lohri: "2030-01-13", sankranti: "2030-01-14", holi: "2030-03-20", baisakhi: "2030-04-14", akshaya: "2030-05-05", teej: "2030-08-02", rakhi: "2030-08-13",
            navratri: "2030-09-28", dussehra: "2030-10-06", karva: "2030-10-15", dhanteras: "2030-10-24", diwali: "2030-10-26", bhaidooj: "2030-10-28", gurpurab: "2030-11-10" }
  };

  // How long each card shows: [days before, days after]. `from` and `to` name the days above.
  const FESTIVALS = [
    { key: "christmas", over: "Christmas · New Year", title: "Merry Christmas & a joyful New Year",
      line: "May your season sparkle with love, light and beautiful beginnings.", chat: "Merry Christmas & a joyful New Year" },
    { key: "lohri", from: "lohri", to: "sankranti", days: [7, 1], over: "Lohri · Maghi · Makar Sankranti",
      title: "Lohri diyan lakh lakh vadhaiyan", line: "May the bonfire bring warmth, sweetness and a golden new season.", chat: "Happy Lohri, Maghi & Makar Sankranti" },
    { key: "holi", from: "holi", days: [5, 2], over: "Holi · Hola Mohalla", title: "Happy Holi",
      line: "Wishing you a festival as bright as every gem in the spectrum.", chat: "Happy Holi & Hola Mohalla" },
    { key: "baisakhi", from: "baisakhi", days: [7, 1], over: "Baisakhi", title: "Baisakhi diyan lakh lakh vadhaiyan",
      line: "Here's to a golden harvest and a year of plenty.", chat: "Baisakhi diyan lakh lakh vadhaiyan" },
    { key: "akshaya", from: "akshaya", days: [7, 1], over: "Akshaya Tritiya", title: "Shubh Akshaya Tritiya",
      line: "Akshaya means never-ending. May your joy and prosperity be the same.", chat: "Wishing you an auspicious Akshaya Tritiya" },
    { key: "teeyan", from: "teej", days: [7, 1], over: "Teeyan", title: "Teeyan diyan vadhaiyan",
      line: "Swings, songs and the first rains of Sawan.", chat: "Teeyan diyan vadhaiyan" },
    { key: "rakhi", from: "rakhi", days: [14, 1], over: "Raksha Bandhan", title: "Happy Raksha Bandhan",
      line: "Celebrating a bond more precious than gold.", chat: "Happy Raksha Bandhan" },
    { key: "navratri", from: "navratri", to: "dussehra", days: [0, 1], over: "Navratri · Dussehra", title: "Happy Navratri & Dussehra",
      line: "Nine nights of devotion, and the victory of light.", chat: "Happy Navratri & Dussehra" },
    { key: "karva", from: "karva", days: [14, 1], over: "Karva Chauth", title: "Happy Karva Chauth",
      line: "For the moon you wait for, and the love it stands for.", chat: "Happy Karva Chauth" },
    { key: "diwali", from: "dhanteras", to: "bhaidooj", days: [21, 1], over: "Dhanteras · Diwali · Bandi Chhor Divas",
      title: "Wishing you a radiant Diwali", line: "May every lamp in your home shine as bright as a diamond.", chat: "Wishing you a radiant Diwali" },
    { key: "gurpurab", from: "gurpurab", days: [5, 1], over: "Gurpurab", title: "Gurpurab diyan lakh lakh vadhaiyan",
      line: "Celebrating the Prakash Purab of Sri Guru Nanak Dev Ji.", chat: "Gurpurab diyan lakh lakh vadhaiyan" }
  ];


  /* ---------- Which festival is on today ---------- */

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const shift = (day, n) => { const d = new Date(day + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };

  function windowOf(f, year) {
    if (f.key === "christmas") return [`${year}-12-20`, `${year + 1}-01-02`];
    const d = DATES[year];
    if (!d || !d[f.from]) return null;
    return [shift(d[f.from], -f.days[0]), shift(d[f.to || f.from], f.days[1])];
  }

  function festivalOn(today) {
    const year = +today.slice(0, 4);
    let best = null;
    for (const f of FESTIVALS) for (const y of [year - 1, year]) {
      const w = windowOf(f, y);
      // When two overlap (Navratri, Karva Chauth, Diwali), the one that ends first is shown.
      if (w && w[0] <= today && today <= w[1] && (!best || w[1] < best.end)) best = { f, end: w[1] };
    }
    return best && best.f;
  }

  const ask = new URLSearchParams(location.search);
  const pick = ask.get("festival");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(ask.get("date") || "") ? ask.get("date") : iso(new Date());
  const fest = pick === "off" ? null : FESTIVALS.find(f => f.key === pick) || festivalOn(date);
  window.gehneFestival = fest ? { key: fest.key, chat: fest.chat } : null;

  const hero = document.querySelector("[data-hero]");
  if (!fest || !hero) return;


  /* ---------- Drawing helpers: every piece is drawn in fine gold line ---------- */

  const n = v => +v.toFixed(1);
  const pt = p => `${n(p[0])} ${n(p[1])}`;
  const poly = ps => "M" + ps.map(pt).join("L") + "Z";
  const seg = (a, b) => `M${pt(a)}L${pt(b)}`;
  const turn = (p, c, deg) => {
    const r = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
  };
  const TAU = Math.PI * 2;

  // Outlines of cut stones seen from above; s runs once round the edge from 0 to 1.
  const round = (cx, cy, r) => s => [cx + r * Math.sin(TAU * s), cy - r * Math.cos(TAU * s)];
  const oval = (cx, cy, rx, ry, rot = 0) => s => turn([cx + rx * Math.sin(TAU * s), cy - ry * Math.cos(TAU * s)], [cx, cy], rot);
  const marquise = (cx, cy, w, h, rot = 0) => s => {
    const right = s < .5, u = right ? -1 + 4 * s : 1 - 4 * (s - .5), x = w / 2 * (1 - u * u);
    return turn([cx + (right ? x : -x), cy + u * h / 2], [cx, cy], rot);
  };
  const pear = (cx, cy, w, h, rot = 0) => s => { // point at the top
    const right = s < .5, u = right ? -1 + 4 * s : 1 - 4 * (s - .5);
    const x = w / 2 * (1 + u) * Math.sqrt(Math.max(0, (1 - u) / 2)) / .7698;
    return turn([cx + (right ? x : -x), cy + u * h / 2], [cx, cy], rot);
  };

  // A brilliant: girdle, table and the star facets between them.
  function stone(edge, centre, k = 8, table = .5) {
    const at = s => edge(((s % 1) + 1) % 1);
    const inner = s => { const p = at(s); return [centre[0] + (p[0] - centre[0]) * table, centre[1] + (p[1] - centre[1]) * table]; };
    const tab = Array.from({ length: k }, (_, i) => inner((i + .5) / k));
    let star = "";
    for (let i = 0; i < k; i++) star += seg(at(i / k), tab[i]) + seg(tab[i], at((i + 1) / k));
    return { edge: poly(Array.from({ length: 72 }, (_, i) => at(i / 72))), cuts: poly(tab) + star };
  }

  // Emerald cut: an octagon with stepped facets.
  function stepCut(cx, cy, w, h, rot) {
    const ring = f => { const a = w / 2 * f, b = h / 2 * f, c = Math.min(a, b) * .32;
      return [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]
        .map(p => turn([cx + p[0], cy + p[1]], [cx, cy], rot)); };
    const o = ring(1), m = ring(.74), t = ring(.48);
    return { edge: poly(o), cuts: poly(m) + poly(t) + o.map((p, i) => seg(p, t[i])).join("") };
  }

  // A diamond seen from the side, as in the logo.
  function profile(cx, cy, w, h) {
    const g = h * .3, L = [cx - w / 2, cy], R = [cx + w / 2, cy], tl = [cx - w * .28, cy - g], tr = [cx + w * .28, cy - g], tip = [cx, cy + h * .7];
    const m1 = [cx - w * .14, cy], m2 = [cx + w * .14, cy];
    return { edge: poly([tl, tr, R, tip, L]), cuts: seg(L, R) + seg(tl, m1) + seg(m1, [cx, cy - g]) + seg([cx, cy - g], m2) + seg(m2, tr) +
      seg(m1, tip) + seg(m2, tip) + seg([cx - w * .38, cy], tip) + seg([cx + w * .38, cy], tip) };
  }

  const shape = (edge, k = 30) => poly(Array.from({ length: k }, (_, i) => edge(i / k)));
  const spark = (x, y, r) => `M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}Z`;
  const circle = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;
  const dots = list => list.map(([x, y, r = 1.4]) => circle(x, y, r)).join("");

  // `d` is when a line starts drawing, `t` how long it takes (seconds).
  const draw = (d, delay = 0, t = 1.6, w) => `<path class="draw" pathLength="1" d="${d}" style="--d:${delay}s;--t:${t}s"${w ? ` stroke-width="${w}"` : ""}/>`;
  const tint = (d, colour, o = .42) => `<path class="tint" d="${d}" fill="${colour}" fill-opacity="${o}" stroke="none"/>`;
  const gold = d => `<path class="tint" d="${d}" fill="url(#fest-gold)" stroke="none"/>`;
  const glow = (x, y, r) => `<circle class="glow" cx="${x}" cy="${y}" r="${r}" fill="url(#fest-glow)" stroke="none"/>`;
  const glint = (x, y, r) => `<path class="glint" d="${spark(x, y, r)}" fill="#fff6e6" stroke="none"/>`;
  const gem = (s, delay, colour, o) => (colour ? tint(s.edge, colour, o) : "") + draw(s.edge, delay, 1.2) + draw(s.cuts, delay + .5, 1.2, 1);


  /* ---------- One drawing for each festival ---------- */

  const ART = {
    // A diya whose flame is a pear-cut diamond.
    diwali() {
      const flame = stone(pear(100, 72, 34, 58), [100, 78], 8, .48);
      const beads = Array.from({ length: 7 }, (_, i) => { const x = 64 + i * 12, t = (x - 100) / 52; return [x, 140 - 7 * t * t]; });
      return glow(100, 74, 64) +
        tint(flame.edge, "#ffcf7a", .22) + draw(flame.edge, .1, 1.3) + draw(flame.cuts, .7, 1.2, 1) +
        draw("M100 101L100 109", .9, .5) +
        draw("M48 112C48 104 74 101 100 101C126 101 152 104 152 112C152 120 126 123 100 123C74 123 48 120 48 112Z", .3, 1.4) +
        draw("M48 113C51 142 76 157 100 157C124 157 149 142 152 113", .6, 1.4) +
        draw("M84 157L80 167L120 167L116 157", 1.1, .8) + gold(dots(beads)) +
        draw(spark(60, 56, 6) + spark(142, 48, 4.5) + spark(150, 86, 3), 1.4, .9, 1.1) + glint(110, 58, 6);
    },
    // A wreath of diamonds, with a bow, and a star for the New Year.
    christmas() {
      let out = glow(100, 96, 70);
      for (let k = 0; k < 16; k++) {
        if (k === 8) continue;
        const a = k / 16 * TAU, x = 100 + 54 * Math.sin(a), y = 98 - 54 * Math.cos(a), big = k % 2 === 0;
        out += gem(stone(round(x, y, big ? 9 : 5.5), [x, y], big ? 8 : 6, .5), .1 + k * .05, "#fff4e2", .08);
      }
      return out +
        draw("M100 152C88 140 72 143 77 154C81 163 94 158 100 152C106 158 119 163 123 154C128 143 112 140 100 152Z", 1, 1.2) +
        draw("M97 155L88 176M103 155L113 174", 1.4, .7) + gem(stone(round(100, 152, 4), [100, 152], 6), 1.3) +
        draw(spark(100, 24, 9), 1.6, .8, 1.2) + draw(spark(150, 30, 3.5) + spark(52, 36, 3), 1.8, .6, 1) + glint(100, 24, 7);
    },
    // A Lohri fire of marquise-cut flames, sparks rising, and a kite for Maghi.
    lohri() {
      const capsule = (a, b, r) => {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ox = -Math.sin(ang) * r, oy = Math.cos(ang) * r;
        return `M${pt([a[0] + ox, a[1] + oy])}L${pt([b[0] + ox, b[1] + oy])}A${r} ${r} 0 0 0 ${pt([b[0] - ox, b[1] - oy])}L${pt([a[0] - ox, a[1] - oy])}A${r} ${r} 0 0 0 ${pt([a[0] + ox, a[1] + oy])}Z`;
      };
      const mid = stone(marquise(96, 100, 30, 72), [96, 100], 8, .45);
      const left = stone(marquise(74, 116, 19, 44, -24), [74, 116], 6, .45);
      const right = stone(marquise(118, 116, 19, 44, 24), [118, 116], 6, .45);
      return glow(96, 112, 66) +
        draw(capsule([56, 162], [138, 136], 5) + capsule([56, 136], [138, 162], 5), .1, 1.3) +
        tint(mid.edge, "#f2a24e", .24) + tint(left.edge, "#e8743b", .2) + tint(right.edge, "#e8743b", .2) +
        draw(mid.edge, .4, 1.3) + draw(left.edge + right.edge, .6, 1.2) + draw(mid.cuts + left.cuts + right.cuts, 1, 1.1, .9) +
        draw(spark(98, 46, 4.5) + spark(80, 58, 3) + spark(114, 52, 3.5) + spark(70, 78, 2.2), 1.5, .8, 1) +
        draw("M160 26L174 44L160 66L146 44Z", .8, 1) + draw("M160 26L160 66M146 44L174 44", 1.2, .6, .9) +
        draw("M160 66C154 78 168 84 162 96C157 104 166 110 164 118", 1.4, .9, 1) +
        draw(shape(marquise(158, 82, 4, 9, 70)) + shape(marquise(165, 102, 4, 9, -60)), 1.8, .5, 1) + glint(104, 74, 5.5);
    },
    // Gemstones in Holi colours, with a dusting of colour around them.
    holi() {
      const ruby = stone(round(76, 84, 22), [76, 84], 8);
      const emerald = stepCut(128, 78, 34, 44, 14);
      const sapphire = stone(pear(128, 134, 28, 44, -28), [126, 138], 8, .48);
      const citrine = stone(oval(74, 140, 17, 22, 20), [74, 140], 8);
      const pink = stone(round(103, 110, 8), [103, 110], 6);
      const dust = [[48, 60, "#c4234f"], [104, 50, "#e0559a"], [158, 56, "#1f8a5b"], [162, 112, "#2f56c4"], [150, 162, "#8b4fc8"],
        [100, 168, "#e8b630"], [46, 118, "#e8b630"], [56, 170, "#e0559a"], [100, 82, "#8b4fc8"], [170, 84, "#e8b630"]];
      return glow(100, 108, 72) +
        dust.map(([x, y, c], i) => tint(dots([[x, y, 2.2], [x + 6, y - 4, 1.3], [x - 5, y + 5, 1.1], [x + 3, y + 7, .9]]), c, .75 - i % 3 * .1)).join("") +
        gem(ruby, .1, "#c4234f", .5) + gem(emerald, .3, "#1f8a5b", .5) + gem(sapphire, .5, "#2f56c4", .5) +
        gem(citrine, .7, "#e8b630", .5) + gem(pink, .9, "#e0559a", .5) + glint(84, 72, 6) + glint(134, 66, 4);
    },
    // A sheaf of wheat whose grains are tiny marquise stones, tied with a gold band.
    baisakhi() {
      let stalks = "", grains = "";
      [-26, -13, 0, 13, 26].forEach(a => {
        const top = turn([100, 40], [100, 128], a), r = a * Math.PI / 180;
        stalks += seg([100, 128], top) + seg([100, 128], turn([100, 182], [100, 128], -a * .45));
        for (let j = 0; j < 5; j++) {
          const p = turn([100, 46 + j * 9], [100, 128], a);
          grains += shape(marquise(p[0] + 4.2 * Math.cos(r), p[1] + 4.2 * Math.sin(r), 5, 12, a + 32), 24);
          grains += shape(marquise(p[0] - 4.2 * Math.cos(r), p[1] - 4.2 * Math.sin(r), 5, 12, a - 32), 24);
        }
        grains += shape(marquise(top[0], top[1] - 2, 5, 12, a), 24);
        stalks += seg(turn([100, 34], [100, 128], a), turn([100, 22], [100, 128], a * 1.15));
      });
      return glow(100, 88, 66) + draw(stalks, .1, 1.3, 1.1) + gold(grains).replace('class="tint"', 'class="tint" fill-opacity=".3"') +
        draw(grains, .6, 1.6, .9) +
        draw("M86 124C86 118 114 118 114 124C114 130 86 130 86 124ZM86 128C86 134 114 134 114 128", 1.2, .8) +
        gem(stone(round(100, 133, 4.5), [100, 133], 6), 1.5) + draw(spark(150, 52, 4.5) + spark(48, 66, 3.5), 1.7, .6, 1) + glint(100, 133, 5);
    },
    // A gold coin with a diamond at its heart and a laurel round the rim.
    akshaya() {
      const ring = Array.from({ length: 40 }, (_, i) => [100 + 54.5 * Math.sin(i / 40 * TAU), 104 - 54.5 * Math.cos(i / 40 * TAU), 1.2]);
      const d = profile(100, 98, 54, 44);
      let laurel = "";
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
        const a = (180 + side * (40 + i * 18)) * Math.PI / 180, x = 100 + 41 * Math.sin(a), y = 104 - 41 * Math.cos(a);
        laurel += shape(marquise(x, y, 5, 12, (180 + side * (40 + i * 18)) + side * 70), 24);
      }
      return glow(100, 98, 70) + tint(circle(100, 104, 58), "#d8b072", .1) +
        draw(circle(100, 104, 58), .1, 1.4) + draw(circle(100, 104, 51), .4, 1.3, 1) + gold(dots(ring)) +
        tint(d.edge, "#fff4e2", .1) + draw(d.edge, .7, 1.1) + draw(d.cuts, 1.1, 1, .9) + draw(laurel, 1.2, 1, .9) +
        draw(spark(140, 66, 4) + spark(62, 72, 3), 1.6, .6, 1) + glint(116, 84, 6);
    },
    // A Teeyan swing on chains, hanging from a branch, with the first drops of Sawan.
    teeyan() {
      const leaf = (x, y, a) => { const m = marquise(x, y, 7, 18, a); return poly(Array.from({ length: 24 }, (_, s) => m(s / 24))) + seg(m(0), m(.5)); };
      const chain = (x1, y1, x2, y2) => {
        let d = "";
        for (let i = 0; i < 14; i++) {
          const t = (i + .5) / 14, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
          d += i % 2 ? circle(x, y, 2.4) : `M${n(x)} ${n(y - 4.4)}a2 4.4 0 1 0 0 8.8a2 4.4 0 1 0 0-8.8Z`;
        }
        return d;
      };
      const drops = [[40, 92], [160, 98], [32, 140], [170, 150]].map(([x, y]) => stone(pear(x, y, 9, 15), [x, y + 1], 6, .45));
      return glow(100, 110, 70) +
        draw("M20 42C64 28 124 28 182 46", .1, 1.3) +
        draw(leaf(42, 46, 210) + leaf(58, 30, 150) + leaf(98, 40, 190) + leaf(118, 24, 160) + leaf(152, 48, 200) + leaf(166, 32, 140), .5, 1.2, 1) +
        `<g class="sway">` + draw(chain(70, 36, 72, 140) + chain(130, 34, 128, 140), .8, 1.2, 1) +
        draw("M60 140L140 140L136 150L64 150Z", 1.3, .8) + gold(dots([[84, 145, 1.6], [100, 145, 1.8], [116, 145, 1.6]])) + `</g>` +
        drops.map((s, i) => gem(s, 1.4 + i * .1)).join("") + glint(100, 140, 5);
    },
    // A rakhi: a twisted thread with tassels and a jewelled rosette.
    rakhi() {
      const wave = phase => "M" + Array.from({ length: 81 }, (_, i) => { const x = 22 + i * 2; return pt([x, 108 + 2.6 * Math.sin(x / 4 + phase)]); }).join("L");
      const tassel = x => `M${x} 111L${x} 116` + [-6, -3, 0, 3, 6].map(o => `M${x} 116L${x + o} 132`).join("");
      let petals = "";
      for (let k = 0; k < 8; k++) {
        const a = k * 45, p = turn([100, 84], [100, 108], a);
        petals += shape(marquise(p[0], p[1], 11, 22, a), 30);
      }
      const ring = Array.from({ length: 8 }, (_, k) => turn([100, 69], [100, 108], k * 45 + 22.5));
      const heart = stone(round(100, 108, 11), [100, 108], 8);
      return glow(100, 104, 70) +
        draw(wave(0) + wave(Math.PI), .1, 1.6, 1.1) + draw(circle(20, 108, 3.2) + circle(180, 108, 3.2), .9, .4) +
        draw(tassel(20) + tassel(180), 1.1, .7, 1) +
        gold(petals).replace('class="tint"', 'class="tint" fill-opacity=".16"') + draw(petals, .4, 1.3) +
        gold(dots(ring.map(p => [p[0], p[1], 1.8]))) + gem(heart, .9, "#c4234f", .45) + glint(106, 101, 6);
    },
    // Navratna: nine gems, ruby at the centre, in a scalloped setting.
    navratri() {
      const colours = ["#fff4e2", "#f3ead8", "#e0603a", "#c8792c", "#2f56c4", "#b9a640", "#e8b630", "#1f8a5b"];
      let gems = "", scallop = "M";
      colours.forEach((c, k) => {
        const a = k * 45, p = turn([100, 56], [100, 100], a);
        const s = k === 1 ? { edge: circle(p[0], p[1], 9), cuts: `M${n(p[0] - 4)} ${n(p[1] - 3)}a5 5 0 0 1 6 -2` }
          : k % 2 ? stone(oval(p[0], p[1], 8, 11, a), p, 8) : stone(round(p[0], p[1], 10), p, 8);
        gems += gem(s, .5 + k * .08, c, k < 2 ? .14 : .5);
      });
      for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = 68 + 3 * Math.cos(a * 16); scallop += (i ? "L" : "") + pt([100 + r * Math.sin(a), 100 - r * Math.cos(a)]); }
      const pearls = Array.from({ length: 16 }, (_, i) => [100 + 75 * Math.sin((i + .5) / 16 * TAU), 100 - 75 * Math.cos((i + .5) / 16 * TAU), 1.7]);
      return glow(100, 100, 76) + draw(scallop + "Z", .1, 1.6) + draw(circle(100, 100, 62), .3, 1.4, .9) + gold(dots(pearls)) +
        gems + gem(stone(round(100, 100, 18), [100, 100], 8), .2, "#c4234f", .5) + glint(108, 90, 7);
    },
    // A crescent moon with a diamond drop hanging from it, among the stars.
    karva() {
      const R = 50, r = 44, c1 = [96, 94], c2 = [114, 80];
      const dx = c2[0] - c1[0], dy = c2[1] - c1[1], D = Math.hypot(dx, dy), a = (R * R - r * r + D * D) / (2 * D), h = Math.sqrt(R * R - a * a);
      const mx = c1[0] + a * dx / D, my = c1[1] + a * dy / D;
      const p1 = [mx + h * dy / D, my - h * dx / D], p2 = [mx - h * dy / D, my + h * dx / D];
      const moon = `M${pt(p1)}A${R} ${R} 0 1 0 ${pt(p2)}A${r} ${r} 0 0 1 ${pt(p1)}Z`;
      const low = p1[1] > p2[1] ? p1 : p2;
      const chain = dots(Array.from({ length: 5 }, (_, i) => [low[0], low[1] + 4 + i * 4, .9]));
      const drop = stone(pear(low[0], low[1] + 38, 16, 26), [low[0], low[1] + 40], 8, .48);
      return glow(96, 94, 66) + tint(moon, "#f3dcb0", .12) + draw(moon, .1, 1.6) + gold(chain) +
        gem(drop, 1, "#fff4e2", .1) +
        draw(spark(150, 50, 6) + spark(164, 98, 3.5) + spark(56, 34, 3) + spark(146, 146, 4), 1.4, .8, 1) + glint(low[0] + 4, low[1] + 32, 5);
    },
    // Gurpurab: no jewellery, only a soft, respectful light.
    gurpurab() {
      let rays = "";
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * TAU, r2 = i % 2 ? 50 : 66;
        rays += seg([100 + 24 * Math.sin(a), 100 - 24 * Math.cos(a)], [100 + r2 * Math.sin(a), 100 - r2 * Math.cos(a)]);
      }
      return glow(100, 100, 84) + `<circle class="glow" cx="100" cy="100" r="22" fill="url(#fest-glow)" stroke="none"/>` +
        draw(circle(100, 100, 13), .1, 1.2) + draw(rays, .5, 2, .8) + draw(circle(100, 100, 74), 1.2, 1.6, .7);
    }
  };


  /* ---------- The card ---------- */

  const card = document.createElement("div");
  card.className = "fest";
  card.dataset.fest = fest.key;
  card.innerHTML = `
    <i class="fest-frame" aria-hidden="true"></i>
    ${"<i class=fest-twinkle aria-hidden=true></i>".repeat(8)}
    <svg class="fest-art" viewBox="12 12 176 176" aria-hidden="true" fill="none" stroke="url(#fest-gold)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <linearGradient id="fest-gold" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="170" y2="180">
          <stop offset="0" stop-color="#fbe9c6"/><stop offset=".42" stop-color="#e0b878"/><stop offset=".72" stop-color="#b8853f"/><stop offset="1" stop-color="#f0d39d"/>
        </linearGradient>
        <radialGradient id="fest-glow"><stop offset="0" stop-color="#ffd58f" stop-opacity=".42"/><stop offset=".45" stop-color="#e9a25a" stop-opacity=".14"/><stop offset="1" stop-color="#e9a25a" stop-opacity="0"/></radialGradient>
      </defs>
      ${ART[fest.key]()}
    </svg>
    <p class="fest-over">${fest.over}</p>
    <p class="fest-title">${fest.title}</p>
    <p class="fest-line">${fest.line}</p>
    <svg class="fest-sign" role="img" aria-label="Gehne by Jippy"><use href="#logo-name"/></svg>`;
  hero.prepend(card);

  const bars = hero.querySelector(".hero-bars");
  const bar = document.createElement("button");
  bar.type = "button";
  bar.setAttribute("aria-label", `Show the ${fest.over.split(" · ")[0]} greeting`);
  bar.innerHTML = "<i></i>";
  bars.prepend(bar);

  // The card is there from the first moment, with no film showing through,
  // and it still draws itself in when the films start on it.
  const film = hero.querySelector("video.on");
  if (film) { film.style.transition = "none"; film.classList.remove("on"); }
  card.classList.add("now");
  void card.offsetWidth;
  requestAnimationFrame(() => { card.classList.remove("now"); if (film) film.style.transition = ""; });
})();
