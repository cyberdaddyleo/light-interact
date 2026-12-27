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

// chunk-4HIMPIYG.js
var chunk_4HIMPIYG_exports = {};
__export(chunk_4HIMPIYG_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_4HIMPIYG_exports);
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
    var tabs = ["\u53D1\u578B", "\u4E0A\u88C5", "\u4E0B\u88C5", "\u914D\u5305"];
    var layers = ["hair", "coat", "base", "bag"];
    var pieces = edition.profile.pieces;
    var colours = edition.profile.colours;
    var advice = edition.profile.advice;
    var wardrobe = edition.profile.wardrobe;
    var conditions = edition.profile.conditions;
    function outfitName(a) {
      for (const [name, sets] of wardrobe) if (sets.includes(a.join(""))) return name;
      return ["\u5C71\u8336", "\u591C\u84DD", "\u7D2B\u85E4", "\u8584\u8377", "\u8393\u679C"][a[1]] + ["\u56DE\u5ECA", "\u526A\u5F71", "\u82B1\u4FE1", "\u6F2B\u6B65", "\u7403\u62CD"][a[2]];
    }
    function id(a) {
      return a.map((i) => i + 1).join("");
    }
    var cord = edition.palette[0];
    var red = edition.palette[1];
    var wine = edition.palette[2];
    var gold = edition.palette[3];
    var sand = edition.palette[4];
    var white = "#fff9ea";
    var mid = "#835843";
    var look = [0, 0, 0, 0];
    var tab = 1;
    var mode = "edit";
    var at = -9;
    var preset = 0;
    var weather = 0;
    var photoAt = -20;
    var previous = "edit";
    var saved = [null, null, null];
    function deco(u, x, y, r, col = gold) {
      u.ray(x, y, r, col, 0, 4, 0.266);
      u.circle(x, y, r * 0.22, white);
    }
    function image(u, a, x, y, h, bounce = 0) {
      const H = h * (0.991 + bounce), w = 0.597087 * H;
      u.ellipse(x, y - 4, w * 0.283, h * 0.026, "#421a1316");
      u.ellipse(x, y - 4, w * 0.191, h * 0.013, "#722b171e");
      for (const i of [2, 1, 0, 3]) u.img(layers[i] + a[i], x, y - H * 0.472, w, H);
    }
    function set(u, a) {
      look = a.slice();
      at = u.t;
      u.sound("snap");
    }
    function backdrop(u, y = 547) {
      const h = Math.max((u.right - u.left) * 1.7769, (y - u.top) / 0.632, (u.bottom - y) / 0.368);
      u.fill(sand);
      u.img("bg", 240, y - h * 0.132, h * 0.56337, h);
    }
    function note(u, y, txt) {
      const w = Math.min(370, txt.length * 20 + 71);
      u.rect(240 - w / 2, y - 19, w, 38, 19, "#fff9ebed");
      u.text(txt, 240, y - 2, 19, cord, 700, "center", w - 30);
    }
    function mast(u, t, s) {
      u.ink(t, 240, 32, 37, wine, white, 5, 1, 412, 900);
      u.ink(s, 240, 79, 16, mid, white, 3, 0, 293, 700);
      for (let d of [-1, 1]) {
        u.line(240 + 141 * d, 81, 240 + 162 * d, 81, gold, 2);
        deco(u, 240 + 173 * d, 81, 7, cord);
      }
    }
    function btn(u, x, y, w, txt, f, hot = false, size = 24) {
      const v = u.down(x, y, w, 100) ? 4 : 0;
      u.rect(x, y + 9 + v, w, 80, 26, hot ? red : white, hot ? cord : gold, 1.85);
      u.rect(x + 5, y + 14 + v, w - 10, 70, 21, null, hot ? "#ffd2a484" : "#ddbb87", 1);
      u.text(txt, x + w / 2, y + 46 + v, size, hot ? white : wine, 800, "center", w - 24);
      u.hit(x, y, w, 100, f);
    }
    function board(u, y, height) {
      u.rect(-6, y, 492, height, 29, "#fffaed", gold, 2);
      u.rect(0, y + 6, 480, height - 12, 24, null, "#e6cda8", 1.5);
    }
    function stageLight(u, a, y, h) {
      const age = u.t - at, boost = age >= 0 && age < 0.28 ? 0.042 * Math.sin(age / 0.28 * Math.PI) : 0;
      image(u, a, 240, y, h, boost);
      for (let j = 0; j < 8; j++) {
        const w = 0.5 + 0.5 * Math.cos(2.32 * u.t + j * 3.81);
        const yy = y - 238 + Math.sin(j * 3.91 + 1.2) * 142 + 5 * w;
        const x = 240 + (j % 2 ? 1 : -1) * (135 + 37 * Math.cos(6.21 + j * 2.7));
        u.ray(x, yy, w * 8.37 + 2, "#fff9d7", 0.34 * Math.cos(4 * u.t + j));
      }
    }
    function shelf(u, feed) {
      backdrop(u, 540);
      mast(u, "\u53E3\u888B\u8BD5\u8863\u95F4", "M I M O S A   /   A T E L I E R");
      stageLight(u, look, 542, 474);
      for (const d of [-1, 1]) {
        const x = 240 + d * 184, y = 342;
        u.circle(x, y, 30, u.down(x - 44, y - 49, 88, 98) ? sand : white, gold, 1.8);
        u.line(x + 6 * d, y, x - 4 * d, y - 10, cord, 4);
        u.line(x + 6 * d, y, x - 4 * d, y + 10, cord, 4);
        u.hit(x - 44, y - 49, 88, 98, () => {
          preset = (preset + d + 5) % 5;
          set(u, wardrobe[preset][1][weather].split("").map(Number));
        });
      }
      note(u, 569, outfitName(look) + "   /   " + id(look));
      board(u, 602, 221);
      for (let j = 0; j < 4; j++) {
        const x = 67 + j * 115;
        const on = j === tab;
        if (on) u.rect(x - 50, 619, 100, 53, 26, cord);
        u.text(tabs[j], x, 644, 24, on ? white : wine, on ? 900 : 700);
        u.hit(x - 57, 603, 114, 89, () => {
          tab = j;
          u.sound("tap");
        });
      }
      for (let i = 0; i < 5; i++) {
        const x = 56 + 92 * i, y = 747, selected = look[tab] === i;
        u.rect(x - 41, 696, 82, 108, 19, selected ? "#ffebcc" : "#f9efdd", selected ? red : "#ecd9b9", selected ? 3.1 : 1.3);
        u.photo(layers[tab] + i, x - 35, 700, 70, 70, tab === 3 && i !== 3 ? 0.74 : 0.5, [0.08, 0.568, 0.921, 0.699][tab], 0, 1, 1, [1.064, 1.36, 1.214, 2.724][tab]);
        if (selected) {
          u.circle(x + 29, 707, 11, red);
          u.line(x + 24, 707, x + 28, 711, white, 2.6);
          u.line(x + 28, 711, x + 34, 703, white, 2.6);
        }
        u.text(pieces[tab][i], x, 782, 18, selected ? cord : wine, 800, "center", 74);
        u.hit(x - 46, 694, 92, 118, () => {
          const b = look.slice();
          b[tab] = i;
          set(u, b);
        });
      }
      if (feed) btn(u, 5, 844, 470, "\u6253\u5F00\u8863\u6A71   /   \u5236\u4F5C\u7A7F\u642D\u5361", () => {
        mode = "edit";
        u.sound("good");
        u.enter();
      }, true, 27);
      else {
        btn(u, 5, 844, 132, "\u7075\u611F", () => {
          mode = "pick";
          u.sound("tap");
        });
        btn(u, 146, 844, 132, "\u8863\u6A71 " + saved.filter(Boolean).length, () => {
          previous = "edit";
          mode = "save";
          u.sound("tap");
        });
        btn(u, 287, 844, 188, "\u62CD\u7A7F\u642D\u5361", () => {
          mode = "print";
          photoAt = u.t;
          u.sound("camera");
        }, true);
      }
    }
    function pick(u) {
      backdrop(u, 521);
      mast(u, "\u642D\u914D\u7075\u611F", "\u9009\u573A\u5408\u548C\u5929\u6C14\uFF0C\u8BD5\u8BD5\u642D\u914D\u5EFA\u8BAE");
      const [place, sets, hints] = wardrobe[preset], a = sets[weather].split("").map(Number);
      stageLight(u, a, 510, 429);
      note(u, 546, place + "   /   " + conditions[weather]);
      board(u, 580, 245);
      for (let j = 0; j < 5; j++) {
        const x = 56 + 92 * j, y = 627;
        if (j === preset) u.rect(x - 43, y - 30, 86, 60, 17, cord);
        u.text(wardrobe[j][0].slice(-2), x, y - 1, 23, j === preset ? white : wine, 800);
        u.hit(x - 46, y - 45, 92, 90, () => {
          preset = j;
          at = u.t;
          u.sound("snap");
        });
      }
      for (let j = 0; j < 3; j++) {
        const x = 90 + 150 * j, y = 715;
        u.rect(x - 67, y - 29, 134, 58, 19, j === weather ? sand : white, gold, 1.5);
        u.text(conditions[j], x, y - 1, 22, cord, 700);
        u.hit(x - 73, y - 43, 146, 87, () => {
          weather = j;
          at = u.t;
          u.sound("snap");
        });
      }
      u.text(hints[weather], 240, 783, 20, mid, 600, "center", 432);
      btn(u, 5, 844, 160, "\u53D6\u6D88", () => {
        mode = "edit";
        u.sound("tap");
      });
      btn(u, 176, 844, 299, "\u8BD5\u7A7F\u8FD9\u5957", () => {
        set(u, a);
        mode = "edit";
      }, true);
    }
    function closet(u) {
      backdrop(u);
      board(u, 5, 817);
      u.text("\u6211\u7684\u5C0F\u8863\u6A71", 240, 65, 39, wine, 900);
      u.text("\u672C\u6B21\u6253\u5F00\u671F\u95F4\u4FDD\u7559\uFF0C\u53EF\u5B58\u4E09\u5957", 240, 123, 21, mid, 600);
      for (let k = 0; k < 3; k++) {
        const a = saved[k], y = 251 + 182 * k;
        u.rect(21, y - 82, 438, 164, 24, "#fcf0db", "#ebd6b1", 1.6);
        if (a) {
          image(u, a, 77, y + 66, 142);
          u.text(outfitName(a), 144, y - 39, 24, wine, 800, "left", 145);
          u.text("NO. " + id(a), 144, y + 3, 18, mid, 700, "left", 152);
          u.text("\u70B9\u6B64\u6362\u4E0A", 144, y + 43, 20, red, 700, "left", 144);
          u.hit(25, y - 82, 269, 164, () => {
            set(u, a);
            mode = "edit";
          });
        } else {
          u.circle(78, y, 34, white, gold, 1.3);
          u.text("0" + (k + 1), 78, y - 1, 25, cord, 800);
          u.text("\u7A7A\u8863\u67B6", 147, y, 25, mid, 700, "left");
        }
        const eq = a && id(a) === id(look);
        btn(u, 302, y - 50, 144, eq ? "\u5DF2\u5B58" : a ? "\u66FF\u6362" : "\u5B58\u8FD9\u91CC", () => {
          if (!eq) {
            saved[k] = look.slice();
            u.sound("good");
          } else u.sound("tap");
        }, !eq, 21);
      }
      u.text("\u5F53\u524D\u642D\u914D   /   " + outfitName(look) + "    " + id(look), 240, 760, 23, wine, 700);
      btn(u, 5, 844, 470, "\u8FD4\u56DE" + (previous === "edit" ? "\u8BD5\u8863\u95F4" : "\u7A7F\u642D\u5361"), () => {
        mode = previous;
        u.sound("tap");
      }, true);
    }
    function card(u, pure) {
      const tall = pure ? 97 : 0;
      backdrop(u, 514 + tall);
      mast(u, outfitName(look), "M I M O S A    /    N O .  " + id(look));
      image(u, look, 240, 509 + tall, 452 + tall);
      const y = 550 + tall;
      board(u, y, pure ? 283 : 270);
      for (let j = 0; j < 4; j++) {
        const x = 74 + 111 * j;
        u.circle(x, y + 53, 24, colours[j][look[j]], white, 4);
        u.circle(x, y + 53, 26, null, gold, 1.5);
        u.text(pieces[j][look[j]], x, y + 103, 20, wine, 700, "center", 100);
      }
      u.line(30, y + 142, 450, y + 142, "#ecd0a4", 1.8);
      u.text("\u642D\u914D\u624B\u8BB0", 240, y + 171, 19, red, 800);
      u.wrap(advice[look[1]], 240, y + 207, 20, mid, 404, 30, 600);
      if (!pure) {
        btn(u, 5, 844, 210, "\u7EE7\u7EED\u6362\u88C5", () => {
          mode = "edit";
          u.sound("tap");
        });
        btn(u, 226, 844, 249, "\u6536\u8FDB\u5C0F\u8863\u6A71", () => {
          previous = "print";
          mode = "save";
          u.sound("tap");
        }, true);
        const age = u.t - photoAt;
        if (age >= 0 && age < 0.29) u.fill("rgba(255,255,245," + (0.88 - 0.88 * age / 0.29) + ")");
      }
    }
    function canExport() {
      return mode === "print";
    }
    function drawCard(u) {
      card(u, true);
    }
    function paint2(u, feed) {
      if (feed || mode === "edit") shelf(u, feed);
      else if (mode === "save") closet(u);
      else if (mode === "pick") pick(u);
      else card(u, false);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/wardrobe.jpg",
  "coat0": "assets/wear-coat00.png",
  "coat1": "assets/wear-coat01.png",
  "coat2": "assets/wear-coat02.png",
  "coat3": "assets/wear-coat03.png",
  "coat4": "assets/wear-coat04.png",
  "base0": "assets/wear-base00.png",
  "base1": "assets/wear-base01.png",
  "base2": "assets/wear-base02.png",
  "base3": "assets/wear-base03.png",
  "base4": "assets/wear-base04.png",
  "hair0": "assets/wear-hair00.png",
  "hair1": "assets/wear-hair01.png",
  "hair2": "assets/wear-hair02.png",
  "hair3": "assets/wear-hair03.png",
  "hair4": "assets/wear-hair04.png",
  "bag0": "assets/wear-bag00.png",
  "bag1": "assets/wear-bag01.png",
  "bag2": "assets/wear-bag02.png",
  "bag3": "assets/wear-bag03.png",
  "bag4": "assets/wear-bag04.png"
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
var original = { "key": "wear", "title": "\u53E3\u888B\u8BD5\u8863\u95F4", "action": "\u6253\u5F00\u8863\u6A71   /   \u5236\u4F5C\u7A7F\u642D\u5361" };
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
