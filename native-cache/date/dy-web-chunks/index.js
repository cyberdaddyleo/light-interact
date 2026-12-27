(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadDetail) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// stdin.js
var import_chunk_3BZXYH44 = require("./chunk-3BZXYH44.js");
function createCloudProgress(snapshot2, restore) {
  const interval = 3e3;
  let loaded2 = false;
  let loading = false;
  let saving = false;
  let dirty = false;
  let nextRead = 0;
  let nextWrite = 0;
  let timer = null;
  let retryDelay = interval;
  let savedText = null;
  function schedule() {
    if (!loaded2 || !dirty || saving || timer !== null) return;
    timer = (0, __douyinInteractBridgeWin.setTimeout)(save, Math.max(0, nextWrite - __douyinInteractBridgeWin.performance.now()));
  }
  async function save() {
    timer = null;
    saving = true;
    try {
      const text = JSON.stringify(snapshot2());
      if (text !== savedText) {
        const result = await __douyinInteractBridgeWin.dy.saveArchive(text);
        if (!result.ok) throw new Error(result.message);
        savedText = text;
        nextWrite = __douyinInteractBridgeWin.performance.now() + interval;
      }
      dirty = JSON.stringify(snapshot2()) !== savedText;
      retryDelay = interval;
    } catch (error) {
      __douyinInteractBridgeWin.console.warn("[\u4E91\u5B58\u6863] \u4FDD\u5B58\u5931\u8D25\uFF0C\u5C06\u91CD\u8BD5", error);
      nextWrite = __douyinInteractBridgeWin.performance.now() + retryDelay;
      retryDelay = Math.min(6e4, retryDelay * 2);
    } finally {
      saving = false;
      schedule();
    }
  }
  async function start() {
    if (loaded2 || loading || __douyinInteractBridgeWin.performance.now() < nextRead) return;
    loading = true;
    try {
      const result = await __douyinInteractBridgeWin.dy.loadArchive();
      if (!result.ok) throw new Error(result.message);
      if (result.exist) {
        restore(JSON.parse(result.archive));
        savedText = result.archive;
      }
      loaded2 = true;
      schedule();
    } catch (error) {
      __douyinInteractBridgeWin.console.warn("[\u4E91\u5B58\u6863] \u6682\u65F6\u65E0\u6CD5\u6062\u590D\u8FDB\u5EA6", error);
    } finally {
      nextRead = __douyinInteractBridgeWin.performance.now() + interval;
      loading = false;
    }
  }
  function changed() {
    dirty = true;
    if (loaded2) schedule();
    else void start();
  }
  return { start, changed };
}
function createBestScore(onRestore, maskMode, enabled) {
  let best = 0;
  const combine = (a, b) => maskMode ? a | b : Math.max(a, b);
  const cloud = createCloudProgress(() => ({ best }), (data) => {
    if (!Number.isSafeInteger(data == null ? void 0 : data.best) || data.best < 0) throw new Error("\u65E0\u6548\u8BB0\u5F55");
    best = combine(best, data.best);
    onRestore();
  });
  return {
    get best() {
      return best;
    },
    start() {
      if (enabled) return cloud.start();
    },
    record(score) {
      if (!enabled || !Number.isSafeInteger(score) || score < 0) return;
      const v = combine(best, score);
      if (best === v) return;
      best = v;
      cloud.changed();
    }
  };
}
function pointerToCanvasUV(event, canvas2) {
  const rect = canvas2.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0 && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  }
  return null;
}
function identityRect(r) {
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}
function clampRect(r, bounds) {
  return {
    left: Math.max(bounds.left, r.left),
    top: Math.max(bounds.top, r.top),
    right: Math.min(bounds.right, r.right),
    bottom: Math.min(bounds.bottom, r.bottom)
  };
}
function rectArea(r) {
  return Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
}
function fallbackSafeArea(bounds, scene) {
  const w = bounds.right - bounds.left;
  const h = bounds.bottom - bounds.top;
  const isDetail = scene === "detail";
  const side = isDetail ? 0.12 : 0.2;
  return {
    left: bounds.left + w * side,
    top: bounds.top + h * 0.15,
    right: bounds.right - w * side,
    bottom: bounds.top + h * (isDetail ? 0.9 : 0.75)
  };
}
function resolveSafeRegions(viewport, snapshot2, scene = "feed", options = {}) {
  if (viewport && viewport.safe && Array.isArray(viewport.avoids)) return viewport;
  const transformRect = options.transformRect || identityRect;
  const fallbackBounds = options.fallbackBounds || viewport;
  const cx = (viewport.left + viewport.right) / 2;
  const cy = (viewport.top + viewport.bottom) / 2;
  if (!snapshot2 || !snapshot2.safeArea) {
    return { viewport, safe: fallbackSafeArea(fallbackBounds, scene), avoids: [], cx, cy };
  }
  const safe = clampRect(transformRect(snapshot2.safeArea), viewport);
  const avoids = Array.isArray(snapshot2.avoidAreas) ? snapshot2.avoidAreas.map((raw) => clampRect(transformRect(raw), viewport)).filter((r) => r.right > r.left && r.bottom > r.top) : [];
  return { viewport, safe, avoids, cx, cy };
}
function freeHorizontalSpans(safe, avoids, yTop, yBottom, minWidth, gap = 0) {
  let spans = [[safe.left, safe.right]];
  for (let i = 0; i < avoids.length; i++) {
    const a = avoids[i];
    if (a.bottom + gap <= yTop || a.top - gap >= yBottom) continue;
    const aL = a.left - gap;
    const aR = a.right + gap;
    const next = [];
    for (let j = 0; j < spans.length; j++) {
      const [sL, sR] = spans[j];
      if (aR <= sL || aL >= sR) {
        next.push([sL, sR]);
        continue;
      }
      if (aL > sL) next.push([sL, aL]);
      if (aR < sR) next.push([aR, sR]);
    }
    spans = next;
  }
  return spans.filter(([sL, sR]) => sR - sL >= minWidth);
}
function centeredBand(yTop, yBottom, viewportOrRegions, snapshot2, scene = "feed", options = {}) {
  var _a, _b;
  const { safe, avoids, cx } = resolveSafeRegions(viewportOrRegions, snapshot2, scene, options);
  const top = Math.max(safe.top, Math.min(safe.bottom, yTop));
  const bottom = Math.max(top, Math.min(safe.bottom, yBottom));
  const minW = (_a = options.minWidth) != null ? _a : 1;
  const gap = (_b = options.gap) != null ? _b : 0;
  const spans = freeHorizontalSpans(safe, avoids, top, Math.max(top + 1, bottom), minW, gap);
  for (let i = 0; i < spans.length; i++) {
    const [sL, sR] = spans[i];
    if (sL < cx && sR > cx) {
      const half = Math.min(cx - sL, sR - cx);
      if (half * 2 >= minW) {
        return { left: cx - half, top, right: cx + half, bottom, width: half * 2, cx };
      }
    }
  }
  let best = null;
  for (let i = 0; i < spans.length; i++) {
    const [sL, sR] = spans[i];
    const mid = (sL + sR) / 2;
    const dx = Math.abs(mid - cx);
    if (!best || dx < best.dx || dx === best.dx && sR - sL > best.width) {
      best = { left: sL, top, right: sR, bottom, width: sR - sL, cx: mid, dx };
    }
  }
  if (best) return { left: best.left, top, right: best.right, bottom, width: best.width, cx: best.cx };
  return { left: safe.left, top, right: safe.right, bottom, width: Math.max(0, safe.right - safe.left), cx: (safe.left + safe.right) / 2 };
}
function placeCenteredHitbox(spec, viewportOrRegions, snapshot2, scene = "feed", options = {}) {
  var _a, _b, _c, _d, _e, _f;
  const { viewport, safe, avoids, cx, cy } = resolveSafeRegions(viewportOrRegions, snapshot2, scene, options);
  const lockSize = spec.lockSize === true;
  const bottomGap = (_a = spec.bottomGap) != null ? _a : 0;
  const avoidGap = (_b = spec.avoidGap) != null ? _b : 8;
  const maxBottom = Math.max(safe.top, safe.bottom - bottomGap);
  const availH = Math.max(1, maxBottom - safe.top);
  const minH = Math.min(availH, lockSize ? spec.height : (_c = spec.minHeight) != null ? _c : Math.min(spec.height, 44));
  const h = Math.min(availH, Math.max(minH, spec.height));
  const minW = lockSize ? spec.width : Math.min(spec.width, (_e = (_d = spec.hardMinWidth) != null ? _d : spec.minWidth) != null ? _e : 44);
  const clampY = (y) => Math.max(safe.top, Math.min(maxBottom - h, y));
  const rawTop = ((_f = spec.preferredY) != null ? _f : cy) - h / 2;
  const preferredTop = clampY(rawTop);
  const meta = { clampedY: Math.abs(preferredTop - rawTop) > 0.5, clampedHeight: h < spec.height - 0.5 };
  function rawCenterSpanAt(y) {
    const rawSpans = freeHorizontalSpans(safe, avoids, y, y + h, 1, avoidGap);
    return rawSpans.find(([sL, sR]) => sL < cx && sR > cx) || null;
  }
  function causeAt(y) {
    var _a2, _b2;
    const floorW = lockSize ? Math.min(spec.width, (_b2 = (_a2 = spec.hardMinWidth) != null ? _a2 : spec.minWidth) != null ? _b2 : 44) : minW;
    const spans = freeHorizontalSpans(safe, avoids, y, y + h, floorW, avoidGap);
    if (!spans.length) return rawCenterSpanAt(y) ? lockSize ? "size-locked" : "below-min-width" : "row-blocked";
    const center = spans.find(([sL, sR]) => sL < cx && sR > cx);
    if (!center) return rawCenterSpanAt(y) ? lockSize ? "size-locked" : "below-min-width" : "center-blocked";
    if (lockSize && 2 * Math.min(cx - center[0], center[1] - cx) >= floorW) return "size-locked";
    return "below-min-width";
  }
  function evaluateAtY(y) {
    const spans = freeHorizontalSpans(safe, avoids, y, y + h, minW, avoidGap);
    if (!spans.length) return null;
    const dy2 = Math.abs(y - preferredTop);
    for (let i = 0; i < spans.length; i++) {
      const [sL, sR] = spans[i];
      if (sL <= cx - spec.width / 2 && sR >= cx + spec.width / 2) {
        return { x: cx - spec.width / 2, y, width: spec.width, height: h, cx, cy: y + h / 2, tier: 0, dx: 0, dy: dy2 };
      }
    }
    for (let i = 0; i < spans.length; i++) {
      const [sL, sR] = spans[i];
      if (sL < cx && sR > cx) {
        const symW = Math.min(spec.width, 2 * Math.min(cx - sL, sR - cx));
        if (symW >= minW) {
          return { x: cx - symW / 2, y, width: symW, height: h, cx, cy: y + h / 2, tier: 1, dx: 0, dy: dy2 };
        }
      }
    }
    let best = null;
    for (let i = 0; i < spans.length; i++) {
      const [sL, sR] = spans[i];
      const w = Math.min(spec.width, sR - sL);
      const x = Math.max(sL, Math.min(sR - w, cx - w / 2));
      const dx = Math.abs(x + w / 2 - cx);
      if (!best || dx < best.dx || dx === best.dx && w > best.width) {
        best = { x, y, width: w, height: h, cx: x + w / 2, cy: y + h / 2, tier: 3, dx, dy: dy2 };
      }
    }
    return best;
  }
  const atPreferred = evaluateAtY(preferredTop);
  if (atPreferred && atPreferred.tier <= 1) {
    return { ...atPreferred, ...meta, collided: false, reason: atPreferred.tier === 0 ? "fit" : "narrowed" };
  }
  const reason = causeAt(preferredTop);
  if (!lockSize && reason === "below-min-width") {
    const w = Math.min(minW, Math.max(1, viewport.right - viewport.left));
    const x = Math.max(viewport.left, Math.min(viewport.right - w, cx - w / 2));
    return {
      x,
      y: preferredTop,
      width: w,
      height: h,
      cx: x + w / 2,
      cy: preferredTop + h / 2,
      tier: 1,
      dx: Math.abs(x + w / 2 - cx),
      dy: 0,
      ...meta,
      collided: true,
      reason
    };
  }
  const yCandidates = [clampY(cy - h / 2)];
  for (let i = 0; i < avoids.length; i++) {
    const a = avoids[i];
    yCandidates.push(clampY(a.top - h - avoidGap), clampY(a.bottom + avoidGap));
  }
  let bestMovedCentered = null;
  let bestShifted = atPreferred && atPreferred.tier === 3 ? atPreferred : null;
  for (let i = 0; i < yCandidates.length; i++) {
    const res = evaluateAtY(yCandidates[i]);
    if (!res) continue;
    if (res.tier <= 1) {
      if (!bestMovedCentered || res.dy < bestMovedCentered.dy - 1 || Math.abs(res.dy - bestMovedCentered.dy) <= 1 && res.width > bestMovedCentered.width) {
        bestMovedCentered = { ...res, tier: res.dy > 0.5 ? 2 : res.tier };
      }
    } else if (!bestShifted || res.dx < bestShifted.dx - 0.5 || Math.abs(res.dx - bestShifted.dx) <= 0.5 && res.dy < bestShifted.dy) {
      bestShifted = res;
    }
  }
  if (bestMovedCentered) {
    return { ...bestMovedCentered, ...meta, collided: false, reason };
  }
  if (bestShifted) return { ...bestShifted, ...meta, collided: false, reason };
  const fallbackW = Math.min(spec.width, Math.max(1, safe.right - safe.left));
  const fallbackX = Math.max(safe.left, Math.min(safe.right - fallbackW, cx - fallbackW / 2));
  return { x: fallbackX, y: preferredTop, width: fallbackW, height: h, cx: fallbackX + fallbackW / 2, cy: preferredTop + h / 2, tier: 3, dx: Math.abs(fallbackX + fallbackW / 2 - cx), dy: 0, ...meta, collided: true, reason, fallback: true };
}
function pruneDominated(rects) {
  const out = [];
  for (let i = 0; i < rects.length; i++) {
    const a = rects[i];
    let dominated = false;
    for (let j = 0; j < rects.length; j++) {
      if (i === j) continue;
      const b = rects[j];
      if (b.left <= a.left && b.top <= a.top && b.right >= a.right && b.bottom >= a.bottom) {
        if (b.left < a.left || b.top < a.top || b.right > a.right || b.bottom > a.bottom || j < i) {
          dominated = true;
          break;
        }
      }
    }
    if (!dominated) out.push(a);
  }
  return out;
}
function safeBox(viewportOrRegions, snapshot2, scene = "feed", options = {}) {
  var _a, _b;
  const { safe, avoids, cx, cy } = resolveSafeRegions(viewportOrRegions, snapshot2, scene, options);
  const minW = (_a = options.minWidth) != null ? _a : 0;
  const minH = (_b = options.minHeight) != null ? _b : 0;
  const usable = (r) => r.right - r.left >= minW && r.bottom - r.top >= minH;
  let candidates = usable(safe) ? [safe] : [];
  for (let i = 0; i < avoids.length; i++) {
    const avoid = avoids[i];
    const next = [];
    for (let j = 0; j < candidates.length; j++) {
      const r = candidates[j];
      const left = Math.max(r.left, avoid.left);
      const top = Math.max(r.top, avoid.top);
      const right = Math.min(r.right, avoid.right);
      const bottom = Math.min(r.bottom, avoid.bottom);
      if (left >= right || top >= bottom) {
        next.push(r);
        continue;
      }
      const splits = [
        { left: r.left, top: r.top, right: left, bottom: r.bottom },
        { left: right, top: r.top, right: r.right, bottom: r.bottom },
        { left: r.left, top: r.top, right: r.right, bottom: top },
        { left: r.left, top: bottom, right: r.right, bottom: r.bottom }
      ];
      for (let k = 0; k < splits.length; k++) {
        if (usable(splits[k])) next.push(splits[k]);
      }
    }
    candidates = next.length > 16 ? pruneDominated(next) : next;
  }
  const centered = [];
  for (let i = 0; i < candidates.length; i++) {
    const r = candidates[i];
    if (r.left < cx && r.right > cx) {
      const half = Math.min(cx - r.left, r.right - cx);
      const sym = { left: cx - half, top: r.top, right: cx + half, bottom: r.bottom };
      if (usable(sym)) centered.push(sym);
    }
  }
  if (centered.length) {
    centered.sort((a, b) => {
      const areaDiff = rectArea(b) - rectArea(a);
      if (Math.abs(areaDiff) > 1) return areaDiff;
      return Math.abs((a.top + a.bottom) / 2 - cy) - Math.abs((b.top + b.bottom) / 2 - cy);
    });
    return centered[0];
  }
  if (!candidates.length) return options.fallbackToSafe ? safe : null;
  candidates.sort((a, b) => {
    const dxDiff = Math.abs((a.left + a.right) / 2 - cx) - Math.abs((b.left + b.right) / 2 - cx);
    if (Math.abs(dxDiff) > 1) return dxDiff;
    const areaDiff = rectArea(b) - rectArea(a);
    if (Math.abs(areaDiff) > 1) return areaDiff;
    return Math.abs((a.top + a.bottom) / 2 - cy) - Math.abs((b.top + b.bottom) / 2 - cy);
  });
  return candidates[0];
}
function wrapTextLines(ctx2, text, maxWidth, maxLines) {
  const str = String(text != null ? text : "");
  if (!str || maxLines <= 1 || typeof ctx2.measureText !== "function") return [str];
  if (ctx2.measureText(str).width <= maxWidth) return [str];
  const lines = [];
  let rest = str;
  const breakChars = " \xB7\u3001\uFF0C,\uFF1B;\uFF1A:|-/!\uFF01?\uFF1F";
  while (rest.length > 0 && lines.length < maxLines - 1) {
    if (ctx2.measureText(rest).width <= maxWidth) break;
    let cut = 1;
    let lastBreak = -1;
    for (let i = 1; i <= rest.length; i++) {
      const slice = rest.slice(0, i);
      if (ctx2.measureText(slice).width > maxWidth) break;
      cut = i;
      if (breakChars.includes(rest[i - 1])) lastBreak = i;
    }
    const splitAt = lastBreak > 0 && lastBreak >= Math.ceil(cut * 0.45) ? lastBreak : cut;
    lines.push(rest.slice(0, splitAt).trimEnd());
    rest = rest.slice(splitAt).trimStart();
  }
  if (rest) lines.push(rest);
  return lines;
}
function drawFittedText(ctx2, text, cx, cy, maxWidth, maxHeight, options = {}) {
  var _a, _b, _c, _d, _e, _f;
  const fontSize = (_a = options.fontSize) != null ? _a : 16;
  const minFontSize = Math.min(fontSize, (_b = options.minFontSize) != null ? _b : Math.max(10, Math.floor(fontSize * 0.7)));
  const fontWeight = options.fontWeight ? `${options.fontWeight} ` : "";
  const fontFamily = options.fontFamily || "sans-serif";
  const lineHeightRatio = (_c = options.lineHeight) != null ? _c : 1.2;
  const maxLines = Math.max(1, (_d = options.maxLines) != null ? _d : 2);
  const availW = Math.max(1, maxWidth);
  const availH = Math.max(1, maxHeight);
  const str = String(text != null ? text : "");
  const prevAlign = ctx2.textAlign;
  const prevBaseline = ctx2.textBaseline;
  ctx2.textAlign = (_e = options.textAlign) != null ? _e : "center";
  ctx2.textBaseline = (_f = options.textBaseline) != null ? _f : "middle";
  try {
    if (typeof ctx2.measureText !== "function") {
      ctx2.font = `${fontWeight}${fontSize}px ${fontFamily}`;
      ctx2.fillText(str, cx, cy);
      return { fontSize, lines: [str] };
    }
    let chosenSize = fontSize;
    let chosenLines = [str];
    for (let size = fontSize; size >= minFontSize; size -= 1) {
      ctx2.font = `${fontWeight}${size}px ${fontFamily}`;
      const lines = wrapTextLines(ctx2, str, availW, maxLines);
      const totalH = lines.length * size * lineHeightRatio;
      let widest = 0;
      for (let i = 0; i < lines.length; i++) {
        widest = Math.max(widest, ctx2.measureText(lines[i]).width);
      }
      chosenSize = size;
      chosenLines = lines;
      if (widest <= availW + 0.5 && totalH <= availH + 0.5) break;
    }
    ctx2.font = `${fontWeight}${chosenSize}px ${fontFamily}`;
    const step = chosenSize * lineHeightRatio;
    const startY = cy - (chosenLines.length - 1) * step / 2;
    for (let i = 0; i < chosenLines.length; i++) {
      ctx2.fillText(chosenLines[i], cx, startY + i * step);
    }
    return { fontSize: chosenSize, lines: chosenLines };
  } finally {
    if (prevAlign !== void 0) ctx2.textAlign = prevAlign;
    if (prevBaseline !== void 0) ctx2.textBaseline = prevBaseline;
  }
}
function isPointInteractive(point, viewportOrRegions, snapshot2, scene = "feed", options = {}) {
  var _a;
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
  const { safe, avoids } = resolveSafeRegions(viewportOrRegions, snapshot2, scene, options);
  const { x, y } = point;
  if (x < safe.left || x > safe.right || y < safe.top || y > safe.bottom) return false;
  const gap = (_a = options.avoidGap) != null ? _a : 0;
  for (let i = 0; i < avoids.length; i++) {
    const a = avoids[i];
    if (x >= a.left - gap && x <= a.right + gap && y >= a.top - gap && y <= a.bottom + gap) {
      return false;
    }
  }
  return true;
}
function draw(u) {
  (0, import_chunk_3BZXYH44.paint)(u, true);
}
function createScene() {
  return (0, import_chunk_3BZXYH44.stage)(draw, import_chunk_3BZXYH44.audio);
}
var ready = __douyinInteractBridgeWin.dy.deferFeedReady();
var requestDetail = () => __douyinInteractBridgeWin.dy.enterDetail();
var TITLE = "\u7EA6\u4F1A\u504F\u597D\u5BF9\u5BF9\u78B0";
var W = 720;
var H = 1560;
var MIN_HIT = 88;
var DESIGN_BOUNDS = { left: 0, top: 0, right: W, bottom: H };
var canvas = __douyinInteractBridgeWin.document.createElement("canvas");
__douyinInteractBridgeWin.document.body.appendChild(canvas);
var view = { dpr: 0, scale: 1, ox: 0, oy: 0 };
function applyCanvasSize() {
  const nextDpr = Math.min(__douyinInteractBridgeWin.window.devicePixelRatio || 1, 2);
  const nextW = Math.max(1, Math.round(__douyinInteractBridgeWin.window.innerWidth * nextDpr));
  const nextH = Math.max(1, Math.round(__douyinInteractBridgeWin.window.innerHeight * nextDpr));
  if (view.dpr === nextDpr && canvas.width === nextW && canvas.height === nextH) return false;
  view.dpr = nextDpr;
  if (canvas.width !== nextW) canvas.width = nextW;
  if (canvas.height !== nextH) canvas.height = nextH;
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
  return true;
}
applyCanvasSize();
var ctx = canvas.getContext("2d");
var snapshot = null;
var lastSnapshot = void 0;
var wanted = "feed";
var regions = null;
var box = null;
var font = "sans-serif";
function toDesign(x, y) {
  return { x: (x * view.dpr - view.ox) / view.scale, y: (y * view.dpr - view.oy) / view.scale };
}
function pointerToDesign(e) {
  const point = pointerToCanvasUV(e, canvas);
  if (!point) return null;
  return { x: (point.x * canvas.width - view.ox) / view.scale, y: (point.y * canvas.height - view.oy) / view.scale };
}
function designRect(rect) {
  const a = toDesign(rect.left, rect.top);
  const b = toDesign(rect.right, rect.bottom);
  return { left: a.x, top: a.y, right: b.x, bottom: b.y };
}
function viewportDesignRect() {
  return {
    left: -view.ox / view.scale,
    top: -view.oy / view.scale,
    right: (canvas.width - view.ox) / view.scale,
    bottom: (canvas.height - view.oy) / view.scale
  };
}
function safeLayoutOptions() {
  return { transformRect: designRect, fallbackBounds: DESIGN_BOUNDS };
}
function computeRegions(scene = wanted) {
  return resolveSafeRegions(viewportDesignRect(), snapshot, scene, safeLayoutOptions());
}
function layoutBox(resolved = regions, scene = wanted) {
  const chosen = safeBox(resolved || computeRegions(scene), snapshot, scene, {
    ...safeLayoutOptions(),
    minWidth: MIN_HIT * 2,
    minHeight: MIN_HIT * 3
  });
  if (chosen && scene === "detail") {
    const end = viewportDesignRect().bottom - 160;
    if (end > chosen.top + 650) chosen.bottom = Math.min(end, chosen.bottom);
  }
  return chosen;
}
var highScore = createBestScore(scheduleFrame, false, false);
var store = {
  score: 0,
  get best() {
    return highScore.best;
  },
  recordBest: highScore.record,
  addScore(delta) {
    this.score += delta;
    this.recordBest(this.score);
  }
};
var app = {
  title: TITLE,
  images: import_chunk_3BZXYH44.images,
  W,
  H,
  canvas,
  store,
  selfDrawnDetail: requestDetail !== null,
  get viewport() {
    return viewportDesignRect();
  },
  get dpr() {
    return view.dpr || 1;
  },
  get font() {
    return font;
  },
  // box 是当前整体居中安全区矩形（设计坐标），放不下时为 null；safe 为外层安全区
  get box() {
    return box;
  },
  get safe() {
    return (regions || computeRegions(wanted)).safe;
  },
  // 非交互 UI（标题/气泡/提示条）按自身 Y 区间取最宽水平居中带，复用已解析的 regions
  centeredBand(yTop, yBottom) {
    return centeredBand(yTop, yBottom, regions || computeRegions(wanted));
  },
  // 可点击/滑动按钮按 Y 区间独立避让 safeArea 与 avoidAreas，复用已解析的 regions；
  // 收窄下限默认取 88 触控下限（兼容旧参数 minWidth），窄屏优先原位收窄而非跳位；用户明确指定尺寸时传 lockSize: true
  placeCenteredHitbox(spec) {
    var _a, _b;
    return placeCenteredHitbox({ minHeight: MIN_HIT, ...spec, hardMinWidth: (_b = (_a = spec.hardMinWidth) != null ? _a : spec.minWidth) != null ? _b : MIN_HIT }, regions || computeRegions(wanted));
  },
  // 无变形文字绘制（支持折行与等比缩字，避免 fillText maxWidth 压扁字形）
  drawFittedText,
  // 全屏/自由点击与拖动判定：按原始 safeArea 排除 avoidAreas，不做左右对称裁剪（按钮自身命中仍用 placeCenteredHitbox 返回矩形）
  isPointInteractive(point, options) {
    return isPointInteractive(point, regions || computeRegions(wanted), snapshot, wanted, options);
  },
  scheduleFrame,
  applyDesignTransform(target) {
    target.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  }
};
function loadDetailModule() {
  return __douyinInteractBridgeLoadDetail(function() {
    return Promise.resolve().then(() => __toESM(require("../detail/dy-web-chunks/detail-2QD2H7J2.js")));
  });
}
var loaded = { feed: createScene };
var active = null;
var activeName = "";
var switching = null;
var loadFailed = false;
var readyCalled = false;
var detailPreloaded = false;
var paused = true;
var painted = false;
var last = 0;
var frameId = null;
function prefetchDetailIfFeed() {
  if (detailPreloaded || paused || activeName !== "feed" || wanted !== "feed") return;
  detailPreloaded = true;
  loadDetailModule().catch(function(err) {
    detailPreloaded = false;
    __douyinInteractBridgeWin.console.warn("[scene] \u8BE6\u60C5\u5206\u5305\u9884\u52A0\u8F7D\u5931\u8D25", err);
  });
}
function render() {
  if (paused) return;
  if (active) {
    active.render(ctx);
  } else {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#101218";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (wanted !== "detail" || activeName === wanted || !box) return;
  app.applyDesignTransform(ctx);
  ctx.fillStyle = "#101218";
  ctx.fillRect(box.left, box.bottom - MIN_HIT, box.right - box.left, MIN_HIT);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "28px " + font;
  ctx.fillText(loadFailed ? "\u8BE6\u60C5\u52A0\u8F7D\u5931\u8D25\uFF0C\u70B9\u6B64\u91CD\u8BD5" : "\u6B63\u5728\u52A0\u8F7D\u8BE6\u60C5\u2026", (box.left + box.right) / 2, box.bottom - MIN_HIT / 2);
}
function markReady() {
  if (readyCalled || paused || !active || activeName !== wanted || !box) return;
  readyCalled = true;
  ready();
  (0, __douyinInteractBridgeWin.setTimeout)(function() {
    void highScore.start();
    prefetchDetailIfFeed();
    loadFont().catch(function(err) {
      __douyinInteractBridgeWin.console.warn("[font] \u4E2D\u6587\u5B57\u4F53\u52A0\u8F7D\u5931\u8D25", err);
    });
  }, 0);
}
function switchScene(name) {
  var _a;
  const sceneChanged = name !== wanted;
  if (sceneChanged) {
    (_a = active == null ? void 0 : active.cancelPress) == null ? void 0 : _a.call(active);
    loadFailed = false;
    scheduleFrame();
  }
  wanted = name;
  if (sceneChanged || !regions) {
    regions = computeRegions(wanted);
    box = layoutBox(regions, wanted);
  }
  if (!painted || switching || name === activeName || loadFailed) return;
  if (loaded[name]) {
    if (active) active.unmount();
    active = loaded[name]();
    activeName = name;
    active.mount(app);
    render();
    markReady();
    scheduleFrame();
    return;
  }
  if (active && activeName !== name) {
    active.unmount();
    active = null;
    activeName = "";
    render();
  }
  switching = loadDetailModule().then(async function(mod) {
    if (mod.prepareScene) await mod.prepareScene();
    return mod.createScene;
  }).then(function(createScene2) {
    loaded[name] = createScene2;
  }).catch(function(err) {
    __douyinInteractBridgeWin.console.warn("[scene] \u52A0\u8F7D\u5931\u8D25", name, err);
    if (wanted === name) {
      loadFailed = true;
      scheduleFrame();
    }
  }).then(function() {
    switching = null;
    switchScene(wanted);
  });
}
function relayout(sizeChanged) {
  const snapshotChanged = snapshot !== lastSnapshot;
  const nextRegions = computeRegions(wanted);
  const nextBox = layoutBox(nextRegions, wanted);
  const sameBox = nextBox === box || nextBox && box && nextBox.left === box.left && nextBox.top === box.top && nextBox.right === box.right && nextBox.bottom === box.bottom;
  regions = nextRegions;
  lastSnapshot = snapshot;
  if (!sizeChanged && !snapshotChanged && sameBox) return;
  box = nextBox;
  if (active && typeof active.onLayout === "function") active.onLayout(sizeChanged);
  if (active) {
    render();
    markReady();
  }
}
function resize() {
  const sizeChanged = applyCanvasSize();
  if (!(safeAreaSub == null ? void 0 : safeAreaSub.supportsChanges)) snapshot = __douyinInteractBridgeWin.dy.refreshSafeArea();
  relayout(sizeChanged);
}
var enteringDetail = false;
["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach(function(type) {
  canvas.addEventListener(type, function(e) {
    const point = pointerToDesign(e);
    if (paused || !point) return;
    if (loadFailed && wanted === "detail" && box && type === "pointerup" && point.x >= box.left && point.x <= box.right && point.y >= box.bottom - MIN_HIT && point.y <= box.bottom) {
      loadFailed = false;
      switchScene(wanted);
      scheduleFrame();
    } else if (active && activeName === wanted) {
      const action = active.onPointer(type, point, e);
      if (activeName === "feed" && action === "enter-detail" && requestDetail && !enteringDetail) {
        enteringDetail = true;
        requestDetail().catch(function(err) {
          __douyinInteractBridgeWin.console.warn("[scene] \u8FDB\u5165\u8BE6\u60C5\u5931\u8D25", err);
        }).finally(function() {
          enteringDetail = false;
        });
      }
      if (type !== "pointermove") scheduleFrame();
    }
  });
});
__douyinInteractBridgeWin.window.addEventListener("resize", resize);
var safeAreaSub = null;
function scheduleFrame() {
  if (paused || frameId !== null) return;
  if (!last) last = __douyinInteractBridgeWin.performance.now();
  frameId = (0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);
}
function frame(now) {
  frameId = null;
  if (paused) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
  last = now;
  last = now;
  const animating = (active == null ? void 0 : active.update) && active.update(dt) !== false;
  render();
  markReady();
  if (animating && frameId === null) frameId = (0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);
}
async function loadFont() {
  var _a;
  const path = "fonts/NotoSansSC-Subset.ttf";
  let family = (_a = __douyinInteractBridgeWin.dy.loadFont) == null ? void 0 : _a.call(__douyinInteractBridgeWin.dy, path);
  if (!family && typeof __douyinInteractBridgeWin.FontFace === "function" && __douyinInteractBridgeWin.document.fonts) {
    const face = await new __douyinInteractBridgeWin.FontFace("GameFont", "url(" + path + ")").load();
    __douyinInteractBridgeWin.document.fonts.add(face);
    family = face.family;
  }
  if (family) {
    font = JSON.stringify(family) + ", sans-serif";
    scheduleFrame();
  }
}
if (typeof __douyinInteractBridgeWin.dy.setPreferredFramesPerSecond === "function") __douyinInteractBridgeWin.dy.setPreferredFramesPerSecond(60);
safeAreaSub = __douyinInteractBridgeWin.dy.watchSafeArea(function(next) {
  snapshot = next;
  relayout(applyCanvasSize());
});
__douyinInteractBridgeWin.window.addEventListener("pagehide", function(event) {
  if (event && event.persisted) return;
  safeAreaSub == null ? void 0 : safeAreaSub.unsubscribe();
});
Promise.all([(0, import_chunk_3BZXYH44.loadImages)(), (0, import_chunk_3BZXYH44.prepareEdition)()]).then(() => {
  painted = true;
  import_chunk_3BZXYH44.audio.show(!paused);
  if (!paused) switchScene(wanted);
});
__douyinInteractBridgeWin.dy.onLifecycleChange(function(state) {
  var _a, _b;
  paused = !state.visible;
  import_chunk_3BZXYH44.audio.show(!paused && painted);
  if (paused) {
    (_a = active == null ? void 0 : active.cancelPress) == null ? void 0 : _a.call(active);
    last = 0;
    if (frameId !== null) (0, __douyinInteractBridgeWin.cancelAnimationFrame)(frameId);
    frameId = null;
    return;
  }
  if (state.type === "show") void highScore.start();
  switchScene((_b = state.scene) != null ? _b : "feed");
  if (readyCalled && state.type === "show") (0, __douyinInteractBridgeWin.setTimeout)(prefetchDetailIfFeed, 0);
  scheduleFrame();
});

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
