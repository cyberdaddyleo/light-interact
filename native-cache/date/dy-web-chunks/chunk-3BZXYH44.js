(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadDetail) {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// chunk-3BZXYH44.js
var chunk_3BZXYH44_exports = {};
__export(chunk_3BZXYH44_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_3BZXYH44_exports);
var background = 0.26;
var effects = 0.63;
function adjust(b, f) {
  background = b / 100;
  effects = f / 100;
}
function createAudio(base) {
  const clips = {};
  let visible = false, waiting = false, playing = false, muted = false;
  function getClip(name) {
    if (!clips[name]) {
      const a = new __douyinInteractBridgeWin.Audio(base + name + ".mp3");
      a.loop = name === "bgm";
      a.volume = name === "bgm" ? background : effects;
      clips[name] = a;
    }
    return clips[name];
  }
  function start() {
    if (!background || !visible || playing || waiting || muted) return;
    try {
      const a = getClip("bgm");
      playing = true;
      const play = a.play();
      if (play && play.catch) play.catch(() => {
        playing = false;
        waiting = true;
      });
    } catch (e) {
      playing = false;
      waiting = true;
    }
  }
  function stop() {
    playing = false;
    waiting = false;
    for (const name in clips) {
      try {
        clips[name].pause();
      } catch (e) {
      }
    }
  }
  return {
    show(v) {
      visible = v;
      if (v) start();
      else stop();
    },
    mute(v) {
      muted = v;
      if (v) stop();
      else start();
    },
    retry() {
      if (waiting) {
        waiting = false;
        start();
      }
    },
    effect(name) {
      if (!effects || muted || !visible) return;
      try {
        const a = getClip(name);
        a.currentTime = 0;
        const play = a.play();
        if (play && play.catch) play.catch(() => {
        });
      } catch (e) {
      }
    }
  };
}
var audio = createAudio("assets/");
function mountEdition(edition, create, base) {
  const data = edition.profile.data;
  if (data) {
    data.title = edition.title;
    data.colors = edition.palette;
  }
  if (edition.key === "train") edition.profile.nodes.call[2] = edition.title;
  if (edition.key === "orbit") edition.profile.script[0][0] = edition.title;
  if (edition.key === "lantern") edition.profile.chapter.start[2] = edition.title;
  const mod = create(edition);
  const changed = base.title !== edition.title;
  const brand = edition.logoFile || !changed ? "" : edition.key === "lantern" ? "title" : "logo";
  const mods = edition.layers, areas = edition.hits, stamp = edition.sticker;
  const active = Object.keys(mods).length || Object.keys(areas).length;
  let begun = false;
  function paint2(u, feed, rec) {
    let idx = 0, pics = 0, block = 0, hit = 0, kind = "";
    const c = u.ctx, draw = { ...u };
    function part(tag, id, mark, x, y, args, fn) {
      const m = feed && mods[id];
      const d = m && (tag === "shape" ? !begun : tag === "image" ? m.original === mark : m.original === mark) ? m : null;
      if (rec) rec.layer(id, tag, mark, x, y, fn, args);
      if (d && d.hidden && !rec) return;
      if (d) {
        c.save();
        if (!rec) c.globalAlpha *= d.alpha / 100;
        const L = d.zoom / 100;
        c.translate(x + d.x, y + d.y);
        c.scale(L, L);
        c.translate(-x, -y);
        if (tag === "text") {
          if (d.copy != null) args[0] = d.copy;
          if (d.ink) args[4] = d.ink;
        }
      }
      u[fn].apply(u, args);
      if (d) c.restore();
    }
    function text(fn, args) {
      const s = String(args[0]);
      if (changed && s === base.title) args[0] = edition.title;
      if (feed && edition.action !== base.action && (s === base.action || edition.key === "recipe" && s.indexOf("\u67E5\u770B\u5168\u90E8 ") === 0)) args[0] = edition.action;
      kind = "text";
      part("text", "t" + ++idx, String(args[0]), args[1], args[2], args, fn);
    }
    draw.text = function(...args) {
      text("text", args);
    };
    draw.ink = function(...args) {
      text("ink", args);
    };
    function picture(fn, args) {
      if (args[0] === brand) {
        const n = edition.key === "lantern", h = edition.key === "link" ? 53 : 48;
        draw.ink(edition.title, args[1], args[2] - 2, h, n ? "#ffe8a4" : "#fff5dc", n ? "#511c12" : edition.key === "pet" ? "#72377d" : edition.key === "bloom" ? "#27523d" : "#8b3219", 8, 4, args[3] * 0.95, 900, "center", n ? "#401707" : "#571a10");
        return;
      }
      const photo = fn === "photo", name = args[0], fr = (photo ? args[7] : args[7]) || 0;
      if (!u.has(name) || args[3] <= 0 || (photo ? args[11] : args[6]) === 0) return;
      kind = "image";
      part("image", "p" + ++pics, name + ":" + fr, args[1] + (photo ? args[3] / 2 : 0), args[2] + (photo ? args[4] / 2 : 0), args, fn);
    }
    draw.img = function(...args) {
      picture("img", args);
    };
    draw.photo = function(...args) {
      picture("photo", args);
    };
    if (feed && (active || rec)) {
      for (const name of ["fill", "rect", "circle", "ellipse", "line", "poly"]) {
        draw[name] = function(...args) {
          if (kind !== "shape") {
            block++;
            kind = "shape";
          }
          part("shape", "s" + block, "", 240, 480, args, name);
        };
      }
      draw.hit = function(x, y, w, h, cb) {
        const id = "h" + ++hit, p = !begun && areas[id];
        if (rec) rec.area(id, x, y, w, h);
        u.hit(x + (p ? p.x : 0), y + (p ? p.y : 0), w, h, (...args) => {
          begun = true;
          cb(...args);
        });
      };
    }
    mod.paint(draw, feed);
    if (feed && stamp && u.has("mascot") && stamp.alpha > 0) u.img("mascot", stamp.x, stamp.y, stamp.size, 0, stamp.angle * Math.PI / 180, stamp.alpha / 100);
  }
  return { feed: (u, record) => paint2(u, true, record), detail: (u) => paint2(u, false), drawCard: mod.drawCard, canExport: mod.canExport, focus: mod.focus };
}
function make(edition) {
  var work = (() => {
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var stdin_exports = {};
    __export2(stdin_exports, {
      canExport: () => canExport,
      drawCard: () => drawCard,
      paint: () => paint2
    });
    var data = edition.profile.data;
    var paired = data.mode === "duo";
    var color = data.mode === "color";
    var budget = data.mode === "budget";
    var S = {};
    function reset() {
      Object.assign(S, { first: [], selections: [], phase: "play", bids: [], undo: [], closed: false, inspect: 0, step: 0, since: -4, cover: false, just: -1 });
    }
    reset();
    function permutation(i, second = false) {
      const order = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2], [0, 2, 1], [1, 2, 0], [2, 0, 1], [0, 1, 2]];
      const row = order[i % order.length];
      return second ? [row[2], row[0], row[1]] : row;
    }
    function select(i) {
      if (S.phase !== "play" || i < 0 || i > 2) return;
      S.selections.push(i);
      S.just = i;
      if (S.selections.length === data.questions.length) {
        if (paired && !S.first.length) {
          S.first = S.selections.slice();
          S.selections = [];
          S.phase = "handoff";
        } else S.phase = "result";
      }
    }
    function tally(values) {
      const counts = [0, 0, 0];
      for (const i of values) counts[i]++;
      return counts;
    }
    function bucket(counts, isBid = false) {
      const top = Math.max(...counts), i = counts.indexOf(top);
      return counts.some((n, j) => i !== j && top === n) ? 3 : i;
    }
    function pairLevel(n) {
      return n === 0 ? 0 : n <= 2 ? 1 : n < 7 ? 2 : 3;
    }
    function makePalette(answers) {
      return [0, 2, 4, 6, 8].map((j, i) => "#" + data.questions[j][1 + answers[j]].split(",")[[0, 1, 1, 2, 2][i]]);
    }
    function report() {
      const votes = budget ? S.bids : S.selections;
      const counts = tally(votes);
      const same = paired ? votes.map((n, i) => S.first[i] === n) : [];
      const hits = same.filter(Boolean).length;
      const index = paired ? pairLevel(hits) : bucket(counts, budget);
      const [name, title, desc, tip] = data.results[index];
      const code = index + 1 + "-" + counts.join("");
      let insight = tip;
      if (data.extra && index !== 3) {
        const seconds = counts.map((n, j2) => index === j2 ? -1 : n), j = seconds.indexOf(Math.max(...seconds));
        if (counts[j] && seconds.filter((n) => n === counts[j]).length === 1) insight = data.extra[j];
      }
      return { index, name, title, desc, tip, insight, counts, code, same, hits, colors: color ? makePalette(votes) : [] };
    }
    var [paper, ink, accent, cta, onCta, card, label, shadow] = data.colors;
    var k = data.kind;
    var comic = k === "friends" || k === "crew";
    var cinema = k === "film";
    var ticket = k === "travel";
    var leaf = k === "animal";
    var sweet = k === "dessert" || k === "duo";
    var island = k === "island";
    var date = k === "date";
    var magic = k === "power";
    var radius = comic ? 8 : cinema || magic ? 4 : ticket || date ? 11 : sweet || island ? 37 : leaf ? 26 : 16;
    function drawImage(u, frame, x, y, w, h, drift = false) {
      const f = Number(frame);
      const focus = cinema ? [0.205, 0.33, 0.13, 0.31] : leaf ? [0.316, 0.34, 0.356, 0.44] : k === "crew" ? [0.23, 0.189, 0.27, 0.229] : k === "friends" ? [0.316, 0.243, 0.426, 0.428] : ticket ? [0.315, 0.273, 0.467, 0.418] : k === "time" ? [0.63, 0.27, 0.174, 0.54] : [0.43, 0.42, 0.47, 0.43];
      const zoom = drift ? 1.044 + 0.022 * Math.sin(0.56 * u.t) : 1.026;
      u.photo("atlas", x, y, w, h, 0.5, focus[f] * (drift && u.top < -164 ? 0.64 : 1), f, 2, 2, zoom);
    }
    function backdrop(u) {
      u.fill(paper);
      if (ticket || magic || cinema || leaf || date) {
        for (let s of [-1, 1]) {
          const X = 240 + s * 258;
          u.line(X, u.top, X, u.bottom, accent + "51", 1.3);
          if (leaf || magic) u.line(X + s * 7, u.top, X + s * 7, u.bottom, accent + "31", 1);
          if (cinema) {
            for (let y = 0; y < u.bottom; y += 52) u.rect(X + (s < 0 ? -26 : 4), y, 22, 31, 3, "#38434c");
          } else for (let y = 0; y < u.bottom; y += 128) u.ray(X, y, 7.8, accent);
        }
      } else if (sweet || island || comic) {
        for (let s of [-1, 1]) for (let n = 0; n < 32; n++) {
          const x = 240 + s * (275 + n % 2 * 39), y = 166 + n * 35;
          if (sweet) {
            u.circle(x, y, 5.3, accent + "24");
            u.circle(x + 15 * s, y + 7, 3.7, "#ffffff");
          } else if (comic) for (let j = 0; j < 6; j++) u.circle(x + (n % 2 ? -27 : 12) + s * 5 * j, y + 6 * j, 2.5, accent + "45");
          else if (n % 3 === 0) u.poly([[x - 18, y], [x - 6, y + 4], [x + 5, y], [x + 17, y + 4]], null, "#65b9ad66", 2.2);
        }
      }
    }
    function heart(u, x, y, r, fill) {
      u.circle(x - r * 0.43, y - r * 0.2, r * 0.557, fill);
      u.circle(x + r * 0.43, y - r * 0.2, r * 0.557, fill);
      u.poly([[x - 0.926 * r, y + 0.05 * r], [x, y + 0.99 * r], [x + 0.926 * r, y + 0.05 * r], [x, y - 0.35 * r]], fill);
    }
    function filmStrip(u, y) {
      u.rect(u.left, y, u.right - u.left, 27, 0, paper);
      for (let x = -117; x < u.right; x += 32) u.rect(x, y + 6, 19.5, 13.5, 2.4, "#859095");
    }
    function trim(u, y) {
      const w = u.right - u.left;
      if (cinema) filmStrip(u, y - 19);
      else if (island) {
        for (let i = 0; i < 2; i++) {
          const pts = [[u.left, y + 36], [u.left, y]];
          for (let x = u.left; x <= u.right + 6; x += 6) {
            const t = x * 0.041 + u.t * 0.8 + i * 1.53;
            pts.push([x, y - 16 + i * 10 + Math.sin(t) * 7 + Math.sin(x * 0.027 - u.t * 0.45) * 4]);
          }
          pts.push([u.right, y + 36]);
          u.poly(pts, i ? paper : "#b4efe5");
        }
      } else if (k === "dessert" || k === "duo") {
        u.rect(u.left, y, w, 21, 0, paper);
        for (let x = -151; x < u.right + 45; x += 41) {
          u.circle(x, y - 1, 21.3, accent);
          u.circle(x, y + 5, 21.1, paper);
          u.circle(x, y - 7.5, 3.5, accent + "a0");
        }
      } else if (k === "crew") {
        for (let n = 0; n < 26; n++) {
          const x = -178 + n * 37;
          u.rect(x, y - 17, 37, 14, 0, n % 2 ? "#fef1c5" : "#d5462f");
        }
        u.line(u.left, y - 20, u.right, y - 20, label, 4);
        u.line(u.left, y - 2, u.right, y - 2, label, 4);
      } else if (k === "friends") {
        u.poly([[u.left, y + 20], [u.left, y + 5], [u.right, y - 32], [u.right, y + 24]], paper, label, 0.01);
        u.line(u.left, y + 5, u.right, y - 32, label, 6);
      } else if (ticket) {
        for (let x = -50; x < u.right + 24; x += 27) u.circle(x, y, 10, paper);
        u.rect(u.left, y, w, 19, 0, paper);
      } else if (leaf || magic) {
        u.line(u.left, y - 8, u.right, y - 8, accent, 2.3);
        for (let x of [26, 453]) u.ray(x, y - 7, 11, accent);
      } else {
        u.rect(u.left, y - 4, w, 4, 0, accent);
      }
    }
    function cover(u, frame, end, animated = true) {
      backdrop(u);
      const w = u.right - u.left;
      const portrait = cinema || leaf || date || comic || k === "duo";
      if (portrait && animated && u.top < -164) {
        const y = u.top + 94;
        drawImage(u, frame, u.left, y, w, end - y, true);
        u.rect(u.left, u.top, w, 95, 0, "#18212a");
        for (let n = 0; n < 21; n++) u.rect(u.left, y + n * 4, w, 4.25, 0, "rgba(24,33,42," + (0.994 - 0.049 * n) + ")");
      } else drawImage(u, frame, u.left, u.top, w, end - u.top, animated);
      if (leaf || island || date || magic || sweet) {
        for (let i = 0; i < 17; i++) {
          const x = u.left + (84.7 * i + u.t * 4.22) % w;
          const y = end - 23 - (i * 117.3 + u.t * 9.67) % (end - 20 - u.top);
          u.ray(x, y, (i % 4 === 0 ? 7 : 3.5) * (1 + 0.36 * Math.sin(i + u.t * 3)), "#fff9cacc");
        }
      }
      trim(u, end);
      const age = u.t - S.since;
      if (animated && age >= 0 && age < 0.245) {
        u.rect(u.left, u.top, w, end - u.top - 15, 0, paper + ["6E", "4D", "3A", "20", "0A"][Math.min(4, Math.floor(age * 20))]);
      }
    }
    function stripe(u, y, txt) {
      const mid = 240;
      if (ticket || cinema || k === "color") {
        for (let n = 0; n < 7; n++) {
          u.line(12 + n * 14, y, 19 + n * 14, y, accent, 1.4);
          u.line(461 - n * 14, y, 468 - n * 14, y, accent, 1.4);
        }
      } else for (let s of [-1, 1]) {
        u.line(mid + s * 140, y, mid + s * 215, y, accent + "9b", 1.7);
        if (sweet || date) heart(u, mid + s * 127, y, 7, accent);
        else u.ray(mid + s * 127, y, 7, accent);
      }
      u.text(txt, mid, y, 19, accent, 800, "center", 233);
    }
    function pill(u, x, y, w, h, txt, fn, main = false, max = 26) {
      const D = u.down(x, y, w, h) ? 4 : 0, Y = y + 6 + D, H = h - 16, r = radius;
      const bg = main ? cta : card, fg = main ? onCta : label;
      u.rect(x + 1, y + 11, w - 2, H, r, shadow);
      u.rect(x + 1, Y, w - 2, H, r, bg, comic ? label : main ? cta : accent + "83", comic ? 3.5 : 1.8);
      if (sweet || leaf || magic || date) u.rect(x + 8, Y + 7, w - 16, H - 14, r - 3, null, main ? onCta + "66" : accent + "44", 1.2);
      u.ink(txt, x + w / 2, Y + H * 0.49, max, fg, null, 0, 0, w - 28, 800);
      u.hit(x, y, w, h, fn);
    }
    function ribbon(u, txt, fn, y = 839) {
      pill(u, 7, y, 466, 106, txt, fn, true, 27);
    }
    function bigTitle(u, str, y, sz = 43) {
      if (comic) u.ink(str, 240, y, sz, label, "#ffffec", 7, 3, 454, 900, "center", shadow);
      else u.ink(str, 240, y, sz, ink, null, 0, 0, 456, 900);
    }
    function progress(u, i, n, y = 319) {
      const ww = 384 / n;
      for (let j = 0; j < n; j++) {
        const x = 48 + ww * j + ww / 2;
        if (ticket) {
          u.rect(x - ww * 0.38, y - 4.5, ww * 0.76, 9, 0, j <= i ? accent : shadow);
        } else if (island) {
          if (j < n - 1) u.line(x, y, x + ww, y, "#8cc3af", 2.7);
          if (i === j) {
            u.poly([[x - 14, y - 5], [x + 14, y - 5], [x + 7, y + 3], [x - 9, y + 3]], accent);
            u.poly([[x - 2, y - 24], [x - 2, y - 8], [x - 13, y - 8]], "#ff813e");
            u.poly([[x + 1, y - 20], [x + 1, y - 8], [x + 12, y - 8]], accent);
          } else u.circle(x, y, 5.4, j < i ? accent : "#a3c9bc");
        } else if (sweet || date) {
          heart(u, x, y, j === i ? 11 : 7, j <= i ? accent : shadow);
        } else if (magic || leaf) u.ray(x, y, j === i ? 12 : 7, j <= i ? accent : card, 0, 4, 0.48);
        else {
          u.rect(x - ww * 0.405, y - 5, ww * 0.81, 10, comic ? 1 : 4, j <= i ? accent : ink + "2B");
        }
      }
    }
    function choice(u, n, j, fn, color2 = false) {
      const x = 8, y = 477 + j * 114, w = 464, h = 106;
      const isDown = u.down(x, y, w, h), Y = y + (isDown ? 4 : 0);
      const r = radius, F = card, A = accent;
      u.rect(x + 1, y + 9, w - 2, 94, r, shadow);
      u.rect(x, Y + 3, w, 94, r, F, comic ? label : accent + (leaf ? "74" : "55"), comic ? 3.7 : 2);
      const X = 58, E = Y + 50;
      if (comic) {
        u.ray(X, E, 31, k === "friends" ? "#ffde40" : "#ffd359", 0.31, 10, 0.786);
        u.ink("ABC"[j], X, E, 26, label, null);
      } else if (ticket) {
        u.line(100, Y + 11, 100, Y + 88, "#c4a07b", 1.5);
        for (let k2 of [Y + 3, Y + 97]) u.circle(100, k2, 7, paper);
        u.text("\u5EA7\u5E2D", X, E - 17, 16, accent, 600);
        u.ink("ABC"[j], X, E + 11, 27, ink, null);
      } else if (cinema) {
        u.line(85, Y + 20, 85, Y + 80, "#395963", 2);
        u.text("0" + (j + 1), 47, E, 26, accent, 900);
      } else if (color2) {
        u.text("ABC"[j], 46, E, 25, ink, 700);
      } else {
        u.circle(X, E, 27, cta);
        if (leaf || sweet || island) u.circle(X, E, 22, null, onCta + "89", 1.3);
        u.text("ABC"[j], X, E, 25, onCta, 900);
      }
      if (!color2) {
        const sx = ticket ? 121 : cinema ? 103 : 108;
        u.text(n, sx, E, 26, label, 700, "left", 435 - sx);
        if (island || date || sweet) u.ray(440, E, 7, A);
      } else {
        n.split(",").forEach((v, i) => u.rect(86 + i * 122, Y + 14, 122, 72, 0, "#" + v));
      }
      u.hit(x, y, w, h, fn);
    }
    var nouns = { island: "\u5F00\u59CB\u767B\u5C9B   /   \u5171 9 \u9898", crew: "\u770B\u770B\u6211\u9002\u5408\u54EA\u4E2A\u5C97\u4F4D", animal: "\u51FA\u53D1\uFF0C\u53BB\u627E\u6211\u7684\u5C0F\u52A8\u7269", travel: "\u68C0\u7968\uFF0C\u5F00\u59CB\u65C5\u884C", film: "\u5F00\u62CD\u6211\u7684\u7535\u5F71", dessert: "\u8C03\u51FA\u6211\u7684\u62DB\u724C\u751C\u70B9", friends: "\u548C\u8001\u53CB\u8F6E\u6D41\u7B54", date: "\u4E24\u4EBA\u4E00\u8D77\u5199\u7EA6\u4F1A\u8BA1\u5212", duo: "\u5F00\u59CB\u53CC\u4EBA\u6311\u6218", color: "\u8C03\u51FA\u4E13\u5C5E\u914D\u8272\u5361" };
    var feedback = { film: "camera", travel: "stamp", crew: "stamp", friends: "camera", date: "camera", duo: "camera" };
    function undo(u) {
      S.selections.pop();
      S.since = u.t;
      u.sound("tap");
    }
    function answer(u, n) {
      S.since = u.t;
      select(n);
      u.sound(S.phase === "result" ? "shimmer" : S.phase === "handoff" ? "good" : feedback[k] || "tap");
    }
    function ticketCover(u, feed, caption) {
      const i = S.selections.length;
      const idx = paired ? Number(data.frames[0]) : S.phase === "play" && i ? S.selections[0] : Number(data.frames[0]);
      cover(u, idx, 368);
      const done = S.phase === "result" || S.phase === "review" || S.phase === "poster";
      const hand = S.phase === "handoff";
      stripe(u, 414, data.english);
      bigTitle(u, hand ? "\u4EA4\u7ED9\u4E0B\u4E00\u4F4D" : done ? data.cert + "\u5DF2\u751F\u6210" : data.title, 482, 43);
      const line1 = hand ? "\u7B2C\u4E00\u4F4D\u7684\u7B54\u6848\u5DF2\u6536\u597D" : done ? "\u9009\u597D\u5566\uFF0C\u7559\u4F5C\u4ECA\u5929\u7684\u7EAA\u5FF5" : paired ? (S.first.length ? "\u7B2C\u4E8C\u4F4D" : "\u7B2C\u4E00\u4F4D") + "\u5DF2\u7B54 " + i + " / " + data.questions.length + " \u9898" : "\u8FDB\u5EA6   " + i + " / " + data.questions.length;
      const line2 = hand ? "\u4E24\u4EBA\u90FD\u5B8C\u6210\u540E\uFF0C\u518D\u4E00\u8D77\u9010\u9898\u5BF9\u7167\u3002" : done ? "\u8FDB\u5165\u53EF\u56DE\u770B\u7B54\u6848\u548C\u5B8C\u6574\u7ED3\u679C\u5361\u3002" : paired ? "\u9009\u9879\u4F1A\u6362\u4E2A\u4F4D\u7F6E\uFF0C\u7B54\u6848\u53EA\u5728\u6700\u540E\u63ED\u6653\u3002" : data.teaser;
      u.text(line1, 240, 556, 26, accent, 800, "center", 451);
      u.text(line2, 240, 611, 23, ink, 500, "center", 456);
      if (!paired && !done && i === 1 && S.phase === "play") {
        const a = S.selections[0];
        u.rect(12, 664, 456, 132, radius, card, accent + "85", 2);
        if (color) {
          data.questions[0][a + 1].split(",").forEach((v, j) => u.rect(65 + j * 117, 715, 117, 46, 0, "#" + v));
          u.text("\u5DF2\u9009\u5165\u4F60\u7684\u79C1\u4EBA\u8272\u8C31", 240, 690, 20, accent, 700);
        } else {
          u.text(data.token + "   /   01", 240, 697, 20, accent, 700);
          u.text(data.questions[0][a + 1], 240, 747, 27, label, 800, "center", 411);
        }
      } else if (hand || paired) {
        u.rect(68, 667, 344, 112, radius, card, accent + "5d", 2);
        u.text("\u7B2C\u4E00\u4F4D", 142, 723, 23, label, 700);
        heart(u, 240, 720, 18, accent);
        u.text("\u7B2C\u4E8C\u4F4D", 338, 723, 23, label, 700);
      } else progress(u, Math.max(0, i - 1), data.questions.length, 714);
      ribbon(u, caption, () => {
        u.sound("good");
        if (!feed) {
          S.phase = "play";
          S.since = u.t;
        } else u.enter();
      });
    }
    function heading(u, feed, i) {
      const pair = paired ? S.first.length ? "\u7B2C\u4E8C\u4F4D" : "\u7B2C\u4E00\u4F4D" : "";
      const sign = pair || data.english, order = "0" + (i + 1) + " / 0" + data.questions.length;
      const f = Number(data.frames[i]);
      cover(u, f, 304);
      if (feed) {
        if (island) bigTitle(u, data.title, 358, 45);
        else if (comic) bigTitle(u, data.title, 351, 46);
        else if (cinema) {
          u.rect(10, 336, 18, 18, 9, "#ef5040");
          u.text("REC", 40, 344, 19, accent, 700, "left");
          u.ink(data.title, 462, 348, 42, ink, null, 0, 0, 341, 900, "right");
        } else bigTitle(u, data.title, 353, 43);
        if (paired) u.text("\u7B2C 1 \u4F4D\u5148\u7B54   /   \u6BCF\u4EBA 7 \u9898", 240, 399, 19, accent, 700);
        else if (color) u.text("\u9009\u62E9 9 \u7EC4\u989C\u8272\uFF0C\u8C03\u51FA\u4F60\u7684\u4E13\u5C5E\u8272\u8C31", 240, 399, 19, accent, 700);
        else if (!island) u.text(data.english + "    /    9 \u9898", 240, 399, 17, accent, 700);
        else progress(u, 0, data.questions.length, 405);
      } else {
        progress(u, i, data.questions.length, 335);
        u.text(sign, 18, 381, 21, accent, 800, "left", 250);
        u.text(order, 462, 381, 22, accent, 800, "right", 150);
      }
      u.ink(data.questions[i][0], 240, 445, 29, ink, null, 0, 0, 461, 800);
    }
    function activity(u, feed) {
      const i = S.selections.length;
      if (feed && (i || S.first.length || S.phase !== "play")) {
        const txt = S.phase === "play" ? "\u7EE7\u7EED\u7B2C " + (i + 1) + " \u9898" : S.phase === "handoff" ? "\u7B2C\u4E8C\u4F4D\u63A5\u7740\u7B54" : "\u67E5\u770B\u7ED3\u679C\u5361";
        ticketCover(u, feed, txt);
        return;
      }
      if (S.phase === "handoff") {
        ticketCover(u, false, "\u6211\u662F\u7B2C\u4E8C\u4F4D\uFF0C\u5F00\u59CB\u7B54\u9898");
        return;
      }
      heading(u, feed, i);
      const row = data.questions[i];
      permutation(i, S.first.length > 0).forEach((n, j) => choice(u, row[n + 1], j, () => answer(u, n), color));
      if (feed) {
        ribbon(u, nouns[k], () => {
          u.sound("tap");
          u.enter();
        });
      } else {
        if (i) pill(u, 7, 836, 169, 104, "\u4E0A\u4E00\u9898", () => undo(u), false, 24);
        const x = i ? 329 : 240;
        u.text(paired ? "\u5404\u81EA\u9009\uFF0C\u6700\u540E\u518D\u5BF9\u7167" : i === data.questions.length - 1 ? "\u9009\u597D\u5C31\u80FD\u770B\u5230\u7ED3\u679C" : "\u6309\u4F60\u7684\u76F4\u89C9\u9009\u4E00\u4E2A", x, 875, 21, accent, 700, "center", 275);
        u.text("\u4EC5\u4F9B\u8DA3\u5473\u4F53\u9A8C", x, 913, 16, ink, 500);
      }
    }
    var pick = (n) => data.questions[n][S.selections[n] + 1];
    function dash(u, x, X, y, c = accent) {
      for (let i = x; i < X - 5; i += 15) u.line(i, y, i + 7, y, c, 1.55);
    }
    function roundel(u, x, y, word, col, light, rot = -0.15) {
      const c = u.ctx;
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      u.circle(0, 0, 54, light, col, 4);
      u.circle(0, 0, 47, null, col, 1.5);
      u.ray(0, -29, 8, col, 0, 5, 0.5);
      u.text(word, 0, -1, 21, col, 800, "center", 84);
      u.ray(0, 29, 8, col, 0, 5, 0.5);
      c.restore();
    }
    function duet(u, r, y) {
      const yes = r.same.findIndex(Boolean), no = r.same.indexOf(false);
      r.same.forEach((ok, i) => {
        const x = 57 + 61 * i;
        u.circle(x, y, 23, ok ? cta : card, ok ? cta : accent + "89", 1.8);
        if (ok) heart(u, x, y, 11, onCta);
        else u.text(i + 1, x, y, 19, label, 800);
        u.text(data.axes[i], x, y + 50, 17, ink, 600, "center", 58);
      });
      u.text(yes >= 0 ? "\u6211\u4EEC\u90FD\u9009\u4E86\u300C" + pick(yes) + "\u300D" : "\u7B2C\u4E00\u9053\u5C31\u4E0D\u540C\uFF0C\u597D\u5947\u4F60\u600E\u4E48\u60F3\uFF1F", 240, y + 119, 23, ink, 700, "center", 423);
      u.text(no >= 0 ? "\u4E0B\u6B21\u804A\u804A\u300C" + data.axes[no] + "\u300D\u8FD9\u9053\u9898" : "\u4E03\u6B21\u9009\u62E9\uFF0C\u4E03\u6B21\u4E0D\u7EA6\u800C\u540C", 240, y + 163, 19, accent, 600, "center", 435);
    }
    function printCard(u, r) {
      backdrop(u);
      u.rect(8, 17, 464, 928, 20, card, shadow, 2);
      u.text("\u6D6A\u6F2B\u653E\u6620\u5385     /     \u53CC\u4EBA\u7968", 240, 62, 22, accent, 800);
      drawImage(u, r.index, 24, 108, 432, 352);
      u.ink(r.name, 31, 529, 39, ink, null, 0, 0, 307, 900, "left");
      u.text(r.title, 31, 586, 21, accent, 700, "left", 314);
      roundel(u, 385, 553, r.hits + " / 7", accent, paper, -0.21);
      dash(u, 23, 460, 649, shadow);
      u.circle(10, 649, 16, paper);
      u.circle(470, 649, 16, paper);
      duet(u, r, 713);
    }
    function scoreLine(u, r, y) {
      if (paired) {
        u.ink(r.hits + " / 7", 74, y, 31, ink, null, 0, 0, 118, 900);
        r.same.forEach((yes, n) => {
          const x = 165 + n * 46;
          u.circle(x, y, 19, yes ? cta : card, yes ? cta : accent + "85", 1.7);
          if (yes) heart(u, x, y, 10, onCta);
          else u.text(n + 1, x, y, 18, label, 700);
        });
        return;
      }
      if (color) {
        r.colors.forEach((hex, n) => {
          const x = 8 + n * 93;
          u.rect(x, y - 32, 92, 48, 1, hex);
          u.text(hex, x + 46, y + 35, 16, ink, 600, "center", 90);
        });
        return;
      }
      const nTotal = budget ? data.units : data.questions.length;
      data.axes.forEach((name, n) => {
        const x = 9 + n * 158;
        u.text(name, x + 4, y - 14, 20, ink, 700, "left", 99);
        u.text(r.counts[n] + (budget && k === "time" ? "h" : ""), x + 136, y - 15, 22, accent, 900, "right");
        u.rect(x + 3, y + 11, 135, 11, 5, ink + "21");
        const width = 135 * r.counts[n] / nTotal;
        if (width) u.rect(x + 3, y + 11, width, 11, 5, accent);
      });
    }
    function prompt(r) {
      if (!paired) return r.insight;
      const first = r.same.indexOf(true);
      if (first < 0) return r.tip;
      return "\u90FD\u9009\u4E86\u300C" + data.questions[first][S.first[first] + 1] + "\u300D\uFF0C\u628A\u5B83\u5199\u8FDB\u4E0B\u4E00\u6B21\u89C1\u9762\u3002";
    }
    function poster(u, r, touch) {
      printCard(u, r);
      if (touch) {
        if (u.t - S.since < 1.55) {
          u.rect(88, 15, 304, 46, 23, "#17172bd6");
          u.text("\u53EF\u622A\u56FE\u7559\u5FF5\uFF0C\u8F7B\u89E6\u8FD4\u56DE", 240, 37, 20, "#fffce6", 600);
        }
        u.hit(2, 2, 476, 956, () => {
          S.phase = "result";
          S.since = -4;
          u.sound("tap");
        });
      }
    }
    function finished(u, r) {
      cover(u, r.index, 319);
      stripe(u, 366, data.cert);
      bigTitle(u, r.name, 422, 44);
      u.text(r.title, 240, 479, 24, accent, 800, "center", 456);
      u.wrap(r.desc, 240, 531, 22.5, ink, 445, 33, 600);
      scoreLine(u, r, 635);
      u.rect(9, 704, 462, 108, radius, card, accent + "5e", 1.7);
      const blurb = prompt(r);
      u.wrap(blurb, 240, blurb.length < 19 ? 758 : 740, 22, label, 416, 34, 600);
      const opts = [
        ["\u91CD\u6D4B", () => {
          reset();
          u.sound("tap");
        }],
        [paired ? "\u5BF9\u7B54\u6848" : color ? "\u770B\u8272\u7968" : budget ? "\u770B\u660E\u7EC6" : "\u770B\u7B54\u6848", () => {
          S.inspect = 0;
          S.phase = "review";
          u.sound("tap");
        }],
        ["\u770B\u56FE\u5361", () => {
          S.phase = "poster";
          S.since = u.t;
          u.sound("shimmer");
        }]
      ];
      opts.forEach(([t, fn], i) => pill(u, 7 + i * 158, 835, 150, 101, t, fn, i === 2, 23));
      u.text("\u4EC5\u4F9B\u5A31\u4E50\uFF0C\u7ED3\u679C\u53D6\u51B3\u4E8E\u672C\u6B21\u9009\u62E9", 240, 950, 15.8, ink, 500);
    }
    function review(u, r) {
      const i = S.inspect, n = data.questions.length;
      const j = budget ? i : S.selections[i], row = data.questions[i];
      const title = paired ? "\u9010\u9898\u5BF9\u7167" : color ? "\u539F\u59CB\u8272\u7968" : budget ? "\u6211\u7684\u9009\u62E9" : "\u9009\u62E9\u56DE\u770B";
      const f = budget ? i : color ? j : Number(data.frames[i]);
      cover(u, f, 279);
      stripe(u, 320, title);
      if (budget) {
        const t = k === "power", count = r.counts[i];
        bigTitle(u, data.axes[i], 388, 37);
        u.ink(count + (t ? " \u679A\u6708\u5E01" : " \u5C0F\u65F6"), 240, 465, 43, accent, null);
        u.text(i + 1 + " / 3", 240, 531, 21, accent, 700);
        const ids = S.bids.map((v, j2) => v === i ? j2 + 1 : 0).filter(Boolean);
        const timeText = ids.length ? ids.map((x) => String(9 + x) + ":00").join("   ") : "\u8FD9\u6B21\u6CA1\u6709\u5B89\u6392";
        u.wrap(t ? count ? "\u5360\u5168\u90E8\u51FA\u4EF7\u7684 " + Math.round(100 * count / 6) + "%" : "\u672C\u8F6E\u6CA1\u6709\u51FA\u4EF7" : timeText, 240, 590, 24, ink, 420, 37, 600);
        u.wrap(r.tip, 240, 712, 22, ink, 422, 36, 600);
      } else {
        u.text("\u7B2C " + (i + 1) + " \u9898   /   \u5171 " + n + " \u9898", 240, 375, 21, accent, 700);
        bigTitle(u, row[0], 438, 31);
        if (paired) {
          for (let t = 0; t < 2; t++) {
            const v = t ? j : S.first[i], y = 495 + t * 98;
            u.rect(8, y, 464, 82, radius, card, accent + "5a", 2);
            u.text(t ? "\u7B2C\u4E8C\u4F4D" : "\u7B2C\u4E00\u4F4D", 62, y + 40, 19, accent, 800);
            u.text(row[v + 1], 276, y + 40, 25, label, 800, "center", 338);
          }
          u.text(r.same[i] ? "\u8FD9\u9053\u9898\u60F3\u5230\u4E00\u8D77\u4E86" : "\u4E0D\u540C\u9009\u62E9\uFF0C\u4E5F\u591A\u4E00\u4E2A\u8BDD\u9898", 240, 730, 25, ink, 800);
          u.text(data.axes[i] + "   /   " + (r.same[i] ? "\u8BF4\u8BF4\u4F60\u4EEC\u5404\u81EA\u7684\u7406\u7531" : "\u8F6E\u6D41\u8BF4\u8BF4\u81EA\u5DF1\u4E3A\u4EC0\u4E48\u9009\u5B83"), 240, 783, 20, accent, 600, "center", 450);
        } else if (color) {
          row[j + 1].split(",").forEach((v, l) => {
            const x = 10 + l * 155;
            u.rect(x, 508, 151, 141, 8, "#" + v);
            u.text("#" + v, x + 75, 688, 22, ink, 600);
          });
          u.text("\u8FD9\u4E00\u7EC4\u5C5E\u4E8E" + data.axes[j], 240, 765, 24, accent, 600);
        } else {
          u.rect(10, 497, 460, 146, radius, card, accent + "6a", 2);
          u.text("\u4F60\u9009\u4E86", 240, 535, 19, accent, 700);
          u.ink(row[j + 1], 240, 589, 29, label, null, 0, 0, 425, 800);
          u.text(data.axes[j] + "   +1", 240, 697, 26, accent, 800);
          u.wrap(r.tip, 240, 754, 22, ink, 445, 34, 500);
        }
      }
      const len = budget ? 3 : n;
      ["\u4E0A\u4E00\u9879", "\u56DE\u7ED3\u679C", "\u4E0B\u4E00\u9879"].forEach((text, l) => pill(u, 7 + l * 158, 843, 150, 97, text, () => {
        if (l === 1) S.phase = "result";
        else S.inspect = (i + len + l - 1) % len;
        u.sound("tap");
      }, l === 1, 23));
    }
    function showResults(u) {
      const r = report();
      if (S.phase === "poster") poster(u, r, true);
      else if (S.phase === "review") review(u, r);
      else finished(u, r);
    }
    function canExport() {
      return S.phase === "result" || S.phase === "poster" || S.phase === "review";
    }
    function drawCard(u) {
      if (canExport()) poster(u, report(), false);
    }
    function paint2(u, feed) {
      if (!feed && canExport()) showResults(u);
      else activity(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "atlas": "assets/date.jpg"
};
var images = {};
function loadImages() {
  return Promise.all(Object.keys(artwork).map((id) => new Promise((ok) => {
    const im = new __douyinInteractBridgeWin.Image();
    im.onload = () => {
      images[id] = im;
      ok();
    };
    im.onerror = () => {
      __douyinInteractBridgeWin.console.warn("\u56FE\u7247\u672A\u80FD\u8F7D\u5165", artwork[id]);
      ok();
    };
    im.src = artwork[id];
  })));
}
var original = { "key": "date", "title": "\u7EA6\u4F1A\u504F\u597D\u5BF9\u5BF9\u78B0", "action": "\u4E24\u4EBA\u4E00\u8D77\u5199\u7EA6\u4F1A\u8BA1\u5212" };
var instance;
async function prepareEdition() {
  const r = await (0, __douyinInteractBridgeWin.fetch)("assets/edition.json");
  const edition = await r.json();
  if (edition.format !== "huafang/1" || edition.key !== original.key) throw new Error("\u4F5C\u54C1\u4E0E\u6A21\u677F\u4E0D\u5339\u914D");
  if (edition.sticker) await new Promise((ok) => {
    const pic = new __douyinInteractBridgeWin.Image();
    pic.onload = () => {
      images.mascot = pic;
      ok();
    };
    pic.onerror = () => {
      __douyinInteractBridgeWin.console.warn("\u65E0\u6CD5\u8F7D\u5165\u624B\u529E\u8D34\u7EB8");
      ok();
    };
    pic.src = "assets/mascot.png";
  });
  adjust(edition.volume, edition.effects);
  instance = mountEdition(edition, make, original);
  __douyinInteractBridgeWin.console.info("[\u82B1\u623F] \u672C\u5730\u4F5C\u54C1\u5DF2\u5C31\u7EEA", edition.title);
}
function paint(u, feed) {
  if (feed) instance.feed(u);
  else instance.detail(u);
}
function stage(draw, audio2) {
  let app, touch = null, buttons = [], dt = 0, time = 0, target = null, go = false;
  function press(x, y) {
    for (let n = buttons.length - 1; n >= 0; n--) {
      const b = buttons[n];
      if (x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h) return n;
    }
    return -1;
  }
  function render(c) {
    if (!app.box) return;
    const b = app.box;
    const scale = Math.min((b.right - b.left) / 480, (b.bottom - b.top) / 960);
    const x = (b.left + b.right) / 2 - 240 * scale, y = (b.top + b.bottom) / 2 - 480 * scale;
    target = { x, y, scale };
    c.save();
    app.applyDesignTransform(c);
    c.translate(x, y);
    c.scale(scale, scale);
    c.lineJoin = "round";
    c.lineCap = "round";
    const bounds = app.viewport;
    const path = (fill, stroke, width) => {
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    };
    buttons = [];
    draw({
      ctx: c,
      dt,
      t: time,
      left: (bounds.left - x) / scale - 1,
      top: (bounds.top - y) / scale - 1,
      right: (bounds.right - x) / scale + 1,
      bottom: (bounds.bottom - y) / scale + 1,
      // 素材的原点是图片正中。可指定角度、透明度及图集中要画的格子。
      has(id) {
        return !!app.images[id];
      },
      img(id, x2, y2, w, h = 0, angle = 0, alpha = 1, frame = 0, cols = 1, rows = 1) {
        const im = app.images[id];
        if (!im || alpha <= 0 || w <= 0) return;
        const a = im.width / cols, b2 = im.height / rows;
        if (!h) h = w * b2 / a;
        const save = angle || alpha < 1;
        if (save) {
          c.save();
          if (alpha < 1) c.globalAlpha *= alpha;
          if (angle) {
            c.translate(x2, y2);
            c.rotate(angle);
            x2 = 0;
            y2 = 0;
          }
        }
        if (cols !== 1 || rows !== 1) c.drawImage(im, a * (frame % cols), b2 * Math.floor(frame / cols), a, b2, x2 - w / 2, y2 - h / 2, w, h);
        else c.drawImage(im, x2 - w / 2, y2 - h / 2, w, h);
        if (save) c.restore();
      },
      // 在任意画幅等比填满。fx/fy 决定裁掉哪一侧。px/py 可让背景里的桌面始终对准主角。
      photo(id, x2, y2, w, h, fx = 0.5, fy = 0.5, frame = 0, cols = 1, rows = 1, zoom = 1, alpha = 1) {
        const im = app.images[id];
        if (!im || alpha <= 0 || w <= 0 || h <= 0) return;
        const a = im.width / cols, b2 = im.height / rows;
        const s = Math.max(w / a, h / b2) * Math.max(1, zoom), ow = w / s, oh = h / s;
        const px = a * (frame % cols) + (a - ow) * Math.max(0, Math.min(1, fx)), py = b2 * Math.floor(frame / cols) + (b2 - oh) * Math.max(0, Math.min(1, fy));
        if (alpha < 1) {
          c.save();
          c.globalAlpha *= alpha;
        }
        c.drawImage(im, px, py, ow, oh, x2, y2, w, h);
        if (alpha < 1) c.restore();
      },
      bg(id = "bg", fx = 0.5, fy = 0.5, zoom = 1, alpha = 1) {
        this.photo(id, this.left, this.top, this.right - this.left, this.bottom - this.top, fx, fy, 0, 1, 1, zoom, alpha);
      },
      fill(color) {
        c.fillStyle = color;
        c.fillRect(this.left, this.top, this.right - this.left, this.bottom - this.top);
      },
      down(x2, y2, w, h) {
        return !!touch && touch.x >= x2 && touch.y >= y2 && touch.x < x2 + w && touch.y < y2 + h;
      },
      // 有色轮廓字直接使用本地字体。高度与宽度同比缩放。
      ink(str, x2, y2, size, fill, line, stroke = 5, drop = 0, maxWidth = 458, weight = 900, align = "center", shade = null) {
        str = String(str);
        c.font = weight + " " + size + "px " + app.font;
        const len = c.measureText(str).width;
        if (len > maxWidth && maxWidth > 0) c.font = weight + " " + size * maxWidth / len + "px " + app.font;
        c.textAlign = align;
        c.textBaseline = "middle";
        if (line && stroke > 0) {
          c.lineWidth = stroke;
          if (drop) {
            c.strokeStyle = shade || line;
            c.strokeText(str, x2, y2 + drop);
          }
          c.strokeStyle = line;
          c.strokeText(str, x2, y2);
        }
        if (weight >= 800 && size > 23) {
          c.strokeStyle = fill;
          c.lineWidth = Math.max(0.79, size * 0.039);
          c.strokeText(str, x2, y2);
        }
        c.fillStyle = fill;
        c.fillText(str, x2, y2);
      },
      // 中英文混排小段落。优先按空格折行，中文避免将标点留在行首。
      wrap(str, x2, y2, size, color, width, gap, weight = 500, align = "center", maxRows = 12) {
        str = String(str);
        c.font = weight + " " + size + "px " + app.font;
        const lines = [];
        let s = "";
        const split = str.match(/[a-zA-Z0-9’'.,%/+-]+|./g) || [];
        for (const t of split) {
          if (s && c.measureText(s + t).width > width && !"\uFF0C\u3002\uFF1A\u3001\uFF01\uFF1B\uFF1F\u2026\u300B\u300D\u201D".includes(t)) {
            lines.push(s.trim());
            s = "";
          }
          s += t;
        }
        if (s.trim()) lines.push(s.trim());
        const count = Math.min(lines.length, maxRows);
        for (let k = 0; k < count; k++) this.text(lines[k], x2, y2 + k * gap, size, color, weight, align, width);
        return count;
      },
      ellipse(x2, y2, rx, ry, color, rot = 0) {
        if (rx <= 0 || ry <= 0) return;
        c.save();
        c.translate(x2, y2);
        if (rot) c.rotate(rot);
        c.scale(rx, ry);
        c.beginPath();
        c.arc(0, 0, 1, 0, Math.PI * 2);
        path(color);
        c.restore();
      },
      ray(x2, y2, r, fill = "#fff9bd", a = 0, n = 4, k = 0.27) {
        const v = [];
        for (let i = 0; i < n * 2; i++) {
          const t = i * Math.PI / n + a;
          const l = (i % 2 ? k : 1) * r;
          v.push([x2 + Math.sin(t) * l, y2 - Math.cos(t) * l]);
        }
        this.poly(v, fill);
      },
      fog(x2, y2, r, color) {
        if (r <= 0) return;
        c.save();
        c.globalAlpha *= 0.097;
        for (let i = 14; i > 0; i--) this.circle(x2, y2, r * i / 14, color);
        c.restore();
      },
      get best() {
        return app.store.best;
      },
      record: app.store.recordBest,
      sound: audio2.effect,
      enter() {
        go = true;
      },
      hit(x2, y2, w, h, cb) {
        buttons.push({ x: x2, y: y2, w, h, cb });
      },
      // 拖动中的指针绑定原控件，重绘后仍由该控件收尾，不会触发下面的按钮。
      drag(x2, y2, w, h, move) {
        buttons.push({ x: x2, y: y2, w, h, move });
      },
      text(str, x2, y2, size, color, weight = 500, align = "center", maxWidth = 460) {
        str = String(str);
        c.font = weight + " " + size + "px " + app.font;
        const length = c.measureText(str).width;
        if (length > maxWidth && maxWidth > 0) c.font = weight + " " + size * maxWidth / length + "px " + app.font;
        c.fillStyle = color;
        c.textAlign = align;
        c.textBaseline = "middle";
        c.fillText(str, x2, y2);
      },
      rect(x2, y2, w, h, r, fill, stroke = null, width = 2) {
        r = Math.max(0, Math.min(w / 2, h / 2, r));
        c.beginPath();
        c.moveTo(x2 + r, y2);
        c.arcTo(x2 + w, y2, x2 + w, y2 + h, r);
        c.arcTo(x2 + w, y2 + h, x2, y2 + h, r);
        c.arcTo(x2, y2 + h, x2, y2, r);
        c.arcTo(x2, y2, x2 + w, y2, r);
        c.closePath();
        path(fill, stroke, width);
      },
      circle(x2, y2, r, fill, stroke = null, width = 2) {
        c.beginPath();
        c.arc(x2, y2, Math.max(0, r), 0, Math.PI * 2);
        path(fill, stroke, width);
      },
      line(x2, y2, X, Y, color, width = 2) {
        c.beginPath();
        c.moveTo(x2, y2);
        c.lineTo(X, Y);
        path(null, color, width);
      },
      poly(points, fill, stroke = null, width = 2) {
        c.beginPath();
        points.forEach(([x2, y2], i) => i ? c.lineTo(x2, y2) : c.moveTo(x2, y2));
        c.closePath();
        path(fill, stroke, width);
      }
    });
    dt = 0;
    c.restore();
  }
  return {
    mount(host) {
      app = host;
      time = host.store.elapsed || 0;
    },
    unmount() {
      touch = null;
      app = null;
      buttons = [];
    },
    onLayout() {
      touch = null;
    },
    update(sec) {
      dt = sec;
      time += sec;
      app.store.elapsed = time;
      return true;
    },
    cancelPress() {
      touch = null;
    },
    render,
    onPointer(type, p, e) {
      if (!target || !app.box) return;
      if (type === "pointercancel") {
        touch = null;
        return;
      }
      const x = (p.x - target.x) / target.scale, y = (p.y - target.y) / target.scale;
      const i = press(x, y);
      if (type === "pointerdown") {
        audio2.retry();
        touch = i < 0 || !app.isPointInteractive(p) ? null : { id: e.pointerId, x, y, i, when: __douyinInteractBridgeWin.performance.now(), move: buttons[i].move };
        if (touch && touch.move) touch.move(x, y, type);
        return;
      }
      if (!touch || touch.id !== e.pointerId) return;
      if (touch.move) {
        touch.move(x, y, type);
        if (type === "pointerup") touch = null;
        return;
      }
      if (Math.hypot(touch.x - x, touch.y - y) > 22 || !app.isPointInteractive(p)) {
        touch = null;
        return;
      }
      if (type !== "pointerup") return;
      const old = touch;
      touch = null;
      if (old.i !== i || __douyinInteractBridgeWin.performance.now() - old.when > 800) return;
      go = false;
      buttons[i].cb(x, y);
      if (go) return "enter-detail";
      render(app.canvas.getContext("2d"));
    }
  };
}

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
