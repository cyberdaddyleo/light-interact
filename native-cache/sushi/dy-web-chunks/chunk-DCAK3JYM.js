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

// chunk-DCAK3JYM.js
var chunk_DCAK3JYM_exports = {};
__export(chunk_DCAK3JYM_exports, {
  audio: () => audio,
  images: () => images,
  loadImages: () => loadImages,
  paint: () => paint,
  prepareEdition: () => prepareEdition,
  stage: () => stage
});
module.exports = __toCommonJS(chunk_DCAK3JYM_exports);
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
    var dishes = edition.profile.dishes;
    var price = edition.profile.price;
    var names = edition.profile.names;
    var orders = edition.profile.orders;
    var perks = edition.profile.perks;
    var red = edition.palette[0];
    var coffee = edition.palette[1];
    var cream = edition.palette[2];
    var gold = edition.palette[3];
    var teal = edition.palette[4];
    var white = "#fffdf0";
    function start() {
      return { day: 0, i: 0, index: 0, coins: 0, earned: 0, perfect: 0, allPerfect: 0, streak: 0, fault: 0, days: [], perks: [], stage: "shop", hit: -10, fail: -1, arrival: -2, transaction: null, guest: -1, bonus: 0 };
    }
    var s = start();
    function bg(u) {
      u.bg();
      const t = u.t;
      for (let i = 0; i < 14; i++) {
        const x = u.left + (i * 114 + 20 * t) % (u.right - u.left + 34) - 17, y = (i * 83 + t * (8 + i % 5 * 3)) % 561 - 98;
        u.ellipse(x, y, 6 + i % 4, 3.7, "#ffc1caee", Math.sin(t + 2 * i));
        u.ellipse(x - 2, y + 1, 3.5, 1.6, "#ed7c8cbb", Math.sin(t + 2 * i));
      }
      u.rect(u.left, 451, u.right - u.left, 32, 0, "#9c4422");
      u.rect(u.left, 452, u.right - u.left, 6, 0, "#ffbd71");
      u.rect(u.left, 463, u.right - u.left, 12, 0, "#6d2b18");
      for (let j = 0; j < 13; j++) u.ellipse(-87 + j * 64, 462, 35 + Math.sin(j) * 15, 1, "#5e220e52");
    }
    function bar(u, x, y, w, h, fill, border = gold, r = h / 2) {
      u.rect(x - w / 2, y - h / 2 + 4, w, h, r, "#51140d");
      u.rect(x - w / 2, y - h / 2, w, h, r, fill, border, 3);
    }
    function banner(u) {
      u.img("logo", 240, 71, 433);
      bar(u, 240, 162, 445, 50, "#66251bea", "#ffcf79");
      const desc = ["\u671D\u5E02", "\u665A\u98CE", "\u706F\u4F1A"][s.day];
      u.text("\u7B2C" + (s.day + 1) + "\u5929 \xB7 " + desc, 114, 161, 23, cream, 800, "center", 160);
      u.line(202, 148, 202, 177, "#da9466", 2);
      u.text(Math.min(s.i + 1, orders[s.day].length) + " / " + orders[s.day].length + " \u5355", 265, 161, 22, white, 800, "center", 112);
      u.img("token", 353, 161, 43);
      u.ink(s.coins, 410, 160, 26, "#ffe28b", "#64240d", 3, 1, 68);
    }
    function button(u, txt, cb, y = 903) {
      const Y = y + (u.down(33, y - 53, 414, 106) ? 5 : 0);
      bar(u, 240, Y, 393, 84, "#872013", "#ffd891");
      u.rect(48, Y - 40, 384, 69, 36, "#cf3623", "#ff8043", 2);
      u.rect(55, Y - 36, 370, 17, 11, "#fc8f4d40");
      u.img("paw", 389, Y - 2, 54, 0, 0.27);
      u.ink(txt, 215, Y - 6, 35, "#fff7ce", "#8a2013", 5, 3, 272);
      u.hit(32, y - 54, 416, 108, cb);
    }
    function pulse(u, guest) {
      const t = u.t, age = t - s.arrival;
      const x = 240 + (age < 0.37 ? Math.pow(1 - age / 0.37, 3) * 121 : 0);
      const y = 343 + 4 * Math.sin(t * 2.5) + (t - s.hit < 0.45 && s.fail >= 0 ? 6 * Math.sin(42 * t) : 0);
      u.ellipse(240, 455, 127, 17, "#48162661");
      u.img("guest" + guest, x, y, 299, 0, 0.022 * Math.sin(t * 2.81));
      u.ellipse(252, 467, 52, 3, "#8133195a");
      u.ellipse(160, 464, 40, 4, "#7822195b");
      const sad = t - s.hit < 1.12 && s.fail >= 0;
      u.rect(12, 257, 91, 53, 23, sad ? "#9a3228" : "#fff5da", coffee, 2.5);
      u.text(sad ? "\u518D\u770B\u770B" : names[guest], 57, 281, 22, sad ? white : coffee, 800, "center", 79);
      u.poly([[93, 288], [119, 303], [94, 305]], sad ? "#9a3228" : "#fff5da");
      if (!sad) {
        for (let j = 0; j < 3; j++) u.ray(406 + 32 * (j % 2), 247 + 28 * j, 9 + 5 * Math.sin(j * 4 + t * 3.12), j % 2 ? "#fff5a2" : "#fff8db", 0.21);
      } else u.ink("\uFF1F", 403, 277, 56, "#ffe188", coffee, 5, 2);
      if (s.streak > 1) {
        u.ink(s.streak + " \u8FDE\u8D5E", 409, 388, 25, "#fff7c1", "#9f2b19", 6, 3, 122);
      }
    }
    function ticket(u, list) {
      const y = 508;
      u.rect(9, y - 48, 462, 119, 17, "#5a211c80");
      u.rect(9, y - 54, 462, 119, 17, cream, "#9e3c19", 3);
      u.rect(15, y - 48, 450, 106, 13, null, "#edb367", 2);
      for (const x of [30, 450]) for (let j = 0; j < 5; j++) u.circle(x, 475 + j * 18, 3, "#b35c32");
      const n = list.length, step = 398 / n;
      for (let j = 0; j < n; j++) {
        const x = 240 + (j - (n - 1) / 2) * step, done = j < s.index, active = j === s.index;
        if (active) u.rect(x - step * 0.48, y - 41, step * 0.96, 90, 19, "#ffdb87", "#f49b26", 2.3);
        u.img("dish" + list[j], x, 497, Math.min(109, step * 0.89), 0, 0, done ? 0.41 : 1);
        if (done) {
          u.circle(x, 499, 20, teal);
          u.line(x - 9, 499, x - 2, 506, cream, 4);
          u.line(x - 2, 506, x + 10, 490, cream, 4);
        }
        u.text(dishes[list[j]], x, 540, 20, active ? red : coffee, 800, "center", step - 6);
      }
    }
    function serve(u, id) {
      if (s.stage !== "shop") return;
      const [guest, list] = orders[s.day][s.i];
      s.hit = u.t;
      if (id !== list[s.index]) {
        s.fault++;
        s.fail = id;
        u.sound("bad");
        return;
      }
      s.fail = -1;
      s.index++;
      if (s.index < list.length) {
        u.sound("good");
        return;
      }
      const ok = s.fault === 0 || s.perks.includes(2) && s.fault === 1;
      if (ok) {
        s.perfect++;
        s.allPerfect++;
        s.streak++;
      } else s.streak = 0;
      const base = list.reduce((a, v) => a + price[v], 0);
      const extra = (s.perks.includes(0) ? 4 : 0) + (s.perks.includes(1) ? 4 * list.filter((v) => v === 0 || v === 5).length : 0);
      const bonus = ok ? 5 + Math.min(5, s.streak - 1) : 0;
      const gain = base + extra + bonus;
      s.earned += gain;
      s.coins += gain;
      s.bonus += bonus + extra;
      s.index = 0;
      s.fault = 0;
      s.transaction = { time: u.t, ok, gain, guest };
      s.arrival = u.t;
      if (++s.i === orders[s.day].length) {
        u.sound("win");
        s.days.push(s.earned);
        s.stage = "bill";
        u.record(s.coins);
      } else u.sound(ok ? "kitten" : "bell");
    }
    function choice(u, k, x, y) {
      const j = u.t - s.hit, fail = s.fail === k && j < 0.45;
      const lift = u.down(x - 74, y - 62, 148, 120) ? 7 : 0;
      const X = x + (fail ? Math.sin(53 * j) * 6 : 0), Y = y + lift;
      u.ellipse(X, Y + 21, 70, 24, "#6f281c50");
      u.ellipse(X, Y + 24, 61, 21, "#4d100732");
      u.img("dish6", X, Y + 4, 154);
      u.ellipse(X, Y + 7, 44, 12, "#5b2f243f");
      u.img("dish" + k, X, Y - 11, 122, 0, fail ? 0.12 : 0);
      bar(u, X, Y + 39, 138, 35, fail ? red : "#6f2616", "#ecaa52", 16);
      u.text(dishes[k], X, Y + 38, 20, cream, 800, "center", 128);
      u.hit(x - 75, y - 60, 150, 122, () => serve(u, k));
    }
    function shop(u, feed) {
      const [guest, list] = orders[s.day][s.i];
      banner(u);
      pulse(u, guest);
      ticket(u, list);
      const recent = s.fail >= 0 && u.t - s.hit < 0.93;
      const prompt = recent ? "\u4E0B\u4E00\u4EFD\u662F" + dishes[list[s.index]] + "\uFF0C\u518D\u8BD5\u8BD5" : s.index === 0 ? "\u4ECE\u5DE6\u5230\u53F3\uFF0C\u6309\u8BA2\u5355\u70B9\u4E0B\u9762\u7684\u5BFF\u53F8" : "\u5DF2\u5B8C\u6210 " + s.index + " / " + list.length + "   \xB7   \u63A5\u4E0B\u6765\u662F" + dishes[list[s.index]];
      u.ink(prompt, 240, 600, 23, cream, "#692911", 4.4, 1.9, 442);
      for (let i = 0; i < 6; i++) choice(u, i, 82 + i % 3 * 158, 667 + 123 * (i > 2 ? 1 : 0));
      if (feed) button(u, s.i || s.index ? "\u7EE7\u7EED\u8425\u4E1A" : "\u5F00\u95E8\u8425\u4E1A", () => {
        u.sound("bell");
        u.enter();
      });
      else {
        u.rect(15, 862, 450, 86, 24, "#64251bde", "#faaf61", 2);
        u.text("\u5B8C\u7F8E\u5355\u52A0 5 \u5E01\uFF0C\u8FDE\u7EED\u5B8C\u7F8E\u591A\u52A0 1 \u81F3 5 \u5E01", 240, 889, 21, cream, 800, "center", 427);
        const note = s.perks.length ? "\u5E97\u94FA\u5347\u7EA7  \xB7  " + s.perks.map((n) => perks[n][0]).join("  /  ") : "\u4ECA\u65E5\u5B8C\u7F8E " + s.perfect + " \u5355   \xB7   \u6253\u70CA\u540E\u53EF\u9009\u5E97\u94FA\u5347\u7EA7";
        u.text(note, 240, 921, 20, "#ffdf91", 700, "center", 412);
      }
      const tr = s.transaction;
      if (tr && u.t - tr.time < 1.27) {
        const f = (u.t - tr.time) / 1.27;
        const y = 231 + 45 * (1 - f);
        u.img("token", 376, y, 52, 0, Math.sin(f * 6) * 0.21);
        u.ink("+" + tr.gain, 429, y - 3, 29, "#ffd85d", "#7f270e", 5, 2, 88);
      }
    }
    function openNext(u, perk, feed) {
      if (perk !== null) s.perks.push(perk);
      u.sound("bell");
      s.stage = "shop";
      s.i = 0;
      s.earned = s.bonus = s.perfect = 0;
      s.day++;
      s.arrival = u.t;
      s.transaction = null;
      if (feed) u.enter();
    }
    function receipt(u, feed) {
      const final = s.day === orders.length - 1;
      u.img("logo", 240, 76, 427);
      u.img("guest" + [1, 5, 0][s.day], 240, 293, 291);
      u.rect(25, 385, 430, 430, 25, "#571c1b62");
      u.rect(25, 376, 430, 430, 25, "#fff5d6", coffee, 3);
      for (let j = 0; j < 22; j++) {
        u.circle(43 + j * 18.8, 389, 4, "#cd9a5b");
        u.circle(43 + j * 18.8, 792, 4, "#cd9a5b");
      }
      u.text(final ? "\u6D77\u6E2F\u5E97 \xB7 \u4E09\u65E5\u603B\u8D26" : "\u7B2C " + (s.day + 1) + " \u5929 \xB7 \u6253\u70CA\u5C0F\u7968", 240, 433, 33, red, 900);
      u.line(57, 466, 423, 466, "#d7985d", 1.85);
      const lines = final ? s.days.map((n, i) => ["\u7B2C " + (i + 1) + " \u5929", n + " \u5E01"]) : [["\u5B8C\u7F8E\u8BA2\u5355", s.perfect + " / " + orders[s.day].length + " \u5355"], ["\u8BA2\u5355\u539F\u4EF7", s.earned - s.bonus + " \u5E01"], ["\u597D\u8BC4\u548C\u5E97\u94FA\u52A0\u6210", "+" + s.bonus + " \u5E01"]];
      lines.forEach(([k, v], i) => {
        u.text(k, 63, 504 + 45 * i, 24, coffee, 700, "left", 218);
        u.text(v, 415, 504 + 45 * i, 25, teal, 900, "right", 140);
      });
      u.line(58, 629, 422, 629, "#d7985d", 1.9);
      u.img("token", 94, 686, 70);
      u.text("\u5408\u8BA1", 173, 683, 28, coffee, 800);
      u.ink((final ? s.coins : s.earned) + " \u5E01", 324, 681, 48, "#c72c19", "#fff7ce", 4, 2, 197);
      u.text(final ? "\u5B8C\u7F8E " + s.allPerfect + " / 15 \u5355     \u5386\u53F2\u6700\u9AD8 " + Math.max(u.best, s.coins) + " \u5E01" : "\u7D2F\u8BA1 " + s.coins + " \u679A\u55B5\u5E01  \xB7  \u660E\u5929\u518D\u6765\uFF01", 240, 748, 22, coffee, 800, "center", 394);
      button(u, final ? "\u518D\u5F00\u4E00\u5BB6\u5E97" : "\u9009\u660E\u65E5\u5347\u7EA7", () => {
        u.sound("tap");
        if (final) Object.assign(s, start());
        else s.stage = "upgrade";
        if (feed) u.enter();
      });
    }
    function upgrades(u, feed) {
      u.img("logo", 240, 83, 421);
      u.img("guest5", 240, 288, 283);
      bar(u, 240, 423, 407, 79, teal);
      u.ink("\u9009\u4E00\u9879\uFF0C\u540E\u9762\u6BCF\u5929\u751F\u6548", 240, 420, 28, cream, "#0d413d", 3, 2, 378);
      for (let i = 0; i < 3; i++) {
        const y = 548 + 142 * i, on = s.perks.includes(i);
        bar(u, 240, y, 431, 119, on ? "#f5d6a6" : cream, on ? "#95441c" : "#ffc468", 24);
        u.img(["token", "dish0", "paw"][i], 91, y, 83);
        u.text(perks[i][0] + (on ? " \xB7 \u5DF2\u9009" : ""), 151, y - 19, 27, on ? "#906347" : red, 900, "left", 254);
        u.text(perks[i][1], 151, y + 20, 21, coffee, 700, "left", 274);
        if (!on) u.hit(24, y - 64, 432, 128, () => openNext(u, i, feed));
      }
    }
    function paint2(u, feed) {
      bg(u);
      if (s.stage === "shop") shop(u, feed);
      else if (s.stage === "bill") receipt(u, feed);
      else upgrades(u, feed);
    }
    return __toCommonJS2(stdin_exports);
  })();
  return work;
}
var artwork = {
  "bg": "assets/sushibg.jpg",
  "logo": "assets/shoplogo.png",
  "token": "assets/elements-token.png",
  "star": "assets/elements-star.png",
  "paw": "assets/elements-paw.png",
  "dish0": "assets/sushi-dish00.png",
  "dish1": "assets/sushi-dish01.png",
  "dish2": "assets/sushi-dish02.png",
  "dish3": "assets/sushi-dish03.png",
  "dish4": "assets/sushi-dish04.png",
  "dish5": "assets/sushi-dish05.png",
  "dish6": "assets/sushi-dish06.png",
  "guest0": "assets/sushi-guest00.png",
  "guest1": "assets/sushi-guest01.png",
  "guest2": "assets/sushi-guest02.png",
  "guest3": "assets/sushi-guest03.png",
  "guest4": "assets/sushi-guest04.png",
  "guest5": "assets/sushi-guest05.png"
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
var original = { "key": "sushi", "title": "\u732B\u54AA\u5BFF\u53F8\u5C4B", "action": "\u5F00\u95E8\u8425\u4E1A" };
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
