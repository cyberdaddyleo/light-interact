(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../../dy-web-env.js").env;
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

// detail-3NBP5ZI7.js
var detail_3NBP5ZI7_exports = {};
__export(detail_3NBP5ZI7_exports, {
  createScene: () => createScene,
  draw: () => draw
});
module.exports = __toCommonJS(detail_3NBP5ZI7_exports);
var import_chunk_L2JFDUDK = require("../../dy-web-chunks/chunk-L2JFDUDK.js");
function draw(u) {
  (0, import_chunk_L2JFDUDK.paint)(u, false);
}
function createScene() {
  return (0, import_chunk_L2JFDUDK.stage)(draw, import_chunk_L2JFDUDK.audio);
}

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
