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

// chunk-CATDH2LI.js
var chunk_CATDH2LI_exports = {};
__export(chunk_CATDH2LI_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_CATDH2LI_exports);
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
    var styles = edition.profile.styles;
    var preset = () => {
      const [length, width, loss, style2] = edition.profile.room;
      return apply({ length, width, loss }, style2);
    };
    function apply(p2, k) {
      const [, a, b, box, fen] = styles[k];
      return { ...p2, style: k, a, b, box, fen };
    }
    function calculate(p2) {
      const area = p2.length * p2.width, unit = p2.a * p2.b;
      const exact = Math.ceil(area / unit), pieces = Math.ceil(area * (100 + p2.loss) / (unit * 100));
      const boxes = Math.ceil(pieces / p2.box), buy = boxes * p2.box, total = p2.fen * buy;
      return { area, unit, exact, pieces, boxes, buy, total, allowance: pieces - exact, extra: buy - pieces };
    }
    var ink = edition.palette[0];
    var jade = edition.palette[1];
    var peach = edition.palette[2];
    var warm = edition.palette[3];
    var paper = edition.palette[4];
    var muted = "#5d7064";
    var rule = "#bbc5b1";
    var p = preset();
    var page = "dims";
    var step = 10;
    var priceStep = 100;
    var changed = -4;
    var note = "";
    function jump(u, id) {
      page = id;
      u.sound("tap");
    }
    var metre = (cm) => (cm / 100).toFixed(2);
    var money = (n) => (n / 100).toFixed(2);
    function floor(u) {
      u.fill(warm);
      for (let i = -31; i < 43; i++) {
        u.line(u.left, i * 44 + (u.left - 240) * 0.53, u.right, i * 44 + (u.right - 240) * 0.53, "#7c9c9428", 1);
        u.line(u.left, i * 44 - (u.left - 240) * 0.53, u.right, i * 44 - (u.right - 240) * 0.53, "#7c9c9428", 1);
      }
    }
    function button(u, x, y, w, h, txt, cb, base = jade, color = paper, size = 26) {
      const press = u.down(x, y, w, h);
      u.rect(x, y + 8 + (press ? 3 : 0), w, h - 14, 21, "#112c2622");
      u.rect(x, y + 4 + (press ? 3 : 0), w, h - 14, 21, base);
      u.text(txt, x + w / 2, y + h / 2 + (press ? 2 : -2), size, color, 800, "center", w - 12);
      u.hit(x, y, w, h, cb);
    }
    function card(u, y, h) {
      u.rect(4, y + 6, 472, h, 26, "#38523d1a");
      u.rect(4, y, 472, h, 26, paper, "#cfcebb", 1.6);
    }
    function title(u, name, code, y = 17) {
      u.line(15, y + 1, 15, y + 63, peach, 6);
      u.text(code, 32, y + 6, 17, jade, 800, "left", 404);
      u.text(name, 30, y + 48, 38, ink, 900, "left", 404);
    }
    function room(u, x, y, w) {
      const age = u.t - changed;
      u.ellipse(x, y + w * 0.248, w * 0.361, w * 0.103, "#7e644a1c", -0.032);
      u.img("room" + p.style, x, y, w * (age < 0.32 ? 1 - 0.034 * Math.sin(age / 0.32 * Math.PI) : 1));
    }
    function swatch(u, k, x, y) {
      const [name, a, b, box, fen, tone] = styles[k], on = k === p.style;
      u.rect(x - 54, y - 53, 108, 108, 22, on ? jade : paper, on ? jade : "#d6d4c5", 1.55);
      const X = x - 26, Y = y - 38;
      for (let j = 0; j < 4; j++) {
        u.rect(X + j % 2 * 27, Y + Math.floor(j / 2) * 15, 25, 13, 1, k === 2 && (j === 0 || j === 3) ? "#fffbe4" : tone, "#99815955", 1);
      }
      u.text(name, x, y + 10, 21, on ? paper : ink, 800);
      u.text(a + "\xD7" + b, x, y + 34, 18, on ? "#deedc2" : muted, 600);
      u.hit(x - 56, y - 55, 112, 112, () => {
        p = apply(p, k);
        changed = u.t;
        note = "";
        u.sound("tap");
      });
    }
    function feedView(u, v) {
      title(u, "\u74F7\u7816\u7528\u91CF\u8BA1\u7B97\u5668", "HOME STUDIO   /   \u5730\u9762\u94FA\u8D34");
      room(u, 240, 279, 454);
      u.rect(12, 397, 149, 54, 14, jade);
      u.text("\u98CE\u683C\u793A\u610F", 86, 424, 21, paper, 800);
      for (let j = 0; j < 4; j++) swatch(u, j, 63 + j * 118, 531);
      card(u, 612, 203);
      u.text(metre(p.length) + " \xD7 " + metre(p.width) + " \u7C73", 27, 650, 24, ink, 800, "left", 241);
      u.text("\u635F\u8017 " + p.loss + "%", 451, 650, 22, muted, 600, "right", 146);
      u.line(29, 685, 451, 685, rule, 1.25);
      const rows = [[v.pieces + " \u7247", "\u542B\u635F\u8017\u7528\u91CF"], [v.boxes + " \u7BB1", "\u6574\u7BB1\u8D2D\u5165"], ["\xA5" + money(v.total), "\u9884\u8BA1\u7816\u6B3E"]];
      rows.forEach(([a, b], i) => {
        const x = [79, 225, 383][i];
        u.text(a, x, 732, 31, i === 2 ? peach : jade, 900, "center", i === 2 ? 167 : 130);
        u.text(b, x, 778, 20, muted, 600, "center", 139);
      });
      button(u, 6, 847, 468, 105, "\u4FEE\u6539\u5C3A\u5BF8\u548C\u62A5\u4EF7  \u203A", () => {
        page = "dims";
        u.sound("tap");
        u.enter();
      }, jade, paper, 30);
    }
    function compact(u, v, type) {
      const summary2 = type === "quote";
      title(u, summary2 ? "\u635F\u8017\u548C\u5355\u4EF7" : "\u8F93\u5165\u5B9E\u9645\u5C3A\u5BF8", summary2 ? "02  /  \u5305\u88C5\u53C2\u6570" : "01  /  \u77E9\u5F62\u5730\u9762");
      room(u, 393, 113, 183);
      u.text(metre(p.length) + " \xD7 " + metre(p.width) + " \u7C73", 17, 127, 26, muted, 700, "left", 266);
      u.text("\u7816\u578B " + p.a + " \xD7 " + p.b + " \u5398\u7C73", 17, 167, 23, jade, 800, "left", 260);
      card(u, 206, 109);
      u.text("\u6574\u7BB1\u4F30\u7B97", 25, 234, 19, muted, 700, "left");
      u.text(v.boxes + " \u7BB1  /  " + v.buy + " \u7247", 24, 278, 28, ink, 900, "left", 227);
      u.text("\xA5 " + money(v.total), 450, 260, 34, peach, 900, "right", 193);
    }
    function row(u, cy, id, name, unit, step2, lo, hi) {
      const left = 60, right = 420, w = 91, n = p[id];
      const value = (id === "fen" ? money(n) : n) + " " + unit;
      u.text(name, 126, cy, 23, muted, 700, "left", 111);
      u.text(value, 348, cy, 26, ink, 900, "right", 134);
      for (const k of [-1, 1]) {
        const x = k < 0 ? left : right, ok = k < 0 ? n > lo : n < hi;
        u.circle(x, cy, 33, ok ? "#e4ece4" : "#eeeae3");
        u.line(x - 11, cy, x + 11, cy, ok ? jade : "#95a89d", 4);
        if (k > 0) u.line(x, cy - 11, x, cy + 11, ok ? jade : "#95a89d", 4);
        u.hit(x - w / 2, cy - 47, w, 94, () => {
          const z = p[id] + step2 * k;
          p[id] = Math.min(hi, Math.max(lo, z));
          if (p[id] === n) {
            note = "\u8BE5\u9879\u8303\u56F4\u4E3A " + (id === "fen" ? money(lo) : lo) + " \u81F3 " + (id === "fen" ? money(hi) : hi) + " " + unit;
            changed = u.t;
            u.sound("bad");
          } else {
            note = "";
            u.sound("tap");
          }
        });
      }
    }
    function dims(u, v) {
      compact(u, v, "dims");
      card(u, 329, 409);
      const settings = [["length", "\u623F\u95F4\u957F", "cm", 20, 5e3], ["width", "\u623F\u95F4\u5BBD", "cm", 20, 5e3], ["a", "\u7816\u957F", "cm", 1, 300], ["b", "\u7816\u5BBD", "cm", 1, 300]];
      settings.forEach(([id, desc, unit, lo, hi], j) => {
        row(u, 383 + 101 * j, id, desc, unit, step, lo, hi);
        if (j < 3) u.line(28, 434 + j * 101, 452, 434 + j * 101, "#dbdfd4", 1);
      });
      const tip = note && u.t - changed < 2 ? note : "\u5C3A\u5BF8\u5355\u4F4D\u4E3A\u5398\u7C73\uFF0C\u5DE6\u4E0B\u53EF\u5207\u6362\u6B65\u957F";
      u.text(tip, 240, 782, 21, muted, 700, "center", 459);
      button(u, 6, 837, 184, 109, "\u6B65\u957F " + step + " cm", () => {
        step = step === 10 ? 1 : 10;
        u.sound("tap");
      }, "#dae6d8", jade, 24);
      button(u, 205, 837, 269, 109, "\u5305\u88C5\u4E0E\u5355\u4EF7", () => jump(u, "quote"));
    }
    function quote(u, v) {
      compact(u, v, "quote");
      card(u, 329, 474);
      row(u, 389, "loss", "\u7559\u635F\u8017", "%", 1, 0, 50);
      row(u, 493, "box", "\u6BCF\u7BB1", "\u7247", 1, 1, 120);
      row(u, 597, "fen", "\u6BCF\u7247", "\u5143", priceStep, 0, 999999);
      for (let i = 0; i < 3; i++) u.line(32, 442 + i * 103, 448, 442 + i * 103, "#dbdfd4", 1);
      u.text("\u8C03\u4EF7\u6B65\u957F", 65, 712, 21, muted, 700, "center", 105);
      [1e3, 100, 10, 1].forEach((val, j) => {
        const x = 112 + j * 90;
        const sel = val === priceStep;
        button(u, x, 670, 88, 91, "\xA5" + val / 100, () => {
          priceStep = val;
          u.sound("tap");
        }, sel ? jade : "#e3ece4", sel ? paper : jade, 20);
      });
      u.text(note && u.t - changed < 2 ? note : "\u5355\u4EF7\u6309\u6BCF\u7247\u586B\u5199\uFF0C\u8BF7\u6838\u5BF9\u5B9E\u9645\u5305\u88C5\u3002", 240, 781, 19, muted, 700, "center", 428);
      button(u, 6, 837, 184, 109, "\u4E0A\u4E00\u6B65", () => jump(u, "dims"), "#dae6d8", jade);
      button(u, 205, 837, 269, 109, "\u770B\u91C7\u8D2D\u660E\u7EC6", () => jump(u, "summary"));
    }
    function summary(u, v) {
      title(u, "\u5730\u7816\u91C7\u8D2D\u5355", "03  /  \u7528\u91CF\u4F30\u7B97");
      u.text(metre(p.length) + " \xD7 " + metre(p.width) + " \u7C73", 17, 131, 28, jade, 800, "left", 240);
      room(u, 367, 105, 215);
      card(u, 201, 591);
      const list = [
        ["\u5730\u9762\u9762\u79EF", v.area / 1e4 + " \u33A1"],
        ["\u5355\u7247\u9762\u79EF", v.unit / 1e4 + " \u33A1"],
        ["\u6309\u9762\u79EF\u5411\u4E0A\u53D6\u6574", v.exact + " \u7247"],
        ["\u542B " + p.loss + "% \u635F\u8017", v.pieces + " \u7247"],
        ["\u6BCF\u7BB1 " + p.box + " \u7247", v.boxes + " \u7BB1  /  " + v.buy + " \u7247"],
        ["\u6574\u7BB1\u591A\u51FA", v.extra + " \u7247"],
        ["\u7816\u6B3E\u5408\u8BA1", "\xA5 " + money(v.total)]
      ];
      list.forEach(([n, x], j) => {
        const y = 246 + j * 65;
        u.text(n, 33, y, 23, j === 6 ? ink : muted, 700, "left", 192);
        u.text(x, 445, y, j === 6 ? 35 : 25, j === 6 ? peach : ink, 900, "right", 228);
        if (j !== 6) u.line(33, y + 32, 443, y + 32, "#d7ddce", 1.2);
      });
      u.text("\u6309\u51C0\u9762\u79EF\u52A0\u635F\u8017\u540E\u8FDB\u4F4D\uFF0C\u6574\u7BB1\u8BA1\u8D39\u3002", 240, 717, 20, muted, 600, "center", 406);
      u.text("\u4E0D\u542B\u4EBA\u5DE5\u3001\u8F85\u6599\u548C\u5F02\u5F62\u5207\u5272\uFF0C\u94FA\u8D34\u524D\u987B\u590D\u5C3A\u3002", 240, 756, 19, muted, 600, "center", 420);
      button(u, 7, 839, 186, 109, "\u66F4\u6362\u7816\u578B", () => jump(u, "style"), "#dae6d8", jade);
      button(u, 209, 839, 263, 109, "\u4FEE\u6539\u53C2\u6570", () => jump(u, "dims"));
    }
    function style(u, v) {
      title(u, "\u66F4\u6362\u7816\u578B", "SAMPLE LIBRARY  /  \u9970\u9762\u793A\u610F");
      room(u, 240, 320, 476);
      for (let j = 0; j < 4; j++) swatch(u, j, 63 + j * 118, 616);
      u.text("\u9884\u8BBE\u540C\u6B65\u66F4\u65B0\u7816\u5C3A\u5BF8\u3001\u6BCF\u7BB1\u7247\u6570\u548C\u53C2\u8003\u4EF7\u3002", 240, 732, 21, muted, 700, "center", 455);
      u.text("\u5207\u6362\u540E\u53EF\u4EE5\u518D\u6309\u5B9E\u9645\u5305\u88C5\u4FEE\u6539\u3002", 240, 771, 21, muted);
      button(u, 7, 837, 466, 109, "\u6838\u5BF9\u5C3A\u5BF8", () => jump(u, "dims"));
    }
    function paint2(u, feed) {
      const v = calculate(p);
      floor(u);
      if (feed) feedView(u, v);
      else if (page === "dims") dims(u, v);
      else if (page === "quote") quote(u, v);
      else if (page === "style") style(u, v);
      else summary(u, v);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "room0": "assets/tile-room00.png",
  "room1": "assets/tile-room01.png",
  "room2": "assets/tile-room02.png",
  "room3": "assets/tile-room03.png"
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
var original = { "key": "tile", "title": "\u74F7\u7816\u7528\u91CF\u8BA1\u7B97\u5668", "action": "\u4FEE\u6539\u5C3A\u5BF8\u548C\u62A5\u4EF7  \u203A" };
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
