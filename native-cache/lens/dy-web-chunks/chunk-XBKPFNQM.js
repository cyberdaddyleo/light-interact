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

// chunk-XBKPFNQM.js
var chunk_XBKPFNQM_exports = {};
__export(chunk_XBKPFNQM_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_XBKPFNQM_exports);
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
    var pairs = edition.profile.pairs;
    var rolls = edition.profile.rolls;
    var focus = [0.565, 0.581, 0.453, 0.723, 0.474, 0.36, 0.799, 0.513, 0.578, 0.613, 0.468, 0.542, 0.445, 0.495, 0.668, 0.49, 0.451, 0.507, 0.51, 0.71];
    function photo(n, v) {
      return pairs[n][v + 2];
    }
    function report(a2) {
      const picks = a2.map((v, i) => photo(i, v));
      let warm = 0, crowd = 0;
      for (let k = 0; k < a2.length; k++) if (a2[k] === pairs[k][4]) {
        if (k % 2) crowd++;
        else warm++;
      }
      const main = (warm < 3 ? 2 : 0) + (crowd < 3 ? 1 : 0);
      const value = rolls[main];
      return { warm, crowd, main, value, picks, accent: value[4] };
    }
    function recommend(a2) {
      const r = report(a2);
      const order = [[8, 0, 2, 4, 6], [0, 4, 6, 2, 8], [8, 6, 0, 4, 2], [0, 2, 4, 6, 8]][r.main];
      return order.find((i) => a2[i] === pairs[i][4] === r.warm >= 3);
    }
    var film = edition.palette[0];
    var black = edition.palette[1];
    var white = edition.palette[2];
    var gray = edition.palette[3];
    var accent = edition.palette[4];
    var gutter = "#313335";
    var a = [];
    var cover = 0;
    var card = false;
    var at = -4;
    var two = (k) => ("0" + k).slice(-2);
    function shot(u, n, x, y, w, h, zoom = 0) {
      u.photo("ABCDE"[Math.floor(n / 4)], x, y, w, h, 0.5, focus[n], n % 4, 2, 2, 1.028 + zoom);
    }
    function btn(u, x, y, w, t, f, on = false) {
      const off = u.down(x, y, w, 104) ? 4 : 0;
      u.rect(x, y + 11 + off, w, 82, 15, on ? accent : gutter, on ? accent : "#5a5e5b", 1.6);
      u.text(t, x + w / 2, y + 50 + off, 25, on ? black : white, 800, "center", w - 22);
      u.hit(x, y, w, 104, f);
    }
    function frame(u, x, y, w, h) {
      const c = "#f8f1dfcf";
      for (let s = 0; s < 4; s++) {
        const X = x + (s % 2 ? w : 0), Y = y + (s >= 2 ? h : 0);
        u.line(X, Y, X + (s % 2 ? -1 : 1) * 19, Y, c, 2.1);
        u.line(X, Y, X, Y + (s >= 2 ? -1 : 1) * 19, c, 2.1);
      }
    }
    function strip(u, start, end) {
      for (let x of [-24, 480]) {
        u.rect(x, start, 24, end - start, 0, black);
        for (let j = 0; j < Math.floor((end - start) / 38); j++) u.rect(x + 6, start + 10 + 38 * j, 12, 21, 3, "#545552");
      }
    }
    function take(u, k) {
      a.push(k);
      at = u.t;
      if (canExport()) {
        cover = recommend(a);
        card = false;
        u.sound("filmstock");
      } else u.sound("camera");
    }
    function stepBack(u) {
      if (!a.length) return;
      a.pop();
      card = false;
      cover = Math.min(cover, a.length - 1);
      u.sound("tap");
      at = -3;
    }
    function header(u, j) {
      u.circle(21, 35, 8, accent);
      u.ink("\u4F60\u7684\u57CE\u5E02\u5E95\u7247", 43, 31, 31, white, null, 0, 0, 298, 900, "left");
      u.text(two(j + 1) + " / 10", 467, 31, 25, accent, 800, "right");
      u.line(12, 70, 468, 70, "#464746", 1.2);
      u.text(pairs[j][0], 11, 103, 23, white, 800, "left");
      u.text(pairs[j][1], 105, 102, 23, gray, 600, "left", 198);
      u.text("\u7559\u4E0B\u54EA\u4E00\u5F20\uFF1F", 468, 103, 21, white, 700, "right");
    }
    function pick(u, feed) {
      u.fill(film);
      strip(u, u.top, u.bottom);
      header(u, a.length);
      for (let j = 0; j < 2; j++) {
        const x = 7, y = 149 + j * 341, w = 466, h = 310, n = photo(a.length, j);
        shot(u, n, x, y, w, h, u.down(x, y, w, h) ? 0.064 : 0);
        frame(u, x + 14, y + 14, w - 28, h - 28);
        u.rect(36, y + 241, 52, 43, 5, "#10100feb");
        u.text(j ? "B" : "A", 62, y + 262, 23, white, 800);
        const txt = pairs[a.length][5 + j];
        u.ink(txt, 101, y + 260, 23, white, "#0f17179e", 4.1, 2, 301, 800, "left");
        u.circle(423, y + 259, 21, "#161817c4", white, 2);
        u.circle(423, y + 259, 13, white);
        u.hit(x, y, w, h, () => take(u, j));
      }
      for (let j = 0; j < 10; j++) u.rect(10 + j * 46.4, 822, 41, 4.6, 2, j <= a.length ? accent : "#545456");
      if (feed) btn(u, 8, 846, 464, a.length ? "\u7EE7\u7EED\u9009\u7247\uFF0C\u51B2\u5370\u76F8\u518C" : "\u5F00\u59CB\u57CE\u5E02\u6F2B\u6E38", () => {
        u.sound("filmstock");
        u.enter();
      }, true);
      else if (a.length) {
        btn(u, 8, 846, 165, "\u4E0A\u4E00\u7EC4", () => stepBack(u));
        u.text("\u8F7B\u89E6\u7167\u7247\u7559\u4E0B\u8FD9\u4E00\u5E27", 331, 895, 22, gray, 600, "center", 263);
      } else u.text("\u8F7B\u89E6\u7167\u7247\u7559\u4E0B\u8FD9\u4E00\u5E27", 240, 897, 23, gray, 700);
      const t = u.t - at;
      if (t > 0 && t < 0.197) u.fill("rgba(245,232,205," + (0.398 - 2 * t) + ")");
    }
    function legend(u, x, y, label, sum, t, c, fg) {
      u.text(label + " " + sum, x, y, 19, fg, 700, "left");
      for (let j = 0; j < 5; j++) u.rect(x + 44 + 27 * j, y - 5, 23, 13, 2, j < sum ? c : "#53595b");
      u.text(5 - sum + " " + t, x + 181, y, 19, fg, 700, "left");
    }
    function ribbon(u, r, y, active) {
      for (let j = 0; j < 10; j++) {
        const x = 11 + j % 5 * 92, Y = y + Math.floor(j / 5) * 98;
        shot(u, r.picks[j], x + 3, Y + 3, 84, 84);
        if (active) {
          if (j === cover) u.rect(x + 1, Y + 1, 88, 88, 1, null, r.accent, 4.5);
          u.hit(x, Y, 90, 91, () => {
            cover = j;
            u.sound("camera");
          });
        }
      }
    }
    function reportView(u, feed) {
      u.fill(film);
      const r = report(a), col = r.accent;
      shot(u, r.picks[cover], u.left, u.top, u.right - u.left, 286 - u.top);
      u.rect(9, 5, 179, 44, 6, "#111416cd");
      u.text("\u6211\u7684\u57CE\u5E02\u5E95\u7247", 98, 26, 21, white, 700);
      u.rect(330, 210, 139, 49, 6, "#111416cd");
      u.text("\u5C01\u9762   " + two(cover + 1), 399, 232, 21, white, 800);
      u.ink(r.value[0], 14, 336, 42, col, null, 0, 0, 249, 900, "left");
      u.text("FILM  /  " + two(r.main + 1), 466, 340, 20, gray, 600, "right");
      u.wrap(r.value[2], 14, 400, 23, white, 450, 34, 600, "left");
      legend(u, 13, 507, "\u6696", r.warm, "\u51B7", col, white);
      legend(u, 251, 507, "\u4EBA", r.crowd, "\u7269", col, white);
      u.line(14, 547, 466, 547, "#545455", 1.2);
      u.text("\u9009\u51FA\u4F60\u7684\u5C01\u9762", 14, 589, 25, white, 800, "left");
      u.text(pairs[cover][0] + "   " + pairs[cover][1], 466, 590, 20, col, 600, "right");
      ribbon(u, r, 629, true);
      if (feed) btn(u, 6, 843, 468, "\u628A\u8FD9\u5377\u5E95\u7247\u51B2\u5370\u6210\u6D77\u62A5", () => {
        card = true;
        u.sound("filmstock");
        u.enter();
      }, true);
      else {
        btn(u, 7, 844, 123, "\u6539\u9009", () => stepBack(u));
        btn(u, 139, 844, 122, "\u91CD\u6D4B", () => {
          a.length = 0;
          cover = 0;
          at = -3;
          u.sound("tap");
        });
        btn(u, 272, 844, 201, "\u51B2\u5370\u6D77\u62A5", () => {
          card = true;
          u.sound("filmstock");
        }, true);
      }
    }
    function canExport() {
      return a.length === 10;
    }
    function drawCard(u) {
      const r = report(a), col = r.accent;
      u.fill(white);
      u.rect(9, 12, 462, 917, 2, film);
      u.text("CITY FILM     /     " + two(r.main + 1), 25, 50, 21, col, 700, "left");
      u.text(pairs[cover][0] + "   " + pairs[cover][1], 454, 49, 19, white, 600, "right", 236);
      shot(u, r.picks[cover], 24, 86, 432, 379);
      frame(u, 34, 96, 412, 359);
      u.ink(r.value[0], 24, 523, 44, white, null, 0, 0, 270, 900, "left");
      u.text("FRAME    " + two(cover + 1), 453, 530, 18, col, 600, "right");
      u.text(r.value[1], 23, 589, 23, white, 700, "left", 433);
      u.line(22, 633, 458, 633, col, 1.5);
      for (let j = 0; j < 10; j++) shot(u, r.picks[j], 23 + j % 5 * 88, 660 + Math.floor(j / 5) * 89, 82, 82);
      u.text(r.value[3], 240, 882, 22, col, 600, "center", 429);
    }
    function paint2(u, feed) {
      if (!canExport()) pick(u, feed);
      else if (!card || feed) reportView(u, feed);
      else {
        drawCard(u);
        u.text("\u8F7B\u89E6\u5E95\u7247\u8FD4\u56DE\u9009\u7247\u53F0", 240, 950, 16, black, 600);
        u.hit(2, 0, 476, 957, () => {
          card = false;
          u.sound("tap");
        });
      }
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "A": "assets/lensA.jpg",
  "B": "assets/lensB.jpg",
  "C": "assets/lensC.jpg",
  "D": "assets/lensD.jpg",
  "E": "assets/lensE.jpg"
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
var original = { "key": "lens", "title": "\u4F60\u7684\u57CE\u5E02\u5E95\u7247", "action": "\u5F00\u59CB\u57CE\u5E02\u6F2B\u6E38" };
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
