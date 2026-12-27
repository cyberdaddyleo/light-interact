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

// chunk-OLZDUFUN.js
var chunk_OLZDUFUN_exports = {};
__export(chunk_OLZDUFUN_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_OLZDUFUN_exports);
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
    var roles = edition.profile.roles;
    var tasks = edition.profile.tasks;
    function count(a2) {
      const s = [0, 0, 0, 0];
      a2.forEach((i) => s[i]++);
      return s;
    }
    function top(s) {
      return s.map((n, i) => n === Math.max(...s) ? i : -1).filter((i) => i >= 0);
    }
    function report(a2, choice2 = -1) {
      const scores = count(a2), first = top(scores), main = first.includes(choice2) ? choice2 : first[0];
      const others = top(scores.map((n, i) => i === main ? -1 : n));
      return { scores, main, first, others, second: others.map((i) => roles[i][1]).join("\u3001") };
    }
    var blue = edition.palette[0];
    var ink = edition.palette[1];
    var dim = "#576987";
    var yellow = edition.palette[2];
    var tape = "#ffd974bc";
    var cream = edition.palette[3];
    var graph = edition.palette[4];
    var wall = "#f6f2e7";
    var colors = ["#fb8e81", "#87bcff", "#ffd44c", "#68cdae"];
    var pais = ["#ffe1d4", "#d8e8ff", "#fff0bc", "#d5f4e7"];
    var a = [];
    var phase = "task";
    var choice = -1;
    var at = -2;
    function paper(u) {
      u.fill(wall);
      const s = 33;
      for (let x = 240 - Math.ceil((240 - u.left) / s) * s; x <= u.right; x += s) u.line(x, u.top, x, u.bottom, graph, 1.27);
      for (let y = 9 - Math.ceil((9 - u.top) / s) * s; y <= u.bottom; y += s) u.line(u.left, y, u.right, y, graph, 1.27);
    }
    function stamp(u, x, y, text, r, fg = blue, bg = cream, angle = -0.2) {
      const c = u.ctx;
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      u.circle(0, 0, r, bg, fg, 3.1);
      u.circle(0, 0, r - 6, null, fg, 1.6);
      for (const d of [-1, 1]) u.ray(0, d * r * 0.53, r * 0.13, fg, 0, 4, 0.4);
      u.text(text, 0, -1, r * 0.45, fg, 900, "center", r * 1.56);
      c.restore();
    }
    function shot(u, i, x, y, w, h, zoom = 1.032) {
      u.photo("cards", x, y, w, h, 0.5, [0.432, 0.564, 0.53, 0.453][i], i, 2, 2, zoom);
    }
    function tag(u, t, x, y, w, h = 40, bg = blue, fg = cream) {
      u.rect(x, y, w, h, h * 0.36, bg);
      u.text(t, x + w / 2, y + h / 2 - 1, h * 0.478, fg, 800, "center", w - 16);
    }
    function button(u, x, y, w, name, fn, hot = true) {
      const down = u.down(x, y, w, 101) ? 4 : 0;
      u.rect(x + 1, y + 15, w - 2, 79, 20, ink);
      u.rect(x, y + 9 + down, w - 2, 79, 20, hot ? blue : cream, ink, 2.5);
      u.text(name, x + w / 2, y + 47 + down, 25, hot ? cream : ink, 800, "center", w - 19);
      u.hit(x, y, w, 101, fn);
    }
    function choose(u, i) {
      a.push(i);
      at = u.t;
      u.sound("stamp");
      if (a.length === 6) {
        if (top(count(a)).length > 1) phase = "tie";
        else {
          phase = "result";
          u.sound("shimmer");
        }
      }
    }
    function reset(u) {
      a.length = 0;
      phase = "task";
      at = -3;
      choice = -1;
      u.sound("tap");
    }
    function back(u) {
      if (!a.length) return;
      if (choice >= 0) {
        choice = -1;
        phase = "tie";
      } else {
        a.pop();
        phase = "task";
      }
      u.sound("tap");
      at = u.t;
    }
    function title(u, q) {
      u.rect(15, 46, 227, 19, 4, yellow);
      u.ink("\u5929\u8D4B\u5DE5\u4F5C\u5BA4", 15, 39, 40, ink, null, 1, 0, 245, 900, "left");
      tag(u, q === 6 ? "\u52A0\u8BD5\u4EFB\u52A1" : "\u4EFB\u52A1   0" + (q + 1) + " / 06", 308, 15, 160, 53);
      for (let i = 0; i < 6; i++) {
        const x = 17 + i * 75.5;
        u.rect(x, 95, 67, 10, 5, i < q ? colors[a[i]] : i === q ? blue : "#d9d7cc");
      }
    }
    function task(u, row, idx) {
      const [id, one, two] = row, x = 10, y = 211 + idx * 290, w = 460, h = 250;
      const age = Math.max(0, u.t - at);
      const v = (u.down(x, y, w, h) ? 5 : 0) + Math.max(0, 1 - age / 0.226) ** 2 * 14;
      const ty = y + v, left = idx === 0;
      u.rect(x + 2, y + 6, w, h, 21, ink);
      u.rect(x, ty, w, h, 21, pais[id], ink, 2.6);
      const mx = left ? x + 12 : x + w - 227;
      u.rect(mx, ty + 12, 215, 226, 9, cream, ink, 1.7);
      shot(u, id, mx + 6, ty + 18, 203, 214);
      const c = u.ctx;
      c.save();
      c.translate(mx + 107, ty + 9);
      c.rotate(left ? -0.058 : 0.063);
      u.rect(-43, -10, 86, 20, 1, tape);
      c.restore();
      const cx = left ? 356 : 124;
      u.circle(cx, ty + 45, 23, colors[id], ink, 2);
      u.text(idx ? "B" : "A", cx, ty + 43, 23, ink, 900);
      u.text(one, cx, ty + 103, 25, ink, 800, "center", 206);
      u.text(two, cx, ty + 140, 25, ink, 800, "center", 206);
      tag(u, "\u63A5\u4E0B\u8FD9\u4EFD\u4EFB\u52A1", cx - 82, ty + 181, 164, 44, ink, cream);
      u.hit(x, y, w, h, () => choose(u, id));
    }
    function tasksView(u, feed) {
      title(u, a.length);
      u.text(tasks[a.length][0], 240, 151, 27, ink, 800, "center", 451);
      task(u, tasks[a.length][1], 0);
      task(u, tasks[a.length][2], 1);
      stamp(u, 240, 481, "OR", 32, ink, cream, -0.12);
      u.text("\u592A\u7A7A\u5C55\u7B56\u5212\u7EC4   /   \u9009\u4F60\u66F4\u60F3\u4EB2\u624B\u505A\u7684\u4E8B", 240, 803, 20, dim, 600, "center", 443);
      if (feed) {
        button(u, 6, 843, 468, a.length ? "\u7EE7\u7EED\u4EFB\u52A1   \xB7   \u770B\u6211\u7684\u65B9\u5411" : "\u8FDB\u5165\u5DE5\u4F5C\u5BA4", () => {
          u.sound("good");
          u.enter();
        });
      } else if (a.length) {
        button(u, 6, 843, 189, "\u4E0A\u4E00\u9898", () => back(u), false);
        u.text("\u5174\u8DA3\u63A2\u7D22\uFF0C\u4EC5\u4F9B\u5A31\u4E50", 341, 892, 20, dim, 700, "center", 245);
      } else u.text("\u51ED\u5174\u8DA3\u6765\u9009\uFF0C\u6CA1\u6709\u6807\u51C6\u7B54\u6848", 240, 902, 22, blue, 600);
    }
    function tie(u, feed) {
      const group = top(count(a));
      title(u, 6);
      u.ink("\u5982\u679C\u8FD8\u80FD\u591A\u7559\u4E00\u5929", 240, 162, 34, ink, null);
      u.text("\u6709\u51E0\u9879\u5E76\u5217\u7B2C\u4E00\uFF0C\u6700\u540E\u4E00\u4EF6\u4E8B\u7531\u4F60\u9009\u3002", 240, 218, 21, dim, 600, "center", 440);
      group.forEach((id, i) => {
        const y = 264 + i * 179 + (3 - group.length) * 62, v = u.down(9, y, 460, 159) ? 4 : 0;
        u.rect(12, y + 6, 456, 155, 16, ink);
        u.rect(9, y + v, 456, 155, 16, pais[id], ink, 2.5);
        shot(u, id, 20, y + 12 + v, 132, 130);
        u.text(roles[id][4], 176, y + 56 + v, 27, ink, 800, "left", 257);
        u.text("\u6211\u9009\u8FD9\u4EF6", 176, y + 106 + v, 20, dim, 700, "left");
        u.line(394, y + 107 + v, 436, y + 107 + v, ink, 3);
        u.line(428, y + 99 + v, 436, y + 107 + v, ink, 3);
        u.line(428, y + 115 + v, 436, y + 107 + v, ink, 3);
        u.hit(9, y, 462, 159, () => {
          choice = id;
          phase = "result";
          u.sound("shimmer");
        });
      });
      if (feed) button(u, 6, 843, 468, "\u7EE7\u7EED\u6311\u6218", () => u.enter());
      else button(u, 6, 843, 468, "\u56DE\u5230\u7B2C\u516D\u9898", () => back(u), false);
    }
    function score(u, y, r) {
      for (let j = 0; j < 4; j++) {
        const x = 72 + j * 112;
        u.text(roles[j][1], x, y, 20, ink, 700);
        for (let k = 0; k < 3; k++) u.rect(x - 38 + k * 27, y + 25, 22, 17, 5, k < r.scores[j] ? colors[j] : "#e7e4dd", ink, 1.5);
      }
    }
    function result(u, feed) {
      const r = report(a, choice), i = r.main, s = roles[i];
      shot(u, i, u.left, u.top, u.right - u.left, 326 - u.top);
      u.rect(10, 10, 182, 49, 23, cream);
      u.text("\u5929\u8D4B\u5DE5\u4F5C\u5BA4", 101, 33, 23, ink, 800);
      u.rect(6, 287, 468, 541, 20, ink);
      u.rect(5, 281, 468, 541, 20, cream, ink, 2.4);
      stamp(u, 400, 294, "\u5165\u9009", 47, blue, cream, 0.187);
      u.text("\u4F60\u6700\u60F3\u4F53\u9A8C\u7684\u89D2\u8272", 30, 328, 20, dim, 700, "left");
      u.rect(29, 392, s[0].length * 40, 15, 1, colors[i]);
      u.ink(s[0], 28, 380, 40, ink, null, 0, 0, 403, 900, "left");
      u.wrap(s[2], 30, 449, 23, ink, 414, 33, 600, "left");
      score(u, 577, r);
      u.text(r.first.length === 1 ? "\u4F60\u8FD8\u504F\u7231  " + r.second : "\u5E76\u5217\u6700\u9AD8\uFF0C\u4F60\u5728\u52A0\u8BD5\u4E2D\u9009\u4E86" + s[1], 240, 655, 19, dim, 700, "center", 412);
      u.rect(23, 685, 431, 117, 16, pais[i]);
      u.text("\u5468\u672B\u505A\u4E2A\u5C0F\u5B9E\u9A8C", 41, 710, 19, blue, 800, "left");
      u.wrap(s[3], 41, 750, 22, ink, 399, 30, 700, "left");
      if (feed) button(u, 6, 843, 468, "\u67E5\u770B\u6211\u7684\u5DE5\u4F5C\u8BC1", () => {
        phase = "card";
        u.enter();
      });
      else {
        button(u, 6, 843, 140, "\u6539\u7B54\u6848", () => back(u), false);
        button(u, 153, 843, 126, "\u91CD\u6D4B", () => reset(u), false);
        button(u, 286, 843, 188, "\u9886\u5DE5\u4F5C\u8BC1", () => {
          phase = "card";
          u.sound("stamp");
        });
      }
    }
    function canExport() {
      return phase === "result" || phase === "card";
    }
    function drawCard(u) {
      const r = report(a, choice), i = r.main, s = roles[i];
      u.fill(pais[i]);
      u.rect(15, 23, 450, 913, 26, ink);
      u.rect(12, 15, 450, 913, 26, cream, ink, 3);
      u.rect(193, 33, 94, 18, 9, pais[i], ink, 2.4);
      u.text("\u592A\u7A7A\u5C55  /  \u4E00\u65E5\u5DE5\u4F5C\u8BC1", 34, 88, 26, ink, 900, "left");
      tag(u, "PASS  0" + (i + 1), 318, 64, 123, 46);
      shot(u, i, 33, 131, 407, 385);
      u.rect(33, 131, 407, 385, 0, null, ink, 2);
      stamp(u, 383, 489, "\u51C6\u5165", 64, blue, cream, -0.191);
      u.ink(s[0], 236, 592, 39, ink, null);
      u.text(s[5], 236, 649, 23, dim, 700);
      score(u, 727, r);
      u.line(36, 800, 440, 800, ink, 1.7);
      u.text("\u6211\u60F3\u8BD5\u8BD5", 237, 835, 20, blue, 700);
      u.text(s[3], 237, 882, 21, ink, 800, "center", 396);
    }
    function paint2(u, feed) {
      paper(u);
      if (phase === "task") tasksView(u, feed);
      else if (phase === "tie") tie(u, feed);
      else if (phase === "result" || feed) result(u, feed);
      else {
        drawCard(u);
        u.text("\u70B9\u51FB\u5DE5\u4F5C\u8BC1\u8FD4\u56DE", 240, 949, 17, ink, 600);
        u.hit(5, 5, 470, 950, () => {
          phase = "result";
          u.sound("tap");
        });
      }
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "cards": "assets/career.jpg"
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
var original = { "key": "career", "title": "\u5929\u8D4B\u5DE5\u4F5C\u5BA4", "action": "\u8FDB\u5165\u5DE5\u4F5C\u5BA4" };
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
