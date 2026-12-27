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

// chunk-XGUNGUXF.js
var chunk_XGUNGUXF_exports = {};
__export(chunk_XGUNGUXF_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_XGUNGUXF_exports);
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
    var wishes = edition.profile.wishes;
    var asks = edition.profile.asks;
    var reactions = edition.profile.reactions;
    var kinds = edition.profile.kinds;
    var actions = edition.profile.actions;
    function growth(log2) {
      const n = [0, 0, 0];
      let wish = 0;
      log2.forEach((v, i) => {
        n[v]++;
        if (v === wishes[i]) wish++;
      });
      let family = 0;
      for (let i = log2.length - 1; i >= 0; i--) if (n[log2[i]] === Math.max(...n)) {
        family = log2[i];
        break;
      }
      if (log2.length === 6 && n.every((x) => x === 2)) family = 3;
      const model = log2.length < 2 ? 0 : log2.length === 6 ? 4 + family : 1 + family;
      return { n, family, model, wish };
    }
    var gold = edition.palette[0];
    var ink = edition.palette[1];
    var ivory = edition.palette[2];
    var pale = edition.palette[3];
    var log = [];
    var stats = growth(log);
    var stamp = 0;
    var book = false;
    var via = -1;
    var tick = -5;
    var old = 0;
    var petTime = -5;
    var view = -1;
    function background2(u) {
      u.bg();
      for (let i = 0; i < 42; i++) {
        const span = u.right - u.left + 26, x = u.left - 13 + (50 + i * 143.7 + 6 * u.t) % span;
        const y = u.bottom + 27 - (i * 31.8 + u.t * (8 + 3 * (i % 4))) % (u.bottom - u.top + 60), r = (0.82 + 0.41 * Math.cos(u.t * 2.2 + i * 58)) * (2.1 + i % 5);
        if (i % 3 === 0) u.ray(x, y, r, "#fff8bd", u.t * 0.183);
        else u.circle(x, y, r * 0.57, i % 2 ? "#fff5d795" : "#fffcfa94");
      }
    }
    function plate(u, x, y, w, h, r, base = "#563671eb", edge = "#ffefbb") {
      u.rect(x - w / 2, y - h / 2 + 4, w, h, r, "#47236257");
      u.rect(x - w / 2, y - h / 2, w, h, r, base, edge, 2.6);
    }
    function button(u, txt, x, y, w, cb, rose = false) {
      const press = u.down(x - w / 2, y - 56, w, 112), a = y + (press ? 6 : 0);
      plate(u, x, a, w, 84, 44, rose ? "#be4777" : "#653982", gold);
      u.rect(x - w / 2 + 4, a - 38, w - 8, 66, 38, rose ? "#f58baa" : "#9163c1", "#ffe7ed", 1.6);
      u.ellipse(x, a - 20, w * 0.374, 11, "#fff9ff24");
      if (w >= 335) {
        u.ray(x - w * 0.389, a - 3, 11, "#fffccb", 0.12);
        u.ray(x + w * 0.389, a - 3, 11, "#fffccb", 0.11);
      }
      u.ink(txt, x, a - 6, w > 285 ? 35 : 28, ivory, rose ? "#8d335c" : ink, 4.2, 2.7, w > 285 ? w - 84 : w - 22);
      u.hit(x - w / 2, y - 56, w, 112, cb);
    }
    function care(u, j) {
      if (log.length >= 6) return;
      old = stats.model;
      tick = u.t;
      via = j;
      log.push(j);
      stats = growth(log);
      if (log.length === 6) {
        stamp |= 1 << stats.family;
        u.record(stamp);
        u.sound("win");
      } else u.sound(old !== stats.model ? "chime" : j === wishes[log.length - 1] ? "good" : "tap");
    }
    function pet(u, form, finished2) {
      const step = u.t - tick, age = u.t - petTime;
      const jump = Math.max(0, 1 - step / 0.75), pounce = Math.max(0, 1 - age / 0.55);
      const tr = old !== form && step < 0.78;
      const zoom = (finished2 ? 388 : 354) + 3 * Math.sin(2.69 * u.t);
      const x = 240 + 6 * Math.sin(0.94 * u.t);
      const y = (finished2 ? 374 : 376) + Math.sin(1.84 * u.t) * 7 - (jump + pounce) * 15 * Math.sin((jump + pounce) * Math.PI);
      u.ellipse(240, 515, 117 + 9 * Math.sin(1.84 * u.t), 22, "#9859ae31");
      u.ellipse(240, 518, 88, 13, "#51276620");
      if (tr) {
        u.fog(240, 379, 260, "#ffe7c597");
        u.img("p" + old, x, y, zoom, 0, -0.067, 1 - step / 0.73);
      }
      u.img("p" + form, x, y, zoom, 0, Math.sin(1.53 * u.t) * 0.052 + (jump + pounce) * Math.sin(17 * u.t) * 0.056, tr ? Math.min(1, step / 0.45) : 1);
      if (step < 1.07 || age < 0.96) {
        const p = Math.min(step, age) / 1.07;
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6, d = 107 + p * 124 + 21 * Math.cos(i * 14);
          u.img(i % 3 ? "star" : "heart", x + d * Math.cos(a), y + d * Math.sin(a) - p * 39, 54 * (1 - p) + 5, 0, (i % 2 ? 1 : -1) * p * 0.65, 1 - p);
        }
        if (step < 0.52 && via >= 0) {
          const f = step / 0.52;
          u.img("p" + (8 + via), [82, 240, 398][via] * (1 - f) + f * x, 706 - 296 * f - 78 * Math.sin(Math.PI * f), 96 - 36 * f, 0, 1.54 * f, 1 - f * f);
        }
      }
      u.hit(66, 214, 348, 305, () => {
        petTime = u.t;
        u.sound("chime");
      });
    }
    function header(u, feed) {
      if (feed) u.img("logo", 240, 72, 387);
      else {
        plate(u, 240, 63, 438, 103, 42);
        u.text("\u4E91\u7AEF\u6210\u957F\u65E5\u8BB0", 240, 40, 22, "#fff5bd", 800);
        for (let i = 0; i < 6; i++) {
          const x = 80 + 64 * i;
          u.circle(x, 82, 22, i === log.length ? "#a769b4" : "#382057", i === log.length ? "#ffdb8d" : "#b095df", 1.8);
          if (i < log.length) u.img("p" + (8 + log[i]), x, 82, 44);
          else u.text(i + 1, x, 81, 20, ivory, 800);
        }
      }
    }
    function metrics(u) {
      const chars = ["\u751C\u871C", "\u6D3B\u529B", "\u7F8E\u68A6"];
      for (let j = 0; j < 3; j++) {
        const x = 83 + j * 157;
        plate(u, x, 163, 142, 52, 24, "#462664eb", "#ffd9d0");
        u.text(chars[j], x - 18, 162, 22, ivory, 800);
        u.ink(stats.n[j], x + 37, 161, 25, gold, ink, 2, 1);
      }
    }
    function regular(u, feed) {
      header(u, feed);
      metrics(u);
      pet(u, stats.model, false);
      let day = log.length, w = wishes[day];
      plate(u, 240, 590, 445, 102, 40, "#fff8eeed", "#ffffff");
      u.img("p" + (8 + w), 66, 596, 82);
      u.text("\u7B2C " + (day + 1) + " \u5929\u7684\u5FC3\u613F", 263, 566, 21, "#ac5471", 800);
      u.text(asks[w], 270, 606, 25, ink, 900, "center", 358);
      for (let j = 0; j < 3; j++) {
        const x = 82 + j * 158, Y = 742 + (u.down(x - 73, 659, 146, 158) ? 7 : 0);
        plate(u, x, Y, 144, 154, 41, ["#cf5989", "#439e9c", "#815eb2"][j], ivory);
        u.rect(x - 68, Y - 73, 136, 95, 35, ["#ffe3f0", "#d0fff2", "#ecdfff"][j]);
        u.img("p" + (8 + j), x, Y - 26 + 3 * Math.sin(u.t * 2.531 + j), 108, 0, 0.064 * Math.sin(1.94 * u.t + j));
        u.ink(actions[j], x, Y + 46, 28, "#fff9dc", ["#9d385f", "#227373", "#563983"][j], 2, 2, 122);
        u.hit(x - 74, 659, 148, 164, () => care(u, j));
      }
      if (feed) button(u, day ? "\u7EE7\u7EED\u517B\u6210" : "\u966A\u4F34\u516D\u5929", 240, 893, 363, () => {
        u.sound("tap");
        u.enter();
      });
      else {
        const recent = via !== -1 && u.t - tick < 1.52;
        const title = recent ? reactions[via] : "\u5DF2\u5B9E\u73B0 " + stats.wish + " \u4E2A\u5FC3\u613F";
        plate(u, 240, 895, 451, 97, 35, "#4c3162e6", "#ffdfc9");
        u.text(title, 172, 875, 22, ivory, 800, "center", 287);
        u.text("\u6BCF\u6B21\u9009\u4E00\u79CD\uFF0C\u516D\u5929\u540E\u957F\u5927", 172, 911, 19, "#f4d8ff", 700, "center", 276);
        u.line(316, 863, 316, 922, "#e2b5e0", 1.6);
        u.img("star", 380, 871, 43);
        u.text("\u56FE\u9274", 380, 911, 22, ivory, 800);
        u.hit(319, 838, 142, 113, () => {
          u.sound("tap");
          book = true;
        });
      }
    }
    function finished(u, feed) {
      const [name, tell, why] = kinds[stats.family];
      u.ink("\u957F\u5927\u5566", 240, 56, 29, gold, ink, 4, 2);
      u.ink(name, 240, 126, 49, ivory, "#563c7a", 8, 5, 450);
      pet(u, stats.model, true);
      plate(u, 240, 675, 446, 249, 48, "#fff9f4ee", "#fffbf1");
      u.text(tell, 240, 600, 24, ink, 900, "center", 397);
      u.line(47, 632, 430, 632, "#e0b2bd", 1.3);
      u.text("\u751C\u871C " + stats.n[0] + "     \u6D3B\u529B " + stats.n[1] + "     \u7F8E\u68A6 " + stats.n[2], 240, 674, 25, "#89518b", 800);
      u.img("heart", 113, 732, 56);
      u.text("\u5B9E\u73B0\u4E86 " + stats.wish + " / 6 \u4E2A\u5FC3\u613F", 267, 732, 24, ink, 800, "center", 260);
      if (feed) button(u, "\u67E5\u770B\u56FE\u9274", 240, 890, 355, () => {
        book = true;
        u.enter();
        u.sound("tap");
      });
      else {
        button(u, "\u770B\u56FE\u9274", 117, 891, 208, () => {
          u.sound("tap");
          book = true;
        });
        button(u, "\u518D\u517B\u4E00\u53EA", 360, 891, 220, () => {
          u.sound("chime");
          old = stats.model;
          log = [];
          stats = growth(log);
          tick = u.t;
          via = -1;
          view = -1;
        }, true);
      }
    }
    function album(u, feed) {
      const code = stamp | u.best;
      u.ink("\u661F\u4E91\u56FE\u9274", 240, 68, 46, ivory, ink, 7, 4);
      u.ink("\u4F60\u5DF2\u9047\u89C1 " + [0, 1, 2, 3].filter((j) => code >> j & 1).length + " / 4 \u79CD\u5F62\u6001", 240, 129, 24, "#fff7db", "#664069", 4, 2);
      for (let i = 0; i < 4; i++) {
        const x = 124 + i % 2 * 233, y = 323 + Math.floor(i / 2) * 323;
        const got = code >> i & 1;
        plate(u, x, y, 213, 300, 44, got ? "#fff7eeed" : "#462660cc", got ? "#ffdead" : "#ddc6eb");
        u.img("p" + (i + 4), x, y - 36, 206, 0, 0, got ? 1 : 0.28);
        u.text(got ? kinds[i][0] : "\u672A\u70B9\u4EAE", x, y + 64, 26, got ? ink : ivory, 900, "center", 195);
        u.text(kinds[i][2], x, y + 113, 19, got ? "#93466f" : "#ffe6ff", 800, "center", 194);
      }
      button(u, "\u56DE\u5230\u4E91\u7AEF", 240, 888, 361, () => {
        book = false;
        u.sound("tap");
        if (feed) u.enter();
      });
    }
    function paint2(u, feed) {
      background2(u);
      if (book) album(u, feed);
      else if (log.length === 6) finished(u, feed);
      else regular(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/petbg.jpg",
  "logo": "assets/petlogo.png",
  "p0": "assets/dream-dream00.png",
  "p1": "assets/dream-dream01.png",
  "p2": "assets/dream-dream02.png",
  "p3": "assets/dream-dream03.png",
  "p4": "assets/dream-dream04.png",
  "p5": "assets/dream-dream05.png",
  "p6": "assets/dream-dream06.png",
  "p7": "assets/dream-dream07.png",
  "p8": "assets/dream-dream08.png",
  "p9": "assets/dream-dream09.png",
  "p10": "assets/dream-dream10.png",
  "star": "assets/elements-star.png",
  "heart": "assets/elements-heart.png"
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
var original = { "key": "pet", "title": "\u4E91\u6735\u9972\u517B\u5458", "action": "\u966A\u4F34\u516D\u5929" };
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
