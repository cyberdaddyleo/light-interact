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

// chunk-YJ6P2OYC.js
var chunk_YJ6P2OYC_exports = {};
__export(chunk_YJ6P2OYC_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_YJ6P2OYC_exports);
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
    function launch() {
      return { energy: edition.profile.resources[0], light: edition.profile.resources[1], radar: false, route: "", box: false, step: 0, end: -1 };
    }
    function rawAvailable(s2) {
      const pass = s2.radar;
      switch (s2.step) {
        case 0:
          return [["\u626B\u63CF\u73AF\u5F62\u5C71", 1, 1], ["\u76F4\u63A5\u53D1\u8F66", 0, 0]];
        case 1:
          return [["\u884C\u9A76\u5728\u5C71\u810A", 3, 2], ["\u7A7F\u8FC7\u5C71\u8C37", pass ? 1 : 4, pass ? 1 : 3]];
        case 2:
          return [["\u63A5\u4EBA\u5E76\u8F6C\u8FD0\u5CA9\u82AF", 3, 2], ["\u53EA\u63A5\u961F\u5458\u4E0A\u8F66", 1, 1]];
        case 3:
          return [["\u5C1D\u8BD5\u81EA\u884C\u8FD4\u822A", 3, 3], ["\u547C\u53EB\u8D27\u8FD0\u8231", 1, 1]];
        default:
          return [["\u540C\u6B65\u5CA9\u82AF\u6570\u636E", 1, 1], ["\u76F4\u63A5\u5165\u8231", 0, 0]];
      }
    }
    function proceed(s2, k) {
      if (s2.end >= 0) return s2;
      const [, costE, costL] = available(s2)[k];
      const leftE = s2.energy - costE, leftL = s2.light - costL;
      if (leftE < 0 || leftL < 0) return { ...s2, end: 5 };
      const n = { ...s2, energy: leftE, light: leftL, step: s2.step + 1 };
      if (s2.step === 0) n.radar = k === 0;
      if (s2.step === 1) n.route = k === 0 ? "\u5C71\u810A" : "\u5C71\u8C37";
      if (s2.step === 2) n.box = k === 0;
      if (s2.step === 3) {
        if (k) n.end = n.box ? 3 : 4;
        else if (!n.box) n.end = 2;
        else if (leftE === 0 || leftL === 0) n.end = 1;
      }
      if (s2.step === 4) n.end = k === 0 ? 0 : 1;
      return n;
    }
    var outcomes = edition.profile.outcomes;
    function rawSection(s2) {
      if (s2.end >= 0) return outcomes[s2.end];
      switch (s2.step) {
        case 0:
          return ["\u6708\u9762\u6551\u63F4", 0, ["\u201C\u5317\u9646\u7AD9\uFF0C\u542C\u5F97\u89C1\u5417\uFF1F\u6211\u662F\u5C0F\u5C9A\u3002\u201D", "\u73AF\u5F62\u5C71\u4E0B\uFF0C\u5730\u8D28\u8F66\u7A81\u7136\u5931\u53BB\u52A8\u529B\u3002", "\u5165\u591C\u524D\uFF0C\u63A5\u5979\u548C\u5CA9\u82AF\u56DE\u5BB6\u3002"]];
        case 1:
          return ["\u73AF\u5F62\u5C71\u5C94\u8DEF", 2, [s2.radar ? "\u96F7\u8FBE\u6807\u51FA\u4E00\u6761\u8FD1\u9053\uFF0C\u6CBF\u7740\u6697\u8C37\u8D70\u3002" : "\u6CA1\u6709\u96F7\u8FBE\u56FE\uFF0C\u8D70\u5C71\u8C37\u8981\u7ED5\u5F00\u843D\u77F3\u3002", "\u8F6C\u8FD0\u5CA9\u82AF\u8981\u7528\u4E09\u683C\u7535\u3001\u4E24\u683C\u5149\u3002", "\u81EA\u884C\u8FD4\u822A\u8FD8\u8981\u4E09\u683C\u7535\u3001\u4E09\u683C\u5149\u3002"]];
        case 2:
          return ["\u63A5\u5230\u5C0F\u5C9A", 3, ["\u4F60\u6CBF" + s2.route + "\u8D76\u5230\u3002\u5C0F\u5C9A\u7AD9\u5728\u8F66\u8FB9\u3002", "\u5979\u6307\u7740\u90A3\u53EA\u7BB1\u5B50\uFF0C\u201C\u4E00\u6574\u5E74\u7684\u5FC3\u8840\u3002\u201D", "\u81EA\u884C\u8FD4\u822A\u8981\u4E09\u683C\u7535\u3001\u4E09\u683C\u5149\u3002"]];
        case 3:
          return ["\u8FD4\u7A0B\u7A97\u53E3", 4, [s2.box ? "\u5CA9\u82AF\u5DF2\u56FA\u5B9A\u5728\u540E\u5EA7\u3002" : "\u5CA9\u82AF\u7559\u5728\u539F\u5730\uFF0C\u6807\u8BB0\u5DF2\u4E0A\u4F20\u3002", s2.energy < 3 || s2.light < 3 ? "\u8D44\u6E90\u4E0D\u8DB3\uFF0C\u5F3A\u884C\u542F\u52A8\u5C06\u89E6\u53D1\u9501\u6B62\u3002" : "\u9884\u68C0\u901A\u8FC7\uFF0C\u53EF\u4EE5\u5F00\u8F66\u56DE\u57FA\u5730\u3002", "\u8D27\u8FD0\u8231\u4E5F\u80FD\u63A5\u5E94\uFF0C\u8F66\u4F1A\u7559\u5728\u539F\u5730\u3002"]];
        default:
          return ["\u6700\u540E\u7684\u4FE1\u53F7", 1, ["\u62B5\u8FBE\u57FA\u5730\u524D\uFF0C\u536B\u661F\u521A\u597D\u5347\u8D77\u3002", "\u8FD8\u6709\u4E00\u6B21\u53D1\u5C04\u6570\u636E\u7684\u673A\u4F1A\u3002", "\u201C\u8981\u8BA9\u5730\u7403\u542C\u542C\u8FD9\u5757\u77F3\u5934\u5417\uFF1F\u201D"]];
      }
    }
    function section(s2) {
      if (s2.end >= 0) return outcomes[s2.end];
      const [title, lines] = edition.profile.script[s2.step];
      const [, im, orig] = rawSection(s2);
      const choices = lines.map((text, n) => s2.step === 1 && n === 0 && !s2.radar || s2.step === 2 && n === 0 && s2.route === "\u5C71\u8C37" || s2.step === 3 && (n === 0 && !s2.box || n === 1 && (s2.energy < 3 || s2.light < 3)) ? orig[n] : text);
      return [title, im, choices];
    }
    function available(s2) {
      return rawAvailable(s2).map((v, i) => [edition.profile.script[s2.step][i + 2], v[1], v[2]]);
    }
    var dark = edition.palette[0];
    var steel = edition.palette[1];
    var white = edition.palette[2];
    var ice = edition.palette[3];
    var orange = edition.palette[4];
    var lime = "#ffe3a7";
    var platinum = "#365364";
    var s = launch();
    var history = [];
    var intro = false;
    var book = false;
    var at = -2;
    var mask = 0;
    var review = -1;
    function step(u, k) {
      history.push(s);
      s = proceed(s, k);
      at = u.t;
      if (s.end >= 0) {
        mask |= 1 << s.end;
        u.record(mask);
        u.sound(s.end === 5 ? "bad" : "win");
      } else u.sound(s.step === 1 && s.radar || s.step === 3 ? "comm" : "tap");
    }
    function previous(u) {
      if (history.length) s = history.pop();
      book = false;
      review = -1;
      at = u.t;
      u.sound("comm");
    }
    function reset(u) {
      intro = book = false;
      review = -1;
      history = [];
      s = launch();
      at = u.t;
      u.sound("comm");
    }
    function plate(u, i, x, y, w, h, z) {
      u.photo(i < 4 ? "A" : "B", x, y, w, h, i === 3 ? 0.39 : 0.5, i === 0 ? 0.37 : i === 6 ? 0.215 : i === 1 ? 0.49 : 0.5, i % 4, 2, 2, z);
    }
    function hud(u, shot) {
      const w = u.right - u.left, b = 420;
      u.fill(dark);
      for (let i = 0; i < 16; i++) {
        const y = 496 + i * 31;
        for (let k of [-1, 1]) u.line(240 + k * 259, y, 240 + k * (i % 4 === 0 ? 290 : 270), y, "#122733", 1.7);
      }
      plate(u, shot, u.left, u.top, w, b - u.top, 1.037 + 0.014 * Math.sin(0.59 * u.t));
      if (shot !== 0 && shot !== 6) {
        for (let i = 0; i < 12; i++) {
          const x = 82 + i * 29;
          u.line(x, 362, x, 362 + (i % 3 === 0 ? 11 : 6), "#c0e2f59b", 1.7);
        }
      }
      if (shot === 2 && s.radar) {
        const y = 76 + u.t * 96 % 273;
        u.rect(u.left, y - 22, w, 22, 0, "#62eee32a");
        u.line(u.left, y, u.right, y, "#76ede8b0", 2);
      }
      const a = u.t - at;
      if (a < 0.25 && a >= 0) {
        u.rect(u.left, u.top, w, b - u.top, 0, "rgba(61,142,169," + (0.5 - a * 2) + ")");
        u.line(u.left, u.top + (b - u.top) * a * 4, u.right, u.top + (b - u.top) * a * 4, ice, 2);
      }
      u.line(u.left, b, u.right, b, "#82acb8", 1.2);
      u.poly([[u.left, 361], [167, 361], [202, 389], [u.right, 389], [u.right, 449], [u.left, 449]], dark);
      u.line(168, 361, 202, 389, platinum, 2);
      u.line(202, 389, u.right, 389, platinum, 2);
    }
    function tag(u, str, back = false, small = false) {
      if (small) {
        u.rect(6, 10, 116, 47, 4, "#06121dbd", "#aaccce84", 1);
        u.text(str, 64, 33, 19, white, 800);
        return;
      }
      u.rect(6, 10, 188, 49, 4, "#06121dce", "#aaccce84", 1);
      for (let i = 0; i < 4; i++) {
        const h = 6 + Math.sin(i + u.t * 6) * 4 + i * 4;
        u.rect(23 + i * 6, 36 - h / 2, 3.3, h, 1.6, ice);
      }
      u.text(str, 113, 34, 19, white, 800, "center", 124);
      if (back) {
        u.rect(354, 9, 118, 58, 6, u.down(348, 0, 130, 95) ? "#304256" : "#06121ddb", "#c9e4e5a8", 1.2);
        u.text("\u56DE\u9000\u4E00\u5E55", 413, 37, 21, white, 700);
        u.hit(348, 0, 130, 95, () => previous(u));
      }
    }
    function meter(u, left, label, value, total, color) {
      const x = left + 61;
      u.text(label, left, 435, 21, white, 600, "left");
      u.text(value, left + 215, 434, 27, white, 900, "right");
      for (let i = 0; i < total; i++) {
        const step2 = 132 / total;
        u.rect(x + i * step2, 425, step2 - 3.3, 21, 1, i < value ? color : "#2a414e");
      }
    }
    function control(u, j, label, badge, fn, hot = false, locked = false) {
      const x = 7, y = 708 + j * 119, w = 466, h = 106, d = u.down(x, y, w, h) ? 5 : 0;
      const c = locked ? "#fd9075" : hot ? dark : white, tone = locked ? "#341e1b" : hot ? orange : "#142838";
      const l = y + 6 + d, r = l + 91;
      u.poly([[x, l], [x + w - 16, l], [x + w, l + 16], [x + w, r], [x + 16, r], [x, r - 16]], tone, locked ? "#a44830" : hot ? "#ffb679" : "#4e7486", 1.5);
      for (let i = 0; i < 3; i++) u.line(x + 16 + i * 6, l + 34, x + 12 + i * 6, l + 55, hot ? "#81391b" : platinum, 2.4);
      u.ink(label, x + 43, l + 44, 25, c, null, 0, 0, 239, 800, "left");
      u.text(badge, x + w - 18, l + 44, 21, hot ? "#512510" : locked ? "#ffc795" : ice, 700, "right", 165);
      u.hit(x, y, w, h, fn);
    }
    function content(u, feed) {
      const call = feed && intro, replay = !feed && review >= 0;
      const [title, shot, lines] = call ? ["\u6536\u5230\u5B9A\u4F4D", 2, ["\u201C\u5C31\u5728\u90A3\u6761\u80CC\u5149\u7684\u5C71\u8C37\uFF0C\u80FD\u770B\u89C1\u5417\uFF1F\u201D", "\u56FE\u4E0A\u7684\u6697\u7EBF\u662F\u8FD1\u9053\uFF0C\u9700\u8981\u96F7\u8FBE\u786E\u8BA4\u3002", "\u5F00\u8F66\u8FD4\u7A0B\uFF0C\u81F3\u5C11\u8981\u4E09\u683C\u7535\u548C\u4E09\u683C\u5149\u3002"]] : feed ? section(launch()) : replay ? outcomes[review] : section(s);
      const end = replay ? review : s.end, done = end >= 0 && !feed, canBack = !feed && !replay && !done && history.length > 0;
      hud(u, shot);
      tag(u, feed ? "SOS  /  07" : replay ? "\u4EFB\u52A1\u56DE\u987E" : done ? "\u4EFB\u52A1\u8BB0\u5F55" : "LUNA  /  07", canBack, shot === 6);
      u.text(feed ? "\u5317\u9646\u7AD9" : done ? "\u7ED3\u5C40   0" + (end + 1) : "\u9636\u6BB5   0" + (s.step + 1), 12, 390, 21, orange, 900, "left");
      if (replay || feed && history.length) {
        u.text(replay ? "\u822A\u884C\u65E5\u5FD7      /      \u6708\u9762\u6551\u63F4" : "\u4EFB\u52A1\u8BB0\u5F55\u5DF2\u4FDD\u7559   /   \u8FDB\u5165\u540E\u7EE7\u7EED", 240, 438, 23, ice, 600);
      } else {
        meter(u, 14, "\u7535\u91CF", s.energy, 9, ice);
        meter(u, 250, "\u65E5\u7167", s.light, 8, lime);
      }
      u.line(14, 474, 467, 474, platinum, 1.4);
      u.ink(title, 13, 521, 44, white, null, 0, 0, 443, 900, "left");
      for (let i = 0; i < 3; i++) u.text(lines[i], 14, 583 + i * 41, 24.5, i ? "#ccdde2" : white, 600, "left", 452);
      if (feed) {
        control(u, 0, call ? "\u8FD4\u56DE\u547C\u6551\u753B\u9762" : "\u63A5\u6536\u6C42\u6551\u5750\u6807", call ? "SOS" : "\u76D1\u542C\u4FE1\u53F7", () => {
          intro = !intro;
          at = u.t;
          u.sound("comm");
        });
        control(u, 1, history.length || book ? "\u7EE7\u7EED\u6551\u63F4\u8BB0\u5F55" : "\u8FDB\u5165\u9A7E\u9A76\u8231", "6 \u4E2A\u7ED3\u5C40", () => {
          u.sound("comm");
          intro = false;
          u.enter();
        }, true);
      } else if (done) {
        const n = outcomes.filter((_, i) => (mask | u.best) & 1 << i).length;
        control(u, 0, replay ? "\u91CD\u65B0\u51FA\u53D1" : "\u56DE\u5230\u4E0A\u4E2A\u51B3\u5B9A", replay ? "\u6E05\u7A7A\u672C\u5C40" : "\u56DE\u9000\u4E00\u5E55", () => replay ? reset(u) : previous(u));
        control(u, 1, "\u6253\u5F00\u822A\u884C\u65E5\u5FD7", n + " / 6", () => {
          book = true;
          review = -1;
          u.sound("tap");
        }, true);
      } else {
        available(s).forEach(([label, e, l], i) => {
          const risk = e > s.energy || l > s.light;
          const badge = e || l ? "\u7535 -" + e + "   \u5149 -" + l : "\u4E0D\u8017\u8D44\u6E90";
          control(u, i, label, badge, () => step(u, i), i === 1, risk);
        });
      }
    }
    function journal(u) {
      const seen = mask | u.best;
      u.fill(dark);
      u.text("LUNA 07    /    \u5317\u9646\u7AD9", 14, 27, 20, ice, 700, "left");
      u.ink("\u822A\u884C\u65E5\u5FD7", 14, 84, 42, white, null, 0, 0, 457, 900, "left");
      outcomes.forEach(([name, f], i) => {
        const x = 7 + i % 2 * 238, y = 148 + Math.floor(i / 2) * 211;
        const on = !!(seen & 1 << i);
        u.rect(x, y, 227, 195, 6, "#142531", platinum, 1);
        if (on) plate(u, f, x + 5, y + 5, 217, 128, 1.045);
        else {
          u.circle(x + 112, y + 68, 33, null, platinum, 2);
          u.circle(x + 112, y + 68, 22, null, "#234252", 1.3);
          u.text("?", x + 112, y + 67, 26, steel, 700);
        }
        u.text("0" + (i + 1), x + 13, y + 163, 17, on ? orange : steel, 800, "left");
        u.text(on ? name : "\u5C1A\u672A\u7ECF\u5386", x + 128, y + 162.5, 23, on ? white : steel, 700);
        if (on) u.hit(x, y, 227, 195, () => {
          review = i;
          book = false;
          at = u.t;
          u.sound("comm");
        });
      });
      u.text("\u9009\u4E00\u5F20\u7167\u7247\u91CD\u6E29\u7ED3\u5C40", 240, 797, 21, steel);
      control(u, 1, "\u91CD\u542F\u6551\u63F4\u4EFB\u52A1", "\u518D\u6B21\u51FA\u53D1", () => reset(u), true);
    }
    function paint2(u, feed) {
      if (book && !feed) journal(u);
      else content(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "A": "assets/orbitA.jpg",
  "B": "assets/orbitB.jpg"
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
var original = { "key": "orbit", "title": "\u6708\u9762\u6551\u63F4", "action": "\u8FDB\u5165\u9A7E\u9A76\u8231" };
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
