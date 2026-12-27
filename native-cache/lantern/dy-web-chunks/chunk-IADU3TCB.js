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

// chunk-IADU3TCB.js
var chunk_IADU3TCB_exports = {};
__export(chunk_IADU3TCB_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_IADU3TCB_exports);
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
    var chapter = edition.profile.chapter;
    var ends = edition.profile.ends;
    function clues(path2) {
      const has = (k) => path2.indexOf(k) >= 0;
      return { tea: has("tea"), boat: has("boat"), tune: has("elder") || has("book") || has("recall"), seam: has("seam") };
    }
    function info(path2) {
      const id = path2[path2.length - 1], v = clues(path2);
      if (id[0] === "E" || id === "ring") return null;
      const n = chapter[id].slice();
      if (id === "book" && !v.seam) n[3] = "\u5E08\u7236\u5728\u8D26\u518C\u91CC\u5939\u4E86\u4E00\u5BF9\u94C3\u7684\u62D3\u6837\uFF0C\u4E00\u679A\u7CFB\u7389\uFF0C\u4E00\u679A\u7D20\u9762\u3002\u7EB8\u89D2\u5199\u7740\u4E00\u884C\u5B57\u3002";
      if (id === "tea" && v.boat) {
        n[3] = "\u4F60\u8BF4\u8D77\u90A3\u4E2A\u4E0D\u6562\u4E0A\u5CB8\u7684\u8239\u592B\u3002\u8001\u5987\u4EBA\u5FD9\u53EB\u4F60\u628A\u8336\u653E\u56DE\u7089\u4E0A\uFF0C\u81EA\u5DF1\u8DD1\u4E0A\u77F3\u6865\u3002";
        n[4] = "\u201C\u6211\u4E0D\u4E0B\u53BB\uFF0C\u4ED6\u8FD8\u4EE5\u4E3A\u6211\u8981\u7F5A\u4ED6\u3002\u201D";
        n[5] = ["\u966A\u5979\u5230\u6865\u5934\u4E3E\u706F", "wind"];
        n[6] = ["\u66FF\u963F\u6E21\u5199\u4E00\u5C01\u5BB6\u4E66", "E0"];
      }
      if (id === "boat" && v.tea) {
        n[3] = "\u4F60\u8BF4\u8D77\u6E21\u53E3\u90A3\u4E24\u676F\u8336\u3002\u8239\u592B\u89E3\u4E0B\u7D20\u9762\u94C3\uFF0C\u624B\u6296\u5F97\u5389\u5BB3\uFF0C\u8239\u7BD9\u4E5F\u843D\u8FDB\u4E86\u6C34\u91CC\u3002";
        n[4] = "\u201C\u53EB\u6211\u4E00\u58F0\uFF0C\u53EB\u4E00\u58F0\u6211\u5C31\u56DE\u53BB\u3002\u201D";
        n[5] = ["\u628A\u706F\u4E3E\u7ED9\u4ED6\u770B", "wind"];
        n[6] = ["\u56DE\u706F\u574A\u5199\u4E0B\u6BCD\u4EB2\u7684\u8BDD", "E0"];
      }
      if (id === "wind") {
        if (!v.boat) n[3] = "\u5927\u96FE\u628A\u6E21\u53E3\u541E\u6CA1\u4E86\u3002\u8336\u644A\u7684\u706F\u82AF\u7184\u4E86\uFF0C\u8001\u5987\u4EBA\u7D27\u7D27\u6293\u7740\u4F60\u7684\u624B\u3002";
        if (!v.tea) n[3] = "\u8239\u521A\u9A76\u5230\u6865\u4E0B\uFF0C\u98CE\u628A\u7BF7\u706F\u5439\u706D\u4E86\u3002\u8239\u592B\u8BF4\uFF0C\u53EA\u770B\u89C1\u6865\u5934\u4E00\u70B9\u5FAE\u5149\u3002";
      }
      if (id === "call") {
        n[5] = [v.tune ? "\u7167\u6697\u53F7\u6447\u94C3\uFF0C\u4E24\u77ED\u4E00\u957F" : "\u8BD5\u7740\u6447\u54CD\u94DC\u94C3", "sound"];
        if (!v.boat) n[5] = ["\u5148\u628A\u8336\u644A\u7684\u4E8B\u5199\u7ED9\u4ED6", "E0"];
        if (!v.tea) n[5] = ["\u628A\u8239\u592B\u7684\u8BDD\u5199\u7ED9\u6BCD\u4EB2", "E0"];
      }
      return n;
    }
    function advance(path2, which) {
      const node = info(path2), v = clues(path2);
      let key = node[5 + which][1];
      if (key === "sound") key = "ring";
      return path2.concat(key);
    }
    function signal(path2, code) {
      const prev = path2.slice(0, path2.indexOf("ring"));
      if (code === "001") return path2.concat("E3");
      return prev.includes("recall") ? prev : prev.concat("recall");
    }
    var night = edition.palette[0];
    var sea = edition.palette[1];
    var ruby = edition.palette[2];
    var gold = edition.palette[3];
    var glow = edition.palette[4];
    var cream = "#fff2d6";
    var mint = "#bcd8cd";
    var sienna = "#59231f";
    var notes = "";
    var path = ["start"];
    var seen = 0;
    var panel = false;
    var preview = false;
    var at = -10;
    var here = () => path[path.length - 1];
    var end = () => here()[0] === "E";
    var num = () => Number(here().slice(1));
    var count = (u) => ends.filter((_, j) => ((u.best | seen) & 1 << j) > 0).length;
    function bloom(u, x, y, r, a) {
      const c = u.ctx;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      for (let i = 0; i < 5; i++) {
        c.rotate(Math.PI * 2 / 5);
        u.ellipse(0, r * 0.61, 0.45 * r, r * 0.585, "#b63a31");
        u.ellipse(0, r * 0.452, 0.31 * r, r * 0.41, "#dc7050");
      }
      u.circle(0, 0, r * 0.31, gold);
      c.restore();
    }
    function picture(u, n, x, y, w, h, anim = 0) {
      const focusX = [0.48, 0.57, 0.625, 0.569, 0.473, 0.5, 0.5, 0.526, 0.608, 0.507, 0.492, 0.544];
      const focusY = [0.495, 0.537, 0.45, 0.64, 0.491, 0.389, 0.6, 0.495, 0.677, 0.739, 0.594, 0.483];
      u.photo("ABC"[Math.floor(n / 4)], x, y, w, h, focusX[n], focusY[n], n % 4, 2, 2, 1.029 + anim);
    }
    function scene(u, n, stop = 462) {
      u.fill(night);
      const W = u.right - u.left;
      picture(u, n, u.left, u.top, W, stop - u.top, 9e-3 + 9e-3 * Math.sin(u.t * 0.472));
      const age = u.t - at;
      const H = stop - u.top;
      for (let j = 0; j < 36; j++) {
        const x = u.left + (j * 97.45 + u.t * 6) % W + 15 * Math.sin(2.3 * j + u.t * 0.64);
        const t = (u.t * (11 + j % 4 * 5) + 141.32 * j) % H;
        if (j % 6 === 2) {
          const y = u.top + t;
          u.ellipse(x, y, 5, 2.75, "#da533ab8", u.t + j * 1.67);
        } else {
          const y = stop - t, r = 1.6 + 1.04 * Math.sin(j + 0.94 * u.t);
          u.circle(x, y, r * 2.42, "#ffcd6a31");
          u.circle(x, y, r, "#ffe091c5");
        }
      }
      for (let j = 0; j < 35; j++) {
        const a = 1 - Math.cos((j + 1) * Math.PI / 70);
        u.rect(u.left, stop - (35 - j) * 5, W, 5.6, 0, "rgba(15,36,44," + a + ")");
      }
      if (age >= 0 && age < 0.31) u.rect(u.left, u.top, W, H, 0, "rgba(20,30,33," + (0.58 - 0.58 * age / 0.31) + ")");
    }
    function caption(u, label, num2) {
      u.rect(6, 12, 150, 45, 22, "#101d20cd", "#eac2827f", 1.1);
      u.text(label, 81, 33, 19, glow, 700, "center", 138);
      u.rect(336, 12, 136, 45, 22, "#101d20cd", "#eac2827f", 1.1);
      u.text(num2, 404, 33, 18, cream, 700, "center", 114);
    }
    function rule(u, x, y, w) {
      u.line(x, y, x + w, y, "#e2b56f75", 1.28);
      for (let i = 0; i < 2; i++) u.ray(x + i * w, y, 6, gold, 0, 4, 0.54);
    }
    function action(u, j, label, hot, cb) {
      const x = 12, y = 641 + 110 * j, w = 456, h = 103;
      const v = u.down(x, y, w, h) ? 4 : 0, Y = y + v, fg = hot ? glow : mint;
      const frame = (q, fill, c, s) => {
        const a = x + q, b = Y + 7 + q, z = x + w - q, t = Y + h - 7 - q, k = 14;
        u.poly([[a + k, b], [z - k, b], [z, b + k], [z, t - k], [z - k, t], [a + k, t], [a, t - k], [a, b + k]], fill, c, s);
      };
      frame(0, hot ? ruby : sea, hot ? gold : "#8ca398", 2);
      frame(6, null, hot ? "#eaba74ad" : "#87a9976f", 1.2);
      for (let k = 0; k < 2; k++) u.ray(51 + 378 * k, Y + 51, 8, fg, 0, 4, 0.45);
      u.text(label, 240, Y + 50, 26, hot ? cream : mint, 800, "center", 346);
      u.hit(x, y, w, h, cb);
    }
    function nav(u, x, label, fn) {
      u.text(label, x, 905, 21, u.down(x - 109, 860, 218, 90) ? gold : mint, 700, "center", 200);
      u.hit(x - 109, 860, 218, 90, fn);
    }
    function decide(u, k) {
      path = advance(path, k);
      at = u.t;
      notes = "";
      if (end()) {
        seen |= 1 << num();
        u.record(seen);
        u.sound("gong");
      } else u.sound(["book", "recall", "elder", "seam"].includes(here()) ? "gong" : "whizz");
    }
    function reset(u) {
      path = ["start"];
      panel = preview = false;
      at = u.t;
      u.sound("whizz");
    }
    function header(u, txt) {
      u.ink(txt, 240, 386, 39, glow, night, 3.7, 1, 427);
      rule(u, 107, 428, 266);
    }
    function read(u, feed) {
      const view = feed && preview, unfurl = here() === "start" && !view;
      const n = view ? chapter.seam : info(path);
      scene(u, n[0]);
      caption(u, n[1], feed ? "\u56DB\u79CD\u7ED3\u5C40" : "\u706F\u5F71\u6E21  /  " + path.length);
      if (unfurl) u.img("title", 240, 343, 323);
      else header(u, n[2]);
      const y = 459;
      u.wrap(n[3], 240, y, 25, cream, 435, 37, 600);
      u.text(n[4], 240, 593, 23, glow, 700, "center", 443);
      if (feed) {
        action(u, 0, preview ? "\u5408\u4E0A\u8FD9\u76CF\u9C7C\u706F" : "\u5148\u770B\u4E00\u773C\u706F\u91CC\u7684\u7EBF\u7D22", false, () => {
          preview = !preview;
          at = u.t;
          u.sound(preview ? "gong" : "whizz");
        });
        action(u, 1, here() === "start" ? preview ? "\u4ECE\u8FD9\u679A\u94C3\u8FFD\u67E5\u4E0B\u53BB" : "\u63D0\u706F\u5165\u591C" : "\u56DE\u5230\u521A\u624D\u7684\u6545\u4E8B", true, () => {
          if (here() === "start" && preview) path = ["start", "seam"];
          preview = false;
          panel = false;
          at = u.t;
          u.sound("whizz");
          u.enter();
        });
        bloom(u, 138, 904, 9, 0.36);
        bloom(u, 342, 904, 9, 0.36);
        u.text("\u5143 \u5BB5 \u5947 \u8C2D", 240, 903, 20, gold, 600);
      } else {
        action(u, 0, n[5][0], true, () => decide(u, 0));
        action(u, 1, n[6][0], false, () => decide(u, 1));
        if (path.length > 1) nav(u, 121, "\u56DE\u5230\u4E0A\u4E00\u5E55", () => {
          if (path.length > 1) {
            path = path.slice(0, -1);
            at = u.t;
            u.sound("whizz");
          }
        });
        else u.text("\u7B2C\u4E00\u5E55", 121, 905, 20, gold, 700);
        bloom(u, 240, 905, 9.5, 0.48);
        nav(u, 359, "\u7ED3\u5C40\u518C   " + count(u) + " / 4", () => {
          panel = true;
          u.sound("tap");
        });
      }
    }
    function ending(u, feed, pure = false) {
      const n = ends[num()], y = pure ? 594 : 464, step = pure ? 26 : 23;
      scene(u, n[0], y - 1);
      caption(u, "\u706F\u5F71\u6E21   /   \u7EC8\u7BC7", "\u7ED3\u5C40  0" + (num() + 1));
      if (pure) u.img("title", 240, y - 171, 317);
      u.ink(n[1], 240, y - 66, 39, glow, night, 3.7, 1, 433);
      rule(u, 103, y - 22, 274);
      u.wrap(n[2], 240, y + 15, step, cream, 432, step + 11, 600);
      u.text(n[3], 240, y + (pure ? 135 : 97), step, cream, 600, "center", 440);
      u.text(n[4], 240, y + (pure ? 178 : 136), step + 2, glow, 800, "center", 448);
      if (pure) {
        bloom(u, 240, 845, 16, 0.37);
        u.text(n[5], 240, 903, 21, mint, 600);
        return;
      }
      action(u, 0, path.length > 1 ? "\u56DE\u5230\u4E0A\u4E00\u4E2A\u9009\u62E9" : "\u518D\u8D70\u4E00\u56DE", false, () => {
        if (path.length <= 1) reset(u);
        else {
          path = path.slice(0, -1);
          at = u.t;
          u.sound("whizz");
        }
      });
      action(u, 1, feed ? "\u56DE\u5230\u7ED3\u5C40\u518C" : "\u7FFB\u5F00\u7ED3\u5C40\u518C   " + count(u) + " / 4", true, () => {
        panel = true;
        u.sound("gong");
        if (feed) u.enter();
      });
      u.text(n[5], 240, 905, 18, mint, 600, "center", 419);
    }
    function ring(u, feed) {
      scene(u, 6);
      caption(u, "\u4E09\u66F4 \xB7 \u96FE\u6865", "\u706F\u5F71\u6E21   /   \u94C3\u8BED");
      header(u, "\u6572\u51FA\u56DE\u5BB6\u7684\u6697\u53F7");
      const known = clues(path).tune;
      u.text(known ? "\u60F3\u8D77\u4E86\uFF0C\u4E24\u77ED\u4E00\u957F\u3002" : "\u4E00\u5171\u4E09\u58F0\uFF0C\u4F60\u60F3\u600E\u4E48\u6572\uFF1F", 240, 467, 25, cream, 700);
      for (let i = 0; i < 3; i++) {
        const x = 123 + i * 117, y = 563;
        u.circle(x, y, 41, i === notes.length ? gold : sea, gold, 2.2);
        u.text(i < notes.length ? notes[i] === "0" ? "\u77ED" : "\u957F" : i + 1, x, y - 1, 24, i === notes.length ? sienna : glow, 800);
      }
      if (feed) {
        action(u, 0, "\u91CD\u542C\u94C3\u58F0", false, () => u.sound("gong"));
        action(u, 1, "\u7EE7\u7EED\u6447\u94C3", true, () => {
          panel = false;
          u.enter();
        });
        return;
      }
      for (let k = 0; k < 2; k++) action(u, k, k ? "\u957F\u94C3  \u2014" : "\u77ED\u94C3  \xB7", k === 0, () => {
        notes += String(k);
        u.sound(k ? "gong" : "bell");
        if (notes.length === 3) {
          path = signal(path, notes);
          notes = "";
          at = u.t;
          if (end()) {
            seen |= 1 << num();
            u.record(seen);
            u.sound("win");
          }
        }
      });
      nav(u, 121, notes.length ? "\u64A4\u56DE\u4E00\u58F0" : "\u56DE\u5230\u4E0A\u4E00\u5E55", () => {
        if (notes.length) notes = notes.slice(0, -1);
        else path = path.slice(0, -1);
        u.sound("tap");
      });
      nav(u, 359, "\u7ED3\u5C40\u518C   " + count(u) + " / 4", () => {
        panel = true;
        u.sound("tap");
      });
    }
    function collection(u) {
      scene(u, 3, 249);
      u.img("title", 240, 84, 237);
      u.ink("\u7ED3 \u5C40 \u518C     " + count(u) + " / 4", 240, 194, 24, cream, night, 3, 1);
      const hints = ["\u66FF\u6CA1\u4E0A\u5CB8\u7684\u4EBA\u634E\u4E00\u53E5\u8BDD", "\u8BA9\u9C7C\u706F\u987A\u6C34\u800C\u884C", "\u8BD5\u8BD5\u677E\u5F00\u7EA2\u7EBF", "\u95EE\u8FC7\u4E24\u5CB8\u7684\u4EBA\uFF0C\u8BB0\u4F4F\u94C3\u58F0"];
      ends.forEach(([frame, t], i) => {
        const y = 239 + i * 133, on = !!((u.best | seen) & 1 << i);
        u.rect(10, y, 460, 119, 15, on ? "#214044" : "#192f34", on ? "#ad8651" : "#365252", 1.5);
        if (on) picture(u, frame, 19, y + 9, 138, 101);
        else {
          u.rect(19, y + 9, 138, 101, 8, "#10242a");
          bloom(u, 88, y + 60, 16, 0.46);
        }
        u.text(on ? t : "\u672A\u6536\u96C6   0" + (i + 1), 178, y + 35, 25, on ? glow : mint, 800, "left", 270);
        u.text(on ? "\u8F7B\u70B9\u91CD\u6E29\u7ED3\u5C40" : hints[i], 178, y + 82, 19, on ? cream : "#9eb6ad", 600, "left", 271);
        if (on) u.hit(11, y, 458, 119, () => {
          path = ["E" + i];
          at = u.t;
          panel = false;
          u.sound("gong");
        });
      });
      btn(u, 9, "\u8FD4\u56DE\u6545\u4E8B", () => {
        panel = false;
        u.sound("tap");
      }, false);
      btn(u, 248, "\u91CD\u65B0\u5F00\u59CB", () => reset(u), true);
    }
    function btn(u, x, t, f, hot) {
      u.rect(x, 821, 222, 94, 19, hot ? ruby : sea, gold, 1.6);
      u.text(t, x + 111, 867, 26, glow, 800);
      u.hit(x, 818, 222, 101, f);
    }
    function canExport() {
      return end() && !panel;
    }
    function drawCard(u) {
      ending(u, false, true);
    }
    function paint2(u, feed) {
      if (panel && !feed) collection(u);
      else if (here() === "ring") ring(u, feed);
      else if (end()) ending(u, feed);
      else read(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "title": "assets/watermark.png",
  "A": "assets/lanternA.jpg",
  "B": "assets/lanternB.jpg",
  "C": "assets/lanternC.jpg"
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
var original = { "key": "lantern", "title": "\u706F\u5F71\u6E21", "action": "\u63D0\u706F\u5165\u591C" };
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
