# 第三方组件

此目录收录随作品使用的第三方组件信息。

| 组件 | 用途 | 本地文件 |
|---|---|---|
| Three.js 0.179.1 | 加载 GLB 手办、骨架与动画数据 | [Three-MIT.txt](Three-MIT.txt) |
| Noto Sans SC | 工作台内置的静态字库及单款导出所需的字体子集 | [OFL-NotoSansSC.txt](OFL-NotoSansSC.txt) |
| 抖音互动内容 SDK 和小站打包工具生成的适配文件 | 单款小站的推荐流、详情页与运行接口 | [SDK](../src/native/douyin-interact-bridge-sdk.js) · [版本示例](../native-cache/link/dy-build-meta.json) |

工作台和作品包会保留所用的字体许可。手办馆的 HTML 内包含 Three.js 的许可文本。小站 CLI 可执行程序与平台登录信息均未放入本项目。

构建工具通过 npm 安装 esbuild 和 fflate，版本与依赖来源见 [package-lock.json](../package-lock.json)。构建不使用远程脚本或字体。
