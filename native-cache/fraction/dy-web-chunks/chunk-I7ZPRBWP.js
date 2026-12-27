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

// chunk-I7ZPRBWP.js
var chunk_I7ZPRBWP_exports = {};
__export(chunk_I7ZPRBWP_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_I7ZPRBWP_exports);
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
    var orders = edition.profile.orders;
    var choices = [2, 3, 4, 5, 6, 8, 10, 12];
    function compare(pieces, a, b, n) {
      return Math.sign(pieces * b - a * n);
    }
    function reduce(a, b) {
      let x = a, y = b;
      while (y) {
        const t = x % y;
        x = y;
        y = t;
      }
      return [a / x, b / x];
    }
    function cutIndex(x, y, n) {
      const t = Math.atan2(x, -y);
      return Math.min(n - 1, Math.floor((t < 0 ? t + Math.PI * 2 : t) / (Math.PI * 2) * n));
    }
    var cream = edition.palette[0];
    var brown = edition.palette[1];
    var chili = edition.palette[2];
    var green = edition.palette[3];
    var deep = "#13483d";
    var honey = edition.palette[4];
    var start = () => ({ i: 0, selected: [0, 1], flash: -3, changed: -1, solved: false, wrong: false, help: false, first: 0, ending: false, free: false, n: 8, note: "" });
    var s = start();
    var den = () => s.free ? s.n : orders[s.i][2];
    var T = Math.PI * 2;
    var cx = 240;
    var cy = 399;
    function banner(u, x, y, w, h, t = cream) {
      u.rect(x - w / 2, y - h / 2 + 6, w, h, 26, "#61260075");
      u.rect(x - w / 2, y - h / 2, w, h, 26, t, "#76311a", 3.1);
    }
    function button(u, x, y, w, txt, f, col = green, fg = cream, size = 26) {
      const down = u.down(x - w / 2, y - 51, w, 102), a = y + (down ? 5 : 0);
      banner(u, x, a, w, 84, col);
      u.rect(x - w / 2 + 6, a - 36, w - 12, 72, 21, null, col === cream ? "#dcb590" : "#ffdc9780", 2);
      u.ink(txt, x, a - 2, size, fg, col === cream ? "#ffecb5" : col === green ? deep : "#7e2419", 3, 2, w - 22);
      u.hit(x - w / 2, y - 52, w, 104, f);
    }
    function select(u, i) {
      if (s.solved) return;
      const existing = s.selected.indexOf(i);
      if (existing === -1) s.selected.push(i);
      else s.selected.splice(existing, 1);
      s.changed = i;
      s.flash = u.t;
      s.note = "";
      u.sound("tap");
    }
    function plus(u, k) {
      if (s.solved) return;
      const i = k > 0 ? Array.from({ length: den() }, (_, i2) => i2).find((j) => !s.selected.includes(j)) : s.selected[s.selected.length - 1];
      if (i == null) {
        u.sound("bad");
        return;
      }
      select(u, i);
    }
    function pie(u, n, centerY = cy, scale = 1) {
      const R = 225 * scale, r = 177 * scale;
      u.circle(cx, centerY + 9, R, "#60221261");
      u.img("slice0", cx, centerY, 456 * scale);
      const all = Array.from({ length: n }, (_, i) => i).sort((a, b) => Number(s.selected.includes(a)) - Number(s.selected.includes(b)));
      for (let i of all) {
        const picked = s.selected.includes(i), t = (i + 0.5) * T / n;
        const age = u.t - s.flash;
        const d = (picked ? 24 : 0) + (i === s.changed && age < 0.37 ? Math.sin(Math.PI * age / 0.37) * 8 : 0);
        const x = cx + Math.sin(t) * d * scale, y = centerY - Math.cos(t) * d * scale;
        u.img("slice" + n, x, y, 357 * scale, 0, t, picked ? 1 : 0.69);
        if (picked) {
          const mx = cx + Math.sin(t) * (r + 19 * scale), my = centerY - Math.cos(t) * (r + 19 * scale);
          u.circle(mx, my, 13 * scale, green, "#fff3d3", 2);
          u.line(mx - 6 * scale, my, mx - 1 * scale, my + 5 * scale, "#fffdf8", 3);
          u.line(mx - 1 * scale, my + 5 * scale, mx + 7 * scale, my - 5 * scale, "#fffdf8", 3);
        }
      }
      for (let i = 0; i < n; i++) {
        const t = i * T / n;
        u.line(cx, centerY, cx + Math.sin(t) * (r - 6), centerY - Math.cos(t) * (r - 6), "#964817ac", 2.1 * scale);
      }
      if (!s.solved) u.hit(cx - R, centerY - R, 2 * R, 2 * R, (x, y) => {
        const d = Math.hypot(x - cx, y - centerY);
        if (d > R || d < 12) return;
        select(u, cutIndex(x - cx, y - centerY, n));
      });
    }
    function frac(u, x, y, a, b) {
      u.line(x - 25, y, x + 25, y, brown, 2.7);
      u.text(a, x, y - 23, 28, chili, 900);
      u.text(b, x, y + 20, 28, brown, 900);
    }
    function header(u) {
      const [a, b, n] = orders[s.i], free = s.free;
      banner(u, 240, 79, 460, 150);
      u.text(free ? "\u81EA\u7531\u5207\u5206" : "\u62AB\u8428\u5206\u6570\u8BFE", 32, 46, 34, chili, 900, "left", 264);
      u.text(free ? "\u540C\u4E00\u5F20\u997C\uFF0C\u5207\u6CD5\u4E0D\u540C" : "\u8BA2\u5355 " + (s.i + 1) + " / " + orders.length, 446, 45, 21, green, 800, "right", 177);
      for (let j = 0; j < 27; j++) u.line(28 + j * 16, 76, 36 + j * 16, 76, "#ce926f", 1.6);
      if (free) u.text("\u8BD5\u7740\u9009\u51FA\u4E0D\u540C\u5206\u6BCD\u4E0B\u7684\u4E8C\u5206\u4E4B\u4E00", 240, 115, 24, brown, 800, "center", 425);
      else u.text("\u4E00\u5F20\u5207 " + n + " \u7247\uFF0C\u8BF7\u7ED9\u6211 " + a + "/" + b + " \u5F20", 240, 115, 26, brown, 800, "center", 421);
    }
    function submit(u) {
      const [a, b, n] = orders[s.i], v = s.selected.length;
      const result2 = compare(v, a, b, n);
      if (result2 === 0) {
        if (!s.wrong && !s.help) s.first++;
        s.solved = true;
        s.note = v + "/" + n + " \u548C " + a + "/" + b + " \u4E00\u6837\u591A";
        if (n === b) s.note = "\u5206\u6BCD\u770B\u603B\u4EFD\u6570\uFF0C\u5206\u5B50\u770B\u9009\u4E86\u51E0\u7247";
        u.record(s.i + 1);
        u.sound("good");
      } else {
        s.wrong = true;
        s.note = result2 > 0 ? "\u591A\u4E86\u4E00\u4E9B\uFF0C\u8BD5\u7740\u653E\u56DE\u51E0\u7247" : "\u8FD8\u4E0D\u591F\uFF0C\u518D\u9009\u51E0\u7247\u8BD5\u8BD5";
        u.sound("bad");
      }
    }
    function advance(u) {
      if (s.i === orders.length - 1) {
        s.ending = true;
        u.sound("win");
        return;
      }
      const i = s.i + 1, first = s.first;
      s = { ...start(), i, first, selected: [] };
      u.sound("tap");
    }
    function controls(u, feed) {
      const n = den(), v = s.selected.length, [a, b] = orders[s.i], free = s.free;
      const note = free ? "\u9009\u51FA\u7684 " + v + "/" + n + " \u5F20\uFF0C\u7EA6\u5206\u540E\u662F " + reduce(v, n).join("/") + " \u5F20" : s.note || "\u70B9\u62AB\u8428\u9009\u7247\uFF0C\u6216\u7528\u4E0B\u65B9\u52A0\u51CF\u53F7";
      banner(u, 240, 657, 456, 58, s.solved ? green : cream);
      u.text(note, 240, 654, 22, s.solved ? cream : brown, 800, "center", 431);
      if (s.solved && !free) {
        banner(u, 240, 757, 454, 106);
        u.text("\u672C\u5355\u5B8C\u6210", 117, 753, 25, green, 900);
        frac(u, 252, 756, v, n);
        u.text("=", 310, 753, 32, brown, 800);
        frac(u, 371, 756, a, b);
      } else {
        for (let k of [-1, 1]) button(u, 240 + k * 166, 754, 137, k > 0 ? "+ 1" : "\u2212 1", () => plus(u, k), cream, brown, 28);
        banner(u, 240, 754, 164, 94);
        u.text("\u9009\u4E86", 201, 753, 22, brown, 800);
        frac(u, 269, 754, v, n);
      }
      if (feed) {
        button(u, 240, 894, 442, "\u53BB\u9910\u5385\u63A5\u5355", () => {
          u.sound("tap");
          u.enter();
        }, chili, cream, 31);
      } else if (s.free) {
        button(u, 110, 891, 201, "\u6362\u5207\u6CD5", () => {
          s.n = choices[(choices.indexOf(s.n) + 1) % choices.length];
          s.selected = [];
          u.sound("tap");
        }, cream, brown);
        button(u, 351, 891, 239, "\u56DE\u8BA2\u5355", () => {
          s.free = false;
          s.selected = s.before;
          s.note = "";
          u.sound("tap");
        });
      } else if (s.solved) button(u, 240, 890, 427, s.i === orders.length - 1 ? "\u7ED3\u675F\u8425\u4E1A" : "\u4E0B\u4E00\u5355", () => advance(u), green, cream, 30);
      else {
        button(u, 74, 891, 136, "\u63D0\u793A", () => {
          s.help = true;
          s.note = "\u7528 " + n + " \u9664\u4EE5 " + b + " \u518D\u4E58 " + a + "\uFF0C\u9700\u8981\u9009 " + n * a / b + " \u7247";
          u.sound("tap");
        }, cream, brown);
        button(u, 222, 891, 139, "\u81EA\u7531\u5207", () => {
          s.before = s.selected;
          s.free = true;
          s.n = n;
          s.selected = [];
          u.sound("tap");
        }, cream, brown, 25);
        button(u, 389, 891, 163, "\u9001\u9910", () => submit(u), green, cream, 28);
      }
    }
    function result(u, feed) {
      banner(u, 240, 93, 455, 151);
      u.text("\u5206\u6570\u5C0F\u53A8\u5E08", 240, 66, 37, chili, 900);
      u.text("\u5B8C\u6210\u4E86\u5168\u90E8 " + orders.length + " \u7B14\u8BA2\u5355", 240, 127, 23, brown, 800);
      pie(u, den(), 389, 0.87);
      banner(u, 240, 711, 446, 224);
      u.text("\u4E00\u6B21\u9001\u5BF9 " + s.first + " / " + orders.length + " \u5355", 240, 656, 30, green, 900);
      u.text("\u540C\u6837\u5927\u7684\u62AB\u8428\uFF0C\u5207\u5F97\u8D8A\u591A\uFF0C", 240, 716, 25, brown, 700);
      u.text("\u6BCF\u7247\u5C31\u8D8A\u5C0F\u3002\u4E24\u7247\u56DB\u5206\u4E4B\u4E00", 240, 751, 25, brown, 700);
      u.text("\u548C\u4E00\u7247\u4E8C\u5206\u4E4B\u4E00\u4E00\u6837\u591A\u3002", 240, 783, 25, brown, 700);
      button(u, 240, 895, 425, "\u518D\u5F00\u4E00\u8F6E", () => {
        s = start();
        u.sound("tap");
        if (feed) u.enter();
      }, green, cream, 31);
    }
    function paint2(u, feed) {
      u.bg();
      if (s.ending) result(u, feed);
      else {
        header(u);
        pie(u, den());
        controls(u, feed);
      }
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/pizzeria.jpg",
  "slice0": "assets/pie-slice00.png",
  "slice2": "assets/pie-slice02.png",
  "slice3": "assets/pie-slice03.png",
  "slice4": "assets/pie-slice04.png",
  "slice5": "assets/pie-slice05.png",
  "slice6": "assets/pie-slice06.png",
  "slice8": "assets/pie-slice08.png",
  "slice10": "assets/pie-slice10.png",
  "slice12": "assets/pie-slice12.png"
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
var original = { "key": "fraction", "title": "\u62AB\u8428\u5206\u6570\u8BFE", "action": "\u53BB\u9910\u5385\u63A5\u5355" };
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
