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

// chunk-QGSBXHXN.js
var chunk_QGSBXHXN_exports = {};
__export(chunk_QGSBXHXN_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_QGSBXHXN_exports);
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
    var labs = edition.profile.labs;
    var test = edition.profile.test;
    function optics(source, tilt) {
      const normal = 90 + tilt;
      const out = 2 * normal - source;
      return { source, normal, out, incidence: Math.abs(source - normal), reflection: Math.abs(out - normal) };
    }
    function goal(i) {
      return optics(labs[i][0], labs[i][2]).out;
    }
    var ink = edition.palette[0];
    var deep = edition.palette[1];
    var aqua = edition.palette[2];
    var blue = edition.palette[3];
    var gold = edition.palette[4];
    var brass = "#d39d55";
    var paper = "#fff1d0";
    var gray = "#c1d9e4";
    var init = () => ({ i: 0, tilt: labs[0][1], turns: 0, mode: "align", answer: -1, hint: false, mark: -5, correct: 0, visited: 0, fail: 0 });
    var s = init();
    var rad = Math.PI / 180;
    var X = 240;
    var Y = 343;
    var pos = (a, r) => [X + r * Math.cos(a * rad), Y - r * Math.sin(a * rad)];
    function sky(u) {
      u.bg();
      for (let i = 0; i < 26; i++) {
        const x = u.left + (i * 126.31 + 47) % (u.right - u.left), y = u.top + (i * 97.925 + 105) % (u.bottom - u.top);
        const b = 2.6 + 2.1 * Math.sin(u.t * 2.335 + i);
        if (i % 3) u.circle(x, y, b * 0.48, "#fff3c68a");
        else u.ray(x, y, b, "#ffffe0e3");
      }
    }
    function panel(u, x, y, w, h, fill = ink, col = brass, r = 20) {
      u.rect(x - w / 2, y - h / 2 + 5, w, h, r, "#01051690");
      u.rect(x - w / 2, y - h / 2, w, h, r, fill, col, 2.3);
      u.rect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, Math.max(5, r - 4), null, col + "58", 1.1);
    }
    function header(u, feed) {
      u.ink("\u5149\u7EBF\u5B9E\u9A8C\u5BA4", 240, 35, 41, paper, ink, 5.65, 2, 282);
      for (let j of [-1, 1]) {
        u.ray(240 + j * 147, 35, 11, gold, 0.05, 4, 0.371);
        u.line(240 + j * 163, 35, 240 + j * 217, 35, brass, 1.67);
      }
      const desc = feed ? "\u5E73\u9762\u955C  /  \u5149\u7684\u53CD\u5C04" : s.mode === "end" ? "\u5B9E\u9A8C\u5B8C\u6210" : "\u5B9E\u9A8C 0" + (s.i + 1) + " / 06";
      u.ink(desc, 240, 82, 20, gold, ink, 3.6, 1, 371);
    }
    function ray(u, a, r0, r1, hot, warm, core, flip = false) {
      const [x, y] = pos(a, r0), [m, n] = pos(a, r1);
      for (const [l, c] of [[18, hot + "21"], [9, hot + "47"], [4.4, warm], [1.7, core]]) u.line(x, y, m, n, c, l);
      const d = flip ? 1 : -1;
      const q = 0.5 + (flip ? -0.19 : 0.19) * Math.cos(u.t * 3);
      const [xx, yy] = pos(a, r0 + (r1 - r0) * q);
      for (const j of [-1, 1]) u.line(xx, yy, xx + d * 12 * Math.cos(a * rad + j * 0.5), yy - d * 12 * Math.sin(a * rad + j * 0.5), core, 3);
    }
    function arc(u, a, b, r, c) {
      const g = u.ctx;
      g.beginPath();
      g.arc(X, Y, r, -Math.max(a, b) * rad, -Math.min(a, b) * rad);
      g.strokeStyle = c;
      g.lineWidth = 2.4;
      g.stroke();
    }
    function instrument(u, data, hit) {
      const { source, normal, out, incidence } = data;
      u.img("astrolabe", X, Y, 490);
      for (let i = 0; i < 50; i++) {
        const [x, y] = pos(i * 137.53, 38 + i * 127.1 % 147);
        u.circle(x, y, 0.9 + Math.sin(u.t + i) * 0.466, "#ffeaa075");
      }
      const target = goal(s.i), [tx, ty] = pos(target, 176);
      u.fog(tx, ty, hit ? 58 : 43, hit ? "#57ffeae0" : "#2689ca9e");
      u.img("target", tx, ty, hit ? 58 : 46, 0, 0.18 * Math.sin(u.t));
      if (hit) for (let k = 0; k < 6; k++) {
        let a = k * Math.PI / 3 + u.t, r = 32 + 5 * Math.sin(3.1 * u.t + k);
        u.ray(tx + Math.cos(a) * r, ty + Math.sin(a) * r, 7, gold, a);
      }
      const [xx, yy] = pos(source, 188);
      u.img("emitter", xx, yy, 79, 0, (180 - source) * rad);
      for (let i = -121; i <= 166; i += 14) {
        const p = pos(normal, i), q = pos(normal, i + 7);
        u.line(...p, ...q, "#bcd9efd9", 2.5);
      }
      const [nx, ny] = pos(normal, -125);
      u.ink("\u6CD5\u7EBF", nx, ny + 14, 19, gray, ink, 3, 1, 60);
      if (s.hint && !hit) {
        const a = labs[s.i][2];
        for (let r = -88; r <= 80; r += 15) u.line(...pos(a, r), ...pos(a, r + 8), "#fff5b597", 2.85);
      }
      ray(u, source, 8, 156, "#ff9322", "#ffb542", "#fff8ac", true);
      ray(u, out, 7, 183, "#2ac9ff", "#47ddea", "#d5ffff");
      arc(u, source, normal, 57, gold);
      arc(u, out, normal, 74, aqua);
      u.img("mirror", X, Y, 219, 0, -s.tilt * rad);
      if (hit) u.ray(X, Y, 14, "#ffffd2", 0.31);
      const rayTag = hit ? "\u5DF2\u70B9\u4EAE" : "\u661F\u6807";
      if (!hit || Math.abs(out - normal) > 33) {
        const [a, b] = pos(target, 136);
        if (Math.abs(out - target) >= 22 || hit) u.ink(rayTag, a, b, 17, hit ? gold : paper, ink, 3.5, 1, 70);
      }
    }
    function turn(u, d) {
      const next = Math.min(25, Math.max(-25, s.tilt + d));
      if (next === s.tilt) {
        u.sound("bad");
        return;
      }
      s.turns++;
      s.tilt = next;
      s.mark = u.t;
      if (s.tilt === labs[s.i][2]) {
        u.record(s.i + 1);
        u.sound("chime");
      } else u.sound("tap");
    }
    function nav(u, title, cb, x = 240, y = 888, w = 427, active = true) {
      const Y2 = y + (u.down(x - w / 2, y - 53, w, 106) ? 4 : 0);
      panel(u, x, Y2, w - 3, 85, active ? "#146366" : deep, active ? "#ecd491" : brass, 26);
      u.ink(title, x, Y2 - 3, w > 288 ? 29 : 26, active ? "#fff5cd" : paper, active ? "#153d43" : ink, 2.7, 1, w - 29);
      u.hit(x - w / 2, y - 54, w, 108, cb);
    }
    function forward(u) {
      s.i++;
      s.hint = false;
      s.answer = -1;
      s.fail = 0;
      if (s.i >= labs.length) {
        s.mode = "end";
        u.sound("win");
        return;
      }
      s.mode = "align";
      s.tilt = labs[s.i][1];
      u.sound("tap");
    }
    function play(u, feed) {
      const rec = labs[s.i], data = optics(rec[0], s.tilt), hit = data.out === goal(s.i);
      instrument(u, data, hit);
      panel(u, 240, 627, 464, 82, "#081c34ed", "#ae8a54", 22);
      u.text("\u5165\u5C04\u89D2  " + data.incidence + "\xB0", 127, 625, 25, gold, 900, "center", 210);
      u.line(240, 603, 240, 649, brass, 1.5);
      u.text("\u53CD\u5C04\u89D2  " + data.reflection + "\xB0", 353, 625, 25, aqua, 900, "center", 210);
      const tip = hit ? "\u547D\u4E2D\uFF01\u5165\u5C04\u89D2\u7B49\u4E8E\u53CD\u5C04\u89D2" : s.hint ? "\u987A\u7740\u6DE1\u91D1\u865A\u7EBF\uFF0C\u628A\u955C\u9762\u8C03\u5230 " + rec[2] + "\xB0" : rec[3];
      u.ink(tip, 240, 698, 22, hit ? gold : paper, ink, 4, 1, 450);
      for (const d of [-1, 1]) {
        const x = 240 + 164 * d;
        nav(u, d === -1 ? "\u2212 5\xB0" : "+ 5\xB0", () => turn(u, 5 * d), x, 779, 144, false);
      }
      u.ink("\u955C\u9762\u503E\u89D2", 240, 758, 20, gray, ink, 3, 1, 145);
      u.ink(s.tilt + "\xB0", 240, 796, 33, paper, ink, 4, 1, 128);
      if (feed) nav(u, hit ? s.i % 2 ? "\u5B8C\u6210\u5B9E\u9A8C\uFF0C\u7B54\u4E00\u9898" : "\u8FDB\u5165\u4E0B\u4E00\u6B21\u5B9E\u9A8C" : "\u8FDB\u5165\u5B9E\u9A8C\u53F0", () => {
        if (hit && s.i % 2 === 0) forward(u);
        else if (hit) {
          s.mode = "quiz";
          s.answer = -1;
          u.sound("good");
        } else u.sound("tap");
        u.enter();
      });
      else nav(u, hit ? s.i % 2 ? "\u5B8C\u6210\u5B9E\u9A8C\uFF0C\u7B54\u4E00\u9898" : "\u70B9\u4EAE\u4E0B\u4E00\u9897\u661F" : s.hint ? "\u6536\u8D77\u8F85\u52A9\u7EBF" : "\u663E\u793A\u76EE\u6807\u955C\u9762", () => {
        if (!hit) {
          s.hint = !s.hint;
          u.sound("tap");
        } else if (s.i % 2) {
          s.mode = "quiz";
          s.answer = -1;
          u.sound("good");
        } else forward(u);
      });
    }
    function quiz(u, feed) {
      const row = test[Math.floor(s.i / 2)], choices = row[row.length - 3], answer = row[row.length - 2], selected = s.answer >= 0, correct = s.answer === answer;
      u.img("astrolabe", 240, 307, 414);
      u.img("target", 240, 235, 103, 0, u.t * 0.18);
      u.text("\u968F\u5802\u4E00\u95EE", 240, 326, 30, gold, 900);
      u.text(row[0], 240, 374, 23, paper, 700, "center", 320);
      if (row.length === 5) u.text(row[1], 240, 413, 23, paper, 700, "center", 269);
      choices.forEach((a, j) => {
        const x = 83 + j * 157;
        const fg = j === s.answer ? correct ? "#27675c" : "#743237" : deep;
        panel(u, x, 571, 143, 95, fg, j === s.answer ? gold : brass);
        u.text(a, x, 568, 29, paper, 900);
        u.hit(x - 73, 521, 146, 100, () => {
          if (correct) return;
          s.answer = j;
          if (j === answer) {
            if (!s.fail) s.correct++;
            u.sound("good");
          } else {
            s.fail++;
            u.sound("bad");
          }
        });
      });
      panel(u, 240, 729, 460, 130, "#0b213beb");
      u.text(correct ? "\u7B54\u5BF9\u5566" : selected ? "\u518D\u60F3\u4E00\u60F3" : "\u70B9\u9009\u4F60\u8BA4\u4E3A\u6B63\u786E\u7684\u7B54\u6848", 240, 705, 25, correct ? aqua : gold, 800);
      u.text(correct ? row[row.length - 1] : selected ? "\u60F3\u60F3\u89D2\u5EA6\u5E94\u8BE5\u4ECE\u54EA\u6761\u7EBF\u5F00\u59CB\u91CF\u3002" : "\u5165\u5C04\u89D2\u4E0E\u53CD\u5C04\u89D2\u90FD\u4ECE\u6CD5\u7EBF\u91CF\u8D77\u3002", 240, 748, 22, paper, 600, "center", 415);
      if (feed) nav(u, "\u7EE7\u7EED\u5B9E\u9A8C", () => u.enter());
      else if (correct) nav(u, s.i === 5 ? "\u67E5\u770B\u5B9E\u9A8C\u8BB0\u5F55" : "\u4E0B\u4E00\u6B21\u5B9E\u9A8C", () => forward(u));
      else nav(u, "\u8FD4\u56DE\u89C2\u5BDF", () => {
        s.mode = "align";
        s.answer = -1;
        u.sound("tap");
      }, 240, 888, 410, false);
    }
    function summary(u, feed) {
      u.img("astrolabe", 240, 326, 445);
      for (let i = 0; i < 6; i++) {
        const t = i * Math.PI / 3;
        u.img("target", 240 + 139 * Math.cos(t), 326 + 139 * Math.sin(t), 52, 0, u.t * 0.17);
      }
      u.ink("6 / 6", 240, 319, 52, gold, ink, 5, 2);
      u.text("\u661F\u6807\u5168\u90E8\u70B9\u4EAE", 240, 378, 22, paper, 900);
      panel(u, 240, 674, 458, 242, "#071629ef");
      u.text("\u9996\u7B54\u6B63\u786E " + s.correct + " / 3    \xB7    \u8C03\u955C " + s.turns + " \u6B21", 240, 608, 23, gold, 900);
      u.text("\u53CD\u5C04\u89D2\u7B49\u4E8E\u5165\u5C04\u89D2\u3002", 240, 678, 26, paper, 800);
      u.text("\u5149\u6E90\u56FA\u5B9A\u65F6\uFF0C\u955C\u9762\u8F6C\u52A8 5\xB0\uFF0C", 240, 728, 22, gray, 600);
      u.text("\u53CD\u5C04\u5149\u7684\u65B9\u5411\u8DDF\u7740\u8F6C\u52A8 10\xB0\u3002", 240, 762, 22, gray, 600);
      nav(u, "\u518D\u8FDB\u5B9E\u9A8C\u5BA4", () => {
        s = init();
        u.sound("tap");
        if (feed) u.enter();
      });
    }
    function paint2(u, feed) {
      sky(u);
      header(u, feed);
      if (s.mode === "align") play(u, feed);
      else if (s.mode === "quiz") quiz(u, feed);
      else summary(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/optics.jpg",
  "astrolabe": "assets/optics-astrolabe.png",
  "mirror": "assets/optics-mirror.png",
  "emitter": "assets/optics-emitter.png",
  "target": "assets/optics-target.png"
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
var original = { "key": "light", "title": "\u5149\u7EBF\u5B9E\u9A8C\u5BA4", "action": "\u8FDB\u5165\u5B9E\u9A8C\u53F0" };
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
