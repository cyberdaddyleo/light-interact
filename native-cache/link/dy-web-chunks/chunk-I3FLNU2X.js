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

// chunk-I3FLNU2X.js
var chunk_I3FLNU2X_exports = {};
__export(chunk_I3FLNU2X_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_I3FLNU2X_exports);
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
    var __copyProps2 = (to, from2, except, desc) => {
      if (from2 && typeof from2 === "object" || typeof from2 === "function") {
        for (let key of __getOwnPropNames2(from2))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from2[key], enumerable: !(desc = __getOwnPropDesc2(from2, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod2) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod2);
    var stdin_exports = {};
    __export2(stdin_exports, {
      canExport: () => canExport,
      drawCard: () => drawCard,
      names: () => names,
      paint: () => paint2
    });
    var honey = "#f8c966";
    var paper = "#fff4d1";
    var jade = "#176047";
    var ink = "#67291a";
    var angle = 0;
    var orig = 0;
    var anchor = 0;
    var moved = false;
    var auto = false;
    var photo = false;
    var index = 0;
    var from = "";
    var mod = (a) => (a % 48 + 48) % 48;
    function initTurn(page) {
      from = page;
      angle = 0;
      auto = false;
      photo = false;
      index = 0;
    }
    function turnOrigin() {
      return from;
    }
    function rail(u, k, title, on, bright = false) {
      const x = 8 + k * 158, y = 829, offset = u.down(x, y, 148, 109) ? 4 : 0;
      u.rect(x, y + 9, 148, 96, 25, "#692812");
      u.rect(x, y + 4 + offset, 148, 95, 25, bright ? jade : "#a8461d", honey, 3);
      u.rect(x + 6, y + 10 + offset, 136, 82, 20, null, "#fff7d891", 1.3);
      u.ink(title, x + 74, y + 49 + offset, 27, paper, bright ? "#064130" : ink, 3.4, 1, 126);
      u.hit(x - 2, y - 1, 152, 109, on);
    }
    function portrait(u, v, pure) {
      const frame = Math.floor(v / 8), slot = v % 8, id = "wheel" + frame;
      const y = pure ? 218 : 174;
      u.rect(17, y - 6, 446, 446, 9, "#be772d", "#ffdf93", 1.5);
      if (u.has(id)) u.img(id, 240, y + 217, 434, 434, 0, 1, slot, 4, 2);
      else {
        u.rect(23, y, 434, 434, 3, "#ffe6bb");
        u.img(u.has("pal0") ? "pal0" : "cat0", 240, y + 192, 288);
        u.text("\u6446\u4EF6\u51C6\u5907\u4E2D\u2026", 240, y + 368, 21, ink, 700);
      }
    }
    function card(u, v) {
      u.bg("bg");
      u.rect(1, 73, 478, 811, 31, "#793427", "#ffdb87", 4);
      u.rect(8, 80, 464, 797, 27, "#ffedbf", "#a96135", 2);
      u.ink("\u8292\u679C\u7684\u82B1\u623F", 240, 153, 44, ink, "#fffbe9", 5, 2, 310);
      u.img("sprig", 65, 155, 75);
      u.img("sprig", 415, 155, 75, 0, 0.16);
      portrait(u, v, true);
      u.text("\u82B1\u623F\u7559\u5F71     /     \u89D2\u5EA6 " + v * 7.5 + "\xB0", 240, 705, 22, "#a05428", 700);
      u.text("\u201C\u5F00\u95E8\u5566\uFF0C\u4ECA\u5929\u7684\u9633\u5149\u4E5F\u5206\u4F60\u4E00\u534A\u3002\u201D", 240, 765, 23, ink, 700, "center", 412);
      u.img("paw", 240, 826, 57, 0, -0.15);
    }
    function printTurn(u) {
      card(u, index);
    }
    function turn(u, feed, earned2, back) {
      u.bg("bg");
      if (photo) {
        card(u, index);
        if (!feed) {
          u.text("\u8F7B\u89E6\u8FD4\u56DE", 240, 923, 20, paper, 800);
          u.hit(0, 0, 480, 960, () => {
            photo = false;
            u.sound("tap");
          });
          return;
        }
        photo = false;
      }
      if (auto) angle = mod(angle + u.dt * 7.6);
      const wanted = mod(Math.round(angle));
      const ready = u.has("wheel" + Math.floor(wanted / 8));
      for (let j = 0; j < 6; j++) u.has("wheel" + j);
      if (ready) index = wanted;
      u.rect(2, 46, 476, 753, 29, "#7c301b", "#ffe7a6", 3.6);
      u.rect(8, 53, 464, 739, 26, "#ffedc7", "#b96222", 2);
      u.img("lacquer", 240, 63, 293, 86);
      u.ink("\u82B1\u623F\u6446\u4EF6", 240, 58, 34, "#fff2cd", "#733319", 5, 2);
      u.text("\u8292\u679C   \xB7   \u5DE6\u53F3\u6ED1\u52A8\u53EF\u65CB\u8F6C", 240, 133, 23, ink, 800);
      portrait(u, index, false);
      const c = "#a0602a", Y = 671;
      for (let j = -8; j <= 8; j++) {
        const l = j % 4 ? 6 : 11;
        u.line(240 + j * 13, Y - 37, 240 + j * 13, Y - 37 + l, c, j % 4 ? 1.2 : 2.2);
      }
      u.ray(240, Y - 34, 8, "#c22e1e");
      u.text(index * 7.5 + "\xB0", 240, Y, 27, ink, 900);
      function advance(d) {
        auto = false;
        angle = mod(index + d * 4);
        u.sound("tap");
      }
      for (const d of [-1, 1]) {
        const x = 240 + 162 * d;
        u.circle(x, Y, 32, "#fffae6", "#e6b568", 2);
        u.line(x + d * 5, Y, x - 6 * d, Y - 12, ink, 4);
        u.line(x + d * 5, Y, x - 6 * d, Y + 12, ink, 4);
        u.hit(x - 51, 614, 102, 97, () => advance(d));
      }
      u.rect(75, 714, 330, 55, 28, "#d89f582d");
      u.text(earned2 ? "\u9009\u597D\u89D2\u5EA6\uFF0C\u7559\u4E00\u5F20\u7EAA\u5FF5\u7167" : "\u901A\u8FC7\u7B2C\u4E00\u5173\uFF0C\u53EF\u4E3A\u6446\u4EF6\u7559\u5F71", 240, 741, 21, "#8c431e", 700);
      if (feed) {
        u.img("jade", 240, 889, 371, 108);
        u.ink("\u7EE7\u7EED\u89C2\u8D4F", 209, 881, 38, paper, "#0d4d2f", 4, 2, 214);
        u.hit(51, 828, 378, 123, () => {
          u.sound("tap");
          u.enter();
        });
      } else {
        rail(u, 0, from === "book" ? "\u56DE\u732B\u518C" : "\u56DE\u7ED3\u7B97", () => {
          auto = false;
          back();
          u.sound("tap");
        });
        rail(u, 1, auto ? "\u6682\u505C" : "\u81EA\u52A8\u8F6C", () => {
          auto = !auto;
          u.sound("tap");
        }, true);
        rail(u, 2, earned2 ? "\u7559\u5F71" : "\u56DE\u6B63", () => {
          auto = false;
          if (earned2) {
            photo = true;
            u.sound("flowers");
          } else {
            angle = 0;
            u.sound("tap");
          }
        });
      }
      u.drag(21, 168, 438, 442, (x, y, type) => {
        if (type === "pointerdown") {
          orig = angle;
          anchor = x;
          moved = false;
          auto = false;
          return;
        }
        const dist = x - anchor;
        if (Math.abs(dist) > 5) moved = true;
        if (moved) {
          angle = mod(orig + dist * (48 / 420));
        }
        if (type === "pointerup") {
          if (!moved) {
            angle = 0;
            u.sound("kitten");
          } else {
            angle = mod(Math.round(angle));
            u.sound("tap");
          }
        }
      });
    }
    var W = 4;
    var H = 5;
    var grid = (i) => [i % W, Math.floor(i / W)];
    var first = [0, 6, 1, 0, 1, 7, 5, 4, 6, 2, 7, 4, 5, 2, 4, 3, 0, 3, 4, 0];
    var levels = edition.profile.levels;
    var effects2 = ["\u68CB\u5B50\u7559\u5728\u539F\u5730", "\u6D88\u9664\u540E\u5411\u4E0B\u843D", "\u6D88\u9664\u540E\u5411\u5DE6\u9760", "\u6D88\u9664\u540E\u5411\u4E0A\u6D6E", "\u6D88\u9664\u540E\u5411\u53F3\u9760", "\u5DE6\u53F3\u4EA4\u66FF\u9760\u62E2", "\u56DB\u5411\u8F6E\u6D41\u79FB\u52A8"];
    function route(board, a, b) {
      if (a === b || a < 0 || b < 0 || a >= W * H || b >= W * H || board[a] < 0 || board[a] !== board[b]) return null;
      const A = grid(a), B = grid(b), [x, y] = A, [xx, yy] = B;
      let best = null, cost = Infinity;
      function consider(p, q) {
        const pts = [A, p, q, B].filter((v, i, all) => !i || v[0] !== all[i - 1][0] || v[1] !== all[i - 1][1]);
        let d = pts.length * 100;
        for (let i = 1; i < pts.length; i++) {
          const [sx, sy] = pts[i - 1], [ex, ey] = pts[i];
          const dx = Math.sign(ex - sx), dy = Math.sign(ey - sy);
          if (dx && dy) return;
          let X = sx, Y = sy;
          while (X !== ex || Y !== ey) {
            X += dx;
            Y += dy;
            d++;
            if (X === xx && Y === yy && i === pts.length - 1 && X === ex && Y === ey) break;
            if (X >= 0 && X < W && Y >= 0 && Y < H && board[X + Y * W] >= 0) return;
          }
        }
        if (d < cost) {
          cost = d;
          best = pts;
        }
      }
      for (let k = -1; k <= W; k++) consider([k, y], [k, yy]);
      for (let j = -1; j <= H; j++) consider([x, j], [xx, j]);
      return best;
    }
    function move(board) {
      let best, rank = 1e6;
      for (let i = 0; i < board.length; i++) if (board[i] >= 0) {
        for (let j = i + 1; j < board.length; j++) if (board[i] === board[j]) {
          const r = route(board, i, j);
          if (!r) continue;
          if (r.length < rank) {
            best = { a: i, b: j, path: r };
            rank = r.length;
          }
          if (rank === 2) return best;
        }
      }
      return best;
    }
    function mix(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const r = Math.floor(Math.random() * (i + 1));
        [array[r], array[i]] = [array[i], array[r]];
      }
      return array;
    }
    function deal(board) {
      const pool = board.filter((v) => v >= 0), ids = board.map((v, i) => v >= 0 ? i : -1).filter((v) => v >= 0);
      if (pool.length < 2) return board.slice();
      for (let n = 0; n < 24; n++) {
        mix(pool);
        const next = board.slice();
        ids.forEach((id, i) => next[id] = pool[i]);
        if (move(next)) return next;
      }
      const twin = pool.indexOf(pool[0], 1);
      [pool[1], pool[twin]] = [pool[twin], pool[1]];
      return pool.concat(Array(W * H - pool.length).fill(-1));
    }
    function fresh(n) {
      if (n === 0) return first.slice();
      const count = levels[n][2], ids = mix(Array.from({ length: Math.min(12, 8 + n) }, (_, i) => i)), board = [];
      for (let j = 0; j < 10; j++) {
        const v = ids[j % count];
        board.push(v, v);
      }
      return deal(board);
    }
    function settle(board, mode, turn2) {
      const dir = mode === 5 ? [2, 4][turn2 % 2] : mode === 6 ? [1, 2, 3, 4][turn2 % 4] : mode;
      const out = Array(W * H).fill(-1), prev = Array(W * H).fill(-1);
      if (!dir) return { board: board.slice(), prev: board.map((_, i) => i) };
      const vertical = dir % 2 === 1, len = vertical ? H : W, n = vertical ? W : H, flip = dir === 1 || dir === 4;
      for (let i = 0; i < n; i++) {
        let j = 0;
        const offset = (a) => vertical ? i + W * (flip ? len - 1 - a : a) : (flip ? len - 1 - a : a) + i * W;
        for (let k = 0; k < len; k++) {
          const a = offset(k);
          if (board[a] < 0) continue;
          const next = offset(j++);
          out[next] = board[a];
          prev[next] = a;
        }
      }
      return { board: out, prev };
    }
    var places = ["bg", "lily", "fruit", "dusk"];
    var names = edition.profile.names;
    var profiles = edition.profile.profiles;
    function garden(u, n) {
      const bg = places[Math.floor(n / 3)];
      u.bg(u.has(bg) ? bg : "bg");
    }
    function friend(u, i, x, y, z, feel = 10, pure = false) {
      const t = u.t;
      const anim = Math.min(1, Math.max(0, 1 - feel / 1.1));
      const m = Math.sin(t * 2 + 1.6 + i * 0.238) * 2.95;
      const q = Math.round(3 + m), bob = pure ? 0 : Math.cos(t * 3.41 + i * 5) * 2;
      const offset = pure ? 0 : anim * Math.abs(Math.sin(feel * Math.PI * 2.7)) * 20;
      const X = x + Math.sin(15 * feel) * anim * 2, Y = y + bob - offset;
      u.ellipse(x, y + 0.418 * z, 0.33 * z, 0.046 * z, "#5f271b4e");
      const angle2 = pure ? 0 : Math.sin(t * 2.4) * 0.018 + 0.056 * anim * Math.sin(feel * 12.7);
      if (!pure && u.has("wave" + i)) u.img("wave" + i, X, Y, z, z, angle2, 1, q, 7, 1);
      else u.img(u.has("pal" + i) ? "pal" + i : "cat" + i, X, Y, z, z, angle2);
      if (!pure && feel < 1.06) {
        for (let j = 0; j < 4; j++) {
          const a = feel * 1.03 + j * 0.88;
          if (a < 0) continue;
          const v = 1 - feel / 1.06;
          u.img("heart", x + z * (0.27 + 0.096 * j) * (j % 2 ? 1 : -1) + Math.sin(9 * a) * 8, y - 36 - feel * (121 + 28 * j), v * (29 + 10 * j), 0, 0.27 * Math.sin(4 * a), Math.min(1, v * 2));
        }
      }
    }
    function portrait2(u, i, place, age, pure = false) {
      const small = !pure;
      const dy = small ? 0 : 58;
      const base = ["#ffe7b0", "#d8f2db", "#ffebc3", "#f8daff"][Math.floor(i / 3)];
      for (let k = 0; k < 3; k++) {
        const x = 16 + 5 * k, y = 65 + dy + k * 5;
        u.rect(x, y, 480 - 2 * x, 735 - k * 10, 39 - k * 3, ["#8e4620", "#f8ba57", base][k], k === 2 ? "#fdf7cd" : "#6c361c", k === 2 ? 3.4 : 1);
      }
      u.rect(40, 89 + dy, 400, 687, 28, null, "#aa643c7a", 2);
      for (const d of [-1, 1]) {
        const x = 240 + 183 * d;
        u.circle(x, 105 + dy, 6, "#b8863d", "#fff4b5", 2);
        u.circle(x, 760 + dy, 6, "#b8863d", "#fff4b5", 2);
        u.img("sprig", 240 + d * 150, 186 + dy, 80, 0, d * 0.31);
      }
      u.img("lacquer", 240, 85 + dy, 285, 83);
      u.ink("\u82B1\u623F\u732B\u54AA\u518C   " + ("0" + (i + 1)).slice(-2), 240, 81 + dy, 26, "#fff5c2", "#702612", 3, 2);
      u.ink(names[i], 240, 175 + dy, 50, "#803619", "#fff8da", 4, 2, 205);
      u.text(profiles[i][0], 240, 232 + dy, 23, "#7d482c", 700);
      u.fog(240, 408 + dy, 198, "#fffbe3b8");
      friend(u, i, 240, 409 + dy, 314, age, pure);
      const p = profiles[i];
      u.rect(89, 588 + dy, 302, 47, 24, "#fff9e3", "#d69450", 1.8);
      u.text(place + "   /   " + p[2], 240, 610 + dy, 20, "#813614", 800, "center", 277);
      const split = p[1].indexOf("\uFF0C") + 1;
      u.text(p[1].slice(0, split), 240, 674 + dy, 24, "#512912", 700, "center", 365);
      u.text(p[1].slice(split), 240, 713 + dy, 24, "#512912", 700, "center", 365);
      if (pure) {
        u.img("paw", 240, 900, 61, 0, -0.146);
      }
    }
    var earned = false;
    var show = 0;
    var petAt = -9;
    var fromBonus = false;
    var s = { page: "board", level: 0, board: fresh(0), select: -1, pairs: 0, hints: 0, shuffles: 0, mistakes: 0, feedback: "", until: 0, seek: null, flash: null, wrong: -1, pulse: 0, began: 0, prev: null, shifting: -1, last: -1, stars: 0, seen: 0 };
    var Z = 106;
    var cy = 516;
    function xy(x, y) {
      return [x === -1 ? 11 : x === W ? 469 : 240 + (x - 1.5) * Z, y === -1 ? 229 : y === H ? 790 : cy + (y - 2) * Z];
    }
    function reset(u, n) {
      Object.assign(s, { page: "board", level: n, board: fresh(n), select: -1, pairs: 0, hints: 0, shuffles: 0, mistakes: 0, feedback: "", until: 0, seek: null, flash: null, wrong: -1, pulse: 0, began: u.t, prev: null, shifting: -1, last: -1, stars: 0 });
    }
    function say(u, txt, time = 1.6) {
      s.feedback = txt;
      s.until = u.t + time;
    }
    function countStars() {
      return Math.max(1, 3 - (s.hints + s.shuffles > 0 ? 1 : 0) - (s.mistakes > 2 ? 1 : 0));
    }
    function choose(u, i) {
      if (s.board[i] < 0 || s.page !== "board") return;
      if (s.select === i) {
        u.sound("tap");
        s.select = -1;
        s.seek = null;
        s.until = 0;
        return;
      }
      const a = s.select;
      if (a < 0 || s.board[a] !== s.board[i]) {
        s.select = i;
        s.pulse = u.t;
        if (!s.seek || ![s.seek.a, s.seek.b].includes(i)) s.seek = null;
        u.sound("tap");
        s.until = 0;
        return;
      }
      const path = route(s.board, a, i);
      if (!path) {
        s.wrong = i;
        s.mistakes++;
        u.sound("bad");
        s.seek = null;
        say(u, "\u8FC7\u4E0D\u53BB\u5566\uFF01\u6700\u591A\u8F6C\u4E24\u4E2A\u5F2F");
        return;
      }
      const kind = s.board[i];
      s.board[i] = s.board[a] = -1;
      s.flash = { t: u.t, a, b: i, path, kind };
      s.pairs++;
      s.wrong = -1;
      s.select = -1;
      s.seek = null;
      s.until = 0;
      s.last = kind;
      if (s.pairs === 10) {
        petAt = -9;
        show = s.level;
        u.sound("win");
        s.page = "won";
        s.stars = countStars();
        s.seen = Math.max(s.seen, s.level + 1);
        u.record(s.seen);
        return;
      }
      u.sound("good");
      const change = settle(s.board, levels[s.level][1], s.pairs - 1);
      s.board = change.board;
      s.prev = change.prev;
      s.shifting = u.t;
      if (!move(s.board)) {
        s.board = deal(s.board);
        s.prev = null;
        say(u, "\u6682\u65F6\u65E0\u8DEF\uFF0C\u5DF2\u5E2E\u4F60\u514D\u8D39\u91CD\u6392");
      }
    }
    function hint(u) {
      s.select = -1;
      s.seek = move(s.board);
      s.hints++;
      u.sound("tap");
      say(u, "\u6CBF\u7740\u53D1\u5149\u7684\u5C0F\u8DEF\uFF0C\u70B9\u8FD9\u4E24\u53EA\u732B");
      s.pulse = u.t;
    }
    function shuffle(u) {
      s.select = -1;
      s.seek = null;
      s.flash = null;
      s.shuffles++;
      s.board = deal(s.board);
      s.prev = null;
      s.shifting = u.t;
      u.sound("tap");
      say(u, "\u6362\u4E2A\u4F4D\u7F6E\uFF0C\u63A5\u7740\u627E");
      s.pulse = u.t;
    }
    function backdrop(u) {
      garden(u, s.page === "profile" ? show : s.level);
      for (let j = 0; j < 23; j++) {
        const r = (j * 73.81 + u.t * (13 + j % 6 * 2)) % (u.bottom - u.top + 80);
        const x = u.left + (j * 137.56 + 33) % (u.right - u.left) + 18 * Math.sin(j * 18 + u.t * 0.58);
        const y = r + u.top - 40;
        if (j % 3 === 0) u.ray(x, y, 3.9 + Math.sin(j + u.t * 2.11) * 2, "#fff8bb", 0.1);
        else {
          u.ellipse(x, y, 6 + j % 6, 2.1 + j % 4, ["#ee7b7dca", "#8d87caca", "#ed8c28de", "#fff1b2b0"][Math.floor(s.level / 3)], u.t * 0.76 + j);
          u.ellipse(x, y - 1, 6 + j % 6, 1.6 + j % 4, "#ffced9e5", u.t * 0.76 + j);
        }
      }
    }
    function hud(u) {
      const labels = ["\u7B2C " + (s.level + 1) + " \u5173", s.pairs + " / 10", String(s.pairs * 10 + s.level * 100)];
      for (let i = 0; i < 3; i++) {
        const x = [77, 240, 403][i], y = 32;
        u.img("lacquer", x, y, 158, 59);
        if (i) u.img(i === 1 ? "paw" : "token", x - 50, y - 2, i === 1 ? 45 : 52);
        u.ink(labels[i], x + (i ? 15 : 0), y - 4, 27, edition.palette[0], edition.palette[1], 3.2, 2, i ? 86 : 131);
      }
    }
    function cta(u, txt, cb, y = 899) {
      const down = u.down(53, y - 52, 374, 104), Y = y + (down ? 5 : 0);
      u.img("jade", 240, Y, down ? 350 : 364);
      const fill = "#fff4c7";
      u.ink(txt, 208, Y - 9, 45, fill, "#195136", 6, 4, 211, 900, "center", "#113722");
      u.hit(53, y - 54, 374, 108, cb);
      u.ray(111, Y - 31, 6 + Math.sin(u.t * 3) * 3, "#fff");
    }
    function strip(u, txt, y = 818) {
      u.rect(28, y - 22, 424, 46, 23, "#793321", "#ffc974", 2);
      u.rect(33, y - 19, 414, 37, 18, edition.palette[3]);
      u.text(txt, 240, y - 2, 22, edition.palette[2], 800, "center", 390);
    }
    function head(u, feed) {
      if (feed) {
        const y = 159 + Math.sin(u.t * 1.6) * 2.3;
        u.img("logo", 240, y - 6, 395);
        for (let i = 0; i < 3; i++) u.ray([54, 400, 126][i], y + [-30, -15, -49][i], 8 + Math.sin(i * 5 + u.t * 2.9) * 4, "#fff6b6", 0.08);
      } else {
        u.img("lacquer", 240, 140, 434, 140);
        u.img("sprig", 80, 123, 76);
        u.img("sprig", 400, 123, 76);
        u.ink(levels[s.level][0], 240, 116, 39, "#fff5ca", "#762607", 6, 3, 249);
        let text = s.until > u.t ? s.feedback : s.select >= 0 ? "\u518D\u627E\u4E00\u53EA\u300C" + names[s.board[s.select]] + "\u300D" : s.pairs === 0 ? "\u8FDE\u76F8\u540C\u7684\u732B\uFF0C\u6700\u591A\u8F6C\u4E24\u4E2A\u5F2F" : effects2[levels[s.level][1]];
        u.text(text, 240, 164, 22, "#fff3d4", 700, "center", 360);
      }
    }
    function line(u, pts, q = 1) {
      if (!pts) return;
      const c = u.ctx;
      c.save();
      c.globalAlpha *= q;
      const v = pts.map((p) => xy(...p));
      c.beginPath();
      v.forEach(([x2, y2], i) => i ? c.lineTo(x2, y2) : c.moveTo(x2, y2));
      for (const [w, hue] of [[20, "#ff8c1544"], [13, "#ffb715bb"], [8, "#ffdc00"], [4, "#ffffcd"]]) {
        c.strokeStyle = hue;
        c.lineWidth = w;
        c.stroke();
      }
      for (let i = 1; i < pts.length - 1; i++) {
        const [x2, y2] = v[i];
        u.circle(x2, y2, 10, "#ffda27", "#fff9ce", 3);
        u.img("paw", x2, y2, 16);
      }
      const pos = u.t * 1.5 % (v.length - 1), j = Math.floor(pos), f = pos - j;
      const [x, y] = v[j], [X, Y] = v[j + 1];
      u.ray(x + f * (X - x), y + f * (Y - y), 12, "white", 0.11);
      c.restore();
    }
    function glow(u, x, y) {
      const l = 48 + 2 * Math.sin(u.t * 5);
      for (const [w, color] of [[17, "#ffad1c39"], [11, "#ffb41088"], [8, "#ffdb0a"], [4, "#fffdb0"]]) u.rect(x - l, y - l, 2 * l, 2 * l, 22, null, color, w);
      u.ray(x + l * 0.74, y - l * 0.95, 9 + Math.sin(u.t * 4) * 3, "#fffdf0", 0.1);
    }
    function bank(u, feed) {
      var _a, _b;
      u.img("cherry", 240, cy + 4, 521, 620);
      const hint2 = s.seek || (feed && s.pairs === 0 && s.select < 0 ? s.level === 0 && !s.shuffles && route(s.board, 16, 19) ? { a: 16, b: 19, path: route(s.board, 16, 19) } : move(s.board) : null);
      const chase = (u.t - s.shifting) / 0.3, fade = Math.pow(Math.max(0, 1 - chase), 3);
      for (let i = 0; i < 20; i++) {
        const [x, y] = xy(...grid(i));
        u.rect(x - 50, y - 47, 100, 101, 22, "#46150787", "#8e392936", 1);
        if (s.board[i] < 0) {
          u.img("paw", x, y, 37, 0, 0, 0.18);
          continue;
        }
        u.hit(x - 53, y - 53, 106, 106, () => choose(u, i));
      }
      for (let i = 0; i < 20; i++) {
        const id = s.board[i];
        if (id < 0) continue;
        const [x0, y0] = xy(...grid(i)), old = (_b = (_a = s.prev) == null ? void 0 : _a[i]) != null ? _b : -1, [x1, y1] = old >= 0 ? xy(...grid(old)) : [x0, y0];
        const isSelected = s.select === i, lit = hint2 && (hint2.a === i || hint2.b === i);
        const wobble = s.wrong === i && s.until - u.t > 1.21 ? Math.sin(u.t * 49) * 6 : 0;
        const x = x0 + (x1 - x0) * fade + wobble, y = y0 + (y1 - y0) * fade - (isSelected ? 6 : 0);
        const z = u.down(x0 - 53, y0 - 53, 106, 106) ? 96 : isSelected ? 110 : lit ? 105 + 1.8 * Math.sin(u.t * 4) : 105;
        const reacts = isSelected && u.t - s.pulse < 0.28 || !isSelected && (u.t + id * 0.594 + i * 0.717) % 7.6 < 0.146 && u.t > 0.81;
        const icon = reacts && u.has("wink" + id) ? "wink" + id : "cat" + id;
        u.img(icon, x, y, z, 0, isSelected ? Math.sin(6 * u.t) * 0.061 : 0);
        if (lit || isSelected) glow(u, x, y);
      }
      if (hint2) {
        const p = hint2.path;
        if (p && p.length >= 2) {
          const r = p.map((v) => v.slice());
          for (const [i, j] of [[0, 1], [r.length - 1, r.length - 2]]) {
            for (let k = 0; k < 2; k++) r[i][k] += 0.449 * Math.sign(p[j][k] - p[i][k]);
          }
          line(u, r, 0.97);
        }
      }
      flash(u);
    }
    function flash(u) {
      if (!s.flash) return;
      const { a, b, path, t, kind } = s.flash, p = (u.t - t) / 0.62;
      if (p < 0 || p >= 1) return;
      line(u, path, Math.max(0, 1 - p * 1.85));
      for (const i of [a, b]) {
        const [x, y] = xy(...grid(i)), r = 103 * Math.max(0.01, 1 - p * p * 4.7);
        if (p < 0.46) u.img("cat" + kind, x, y, r, 0, p * 0.6, 1 - p);
        for (let j = 0; j < 10; j++) {
          const z = 2 * Math.PI * j / 10 + i % 3;
          const d = Math.sin(p * 1.7) * (46 + j % 4 * 13);
          u.ray(x + Math.cos(z) * d, y + Math.sin(z) * d + p * p * 40, (1 - p) * (8 + j % 6), j % 2 ? "#fff3a9" : "#ffc326", p * 0.46);
        }
      }
    }
    function actions(u) {
      const y = 877;
      for (let i = 0; i < 3; i++) {
        const x = 80 + 160 * i, dy = y + (u.down(x - 75, y - 58, 150, 125) ? 6 : 0);
        u.img("lacquer", x, dy + 9, 161, 97);
        const mark = ["star", "sprig", "paw"][i];
        u.img(mark, x, dy - 27, i === 1 ? 75 : 56);
        u.ink(["\u63D0\u793A", "\u91CD\u6392", "\u732B\u518C"][i], x, dy + 24, 28, "#fff8cb", "#762108", 4, 2, 122);
        u.hit(x - 76, y - 53, 152, 121, () => {
          if (i === 0) hint(u);
          else if (i === 1) shuffle(u);
          else {
            u.sound("tap");
            s.page = "book";
          }
        });
      }
    }
    function book(u, feed) {
      u.img("cherry", 240, 469, 511, 735);
      u.ink("\u82B1\u623F\u732B\u54AA\u518C", 240, 150, 46, "#fff3bc", "#7b3218", 6, 3);
      u.text("\u70B9\u4EAE\u540E\u8F7B\u70B9\u732B\u724C\uFF0C\u770B\u5B83\u85CF\u4E86\u4EC0\u4E48", 240, 204, 21, "#ffe6bf", 700, "center", 412);
      const open = Math.min(12, Math.max(u.best, s.seen));
      for (let i = 0; i < 12; i++) {
        const x = 83 + i % 4 * 105, y = 290 + Math.floor(i / 4) * 158;
        if (i < open) {
          u.img("cat" + i, x, y, 98);
          u.text(names[i], x, y + 64, 22, "#fff5d7", 800);
          u.hit(x - 51, y - 54, 102, 137, () => {
            show = i;
            petAt = -9;
            fromBonus = false;
            u.sound("kitten");
            s.page = "profile";
          });
        } else {
          u.rect(x - 45, y - 45, 90, 90, 21, "#622517", "#bc653d", 2);
          u.img("paw", x, y, 56, 0, 0, 0.4);
          u.text("\u7B2C " + (i + 1) + " \u5173", x, y + 64, 20, "#ffd9ab", 600);
        }
      }
      if (open < 12) u.text("\u5DF2\u6536\u96C6 " + open + " / 12", 143, 733, 22, "#fff8db", 800, "center", 169);
      else {
        u.img("lacquer", 143, 734, 189, 80);
        u.text("\u5168\u5BB6\u798F", 143, 731, 25, "#fff5c6", 800);
        u.hit(45, 685, 192, 100, () => {
          s.page = "family";
          u.sound("flowers");
        });
      }
      u.img("lacquer", 337, 734, 192, 80);
      u.text("\u82B1\u623F\u6446\u4EF6", 337, 731, 24, "#fff5c6", 800);
      u.hit(244, 685, 191, 100, () => {
        initTurn("book");
        s.page = "turn";
        u.sound("kitten");
      });
      cta(u, "\u56DE\u68CB\u76D8", () => {
        s.page = "board";
        u.sound("tap");
        if (feed) u.enter();
      });
    }
    function reward(u, feed) {
      var _a;
      const d = Math.max(0, u.t - (((_a = s.flash) == null ? void 0 : _a.t) || 0));
      u.img("cherry", 240, 457, 498, 680);
      u.ink(s.level === 11 ? "\u82B1\u623F\u5927\u56E2\u5706" : "\u672C\u5173\u5B8C\u6210", 240, 185, 47, "#fff3b0", "#7a3010", 7, 4);
      for (let i = 0; i < 3; i++) {
        const v = Math.min(1, Math.max(0.01, (d - 0.13 * i) * 3.6));
        u.img("star", 240 + 100 * (i - 1), 284 - Math.sin(i * Math.PI / 2) * 22, 101 * v, 0, (i - 1) * 0.26, i < s.stars ? 1 : 0.34);
      }
      u.fog(240, 466, 206, "#ffdd6480", "#fff28b00");
      friend(u, s.level, 240, 449, 250, u.t - petAt);
      u.hit(68, 333, 344, 275, () => {
        show = s.level;
        fromBonus = true;
        s.page = "profile";
        petAt = u.t;
        u.sound("kitten");
      });
      u.img("sprig", 119, 592, 86);
      u.img("sprig", 361, 592, 86);
      u.ink(names[s.level], 240, 592, 38, "#fff3d2", "#802d12", 5, 3);
      u.text("\u70B9\u732B\u770B\u540D\u7247", 147, 653, 21, "#fff8e4", 800);
      u.rect(226, 626, 174, 54, 21, "#fff0c4", "#cb7832", 2.5);
      u.text("\u8F6C\u4E00\u8F6C\u6446\u4EF6", 313, 652, 22, "#813114", 800);
      u.hit(214, 610, 196, 88, () => {
        initTurn("won");
        s.page = "turn";
        u.sound("kitten");
      });
      u.hit(57, 610, 156, 85, () => {
        show = s.level;
        fromBonus = true;
        s.page = "profile";
        petAt = u.t;
        u.sound("kitten");
      });
      u.text("\u63D0\u793A " + s.hints + " \u6B21    \u91CD\u6392 " + s.shuffles + " \u6B21    \u53D7\u963B " + s.mistakes + " \u6B21", 240, 708, 21, "#ffdfba", 700);
      for (let n = 0; n < 22; n++) {
        const t = (d * (0.35 + n % 3 * 0.067) + n * 0.421) % 1;
        const x = 240 + Math.sin(n * 17.47) * (190 + 40 * Math.sin(t * 6));
        if (Math.abs(x - 240) > 137) u.ray(x, 36 + 717 * t, 2 + 5 * Math.sin(t * 3.14), "#fff1c0", n + t * 8);
      }
      if (feed) cta(u, "\u7EE7\u7EED\u95EF\u5173", () => {
        u.sound("good");
        reset(u, (s.level + 1) % 12);
        u.enter();
      });
      else {
        const y = 883;
        u.img("lacquer", 85, y, 164, 90);
        u.ink("\u91CD\u73A9", 85, y - 3, 29, "#ffe6be", "#793219", 4, 3);
        u.hit(3, 821, 162, 130, () => {
          u.sound("tap");
          reset(u, s.level);
        });
        u.img("jade", 317, y, 316, 103);
        u.ink(s.level === 11 ? "\u518D\u6765\u4E00\u8F6E" : "\u4E0B\u4E00\u5173", 292, y - 7, 35, "#fff8d1", "#17482c", 5, 3, 186);
        u.hit(169, 821, 308, 130, () => {
          u.sound("tap");
          reset(u, (s.level + 1) % 12);
        });
      }
    }
    function profile(u, feed) {
      portrait2(u, show, levels[show][0], u.t - petAt);
      u.hit(80, 258, 320, 321, () => {
        u.sound("kitten");
        petAt = u.t;
      });
      const open = Math.min(12, Math.max(s.seen, u.best));
      if (!fromBonus && open > 1) {
        for (let d of [-1, 1]) {
          const x = 240 + d * 183, y2 = 421;
          u.circle(x, y2, 27, "#fff7da", "#cb843b", 2);
          u.line(x + 5 * d, y2, x - 5 * d, y2 - 10, "#8e4119", 4);
          u.line(x + 5 * d, y2, x - 5 * d, y2 + 10, "#8e4119", 4);
          u.hit(x - 46, y2 - 46, 92, 92, () => {
            show = (show + open + d) % open;
            u.sound("tap");
            petAt = -9;
          });
        }
      }
      if (feed) {
        cta(u, "\u7EE7\u7EED\u67E5\u770B", () => {
          u.enter();
          u.sound("tap");
        });
        return;
      }
      const y = 887;
      u.img("lacquer", 101, y, 197, 96);
      u.ink(fromBonus ? "\u56DE\u7ED3\u7B97" : "\u56DE\u732B\u518C", 101, y - 5, 28, "#ffe6be", "#793219", 4, 3);
      u.hit(3, 826, 193, 121, () => {
        s.page = fromBonus ? "won" : "book";
        petAt = -9;
        u.sound("tap");
      });
      u.img("jade", 341, y, 272, 97);
      u.ink(fromBonus ? s.level === 11 ? "\u5168\u5BB6\u798F" : "\u4E0B\u4E00\u5173" : "\u56DE\u73A9\u672C\u5173", 313, y - 6, 31, "#fff5cb", "#195136", 4, 3, 158);
      u.hit(204, 826, 271, 121, () => {
        if (fromBonus && s.level === 11) {
          s.page = "family";
          u.sound("flowers");
        } else {
          reset(u, fromBonus ? s.level + 1 : show);
          u.sound("good");
        }
      });
    }
    function family(u, pure, feed) {
      garden(u, 11);
      const y = pure ? 75 : 9;
      u.rect(2, y, 476, 791, 30, "#783833e8", "#f9cf8d", 4);
      u.rect(10, y + 8, 460, 775, 26, null, "#d59459", 2);
      u.ink("\u82B1\u623F\u5168\u5BB6\u798F", 240, y + 62, 40, "#fff3bc", "#7b3218", 6, 3);
      u.text("\u5341\u4E8C\u4F4D\u5C0F\u4F19\u4F34   /   \u5168\u90E8\u76F8\u9047", 240, y + 121, 22, "#fff2d4", 700);
      for (let i = 0; i < 12; i++) {
        const x = 93 + i % 3 * 147, Y = y + 211 + 149 * Math.floor(i / 3);
        friend(u, i, x, Y, 133, 10, pure);
        u.text(names[i], x, Y + 67, 19, "#ffe4be", 700);
      }
      if (!pure) cta(u, "\u56DE\u732B\u518C", () => {
        s.page = "book";
        u.sound("tap");
        if (feed) u.enter();
      });
    }
    function canExport() {
      return s.page === "turn" ? s.seen > 0 || earned : ["profile", "won", "family"].includes(s.page);
    }
    function drawCard(u) {
      if (s.page === "turn") return printTurn(u);
      if (s.page === "family") return family(u, true, false);
      const n = s.page === "won" ? s.level : show;
      garden(u, n);
      portrait2(u, n, levels[n][0], 12, true);
    }
    function paint2(u, feed) {
      earned = u.best > 0;
      if (s.page === "turn") {
        turn(u, feed, s.seen > 0 || earned, () => {
          s.page = turnOrigin();
        });
        return;
      }
      if (s.page === "family") {
        family(u, false, feed);
        return;
      }
      backdrop(u);
      if (s.page === "profile") {
        profile(u, feed);
        return;
      }
      hud(u);
      if (s.page === "book") {
        book(u, feed);
        return;
      }
      if (s.page === "won") {
        reward(u, feed);
        flash(u);
        return;
      }
      bank(u, feed);
      head(u, feed);
      if (feed) {
        strip(u, s.until > u.t ? s.feedback : s.select >= 0 ? "\u518D\u70B9\u4E00\u53EA\u300C" + names[s.board[s.select]] + "\u300D" : "\u70B9\u4E24\u53EA\u76F8\u540C\u7684\u732B\uFF0C\u6700\u591A\u8F6C\u4E24\u4E2A\u5F2F");
        cta(u, s.pairs || s.select >= 0 ? "\u7EE7\u7EED\u95EF\u5173" : u.best > 0 && u.best < 12 ? "\u7EE7\u7EED\u95EF\u5173" : "\u5F00\u59CB\u95EF\u5173", () => {
          if (!s.pairs && !s.shuffles && !s.hints && s.select < 0 && s.level === 0 && !s.seen && u.best > 0 && u.best < 12) reset(u, u.best);
          u.sound("good");
          u.enter();
        });
      } else actions(u);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/garden.jpg",
  "logo": "assets/kittytitle.png",
  "lily": "assets/lily.jpg",
  "fruit": "assets/fruit.jpg",
  "dusk": "assets/dusk.jpg",
  "jade": "assets/elements-jade.png",
  "cherry": "assets/elements-cherry.png",
  "token": "assets/elements-token.png",
  "paw": "assets/elements-paw.png",
  "star": "assets/elements-star.png",
  "lacquer": "assets/elements-lacquer.png",
  "sprig": "assets/elements-sprig.png",
  "heart": "assets/elements-heart.png",
  "pal0": "assets/pals-pal00.png",
  "pal1": "assets/pals-pal01.png",
  "pal2": "assets/pals-pal02.png",
  "pal3": "assets/pals-pal03.png",
  "pal4": "assets/pals-pal04.png",
  "pal5": "assets/pals-pal05.png",
  "pal6": "assets/pals-pal06.png",
  "pal7": "assets/pals-pal07.png",
  "pal8": "assets/pals-pal08.png",
  "pal9": "assets/pals-pal09.png",
  "pal10": "assets/pals-pal10.png",
  "pal11": "assets/pals-pal11.png",
  "wave0": "assets/pals-wave00.png",
  "wave1": "assets/pals-wave01.png",
  "wave2": "assets/pals-wave02.png",
  "wave3": "assets/pals-wave03.png",
  "wave4": "assets/pals-wave04.png",
  "wave5": "assets/pals-wave05.png",
  "wave6": "assets/pals-wave06.png",
  "wave7": "assets/pals-wave07.png",
  "wave8": "assets/pals-wave08.png",
  "wave9": "assets/pals-wave09.png",
  "wave10": "assets/pals-wave10.png",
  "wave11": "assets/pals-wave11.png",
  "wink0": "assets/feline-wink00.png",
  "wink1": "assets/feline-wink01.png",
  "wink2": "assets/feline-wink02.png",
  "wink3": "assets/feline-wink03.png",
  "wink4": "assets/feline-wink04.png",
  "wink5": "assets/feline-wink05.png",
  "wink6": "assets/feline-wink06.png",
  "wink7": "assets/feline-wink07.png",
  "wink8": "assets/feline-wink08.png",
  "wink9": "assets/feline-wink09.png",
  "wink10": "assets/feline-wink10.png",
  "wink11": "assets/feline-wink11.png",
  "cat0": "assets/feline-cat00.png",
  "cat1": "assets/feline-cat01.png",
  "cat2": "assets/feline-cat02.png",
  "cat3": "assets/feline-cat03.png",
  "cat4": "assets/feline-cat04.png",
  "cat5": "assets/feline-cat05.png",
  "cat6": "assets/feline-cat06.png",
  "cat7": "assets/feline-cat07.png",
  "cat8": "assets/feline-cat08.png",
  "cat9": "assets/feline-cat09.png",
  "cat10": "assets/feline-cat10.png",
  "cat11": "assets/feline-cat11.png",
  "wheel0": "assets/wheel0.jpg",
  "wheel1": "assets/wheel1.jpg",
  "wheel2": "assets/wheel2.jpg",
  "wheel3": "assets/wheel3.jpg",
  "wheel4": "assets/wheel4.jpg",
  "wheel5": "assets/wheel5.jpg"
};
var images = {};
function fetchImage(id) {
  return new Promise((resolve) => {
    const pic = new __douyinInteractBridgeWin.Image();
    pic.onload = () => resolve(pic);
    pic.onerror = () => {
      __douyinInteractBridgeWin.console.warn("\u56FE\u7247\u672A\u80FD\u8F7D\u5165", artwork[id]);
      resolve(null);
    };
    pic.src = artwork[id];
  });
}
function lazy(id) {
  let started = false, pic = null;
  Object.defineProperty(images, id, { enumerable: true, get() {
    if (!started) {
      started = true;
      fetchImage(id).then((v) => {
        pic = v;
      });
    }
    return pic;
  } });
}
async function loadImages() {
  const ready = [];
  for (const id of Object.keys(artwork)) {
    if (/^(pal|wave|wink|wheel|lily|fruit|dusk)/.test(id)) lazy(id);
    else ready.push(fetchImage(id).then((v) => {
      images[id] = v;
    }));
  }
  await Promise.all(ready);
}
var original = { "key": "link", "title": "\u732B\u732B\u8FDE\u8FDE\u770B", "action": "\u5F00\u59CB\u95EF\u5173" };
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
