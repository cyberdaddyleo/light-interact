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

// chunk-775SAAT2.js
var chunk_775SAAT2_exports = {};
__export(chunk_775SAAT2_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_775SAAT2_exports);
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
    var evidence = edition.profile.evidence;
    var questions = edition.profile.questions;
    function resolve(answers2) {
      if (answers2[0] !== edition.profile.answers[0]) return 0;
      if (answers2[1] !== edition.profile.answers[1]) return 1;
      if (answers2[2] !== edition.profile.answers[2]) return 2;
      return 3;
    }
    var endings = edition.profile.endings;
    var ink = edition.palette[0];
    var green = edition.palette[1];
    var dark = edition.palette[2];
    var gold = edition.palette[3];
    var lemon = edition.palette[4];
    var line = "#9d804b";
    var paper = "#fff2d0";
    var focus = -1;
    var seen = 0;
    var page = 0;
    var feedId = -1;
    var answers = [];
    var mask = 0;
    var at = -2;
    var visited = (i) => (seen & 1 << i) !== 0;
    function go(u, i, s = "whizz") {
      page = i;
      u.sound(s);
      at = u.t;
    }
    function examine(u, i, feed) {
      if (feed) feedId = feedId === i ? -1 : i;
      if (page === 0 || !feed) focus = feed ? feedId : focus === i ? -1 : i;
      u.sound(visited(i) ? "whizz" : "stamp");
      seen |= 1 << i;
      at = u.t;
    }
    function restart(u) {
      seen = page = 0;
      answers = [];
      focus = feedId = -1;
      go(u, 0);
    }
    function shot(u, i, x, y, w, h, zoom = 1.036) {
      u.photo(i < 4 ? "A" : "B", x, y, w, h, 0.5, i === 5 ? 0.31 : i === 6 ? 0.24 : i === 4 ? 0.32 : 0.54, i % 4, 2, 2, zoom);
    }
    function deco(u, y) {
      for (let k of [-1, 1]) {
        u.line(240 + k * 54, y, 240 + k * 218, y, line, 1.6);
        u.line(240 + k * 83, y + 6, 240 + k * 160, y + 6, line, 1);
        u.poly([[240 + k * 18, y], [240 + k * 27, y - 8], [240 + k * 50, y], [240 + k * 27, y + 8]], null, gold, 1.6);
      }
      for (let j = -2; j <= 2; j++) {
        const a = j * 0.47;
        u.poly([[240, y + 9], [240 + Math.sin(a - 0.21) * 23, y + 6 - Math.cos(a - 0.21) * 23], [240 + Math.sin(a + 0.21) * 23, y + 6 - Math.cos(a + 0.21) * 23]], gold, ink, 1);
      }
    }
    function backdrop(u, frame, big = false) {
      const w = u.right - u.left, h = big ? 453 : 408;
      u.fill(ink);
      for (let x = 0; x < Math.max(-u.left, u.right - 480) + 17; x += 28) {
        for (let k of [-1, 1]) {
          const X = k === 1 ? 480 + x : -x;
          u.line(X, h, X, u.bottom, "#0b3534", 2);
          for (let y = h; y < u.bottom + 50; y += 164) u.poly([[X, y], [X + 14, y + 83], [X, y + 164], [X - 14, y + 83]], null, "#103836", 1.6);
        }
      }
      shot(u, frame, u.left, u.top, w, h - u.top, 1.04 + 0.015 * Math.sin(u.t * 0.68));
      for (let n = 0; n < 22; n++) {
        const x = u.left + (n * 97.13 + u.t * 3) % w, y = h - (n * 158.5 + u.t * (4 + n % 7)) % (h - u.top);
        u.circle(x, y, 1.2 + 0.78 * Math.cos(n + u.t), "#ffe18d8c");
      }
      const age = u.t - at;
      if (age >= 0 && age < 0.18) u.rect(u.left, u.top, w, h - u.top, 0, "rgba(25,15,8," + (0.63 - age * 3.5) + ")");
      u.line(u.left, h, u.right, h, gold, 4);
      u.line(u.left, h + 7, u.right, h + 7, line, 1);
      u.rect(92, h - 20, 296, 41, 1, ink, gold, 2);
      for (let x of [112, 368]) u.ray(x, h, 7, gold);
      return h;
    }
    function button(u, label, x = 7, w = 466, fn, bright = true) {
      const y = 834, h = 108, d = u.down(x, y, w, h) ? 4 : 0;
      const K = bright ? ink : gold;
      u.rect(x, y + d + 8, w, 91, 4, bright ? gold : green, gold, 2);
      u.rect(x + 6, y + 14 + d, w - 12, 79, 2, null, bright ? line : "#887549", 1.4);
      u.ink(label, x + w / 2, y + 53 + d, 28, K, null, 0, 0, w - 39, 900);
      u.hit(x, y, w, h, fn);
    }
    function gallery(u, feed) {
      const wit = !feed && page === 1, slot = wit ? 3 : 0, sel = feed ? feedId : focus;
      const num = Number(visited(slot)) + Number(visited(slot + 1)) + Number(visited(slot + 2));
      const top = backdrop(u, sel < 0 ? 0 : sel + 1);
      u.text((wit ? "\u8BE2\u95EE\u8BC1\u4EBA" : "\u52D8\u67E5\u73B0\u573A") + "     " + num + " / 3", 240, top - 1, 21, lemon, 800);
      const head = sel < 0 ? wit ? "\u4E09\u4EFD\u53E3\u4F9B" : "\u6D88\u5931\u7684\u753B" : evidence[sel][1];
      const lines = sel < 0 ? wit ? ["\u4E09\u4E2A\u4EBA\u90FD\u8BF4\u81EA\u5DF1\u6CA1\u78B0\u8FC7\u753B\u6846\u3002", "\u6848\u53D1\u524D\u4E00\u523B\uFF0C\u8C01\u8FDB\u8FC7\u4FA7\u95E8\uFF1F", "\u4F9D\u6B21\u542C\u5B8C\u4E09\u4EFD\u53E3\u4F9B\uFF0C\u518D\u63D0\u4EA4\u63A8\u7406\u3002"] : edition.profile.intro : evidence[sel][2];
      u.ink(head, 240, 467, sel < 0 ? 49 : 39, lemon, dark, 3, 2, 451, 900);
      for (let i = 0; i < 3; i++) u.text(lines[i], 240, 530 + i * 37, 24, paper, 500, "center", 454);
      for (let j = 0; j < 3; j++) {
        const x = 7 + j * 158, i = slot + j, y = 645 + (u.down(x, 643, 150, 182) ? 4 : 0), on = sel === i;
        u.rect(x, y, 149, 171, 4, on ? gold : green, on ? lemon : line, on ? 3 : 2);
        shot(u, i + 1, x + 6, y + 6, 137, 112, 1.04);
        u.ink(evidence[i][0], x + 74.5, y + 142, 23, on ? ink : lemon, null, 0, 0, 136, 800);
        if (visited(i)) {
          u.circle(x + 125, y + 23, 15, "#a43522", gold, 1.6);
          u.line(x + 118, y + 23, x + 123, y + 28, paper, 2.8);
          u.line(x + 123, y + 28, x + 132, y + 18, paper, 2.8);
        }
        u.hit(x, 642, 150, 184, () => examine(u, i, feed));
      }
      if (feed) {
        button(u, page !== 0 ? "\u63A5\u7740\u67E5\u6848" : num === 3 ? "\u8FDB\u9986\u8BE2\u95EE\u8BC1\u4EBA" : "\u8FDB\u9986\u8C03\u67E5", 7, 466, () => {
          if (page === 0 && num === 3) {
            focus = -1;
            page = 1;
          } else if (page === 0) focus = feedId;
          u.sound("whizz");
          u.enter();
        });
        return;
      }
      const advance = () => {
        if (num < 3) {
          examine(u, [slot, slot + 1, slot + 2].find((i) => !visited(i)), false);
          return;
        }
        focus = -1;
        if (wit) answers = [];
        go(u, page + 1);
      };
      if (wit) button(u, "\u67E5\u8BC1\u7269", 7, 145, () => {
        focus = -1;
        go(u, 0);
      }, false);
      button(u, num < 3 ? wit ? "\u8BE2\u95EE\u4E0B\u4E00\u4F4D" : "\u67E5\u4E0B\u4E00\u4EF6\u8BC1\u7269" : wit ? "\u5F00\u59CB\u63A8\u7406" : "\u53BB\u542C\u53E3\u4F9B", wit ? 164 : 7, wit ? 309 : 466, advance);
    }
    function deduction(u) {
      const p = page - 2, qs = questions[p], h = backdrop(u, [0, 1, 3][p]);
      u.text("\u63A8\u7406\u6863\u6848    0" + (p + 1) + "  /  03", 240, h - 1, 20, lemon, 700);
      u.ink(qs[0], 240, 473, 34, lemon, null, 0, 0, 456, 800);
      u.text(qs[1], 240, 525, 22, paper, 500, "center", 456);
      qs[2].forEach((name, i) => {
        const x = 7 + i * 158, y = u.down(x, 568, 150, 185) ? 571 : 566;
        u.rect(x, y, 149, 184, 5, green, gold, 2);
        if (!p) shot(u, 4 + i, x + 6, y + 6, 137, 121, 1.04);
        else {
          const j = [6, 4, 2][i];
          u.poly([[x + 74, y + 18], [x + 117, y + 63], [x + 74, y + 107], [x + 31, y + 63]], null, line, 1.7);
          u.ray(x + 74, y + 63, 29, "#1a5552", 0, j, 0.7);
          u.ink("ABC"[i], x + 75, y + 62, 34, lemon, null);
        }
        u.text(name, x + 74, y + 152, 24, paper, 800, "center", 134);
        u.hit(x, 560, 149, 200, () => {
          answers[p] = i;
          answers.length = p + 1;
          if (p === 2) {
            const e = resolve(answers);
            mask |= 1 << e;
            u.record(mask);
            go(u, 5, e === 3 ? "win" : "stamp");
          } else go(u, page + 1, "stamp");
        });
      });
      const notes = answers.map((n, i) => questions[i][2][n]).join("   /   ");
      u.text(notes || "\u70B9\u9009\u4E00\u9879\uFF0C\u5199\u8FDB\u8C03\u67E5\u7B14\u8BB0", 240, 798, 21, gold, 700);
      button(u, "\u7FFB\u770B\u8BC1\u7269", 7, 211, () => {
        focus = -1;
        go(u, 0);
      }, false);
      button(u, p ? "\u4E0A\u4E2A\u95EE\u9898" : "\u91CD\u542C\u53E3\u4F9B", 230, 243, () => {
        focus = -1;
        answers.pop();
        go(u, page - 1);
      }, false);
    }
    function finale(u) {
      const e = resolve(answers), [t, f, lines] = endings[e], h = backdrop(u, f, true);
      const count = endings.filter((_, i) => (mask | u.best) & 1 << i).length;
      u.text("\u7ED3\u5C40 0" + (e + 1) + "   \xB7   \u5DF2\u89C1 " + count + " / 4", 240, h, 20, lemon, 700);
      u.ink(t, 240, 527, 47, lemon, null);
      deco(u, 585);
      lines.forEach((s, i) => u.text(s, 240, 644 + 42 * i, 25, paper, 600, "center", 457));
      u.text(answers.map((n, i) => questions[i][2][n]).join("    /    "), 240, 789, 21, gold, 700, "center", 453);
      button(u, "\u518D\u67E5\u73B0\u573A", 7, 210, () => restart(u), false);
      button(u, "\u91CD\u65B0\u63A8\u7406", 230, 243, () => {
        answers = [];
        go(u, 2);
      });
    }
    function paint2(u, feed) {
      if (feed || page < 2) gallery(u, feed);
      else if (page < 5) deduction(u);
      else finale(u);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "A": "assets/caseA.jpg",
  "B": "assets/caseB.jpg"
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
var original = { "key": "case", "title": "\u6D88\u5931\u7684\u753B", "action": "\u8FDB\u9986\u8C03\u67E5" };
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
