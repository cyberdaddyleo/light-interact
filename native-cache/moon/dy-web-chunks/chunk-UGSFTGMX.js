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

// chunk-UGSFTGMX.js
var chunk_UGSFTGMX_exports = {};
__export(chunk_UGSFTGMX_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_UGSFTGMX_exports);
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
    var __toCommonJS2 = (mod2) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod2);
    var stdin_exports = {};
    __export2(stdin_exports, {
      paint: () => paint2
    });
    var names = edition.profile.names;
    var notes = edition.profile.notes;
    var tasks = edition.profile.tasks;
    var mod = (i) => (i % 8 + 8) % 8;
    function phase(i) {
      const theta = i * Math.PI / 4;
      return { lit: Math.round(50 * (1 - Math.cos(theta))), days: (29.5 * i / 8).toFixed(1), theta };
    }
    function position(i) {
      const a = i * Math.PI / 4;
      return [207 + 156 * Math.cos(a), 309 - 156 * Math.sin(a)];
    }
    var ivory = edition.palette[0];
    var gold = edition.palette[1];
    var ice = edition.palette[2];
    var dark = edition.palette[3];
    var blue = edition.palette[4];
    var grid = "#4c7194";
    var p = edition.profile.first;
    var tab = 0;
    var auto = false;
    var tick = 0;
    var slide = -5;
    var dir = 0;
    var quiz = 0;
    var chosen = -1;
    var score = 0;
    var marks = [];
    var pick = 2;
    function heading(u, t, extra) {
      u.ink(t, 8, 34, 35, ivory, dark, 2, 0, 323, 900, "left");
      u.text(extra, 472, 37, 18, ice, 700, "right", 145);
      u.line(8, 80, 471, 80, grid, 1.4);
      u.ray(240, 80, 8, gold);
    }
    function action(u, x, y, w, text, fn, hot = false) {
      const k = u.down(x, y, w, 103) ? 4 : 0;
      const fill = hot ? gold : blue, fg = hot ? dark : ivory;
      u.rect(x, y + k + 6, w, 88, 15, fill, hot ? "#ffe8b2" : grid, 1.9);
      u.rect(x + 6, y + k + 12, w - 12, 76, 10, null, hot ? "#b38e50" : "#2b4c6e", 1.4);
      u.ink(text, x + w / 2, y + k + 48, w < 174 ? 22 : 25, fg, null, 0, 0, w - 19, 800);
      u.hit(x, y, w, 103, fn);
    }
    function set(u, i) {
      dir = i;
      slide = u.t;
      auto = false;
      p = mod(p + i);
      u.sound("tap");
    }
    function globe(u, i, x, y, r, f, zoom = 1) {
      const w = r * 2;
      u.fog(x, y, r * 1.47, "#509cea41");
      for (let j = 0; j < 64; j++) {
        const a2 = Math.PI * j / 32, r0 = r + 6, r1 = r + (j % 8 === 0 ? 18 : j % 4 === 0 ? 13 : 9);
        const X = Math.sin(a2), Y = -Math.cos(a2);
        u.line(x + r0 * X, y + r0 * Y, x + r1 * X, y + r1 * Y, j % 8 === 0 ? gold : grid, j % 8 === 0 ? 2 : 1.2);
      }
      u.circle(x, y, r + 4, null, "#6f93b8", 1.3);
      u.circle(x, y, r - 3, "#0c1629");
      u.img("m" + f, x, y, w * zoom);
      const a = Math.PI * i / 4;
      u.ray(x + (r + 18) * Math.sin(a), y - (r + 18) * Math.cos(a), 9, gold);
    }
    function sky(u) {
      u.bg();
      for (let j = 0; j < 17; j++) {
        const x = j * 97.13 % (u.right - u.left) + u.left;
        const y = j * 117.13 % 661 - 64;
        const r = 2.9 + Math.sin(u.t * 1.42 + j) * 1.44;
        u.ray(x, y, r, j % 2 ? ice : ivory);
      }
    }
    function animate(u, feed) {
      if (auto && (feed || tab === 0) && u.t - tick >= 1.8) {
        p = mod(p + 1);
        slide = tick = u.t;
        dir = 1;
      }
      const dt = Math.min(1, (u.t - slide) / 0.32);
      return (4 * p - dir * Math.round(4 * (1 - dt)) + 32) % 32;
    }
    function start(u) {
      quiz = 0;
      chosen = -1;
      marks = [];
      score = 0;
      pick = tasks[0][1];
      tab = 2;
      auto = false;
      u.sound("chime");
    }
    function home(u, feed) {
      const f = animate(u, feed), s = phase(p);
      heading(u, "\u6708\u76F8\u89C2\u6D4B\u53F0", "\u5317\u534A\u7403\u793A\u610F");
      globe(u, p, 240, 270, 149, f);
      u.ink(names[p], 240, 475, 43, ivory, dark, 3, 0, 355, 900);
      u.text("\u6708\u9F84\u7EA6 " + s.days + " \u5929      /      \u4EAE\u9762\u7EA6 " + s.lit + "%", 240, 536, 23, gold, 800);
      action(u, 7, 577, 147, "\u4E0A\u4E00\u76F8", () => set(u, -1));
      action(u, 166, 577, 148, auto ? "\u6682\u505C\u6F14\u793A" : "\u81EA\u52A8\u6F14\u793A", () => {
        auto = !auto;
        tick = u.t;
        u.sound("tap");
      }, true);
      action(u, 326, 577, 147, "\u4E0B\u4E00\u76F8", () => set(u, 1));
      notes[p].forEach((s2, i) => u.ink(s2, 240, 731 + 38 * i, 24, ivory, dark, 3, 1, 455, 600));
      if (feed) {
        action(u, 7, 837, 466, tab === 0 ? "\u770B\u8F68\u9053  /  \u6311\u6218\u6708\u76F8\u5C0F\u6D4B" : "\u56DE\u5230\u89C2\u6D4B\u8BB0\u5F55", () => {
          auto = false;
          if (tab === 0) tab = 1;
          u.sound("chime");
          u.enter();
        }, true);
      } else {
        action(u, 7, 837, 223, "\u4FEF\u89C6\u8F68\u9053", () => {
          tab = 1;
          auto = false;
          u.sound("tap");
        });
        action(u, 244, 837, 229, "\u6708\u76F8\u5C0F\u6D4B", () => start(u), true);
      }
    }
    function orbit(u) {
      heading(u, "\u6708\u7403\u5728\u4F55\u5904\uFF1F", "\u5317\u6781\u4E0A\u7A7A\u4FEF\u89C6");
      u.circle(207, 309, 156, null, grid, 2);
      u.circle(207, 309, 143, null, "#5f9ae21f", 1.3);
      u.fog(494, 309, 134, "#ff8d2e90");
      u.circle(524, 309, 91, "#f99740");
      u.circle(524, 309, 81, "#ffdc79");
      u.text("\u9633\u5149", 431, 186, 19, gold, 700);
      for (let y2 of [246, 311, 379]) {
        const x0 = y2 === 311 ? 382 : 338;
        u.line(441, y2, x0, y2, gold, 1.8);
        u.poly([[x0 - 11, y2], [x0 + 3, y2 - 4], [x0 + 3, y2 + 4]], gold);
      }
      const [x, y] = position(p);
      u.line(207, 309, x, y, "#ffe598b2", 1.5);
      u.img("earth", 207, 309, 91);
      u.ink("\u5730\u7403", 207, 377, 19, ice, dark, 2.6);
      for (let i = 0; i < 8; i++) {
        const [cx, cy] = position(i), on = i === p;
        if (on) {
          u.circle(cx, cy, 32, "#0c243b", gold, 2.6);
          u.img("m8", cx, cy, 52);
        } else {
          u.circle(cx, cy, 20, blue, grid, 1.5);
          u.circle(cx, cy, 6, ice);
        }
        u.hit(cx - 45, cy - 45, 90, 90, () => {
          p = i;
          slide = -10;
          u.sound("tap");
        });
      }
      u.text("\u70B9\u516B\u4E2A\u4F4D\u7F6E\u770B\u6708\u76F8   \xB7   \u8DDD\u79BB\u548C\u5927\u5C0F\u672A\u6309\u6BD4\u4F8B", 240, 533, 20, ice, 600, "center", 455);
      u.rect(7, 575, 466, 212, 19, "#0d2039ea", grid, 1.6);
      u.img("m" + 4 * p, 113, 681, 163);
      u.text("\u4ECE\u5730\u7403\u4E0A\u770B", 221, 623, 20, ice, 600, "left");
      u.ink(names[p], 219, 676, 33, ivory, null, 0, 0, 224, 900, "left");
      u.text("\u4EAE\u9762\u7EA6 " + phase(p).lit + "%", 221, 733, 21, gold, 700, "left");
      action(u, 7, 837, 223, "\u56DE\u5230\u89C2\u6D4B\u53F0", () => {
        tab = 0;
        u.sound("tap");
      });
      action(u, 244, 837, 229, "\u6708\u76F8\u5C0F\u6D4B", () => start(u), true);
    }
    function exercise(u) {
      const n = tasks.length;
      if (quiz === n) {
        heading(u, "\u89C2\u6D4B\u8BB0\u5F55", "\u6700\u4F73 " + u.best + " / 6");
        u.ink("\u7B54\u5BF9 " + score + " \u9898", 240, 157, 42, ivory, dark, 2);
        u.text("\u4E00\u6B21\u6714\u671B\u6708\u7EA6 29.5 \u5929", 240, 226, 22, gold, 700);
        marks.forEach(([i2, ok], n2) => {
          const x = 82 + n2 % 3 * 158, y = 367 + Math.floor(n2 / 3) * 219;
          u.rect(x - 71, y - 99, 142, 191, 14, blue, ok ? "#42c7ad" : "#f2996c", 1.6);
          u.img("m" + 4 * i2, x, y - 31, 104);
          u.text(names[i2], x, y + 39, 22, ivory, 800);
          u.text(ok ? "\u7B54\u5BF9\u4E86" : "\u518D\u770B\u4E00\u904D", x, y + 72, 17, ok ? "#68efd0" : "#fec490", 600);
          u.hit(x - 71, y - 99, 142, 191, () => {
            p = i2;
            slide = -10;
            tab = 0;
            u.sound("tap");
          });
        });
        u.ink("\u70B9\u6708\u76F8\u56FE\uFF0C\u56DE\u5230\u5BF9\u5E94\u7684\u89C2\u6D4B\u4F4D\u7F6E", 240, 749, 22, ice, dark, 3);
        action(u, 7, 837, 223, "\u56DE\u5230\u89C2\u6D4B\u53F0", () => {
          tab = 0;
          u.sound("tap");
        });
        action(u, 244, 837, 229, "\u518D\u6D4B\u4E00\u6B21", () => start(u), true);
        return;
      }
      const [i, , prompt, why] = tasks[quiz], shown = chosen < 0 ? pick : i;
      heading(u, "\u6708\u76F8\u5C0F\u6D4B    " + (quiz + 1) + " / 6", "");
      u.rect(351, 9, 119, 51, 24, blue, grid, 1.5);
      u.text("\u56DE\u89C2\u6D4B\u53F0", 410, 34, 20, ivory, 700);
      u.hit(346, 0, 129, 92, () => {
        tab = 0;
        u.sound("tap");
      });
      u.ink(prompt, 240, 138, 28, ivory, null, 0, 0, 458);
      globe(u, shown, 240, 355, 141, 4 * shown);
      u.ink(names[shown], 240, 561, 36, ivory, dark, 3);
      if (chosen < 0) {
        action(u, 9, 617, 225, "\u4E0A\u4E00\u76F8", () => {
          pick = mod(pick - 1);
          u.sound("tap");
        });
        action(u, 247, 617, 224, "\u4E0B\u4E00\u76F8", () => {
          pick = mod(pick + 1);
          u.sound("tap");
        });
        u.ink("\u5148\u5207\u6362\u6708\u76F8\uFF0C\u518D\u63D0\u4EA4\u4E0A\u56FE", 240, 769, 22, ice, dark, 2);
        action(u, 7, 837, 466, "\u63D0\u4EA4\u89C2\u5BDF", () => {
          chosen = pick;
          const ok = pick === i;
          marks.push([i, ok]);
          if (ok) score++;
          u.sound(ok ? "good" : "bad");
        }, true);
      } else {
        u.ink(chosen === i ? "\u7B54\u5BF9\u4E86" : "\u4F60\u9009\u4E86" + names[chosen] + "\uFF0C\u4E0A\u56FE\u4E3A\u6B63\u786E\u7B54\u6848", 240, 649, 26, chosen === i ? "#69ebd6" : "#ffb489", dark, 3);
        u.wrap(why, 240, 724, 23, ivory, 436, 33, 600);
        action(u, 7, 837, 466, quiz === 5 ? "\u67E5\u770B\u89C2\u6D4B\u8BB0\u5F55" : "\u4E0B\u4E00\u9898", () => {
          quiz++;
          chosen = -1;
          if (quiz < 6) {
            pick = tasks[quiz][1];
            u.sound("tap");
          } else {
            u.record(score);
            u.sound("win");
          }
        }, true);
      }
    }
    function paint2(u, feed) {
      sky(u);
      if (feed || tab === 0) home(u, feed);
      else if (tab === 1) orbit(u);
      else exercise(u);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/observatory.jpg",
  "m0": "assets/moon-moon00.png",
  "m1": "assets/moon-moon01.png",
  "m2": "assets/moon-moon02.png",
  "m3": "assets/moon-moon03.png",
  "m4": "assets/moon-moon04.png",
  "m5": "assets/moon-moon05.png",
  "m6": "assets/moon-moon06.png",
  "m7": "assets/moon-moon07.png",
  "m8": "assets/moon-moon08.png",
  "m9": "assets/moon-moon09.png",
  "m10": "assets/moon-moon10.png",
  "m11": "assets/moon-moon11.png",
  "m12": "assets/moon-moon12.png",
  "m13": "assets/moon-moon13.png",
  "m14": "assets/moon-moon14.png",
  "m15": "assets/moon-moon15.png",
  "m16": "assets/moon-moon16.png",
  "m17": "assets/moon-moon17.png",
  "m18": "assets/moon-moon18.png",
  "m19": "assets/moon-moon19.png",
  "m20": "assets/moon-moon20.png",
  "m21": "assets/moon-moon21.png",
  "m22": "assets/moon-moon22.png",
  "m23": "assets/moon-moon23.png",
  "m24": "assets/moon-moon24.png",
  "m25": "assets/moon-moon25.png",
  "m26": "assets/moon-moon26.png",
  "m27": "assets/moon-moon27.png",
  "m28": "assets/moon-moon28.png",
  "m29": "assets/moon-moon29.png",
  "m30": "assets/moon-moon30.png",
  "m31": "assets/moon-moon31.png",
  "earth": "assets/moon-earth.png"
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
var original = { "key": "moon", "title": "\u6708\u76F8\u89C2\u6D4B\u53F0", "action": "\u770B\u8F68\u9053  /  \u6311\u6218\u6708\u76F8\u5C0F\u6D4B" };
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
