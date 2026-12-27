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

// chunk-5LGAP7W3.js
var chunk_5LGAP7W3_exports = {};
__export(chunk_5LGAP7W3_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_5LGAP7W3_exports);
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
    var __export2 = (target, all2) => {
      for (var name in all2)
        __defProp2(target, name, { get: all2[name], enumerable: true });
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
    var places = edition.profile.places;
    var pictures = edition.profile.pictures;
    var all = pictures.flat();
    function options(id, replay) {
      const pos = ([1, 2, 0, 2, 0, 1, 2, 0, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 0, 1, 2, 0, 2, 1][id] + (replay ? 2 : 0)) % 3;
      const a = [(id + 7) % 24, (id + 15) % 24];
      a.splice(pos, 0, id);
      return a;
    }
    var nest = () => ({ id: 0, right: 0, incorrect: [], index: 0, review: false, mode: "quiz", answer: -1, recheck: [], tick: -8 });
    var s = nest();
    var green = edition.palette[0];
    var navy = edition.palette[1];
    var cream = edition.palette[2];
    var leaf = edition.palette[3];
    var brown = "#805231";
    var yellow = edition.palette[4];
    var red = "#a53a27";
    function paper(u) {
      u.fill("#deebc8");
      for (let i = -18; i <= 35; i++) u.line(u.left, i * 43, u.right, i * 43, "#2a75530e", 1.3);
      for (let j = 0; j < 16; j++) {
        const left = j % 2 === 0;
        const x = left ? u.left + 7 : u.right - 7, y = u.top + (u.bottom - u.top) * Math.floor(j / 2) / 7;
        u.ellipse(x, y, 24, 68, left ? "#97be5966" : "#90ae5273", left ? 0.57 : -0.55);
        u.ellipse(x, y + 61, 26, 57, "#53994f49", left ? -0.47 : 0.46);
        if (j % 3 === 0) u.img("fl" + j % 7, x, y + 67, 85);
      }
    }
    function button(u, x, y, w, h, txt, cb, fill = green, fg = cream, size = 28) {
      const z = u.down(x - w / 2, y - h / 2, w, h) ? 4 : 0, v = y + z;
      u.rect(x - w / 2, v - h / 2 + 10, w, h - 14, 23, "#304d2b39");
      u.rect(x - w / 2, v - h / 2 + 4, w, h - 14, 23, fill, fill === cream ? "#cdcf92" : green, 2);
      u.text(txt, x, v - 3, size, fg, 800, "center", w - 16);
      u.hit(x - w / 2, y - h / 2, w, h, cb);
    }
    function prepare(u, id) {
      s.id = id;
      s.answer = -1;
      s.tick = -6;
      u.sound("tap");
    }
    function pick(u, id) {
      if (s.answer !== -1) return;
      const right = id === s.id;
      s.answer = id;
      s.tick = u.t;
      s.mode = "quiz";
      if (!s.review) {
        if (right) s.right++;
        else s.incorrect.push(s.id);
      } else if (!right) s.recheck.push(s.id);
      u.sound(right ? "flowers" : "bad");
    }
    function advance(u) {
      if (s.review) {
        if (++s.index < s.incorrect.length) prepare(u, s.incorrect[s.index]);
        else {
          s.incorrect = s.recheck;
          s.recheck = [];
          s.mode = "score";
          u.sound(s.incorrect.length ? "good" : "win");
        }
      } else if ((s.id + 1) % 6 === 0) {
        s.mode = "score";
        u.record(s.id + 1);
        u.sound("win");
      } else prepare(u, s.id + 1);
    }
    function photo(u, j, x, y, w) {
      u.rect(x - 9, y - 6, w + 18, w + 23, 6, "#446c3935");
      u.rect(x - 9, y - 9, w + 18, w + 18, 6, cream, "#d4c695", 1.9);
      u.photo("book", x, y, w, w, 0.5, 0.5, j, 2, 2, 1.012);
      for (let k of [0, 1]) {
        const c = u.ctx;
        c.save();
        c.translate(x + (k ? w - 20 : 22), y);
        c.rotate(k ? 0.31 : -0.31);
        u.rect(-36, -9, 72, 18, 2, "#ffdc86da");
        for (let i = -2; i <= 2; i++) u.line(i * 12, -9, i * 12 - 9, 9, "#daca703c", 5);
        c.restore();
      }
    }
    function quiz(u, feed) {
      const id = s.id, j = Math.floor(id / 6), [word, zh, X, Y, r, phrase, desc] = all[id];
      const done = s.answer >= 0, ok = s.answer === id;
      u.img("fl0", 54, 44, 74, 0, -0.2);
      u.img("fl2", 425, 43, 77, 0, 0.3);
      u.ink(feed ? "\u5355\u8BCD\u5C0F\u82B1\u56ED" : s.review ? "\u9519\u8BCD\u518D\u7EC3" : places[j], 240, 38, 36, green, cream, 6, 4, 307);
      const title = s.review ? "\u7B2C " + (s.index + 1) + " / " + s.incorrect.length + " \u9898" : "\u6545\u4E8B 0" + (j + 1) + "   /   " + (id % 6 + 1) + " of 6";
      u.text(title, 240, 83, 19, "#455d32", 800);
      photo(u, j, 43, 123, 394);
      const cx = 43 + X * 394, cy = 123 + Y * 394, radius = r * 394 + 1.88 * Math.cos(u.t * 4);
      u.circle(cx, cy, radius, null, "#213f2aab", 8);
      u.circle(cx, cy, radius, null, done && ok ? "#92ff92" : "#fff06a", 4.6);
      u.ray(cx + radius * 0.749, cy + radius * 0.69, 11, "#fffad3", 0.12);
      u.rect(10, 545, 460, 124, 28, cream, "#c1ca94", 2);
      u.text(done ? phrase.replace("___", word) : phrase, 240, 583, 26, navy, 800, "center", 430);
      u.text(done ? desc : "\u770B\u770B\u9EC4\u5708\u91CC\u7684\u56FE\uFF0C\u9009\u8BCD\u586B\u7A7A", 240, 631, 23, done ? brown : green, 700, "center", 427);
      options(id, s.review).forEach((n, k) => {
        const fill = done ? n === id ? green : n === s.answer ? "#ad3b26" : cream : cream;
        button(u, 82 + k * 158, 736, 145, 105, all[n][0], () => pick(u, n), fill, fill === cream ? navy : cream, 25);
      });
      if (done) {
        const msg = ok ? "\u7B54\u5BF9\u4E86\uFF01" : "\u8BB0\u4F4F\u5566\uFF0C";
        u.text(msg + word + "  \xB7  " + zh, 240, 809, 23, ok ? green : red, 800, "center", 420);
        if (ok) for (let k = 0; k < 6; k++) {
          const t = Math.max(0, 1 - (u.t - s.tick) / 0.94);
          const a = k * Math.PI / 3;
          if (t > 0) u.img("fl" + k, cx + Math.cos(a) * (85 - t * 44), cy + Math.sin(a) * (85 - t * 44) - 52 * (1 - t), 51, 0, u.t + a, t);
        }
      } else u.text("\u6BCF\u7B54\u5BF9\u4E00\u9898\uFF0C\u5C31\u80FD\u79CD\u4E0B\u4E00\u6735\u82B1", 240, 811, 20, "#476139", 700);
      if (feed || done) {
        const caption = feed ? done ? "\u7EE7\u7EED\u79CD\u82B1" : "\u5F00\u59CB\u79CD\u82B1" : !s.review && (id + 1) % 6 === 0 ? "\u6253\u5F00\u82B1\u56ED" : "\u4E0B\u4E00\u4E2A\u5355\u8BCD";
        button(u, 240, 897, 437, 105, caption, () => {
          if (done) advance(u);
          else u.sound("tap");
          if (feed) u.enter();
        });
      } else button(u, 240, 897, 437, 105, s.mode === "clue" ? "\u6536\u8D77\u4E2D\u6587\u63D0\u793A" : "\u770B\u4E2D\u6587\u63D0\u793A", () => {
        s.mode = s.mode === "clue" ? "quiz" : "clue";
        u.sound("tap");
      }, "#d3e9bd", green, 24);
    }
    function score(u, feed) {
      const complete = s.review || s.id === 23;
      const progress = s.review ? 24 : s.id + 1;
      u.ink(complete ? "\u6211\u7684\u5355\u8BCD\u82B1\u56ED" : "\u8FD9\u4E00\u9875\u8BFB\u5B8C\u5566", 240, 59, 37, green, cream, 6, 3);
      u.text("\u521D\u6B21\u7B54\u5BF9 " + s.right + " / " + progress + "   \xB7   \u5F85\u590D\u4E60 " + s.incorrect.length, 240, 124, 23, navy, 800);
      u.rect(18, 175, 444, 563, 37, cream, "#adc68a", 2.4);
      for (let id = 0; id < 24; id++) {
        const x = 68 + 69 * (id % 6), y = 268 + 130 * Math.floor(id / 6);
        u.img("pot", x, y + 19, 88);
        if (id < progress) {
          if (s.incorrect.includes(id)) u.text("?", x, y - 21, 31, red, 800);
          else {
            u.line(x, y - 16, x, y + 7, "#368749", 4);
            u.ellipse(x + 8, y - 3, 11, 5, leaf, -0.54);
            u.img("fl" + id % 7, x, y - 28 + 2 * Math.sin(2 * u.t + id), 68, 0, 0.11 * Math.cos(2 * u.t + id));
          }
        } else u.circle(x, y - 14, 5, "#dbc793");
      }
      u.text(complete ? s.incorrect.length ? "\u5E26\u95EE\u53F7\u7684\u82B1\u76C6\uFF0C\u7B54\u5BF9\u540E\u5C31\u4F1A\u5F00\u82B1" : "24 \u6735\u82B1\u5F00\u9F50\u4E86\uFF01" : "\u518D\u8BFB\u4E00\u9875\uFF0C\u7EE7\u7EED\u79CD\u82B1", 240, 783, 23, green, 800, "center", 422);
      const txt = !complete ? "\u8BFB\u4E0B\u4E00\u9875" : s.incorrect.length ? "\u590D\u4E60 " + s.incorrect.length + " \u4E2A\u8BCD" : "\u4ECE\u5934\u518D\u8BFB";
      button(u, 240, 888, 410, 113, txt, () => {
        if (!complete) {
          s.mode = "quiz";
          prepare(u, s.id + 1);
        } else if (s.incorrect.length) {
          s.review = true;
          s.index = 0;
          s.mode = "quiz";
          prepare(u, s.incorrect[0]);
        } else {
          s = nest();
          u.sound("tap");
        }
        if (feed) u.enter();
      });
    }
    function paint2(u, feed) {
      paper(u);
      if (s.mode === "score") score(u, feed);
      else {
        quiz(u, feed);
        if (s.mode === "clue") {
          u.rect(13, 602, 454, 57, 19, cream);
          u.text("\u9EC4\u8272\u5706\u5708\u91CC\u7684\u662F\u300C" + all[s.id][1] + "\u300D", 240, 631, 24, brown, 800);
          if (s.answer >= 0) s.mode = "quiz";
        }
      }
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "book": "assets/school.jpg",
  "fl0": "assets/flowers-flora00.png",
  "fl1": "assets/flowers-flora01.png",
  "fl2": "assets/flowers-flora02.png",
  "fl3": "assets/flowers-flora03.png",
  "fl4": "assets/flowers-flora04.png",
  "fl5": "assets/flowers-flora05.png",
  "fl6": "assets/flowers-flora06.png",
  "pot": "assets/flowers-flora08.png"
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
var original = { "key": "words", "title": "\u5355\u8BCD\u5C0F\u82B1\u56ED", "action": "\u5F00\u59CB\u79CD\u82B1" };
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
