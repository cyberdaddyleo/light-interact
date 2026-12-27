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

// chunk-LLHMCNU6.js
var chunk_LLHMCNU6_exports = {};
__export(chunk_LLHMCNU6_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_LLHMCNU6_exports);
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
      paint: () => paint2
    });
    var demo = edition.profile.demo;
    var people = edition.profile.people;
    function settle(cents) {
      const n = cents.length, total = cents.reduce((a2, b2) => a2 + b2, 0);
      const base = Math.floor(total / n), remainder = total % n;
      const shares = cents.map((_, i) => base + Number(i < remainder));
      const delta = cents.map((v, i) => v - shares[i]);
      const donors = [], recipients = [];
      delta.forEach((v, i) => {
        if (v) (v > 0 ? recipients : donors).push({ id: i, left: Math.abs(v) });
      });
      donors.sort((a2, b2) => b2.left - a2.left);
      recipients.sort((a2, b2) => b2.left - a2.left);
      const pairs = [];
      let a = 0, b = 0;
      while (a < donors.length && b < recipients.length) {
        const d = donors[a], r = recipients[b];
        const amount2 = Math.min(d.left, r.left);
        pairs.push([d.id, r.id, amount2]);
        d.left -= amount2;
        r.left -= amount2;
        if (!d.left) a++;
        if (!r.left) b++;
      }
      return { total, shares, delta, base, remainder, pairs };
    }
    var amount = (fen) => (fen / 100).toFixed(2);
    var deep = edition.palette[0];
    var teal = edition.palette[1];
    var orange = edition.palette[2];
    var paper = edition.palette[3];
    var fog = "#e8ede7";
    var blue = edition.palette[4];
    var dim = "#506b68";
    var initial = () => ({ paid: demo.slice(), size: edition.profile.size, preview: true, tab: "receipt", who: 0, temp: 0, notice: "", until: -1 });
    var s = initial();
    var cap = (n) => Math.max(0, Math.min(9999999, n));
    var active = () => s.paid.slice(0, s.size);
    function update(u, i, v) {
      s.paid[i] = cap(v);
      s.preview = false;
      u.sound("tap");
    }
    function open(u, tab) {
      s.tab = tab;
      u.sound("tap");
    }
    function edit(u, i) {
      s.who = i;
      s.temp = s.paid[i];
      open(u, "edit");
    }
    function hit(u, x, y, w, h, label, cb, bg = teal, fg = paper, size2 = 28) {
      const v = u.down(x, y, w, h) ? 4 : 0;
      u.rect(x, y + 6, w, h - 10, 21, "#163a3a24");
      u.rect(x, y + 3 + v, w, h - 10, 21, bg);
      u.text(label, x + w / 2, y + h / 2 - 3 + v, size2, fg, 800, "center", w - 19);
      u.hit(x, y, w, h, cb);
    }
    function broken(u, y, width = 420) {
      for (let k = 0; k < width; k += 14) u.line(240 - width / 2 + k, y, 240 - width / 2 + k + 6, y, "#94aea2", 1.49);
    }
    function backdrop(u, h = 239) {
      u.fill("#edebdb");
      for (let y = 156; y < u.bottom + 23; y += 36) u.line(u.left, y, u.right, y, "#6e9d9223", 1.11);
      u.photo("postcard", u.left, u.top, u.right - u.left, h - u.top, 0.707, 0.54);
      u.rect(u.left, h - 4, u.right - u.left, 10, 0, "#f9b549");
    }
    function stub(u, top, end) {
      u.rect(4, top + 7, 472, end - top, 28, "#2f605324");
      u.rect(4, top, 472, end - top, 28, paper, "#d7decd", 1);
    }
    function emblem(u, x, y, k = 1) {
      const l = 31 * k;
      u.circle(x, y, l, null, "#157067", 2.3);
      u.circle(x, y, l - 4, null, "#157067", 1);
      u.ellipse(x, y, 6, 16, teal, -0.49);
      u.poly([[x - l * 0.72, y + 7], [x + 3, y - 8], [x + l * 0.57, y - 8], [x + l * 0.56, y - 5], [x + 3, y], [x - l * 0.72, y + 11]], teal);
    }
    function feedView(u) {
      const r = settle(active()), n = s.size;
      backdrop(u, 294);
      u.ink("\u65C5\u884C\u5206\u8D26\u5355", 17, 91, 48, paper, "#0a5457", 6, 4, 364, 900, "left", "#05444ad9");
      u.rect(21, 135, 228, 40, 20, "#064d52e8");
      u.text("TRAVEL   /   " + n + " \u4EBA\u540C\u884C", 135, 154, 19, "#fff1bf", 800);
      stub(u, 216, 814);
      u.text("\u5171\u82B1\u4E86\u591A\u5C11", 33, 261, 24, dim, 700, "left");
      u.text("\xA5 " + amount(r.total), 31, 324, 57, deep, 900, "left", 349);
      emblem(u, 412, 287, 1.1);
      broken(u, 375);
      for (const x of [4, 476]) u.circle(x, 375, 12, "#dfdfcf");
      u.text("\u4F19\u4F34", 35, 406, 20, dim, 800, "left");
      u.text("\u57AB\u4ED8\u91D1\u989D / \u5143", 170, 406, 20, dim, 800, "left");
      u.text("\u6BCF\u6B21 10 \u5143", 410, 406, 19, dim, 800, "center", 110);
      const start = Math.min(n - 3, Math.max(0, s.who - 1));
      for (let j = 0; j < Math.min(3, n); j++) {
        const i = Math.max(0, start) + j, y = 471 + j * 101;
        u.img("bag" + i, 55, y - 4, 81, 0, Math.sin(u.t * 1.3 + i) * 0.04);
        u.text(people[i], 101, y, 23, deep, 800, "left", 61);
        u.text(amount(s.paid[i]), 169, y, 28, deep, 800, "left", 123);
        for (let k = 0; k < 2; k++) {
          const x = 329 + 94 * k, down = u.down(x - 46, y - 46, 92, 92);
          u.circle(x, y + (down ? 4 : 0), 33, k ? teal : "#e3efe6");
          u.line(x - 12, y + (down ? 4 : 0), x + 12, y + (down ? 4 : 0), k ? paper : teal, 4);
          if (k) u.line(x, y - 12 + (down ? 4 : 0), x, y + 12 + (down ? 4 : 0), paper, 4);
          u.hit(x - 46, y - 46, 92, 92, () => update(u, i, s.paid[i] + (k ? 1e3 : -1e3)));
        }
        if (j < 2) u.line(34, y + 49, 446, y + 49, "#ccdace", 1.2);
      }
      broken(u, 728);
      const note = s.preview ? "\u53EF\u8C03\u6574\u793A\u4F8B\u91D1\u989D\uFF0C\u8FDB\u53BB\u540E\u80FD\u6539\u4EBA\u6570" : n > 3 ? "\u5F53\u524D\u663E\u793A\u5176\u4E2D\u4E09\u4EBA\uFF0C\u5168\u90E8\u660E\u7EC6\u89C1\u7ED3\u7B97\u5355" : "\u6BCF\u4EBA\u7EA6 \xA5 " + (r.total / 100 / n).toFixed(2);
      u.text(note, 240, 770, 22, blue, 700, "center", 420);
      hit(u, 7, 845, 466, 103, "\u67E5\u770B\u5206\u8D26\u65B9\u6848  \u203A", () => {
        s.tab = "receipt";
        u.sound("good");
        u.enter();
      }, orange, paper, 30);
    }
    function heading(u, caption, plain = false) {
      backdrop(u, 193);
      u.ink(caption, 16, 56, 39, paper, "#12565a", 5, 3, 384, 900, "left");
      if (!plain) {
        u.rect(18, 98, 243, 38, 19, "#105355ed");
        u.text(s.preview ? "\u6D77\u8FB9\u4E09\u65E5\u6E38  \xB7  \u793A\u4F8B" : "\u672C\u6B21\u65C5\u884C  \xB7  " + s.size + " \u4EBA", 141, 116, 20, "#fff3cc", 700, "center", 216);
      }
    }
    function receipt(u) {
      heading(u, "\u65C5\u884C\u7ED3\u7B97\u5355");
      stub(u, 165, 797);
      const r = settle(active());
      u.text("\u5408\u8BA1 / \u5143", 31, 211, 22, dim, 700, "left");
      u.text("\u4EBA\u5747\u7EA6 / \u5143", 449, 211, 22, dim, 700, "right");
      u.text(amount(r.total), 28, 267, 42, deep, 900, "left", 220);
      u.text((r.total / 100 / s.size).toFixed(2), 450, 267, 38, teal, 900, "right", 193);
      broken(u, 311);
      u.text("\u8C01\u8F6C\u7ED9\u8C01", 32, 350, 26, deep, 800, "left");
      u.text(r.pairs.length + " \u7B14\u8F6C\u8D26", 447, 351, 21, dim, 700, "right");
      if (!r.pairs.length) {
        u.img("bag0", 195, 498, 158, 0, -0.21);
        u.img("bag1", 303, 503, 154, 0, 0.189);
        u.text(r.total ? "\u5DF2\u7ECF\u5E73\u5206\u5566" : "\u8FD8\u6CA1\u6709\u57AB\u4ED8\u8BB0\u5F55", 240, 620, 29, teal, 800);
      } else {
        const gap = Math.min(117, 328 / r.pairs.length);
        const top = 541 - (r.pairs.length - 1) * gap / 2;
        r.pairs.forEach(([a, b, amt], j) => {
          const y = top + j * gap;
          u.img("bag" + a, 49, y, 63);
          u.text(people[a], 85, y, 24, deep, 800, "left", 60);
          u.line(145, y, 169, y, orange, 3);
          u.line(163, y - 6, 170, y, orange, 3);
          u.line(163, y + 6, 170, y, orange, 3);
          u.text(people[b], 195, y, 24, deep, 800, "left", 67);
          u.text("\xA5 " + amount(amt), 445, y, 27, orange, 900, "right", 182);
        });
      }
      broken(u, 713);
      const detail = r.remainder ? "\u4F59 " + r.remainder + " \u5206\uFF0C\u6309\u6210\u5458\u987A\u5E8F\u5404\u591A\u5206\u644A 1 \u5206" : "\u6BCF\u4EBA\u7684\u5E94\u4ED8\u91D1\u989D\u6070\u597D\u76F8\u7B49";
      u.text(detail, 240, 753, 21, dim, 600, "center", 414);
      hit(u, 6, 842, 176, 105, "\u65B0\u5EFA", () => open(u, "size"), "#d4e5dc", teal);
      hit(u, 197, 842, 277, 105, "\u4FEE\u6539\u57AB\u4ED8", () => open(u, "list"));
    }
    function list(u) {
      heading(u, "\u6BCF\u4EBA\u57AB\u4ED8\u4E86\u591A\u5C11");
      stub(u, 142, 805);
      u.text("\u65C5\u884C\u4F19\u4F34", 38, 176, 20, dim, 700, "left");
      u.text("\u70B9\u4E00\u884C\u6539\u91D1\u989D", 442, 176, 20, dim, 700, "right");
      const r = settle(active());
      const h = Math.min(135, 583 / s.size), start = 495 - h * s.size * 0.5;
      for (let i = 0; i < s.size; i++) {
        const y = start + h * (i + 0.5);
        if (u.down(16, y - h / 2, 448, h)) u.rect(19, y - h / 2 + 6, 441, h - 10, 24, fog);
        u.img("bag" + i, 62, y, Math.min(93, h * 0.93));
        u.text(people[i], 117, y - 1, 27, deep, 800, "left");
        u.text("\xA5 " + amount(s.paid[i]), 407, y - 15, 27, deep, 900, "right", 223);
        u.text("\u5E94\u4ED8 " + amount(r.shares[i]), 407, y + 18, 19, dim, 600, "right");
        u.text("\u203A", 436, y - 1, 44, teal, 600);
        u.hit(16, y - h * 0.5, 450, h, () => edit(u, i));
        if (i < s.size - 1) u.line(37, y + h / 2, 442, y + h / 2, "#ccdace", 1.2);
      }
      hit(u, 6, 841, 180, 105, "\u6362\u4EBA\u6570", () => open(u, "size"), "#d4e5dc", teal);
      hit(u, 198, 841, 276, 105, "\u7B97\u4E00\u7B97", () => open(u, "receipt"));
    }
    function editor(u) {
      heading(u, "\u8C03\u6574\u57AB\u4ED8", true);
      stub(u, 117, 788);
      u.img("bag" + s.who, 83, 217, 145, 0, 0.045 * Math.sin(2 * u.t));
      u.text(people[s.who] + "  \xB7  \u57AB\u4ED8\u91D1\u989D", 166, 174, 22, dim, 800, "left", 283);
      u.text("\xA5 " + amount(s.temp), 165, 239, 45, deep, 900, "left", 278);
      broken(u, 315);
      u.text("\u70B9\u6309\u589E\u51CF\uFF0C\u53EF\u7CBE\u786E\u5230\u5206", 240, 350, 21, dim, 600, "center", 412);
      const steps = [1e5, 1e4, 1e3, 100, 10, 1];
      for (let j = 0; j < 6; j++) {
        const x = 19 + j % 3 * 149, y = 380 + (j > 2 ? 201 : 0), val = steps[j];
        for (let k = 0; k < 2; k++) {
          const text = (k ? "\u2212" : "+") + val / 100;
          hit(u, x, y + k * 94, 141, 92, text, () => {
            s.temp = cap(s.temp + (k ? -1 : 1) * val);
            u.sound("tap");
          }, k ? "#f7dfcf" : "#d9eee2", k ? orange : teal, 26);
        }
      }
      hit(u, 6, 841, 131, 105, "\u53D6\u6D88", () => open(u, "list"), "#d4e5dc", teal, 25);
      hit(u, 146, 841, 128, 105, "\u6E05\u96F6", () => {
        s.temp = 0;
        u.sound("tap");
      }, "#ffebd8", orange, 25);
      hit(u, 283, 841, 191, 105, "\u786E\u5B9A", () => {
        update(u, s.who, s.temp);
        s.tab = "list";
      });
    }
    function size(u) {
      heading(u, "\u65B0\u5EFA\u5206\u8D26", true);
      stub(u, 120, 785);
      u.text("\u51E0\u4E2A\u4EBA\u4E00\u8D77\u51FA\u53D1\uFF1F", 240, 184, 33, deep, 900);
      u.text("\u9009\u62E9\u4EBA\u6570\uFF0C\u53E6\u5F00\u4E00\u5F20\u7A7A\u767D\u8D26\u5355", 240, 235, 21, dim);
      for (let i = 0; i < 5; i++) {
        const x = 89 + i % 3 * 151, y = 369 + 218 * (i > 2 ? 1 : 0);
        u.rect(x - 67, y - 90, 134, 183, 28, "#e3eee8");
        u.img("bag" + i, x, y - 24, 115);
        u.text(i + 2 + " \u4EBA", x, y + 55, 27, teal, 800);
        u.hit(x - 69, y - 97, 138, 194, () => {
          Object.assign(s, initial(), { size: i + 2, paid: Array(6).fill(0), preview: false, tab: "list" });
          u.sound("tap");
        });
      }
      hit(u, 327, 502, 127, 166, "\u793A\u4F8B", () => {
        Object.assign(s, initial(), { tab: "list" });
        u.sound("tap");
      }, "#f5dfbd", orange, 25);
      u.text("\u65B0\u5EFA\u540E\u4F1A\u6E05\u7A7A\u5F53\u524D\u8D26\u5355", 240, 729, 22, orange, 700);
      hit(u, 6, 838, 467, 110, "\u4FDD\u7559\u5F53\u524D\u8D26\u5355", () => open(u, "list"));
    }
    function paint2(u, feed) {
      if (feed) feedView(u);
      else if (s.tab === "receipt") receipt(u);
      else if (s.tab === "list") list(u);
      else if (s.tab === "size") size(u);
      else editor(u);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "postcard": "assets/tripheader.jpg",
  "bag0": "assets/cases-case00.png",
  "bag1": "assets/cases-case01.png",
  "bag2": "assets/cases-case02.png",
  "bag3": "assets/cases-case03.png",
  "bag4": "assets/cases-case04.png",
  "bag5": "assets/cases-case05.png"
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
var original = { "key": "trip", "title": "\u65C5\u884C\u5206\u8D26\u5355", "action": "\u67E5\u770B\u5206\u8D26\u65B9\u6848  \u203A" };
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
