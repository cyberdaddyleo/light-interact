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

// chunk-HY3WZYTE.js
var chunk_HY3WZYTE_exports = {};
__export(chunk_HY3WZYTE_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_HY3WZYTE_exports);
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
    var nodes = edition.profile.nodes;
    var ends = edition.profile.ends;
    function next(id2, k, has2) {
      const key = nodes[id2][4 + k][1];
      if (key === "give" && !has2) return "empty";
      if (key === "E4" && !has2) return "E3";
      return key;
    }
    var night = edition.palette[0];
    var red = edition.palette[1];
    var cream = edition.palette[2];
    var steel = edition.palette[3];
    var amber = edition.palette[4];
    var blue = "#7dd6d0";
    var id = "call";
    var inspect = false;
    var has = false;
    var album = false;
    var at = -8;
    var mask = 0;
    var stack = [];
    function go(u, k) {
      const prev = id;
      stack.push({ id, has });
      id = next(id, k, has);
      has = has || id === "ticket";
      if (id[0] === "E") {
        mask |= 1 << Number(id[1]);
        u.record(mask);
        u.sound(id === "E0" || id === "E4" ? "win" : "phone");
      } else u.sound(id === "ticket" || id === "give" ? "whizz" : prev === "call" ? "phone" : "tap");
      at = u.t;
    }
    function restart(u, fromFeed = false) {
      id = "call";
      has = inspect = album = false;
      stack = [];
      at = u.t;
      u.sound("phone");
      if (fromFeed) u.enter();
    }
    function back(u) {
      if (!stack.length) return restart(u);
      const x = stack.pop();
      id = x.id;
      has = x.has;
      at = u.t;
      u.sound("whizz");
    }
    function rain(u, yEnd, bright) {
      const w = u.right - u.left, H = yEnd - u.top + 15;
      for (let j = 0; j < 64; j++) {
        const h = 6 + j % 5 * 4;
        const x = u.left + (j * 127.3 + u.t * (9 + j % 7)) % w, y = u.top + (j * 91.89 + u.t * (159 + j % 7 * 23)) % H - 22;
        u.line(x, y, x - 1.2, Math.min(y + h, yEnd), bright ? "#bad3d043" : "#a0dbdf24", j % 3 === 0 ? 1.2 : 0.71);
      }
    }
    function film(u, frame) {
      u.fill(night);
      const yEnd = 492;
      const age = u.t - at;
      const wide = u.right - u.left;
      u.photo(frame < 4 ? "A" : "B", u.left, u.top, wide, yEnd - u.top, 0.48, 0.45, frame % 4, 2, 2, 1.026 + 0.016 * Math.sin(0.46 * u.t));
      if (frame !== 1 && frame !== 5 && frame !== 6) rain(u, 424, frame === 2 || frame === 0);
      for (let j = 0; j < 24; j++) {
        const a = Math.min(1, 0.04 + j * 0.044);
        u.rect(u.left, 318 + j * 7.4, wide, 7.65, 0, "rgba(7,20,25," + a + ")");
      }
      if (age >= 0 && age < 0.27) u.rect(u.left, u.top, wide, yEnd - u.top, 0, "rgba(7,20,25," + (0.47 - 0.47 * age / 0.27) + ")");
    }
    function label(u, time, tag) {
      u.rect(5, 8, 121, 42, 21, "#06151bdd");
      u.circle(25, 29, 5, Math.sin(u.t * 3) > 0.43 ? "#ffcc99" : "#f6504b");
      u.text(time, 78, 28, 20, "#fff5df", 700);
      u.rect(310, 8, 166, 42, 21, "#06151bbb");
      u.text(tag, 393, 28, 18, cream, 700, "center", 155);
    }
    function title(u, ticker, txt, body) {
      u.rect(12, 378, 5, 22, 2, red);
      u.ink(ticker, 28, 387, 20, amber, night, 3, 1, 435, 700, "left");
      u.ink(txt, 12, 450, 46, cream, night, 3, 1, 458, 900, "left");
      u.line(15, 495, 466, 495, "#344549", 1.4);
      for (let j = 0; j < 3; j++) u.text(body[j] || "", 15, 540 + j * 43, 26, j === 0 ? cream : "#d8e3e1", j === 0 ? 800 : 500, "left", 451);
    }
    function action(u, txt, j, on, f) {
      const x = 7, y = 673 + j * 120, w = 466, h = 105, k = u.down(x, y, w, h) ? 4 : 0;
      u.rect(x, y + 6 + k, w, h - 14, 15, on ? red : "#11262d", on ? "#f76b4f" : "#65858c", 1.7);
      u.text(j ? "B" : "A", 43, y + 52 + k, 21, on ? "#ffdfc5" : blue, 900);
      u.line(70, y + 32 + k, 70, y + 73 + k, on ? "#f99076" : "#39515a", 1.5);
      u.text(txt, 93, y + 51 + k, 25, cream, 800, "left", 339);
      u.line(430, y + 44 + k, 438, y + 52 + k, cream, 2.2);
      u.line(430, y + 60 + k, 438, y + 52 + k, cream, 2.2);
      u.hit(x, y, w, h, f);
    }
    function story(u, feed) {
      const ended = id[0] === "E", e = ended ? Number(id[1]) : -1;
      const phase = feed && inspect;
      const n = phase ? nodes.ticket : ended ? null : nodes[id];
      const shot = ended && !phase ? ends[e][0] : n[0];
      const count = ends.reduce((a, _, i) => a + Number(!!((u.best | mask) & 1 << i)), 0);
      film(u, shot);
      label(u, ended && !phase ? "00:02" : n[1], phase ? "\u7EBF\u7D22 / \u65E7\u7968" : ended ? "\u5DF2\u6536\u96C6 " + count + " / 5" : has ? "\u968F\u8EAB \xB7 \u65E7\u8F66\u7968" : "\u60AC\u7591 / 5 \u4E2A\u7ED3\u5C40");
      const kicker = phase ? "EVIDENCE    /    \u8F66\u7968\u80CC\u9762" : ended ? "\u7ED3\u5C40 0" + (e + 1) + "    /    05" : id === "call" ? "\u7B2C\u4E09\u7AD9\u53F0     \xB7     \u8FDE\u591C\u5927\u96E8" : "\u7B2C\u4E09\u7AD9\u53F0    /    \u7B2C " + (stack.length + 1) + " \u955C";
      title(u, kicker, ended && !phase ? ends[e][1] : n[2], ended && !phase ? ends[e][2] : n[3]);
      if (feed) {
        action(u, inspect ? "\u653E\u4E0B\u8F66\u7968" : id === "call" ? "\u67E5\u770B\u65E7\u7968\u4E0A\u7684\u7EBF\u7D22" : "\u56DE\u770B\u65E7\u8F66\u7968", 0, false, () => {
          inspect = !inspect;
          at = u.t;
          u.sound("whizz");
        });
        action(u, id === "call" ? inspect ? "\u5E26\u4E0A\u65E7\u7968\uFF0C\u8D70\u8FDB\u6545\u4E8B" : "\u63A5\u8D77\u7535\u8BDD" : "\u7EE7\u7EED\u521A\u624D\u7684\u6545\u4E8B", 1, true, () => {
          if (inspect && id === "call") {
            stack = [{ id: "call", has: false }];
            id = "ticket";
            has = true;
          }
          inspect = false;
          u.sound("phone");
          u.enter();
        });
      } else if (ended) {
        action(u, stack.length ? "\u56DE\u5230\u4E0A\u4E00\u4E2A\u9009\u62E9" : "\u91CD\u65B0\u63A5\u542C\u6765\u7535", 0, false, () => back(u));
        action(u, "\u67E5\u770B\u7ED3\u5C40\u518C   " + count + " / 5", 1, true, () => {
          album = true;
          u.sound("whizz");
        });
      } else {
        for (let k = 0; k < 2; k++) {
          const line = id === "case" && k === 0 && !has ? "\u628A\u4FE1\u5BC4\u5230\u4E00\u5E74\u524D\u7684\u7535\u8BDD\u4EAD" : n[4 + k][0];
          action(u, line, k, k === 0, () => go(u, k));
        }
      }
      u.text(ended ? "LAST CALL     /     \u7EC8\u7AE0" : "LAST CALL     /     \u5348\u591C\u6863", 240, 932, 17, steel, 700);
    }
    function collection(u) {
      u.fill(night);
      u.text("\u7B2C\u4E09\u7AD9\u53F0  /  \u7ED3\u5C40\u518C", 18, 53, 36, cream, 900, "left");
      const c = u.best | mask;
      ends.forEach(([frame, name], i) => {
        const on = (c & 1 << i) !== 0, y = 118 + i * 133;
        u.rect(7, y, 466, 119, 13, on ? "#122d33" : "#0c1f26");
        if (on) u.photo(frame < 4 ? "A" : "B", 16, y + 9, 130, 101, 0.5, 0.51, frame % 4, 2, 2, 1.037);
        else {
          u.rect(16, y + 9, 130, 101, 7, "#183038");
          u.text("?", 81, y + 56, 39, "#677f84", 700);
        }
        u.text("END  0" + (i + 1), 169, y + 33, 19, on ? amber : steel, 800, "left");
        u.text(on ? name : "\u672A\u53D1\u73B0\u7684\u7ED3\u5C40", 169, y + 77, 26, on ? cream : "#91a5ac", 800, "left", 267);
        if (on) u.hit(8, y, 464, 119, () => {
          album = false;
          stack = [];
          id = "E" + i;
          at = u.t;
          u.sound("tap");
        });
      });
      action(u, "\u56DE\u7535\u8BDD\u4EAD\uFF0C\u91CD\u65B0\u5F00\u59CB", 1, true, () => restart(u));
      u.text("\u70B9\u4EAE\u8FC7\u7684\u7ED3\u5C40\u53EF\u4EE5\u91CD\u770B", 240, 934, 18, steel);
    }
    function paint2(u, feed) {
      if (album && !feed) collection(u);
      else story(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "A": "assets/trainA.jpg",
  "B": "assets/trainB.jpg"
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
var original = { "key": "train", "title": "\u672B\u73ED\u8F66\u7684\u6765\u7535", "action": "\u63A5\u8D77\u7535\u8BDD" };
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
