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

// chunk-TYHZZLP2.js
var chunk_TYHZZLP2_exports = {};
__export(chunk_TYHZZLP2_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_TYHZZLP2_exports);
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
    var gardens = edition.profile.gardens;
    var palette = [0, 0, 2, 1, 1, 0, 2, 2, 1, 2, 0, 1, 2, 0, 0, 1];
    function create(n) {
      const row = gardens[n];
      const game = { n, flowers: [], seed: 1937 + 271 * n, step: row[2], goal: row[3], total: 0, bee: n > 0 ? 1 : 0, swarm: false, combo: 0, largest: 0, won: false, lost: false };
      game.flowers = n === 0 ? palette.slice() : Array.from({ length: 16 }, () => sprout(game));
      preventDeadlock(game);
      return game;
    }
    function sprout(s) {
      s.seed = 48271 * s.seed % 2147483647;
      const options = gardens[s.n][1];
      return options[(s.seed >>> 4) % options.length];
    }
    function cluster(flowers, i) {
      const r = [i];
      for (let j = 0; j < r.length; j++) {
        const a = r[j];
        for (const b of [a - 4, a + 4, a % 4 !== 0 ? a - 1 : -1, a % 4 !== 3 ? a + 1 : 16]) {
          if (b >= 0 && b < 16 && flowers[b] === flowers[i] && !r.includes(b)) r.push(b);
        }
      }
      return r;
    }
    function largest(b) {
      let res = [];
      for (let i = 0; i < 16; i++) {
        const wave = cluster(b, i);
        if (wave.length > res.length) res = wave;
      }
      return res;
    }
    function preventDeadlock(s) {
      if (largest(s.flowers).length < 2) {
        s.flowers[1] = s.flowers[0];
        return true;
      }
      return false;
    }
    function pick(s, i) {
      if (s.won || s.lost) return null;
      let wave = cluster(s.flowers, i), swarm = s.swarm;
      if (swarm) wave = s.flowers.map((v, j) => v === s.flowers[i] ? j : -1).filter((j) => j >= 0);
      if (wave.length < 2 && !swarm) return null;
      const backup = s.flowers.slice(), dist = Array(16).fill(0);
      if (swarm) {
        s.swarm = false;
        s.bee--;
      } else if (wave.length >= 4) s.bee = Math.min(3, s.bee + 1);
      s.total += wave.length;
      s.largest = Math.max(s.largest, wave.length);
      s.step--;
      s.combo = wave.length >= 3 ? s.combo + 1 : 0;
      for (let x = 0; x < 4; x++) {
        let y = 3;
        for (let j = 3; j >= 0; j--) {
          const a = x + j * 4;
          if (wave.includes(a)) continue;
          s.flowers[x + y * 4] = backup[a];
          dist[x + y * 4] = y - j;
          y--;
        }
        const gap = y + 1;
        for (; y >= 0; y--) {
          s.flowers[x + y * 4] = sprout(s);
          dist[x + y * 4] = gap;
        }
      }
      s.won = s.total >= s.goal;
      s.lost = !s.won && s.step === 0;
      return { wave, dist, backup, swarm, rescue: preventDeadlock(s) };
    }
    var forest = edition.palette[0];
    var light = edition.palette[1];
    var mint = edition.palette[2];
    var lemon = edition.palette[3];
    var g = create(0);
    var last = null;
    var when = -5;
    var wrong = -1;
    var msg = "";
    var end = -1;
    var mark = largest(g.flowers);
    var mode = "play";
    var loc = (i) => [73.5 + i % 4 * 111, 324 + Math.floor(i / 4) * 111];
    function restart(u, n) {
      g = create(n);
      last = null;
      wrong = -1;
      msg = "";
      end = when = -9;
      mode = "play";
      mark = largest(g.flowers);
      u.sound("tap");
    }
    function choose(u, i) {
      if (g.won || g.lost) return;
      last = pick(g, i);
      when = u.t;
      wrong = -1;
      mode = "play";
      if (!last) {
        wrong = i;
        msg = "\u8981\u627E\u4E0A\u4E0B\u6216\u5DE6\u53F3\u76F8\u90BB\u7684\u540C\u79CD\u82B1";
        u.sound("bad");
        return;
      }
      const n = last.wave.length;
      msg = last.rescue ? "\u5C0F\u871C\u8702\u8865\u79CD\u4E86\u4E00\u7EC4\u76F8\u90BB\u82B1" : last.swarm ? "\u871C\u8702\u51FA\u52A8\uFF0C\u4E00\u8D77\u91C7\u5230\u4E86 " + n + " \u6735" : n >= 4 ? "\u4E00\u6B21\u91C7\u5230 " + n + " \u6735\uFF0C\u871C\u8702\u80FD\u91CF +1" : "\u82B1\u675F\u91CC\u591A\u4E86 " + n + " \u6735";
      mark = largest(g.flowers);
      if (g.won || g.lost) {
        end = u.t;
        u.sound(g.won ? "win" : "bad");
        if (g.won) u.record(g.n + 1);
      } else u.sound(n > 2 ? "flowers" : "good");
    }
    function background2(u) {
      u.bg();
      for (let i = 0; i < 28; i++) {
        const x = u.left + (i * 38.44 + u.t * 11) % (u.right - u.left), y = u.bottom - (i * 71.67 + u.t * 18) % (u.bottom - u.top);
        u.circle(x, y, 2.04 + 1.27 * Math.cos(3 * u.t + i), "#fff985ae");
        if (i % 5 === 0) u.ray(x, y, 5, "#fffbd4");
      }
    }
    function pill(u, x, y, w, h, c, ink = light) {
      u.rect(x - w / 2, y - h / 2 + 5, w, h, h / 2, "#15311c99");
      u.rect(x - w / 2, y - h / 2, w, h, h / 2, c, ink, 2.7);
    }
    function action(u, txt, x, y, w, cb, green = true) {
      const Y = y + (u.down(x - w / 2, y - 50, w, 100) ? 6 : 0);
      pill(u, x, Y, w, 83, green ? "#236345" : "#bb6422", "#ffdb77");
      u.rect(x - w / 2 + 4, Y - 37, w - 8, 66, 38, green ? "#389566" : "#f09a42", "#fce993", 1.5);
      u.rect(x - w / 2 + 19, Y - 32, w - 38, 15, 8, "#ffffcd30");
      u.ink(txt, x, Y - 5, w > 296 ? 35 : 26, light, green ? forest : "#804522", 4, 3, w - 22);
      u.hit(x - w / 2, y - 54, w, 108, cb);
    }
    function hud(u, feed) {
      if (feed) u.img("logo", 240, 75, 400);
      else {
        pill(u, 240, 73, 434, 105, "#ffeec5", forest);
        u.img("f" + gardens[g.n][1][0], 66, 63, 87);
        u.img("f" + gardens[g.n][1][2], 416, 88, 78, 0, 0.28);
        u.text("\u82B1\u5703 " + (g.n + 1) + " / 8", 240, 48, 20, "#39765a", 800);
        u.ink(gardens[g.n][0], 240, 86, 36, forest, "#fff9cc", 4, 2, 273);
      }
      pill(u, 240, 199, 441, 91, "#1d4739f2", "#ffecaa");
      u.text("\u5269\u4F59", 76, 176, 19, mint, 800);
      u.ink(g.step + " \u6B65", 76, 214, 29, light, "#153e2d", 3, 1, 97);
      u.line(136, 173, 136, 225, "#a8cd97", 2);
      u.text("\u82B1\u675F\u8FDB\u5EA6", 238, 179, 21, mint, 800);
      u.rect(158, 201, 168, 24, 13, "#072e27", "#6a9760", 1.8);
      u.rect(160, 203, 164 * Math.min(1, g.total / g.goal), 20, 11, "#67c967");
      u.ink(g.total + " / " + g.goal, 241, 212, 21, "#ffffde", "#153722", 3.7, 1, 132);
      u.img("bee", 381, 191 + 3 * Math.sin(u.t * 4), 73, 0, -0.07);
      u.ink("\xD7" + g.bee, 432, 209, 25, lemon, forest, 3.7, 1, 38);
    }
    function board(u) {
      const t = u.t - when;
      u.rect(6, 259, 468, 464, 66, "#0f361cc4", "#eed786", 3.1);
      u.rect(13, 266, 454, 450, 61, null, "#a0d879", 2);
      for (let i = 0; i < 16; i++) {
        const [x, y] = loc(i);
        u.circle(x, y + 4, 52, (i + Math.floor(i / 4)) % 2 ? "#518432ad" : "#3e732adb", "#95b85c48", 2);
        u.ellipse(x, y + 23, 39, 25, "#1c380754");
        if ((!g.total || t > 5 || wrong >= 0) && mark.includes(i)) {
          const z = 49 + Math.sin(3.4 * u.t) * 2;
          u.circle(x, y, z, "#d8f23b23", "#f7ec82", 3.8);
          u.ray(x - 29, y - 38, 8, "#fff9c4", 0.29);
        }
        const k = Math.max(0, 1 - t / 0.275);
        const drop = last && t < 0.275 ? Math.min(last.dist[i] * 0.88, 0.97) * Math.pow(k, 2) : 0;
        const zoom = u.down(x - 55, y - 55, 111, 111) ? 98 : 116;
        const yy = y - drop * (i < 4 ? 18 : 67) + 1.6 * Math.sin(2.3 * u.t + i);
        const angle = 0.16 * Math.sin(i * 14) + 0.056 * Math.cos(u.t * 1.4 + 5 * i);
        u.img("f" + g.flowers[i], x + (i === wrong && t < 0.38 ? Math.cos(t * 55) * 6 : 0), yy, zoom * (1 - drop * 0.58), 0, angle, 1 - drop * 0.26);
        u.hit(x - 55, y - 55, 110, 110, () => choose(u, i));
      }
      if (last && t < 0.63) {
        const p = t / 0.63;
        for (let j = 0; j < last.wave.length; j++) {
          const i = last.wave[j], [x2, y2] = loc(i);
          const xx = x2 + (240 - x2) * p, yy = y2 + (203 - y2) * p * p - 81 * Math.sin(p * Math.PI);
          u.img("f" + last.backup[i], xx, yy, 90 - 54 * p, 0, p * 3.54, 1 - p * 0.61);
          u.ray(xx, yy + 30, 10, "#fff4ae", p * 1.57);
        }
        const [x, y] = loc(last.wave[0]);
        u.ink("+" + last.wave.length, x, y - 18 - 46 * p, 39, lemon, forest, 5, 2, 94);
      }
      if (g.swarm) u.img("bee", 238 + Math.cos(3 * u.t) * 171, 493 + Math.sin(u.t * 5.24) * 208, 90, 0, 0.317 * Math.cos(5 * u.t));
    }
    function bottom(u, feed) {
      const txt = g.swarm ? "\u70B9\u4E00\u79CD\u82B1\uFF0C\u91C7\u8D70\u5168\u90E8\u540C\u8272\u82B1" : u.t - when < 1.43 ? msg : g.bee && !feed ? "\u70B9\u871C\u8702\u5E2E\u5FD9\uFF0C\u53EF\u91C7\u4E0B\u6240\u6709\u540C\u8272\u82B1" : "\u70B9\u76F8\u90BB\u7684\u540C\u8272\u82B1\uFF0C\u4E00\u6B21\u81F3\u5C11\u4E24\u6735";
      pill(u, 240, 776, 446, 63, "#1a452fcf", "#eef6a0");
      u.text(txt, 240, 774, 23, light, 800, "center", 406);
      if (feed) action(u, g.total ? "\u7EE7\u7EED\u91C7\u82B1" : u.best > 0 && u.best < 8 ? "\u7EE7\u7EED\u82B1\u65C5" : "\u8D70\u8FDB\u82B1\u7530", 240, 886, 341, () => {
        if (!g.total && u.best > 0 && g.n === 0 && u.best < 8) restart(u, u.best);
        u.sound("tap");
        u.enter();
      });
      else {
        action(u, g.swarm ? "\u53D6\u6D88\u5E2E\u5FD9" : "\u871C\u8702\u5E2E\u5FD9 \xD7 " + g.bee, 135, 889, 251, () => {
          if (!g.bee) {
            msg = "\u4E00\u6B21\u91C7\u4E0B\u56DB\u6735\uFF0C\u5C31\u80FD\u8BF7\u6765\u871C\u8702";
            when = u.t;
            last = null;
            u.sound("tap");
            return;
          }
          g.swarm = !g.swarm;
          u.sound("tap");
        });
        action(u, "\u91CD\u79CD\u672C\u5173", 374, 889, 190, () => restart(u, g.n), false);
      }
    }
    function result(u, feed) {
      const win = g.won;
      u.rect(25, 131, 430, 645, 78, "#214837cc", forest, 3);
      u.rect(25, 121, 430, 643, 78, "#ffefc8", "#fffcec", 5);
      u.rect(37, 133, 406, 619, 69, null, "#d1a46d", 2);
      u.ink(win ? g.n === 7 ? "\u82B1\u56ED\u5927\u4E30\u6536" : "\u82B1\u675F\u5DF2\u9001\u8FBE" : "\u518D\u8BD5\u4E00\u6B21\u5427", 240, 205, 39, forest, "#fffce8", 4, 2, 399);
      u.text(gardens[g.n][0] + "   \xB7   \u7B2C " + (g.n + 1) + " \u5173", 240, 256, 22, "#57824b", 700);
      for (let j = 0; j < 9; j++) {
        const x = 240 + Math.cos(j * 2.4) * Math.sqrt(j) * 43, y = 435 + Math.sin(j * 2.4) * Math.sqrt(j) * 35;
        u.img("f" + gardens[g.n][1][j % gardens[g.n][1].length], x, y, 132, 0, Math.sin(u.t * 1.5 + j) * 0.08);
      }
      u.img("bee", 342 + Math.cos(u.t) * 32, 318 + Math.sin(u.t * 2) * 15, 103, 0, 0.36);
      u.ink("\u6536\u96C6 " + g.total + " / " + g.goal + " \u6735", 240, 634, 34, "#236245", "#fffde1", 3, 1, 345);
      u.text("\u6700\u5927\u4E00\u7247 " + g.largest + " \u6735   \xB7   \u5269\u4F59 " + g.step + " \u6B65", 240, 694, 23, "#79482f", 800, "center", 357);
      action(u, win ? g.n < 7 ? "\u53BB\u4E0B\u4E00\u5EA7\u82B1\u5703" : "\u91CD\u6E38\u82B1\u7530" : "\u91CD\u65B0\u79CD\u4E00\u56DE", 240, 892, 359, () => {
        restart(u, win ? (g.n + 1) % 8 : g.n);
        if (feed) u.enter();
      });
    }
    function paint2(u, feed) {
      background2(u);
      if ((g.won || g.lost) && u.t - end > 0.61) {
        result(u, feed);
        return;
      }
      hud(u, feed);
      board(u);
      bottom(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/bloombg.jpg",
  "logo": "assets/bloomlogo.png",
  "f0": "assets/flowers-flora00.png",
  "f1": "assets/flowers-flora01.png",
  "f2": "assets/flowers-flora02.png",
  "f3": "assets/flowers-flora03.png",
  "f4": "assets/flowers-flora04.png",
  "f5": "assets/flowers-flora05.png",
  "f6": "assets/flowers-flora06.png",
  "bee": "assets/flowers-flora07.png",
  "star": "assets/elements-star.png",
  "sprig": "assets/elements-sprig.png"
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
var original = { "key": "bloom", "title": "\u4E00\u7247\u82B1\u5F00", "action": "\u8D70\u8FDB\u82B1\u7530" };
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
