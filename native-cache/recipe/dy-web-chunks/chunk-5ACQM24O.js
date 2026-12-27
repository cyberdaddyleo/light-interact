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

// chunk-5ACQM24O.js
var chunk_5ACQM24O_exports = {};
__export(chunk_5ACQM24O_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_5ACQM24O_exports);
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
    var pantry = edition.profile.pantry;
    var grams = (base, yield0, yield1) => base * yield1 / yield0;
    var label = (g, oz2 = false) => {
      const value = oz2 ? g / 28.349523125 : g;
      const places = oz2 ? 3 : 2;
      return Number(value.toFixed(places)).toString() + (oz2 ? " oz" : " g");
    };
    var cocoa = edition.palette[0];
    var russet = edition.palette[1];
    var cream = edition.palette[2];
    var wheat = edition.palette[3];
    var rose = edition.palette[4];
    var pale = "#fbf1db";
    var slot = 0;
    var screen = "list";
    var oz = false;
    var levels = pantry.map((row) => ({ amount: row[2], done: [] }));
    function photo(u, y, h, wide = true, f = 0.48) {
      const x = wide ? u.left : 0, w = wide ? u.right - u.left : 480;
      u.photo("pastries", x, y, w, h, 0.5, f, slot, 2, 3, 1.031);
    }
    function backdrop(u) {
      u.fill(cream);
      for (let x = -672; x < u.right + 16; x += 32) u.rect(x, u.top, 16, u.bottom - u.top, 0, "#b6603433");
      for (let y = Math.floor(u.top / 32) * 32; y < u.bottom + 32; y += 32) u.rect(u.left, y, u.right - u.left, 16, 0, "#b6603440");
    }
    function rim(u, y, h, w = 474) {
      u.rect(240 - w / 2, y + 4, w, h, 34, "#8e542f34");
      u.rect(240 - w / 2, y, w, h, 34, cream, "#e6c399", 1.8);
    }
    function button(u, x, y, w, h, txt, cb, style = russet, size = 26) {
      const v = u.down(x, y, w, h) ? 4 : 0;
      u.rect(x, y + 7 + v, w, h - 14, 22, style);
      u.text(txt, x + w / 2, y + h / 2 + v - 2, size, style === wheat ? cocoa : cream, 800, "center", w - 15);
      u.hit(x, y, w, h, cb);
    }
    function landing(u, arr, s) {
      const [title, en, base, unit, ing] = arr;
      photo(u, u.top, 370 - u.top, true, 0.47);
      u.rect(11, 10, 215, 60, 28, cream);
      u.text("\u70D8\u7119\u6362\u7B97\u5668", 118, 37, 28, cocoa, 900);
      u.rect(343, 10, 126, 60, 28, cocoa);
      u.text("0" + (slot + 1) + "   /   06", 406, 38, 22, cream, 800);
      rim(u, 327, 501);
      for (let i = 0; i < 2; i++) {
        const x = 56 + i * 368, y = 409;
        u.circle(x, y, 36, u.down(x - 46, y - 49, 92, 98) ? rose : wheat);
        const d = i * 2 - 1;
        u.line(x + 6 * d, y, x - 5 * d, y - 12, cocoa, 4);
        u.line(x + 6 * d, y, x - 5 * d, y + 12, cocoa, 4);
        u.hit(x - 46, y - 49, 92, 98, () => {
          slot = (slot + (i ? 1 : 5)) % 6;
          u.sound("tap");
        });
      }
      u.text(title, 240, 393, 36, cocoa, 900, "center", 263);
      u.text(en, 240, 439, 18, russet, 700, "center", 263);
      u.line(34, 479, 444, 479, "#dab48f", 1.3);
      u.text("\u539F\u914D\u65B9 " + base + " " + unit + "     /     \u60F3\u505A\u591A\u5C11\uFF1F", 240, 518, 21, "#87614b", 600);
      for (let i = 0; i < 2; i++) {
        const x = 83 + 314 * i, y = 597;
        u.rect(x - 48, y - 43, 96, 86, 28, wheat);
        u.line(x - 13, y, x + 13, y, russet, 4.7);
        if (i) u.line(x, y - 13, x, y + 13, russet, 4.7);
        u.hit(x - 57, y - 49, 114, 99, () => change(u, i ? 1 : -1));
      }
      u.text(s.amount + " " + unit, 240, 592, 52, cocoa, 900, "center", 183);
      for (let i = 0; i < 3; i++) {
        const x = 90 + 150 * i, [it, qty] = ing[i];
        u.rect(x - 70, 680, 140, 109, 20, pale);
        u.text(it, x, 710, 21, cocoa, 700, "center", 125);
        u.text(label(grams(qty, base, s.amount)), x, 753, 24, russet, 900, "center", 127);
      }
      button(u, 4, 841, 472, 110, "\u67E5\u770B\u5168\u90E8 " + ing.length + " \u79CD\u539F\u6599", () => {
        screen = "list";
        u.sound("good");
        u.enter();
      }, russet, 29);
    }
    function change(u, d) {
      const s = levels[slot], v = Math.max(1, Math.min(96, s.amount + d));
      if (v === s.amount) {
        u.sound("bad");
        return;
      }
      s.amount = v;
      s.done = [];
      u.sound("tap");
    }
    function bar(u, arr, s) {
      photo(u, u.top, 142 - u.top, true, 0.47);
      u.rect(u.left, 0, u.right - u.left, 154, 0, "#2b0f057a");
      u.ink(arr[0], 15, 36, 32, cream, cocoa, 4, 1, 280, 900, "left");
      u.ink("\u6837\u4F8B\u914D\u65B9  \xB7  \u539F\u91CF " + arr[2] + " " + arr[3], 16, 85, 20, cream, cocoa, 4, 1, 284, 700, "left");
      button(u, 314, 7, 155, 98, "\u6362\u751C\u70B9", () => {
        screen = "shelf";
        u.sound("tap");
      }, wheat, 24);
      rim(u, 121, 702);
      const y = 175;
      for (let j = 0; j < 2; j++) {
        const x = 64 + 352 * j;
        u.circle(x, y, 32, wheat);
        u.line(x - 10, y, x + 10, y, cocoa, 3.9);
        if (j) u.line(x, y - 10, x, y + 10, cocoa, 3.9);
        u.hit(x - 46, y - 45, 92, 90, () => change(u, j ? 1 : -1));
      }
      u.text("\u505A " + s.amount + " " + arr[3], 240, 171, 32, cocoa, 900, "center", 214);
      u.text("\u8F7B\u70B9\u539F\u6599\u6253\u52FE  \xB7  \u4FEE\u6539\u4EFD\u91CF\u4F1A\u6E05\u7A7A\u52FE\u9009", 240, 237, 19, "#785139", 600, "center", 412);
    }
    function list(u, row, s) {
      bar(u, row, s);
      const ing = row[4], n = ing.length, dy = Math.min(91, 529 / n);
      let y0 = 531 - (n - 1) / 2 * dy;
      for (let i = 0; i < n; i++) {
        const [item, g] = ing[i], done = s.done.includes(i), y = y0 + dy * i;
        u.rect(25, y - 19, 38, 38, 13, done ? russet : pale, done ? russet : "#d2ac79", 1.9);
        if (done) {
          u.line(34, y, 41, y + 7, cream, 3.7);
          u.line(41, y + 7, 55, y - 8, cream, 3.7);
        }
        u.text(item, 85, y, 25, done ? "#976c4c" : cocoa, done ? 500 : 700, "left", 188);
        if (done) u.line(79, y + 2, 93 + 25 * item.length, y + 2, russet, 2.1);
        u.text(label(grams(g, row[2], s.amount), oz), 441, y, 26, done ? "#a5816d" : russet, 900, "right", 190);
        if (i < n - 1) u.line(28, y + dy / 2, 444, y + dy / 2, "#e6cfae", 1.6);
        u.hit(19, y - dy / 2, 445, dy, () => {
          if (done) s.done = s.done.filter((j) => j !== i);
          else s.done.push(i);
          u.sound(s.done.length === n ? "win" : done ? "tap" : "good");
        });
      }
      button(u, 5, 840, 142, 108, oz ? "\u6362\u6210\u514B" : "\u6362\u76CE\u53F8", () => {
        oz = !oz;
        u.sound("tap");
      }, wheat, 24);
      const txt = s.done.length === n ? "\u5168\u90E8\u5907\u9F50 \xB7 \u770B\u914D\u65B9" : "\u914D\u6599\u5361   " + s.done.length + " / " + n;
      button(u, 158, 840, 315, 108, txt, () => {
        screen = "print";
        u.sound("tap");
      });
    }
    function shelf(u) {
      rim(u, 11, 809);
      u.text("\u4ECA\u5929\u70E4\u70B9\u4EC0\u4E48\uFF1F", 27, 77, 34, cocoa, 900, "left");
      u.text("06 \u6B3E", 445, 78, 23, russet, 800, "right");
      for (let i = 0; i < 6; i++) {
        const col = i % 2, r = Math.floor(i / 2), x = 25 + 221 * col, y = 130 + 222 * r;
        u.photo("pastries", x, y, 206, 141, 0.5, 0.5, i, 2, 3, 1.042);
        u.rect(x, y + 141, 206, 52, 0, i === slot ? russet : wheat);
        u.text(pantry[i][0], x + 103, y + 165, 23, i === slot ? cream : cocoa, 800, "center", 192);
        u.hit(x, y, 206, 198, () => {
          slot = i;
          screen = "list";
          u.sound("tap");
        });
      }
      button(u, 6, 842, 468, 108, "\u8FD4\u56DE\u539F\u6599\u6E05\u5355", () => {
        screen = "list";
        u.sound("tap");
      });
    }
    function print(u, row, s) {
      photo(u, u.top, 269 - u.top);
      rim(u, 238, 583);
      u.text(row[0] + "  /  " + s.amount + " " + row[3], 240, 300, 32, cocoa, 900, "center", 411);
      u.text("\u914D\u65B9\u7F29\u653E " + Number((s.amount / row[2]).toFixed(3)) + " \u500D   \xB7   " + s.done.length + " \u9879\u5907\u9F50", 240, 348, 21, russet, 700);
      const n = row[4].length;
      for (let i = 0; i < n; i++) {
        const [d, q] = row[4][i], y = 402 + i * 50;
        u.text(d, 40, y, 23, cocoa, 600, "left", 205);
        u.text(label(grams(q, row[2], s.amount), oz), 440, y, 24, cocoa, 900, "right", 186);
        u.line(40, y + 25, 440, y + 25, "#debd9c", 1);
      }
      u.text("\u4EC5\u6362\u7B97\u51C0\u539F\u6599\uFF0C\u706B\u5019\u548C\u70D8\u70E4\u65F6\u95F4\u9700\u53E6\u4F5C\u8C03\u6574\u3002", 240, 772, 19, "#79553e", 600, "center", 420);
      button(u, 6, 843, 175, 107, "\u65B0\u914D\u65B9", () => {
        screen = "shelf";
        u.sound("tap");
      }, wheat, 25);
      button(u, 196, 843, 277, 107, "\u8FD4\u56DE\u6E05\u5355", () => {
        screen = "list";
        u.sound("tap");
      });
    }
    function paint2(u, feed) {
      backdrop(u);
      const row = pantry[slot], s = levels[slot];
      if (feed) landing(u, row, s);
      else if (screen === "shelf") shelf(u);
      else if (screen === "print") print(u, row, s);
      else list(u, row, s);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "pastries": "assets/pastry.jpg"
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
var original = { "key": "recipe", "title": "\u70D8\u7119\u6362\u7B97\u5668", "action": "\u67E5\u770B\u5168\u90E8 6 \u79CD\u539F\u6599" };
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
