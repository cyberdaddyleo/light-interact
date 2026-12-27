<p align="center">
  <img src="branding/robot.png" width="112" alt="戴着圆眼镜、抱着蓝色电脑写代码的赛博老爸">
</p>

<h1 align="center">赛博老爸®轻互动工作台</h1>
<p align="center">开发者 <strong>@赛博老爸</strong>　·　商用许可授权 <a href="mailto:cyberdaddyleo@outlook.com">cyberdaddyleo@outlook.com</a></p>

<p align="center">
  <a href="https://github.com/cyberdaddyleo/light-interact/releases/latest/download/light-interact-studio.zip"><strong>下载离线创作包</strong></a>　·
  <a href="https://github.com/cyberdaddyleo/light-interact/releases/latest/download/light-interact-assets.zip">下载独立素材包</a>　·
  <a href="docs/通用提示词.md">复制五类通用提示词</a>　·
  <a href="docs/作品目录.md">浏览 30 款作品</a>　·
  <a href="LICENSE">使用许可</a>
</p>

**Light Interact** 是一个可以离线运行的轻互动创作工作台。试玩猫猫连连看，给小猫换张名片，或把一套双人默契题改成自己的露营挑战。改文字、配图、音乐和首屏布局都可以在浏览器里完成，无需写代码。

| 娱乐互动 · 4 | 实用工具 · 4 | 知识教育 · 4 | 互动影视 · 4 | 社交测试 · 14 |
|:---:|:---:|:---:|:---:|:---:|
| [![午后猫咪茶会](examples/link.jpg)](works/link) | [![海边野餐账单](examples/trip.jpg)](works/trip) | [![披萨等分挑战](examples/fraction.jpg)](works/fraction) | [![雨夜失物招领](examples/train.jpg)](works/train) | [![露营默契挑战](examples/duo.jpg)](works/duo) |
| 午后猫咪茶会 | 海边野餐账单 | 披萨等分挑战 | 雨夜失物招领 | 露营默契挑战 |

这五款改编示例都能在「我的草稿 → 改编示例」中打开。全部作品见[分类目录](docs/作品目录.md)。

## 第一次使用

1. 下载 [light-interact-studio.zip](https://github.com/cyberdaddyleo/light-interact/releases/latest/download/light-interact-studio.zip)（约 102 MB），完整解压到电脑。
2. 用新版 Chrome 或 Edge 打开 **赛博老爸®轻互动工作台.html**。首次载入需要稍等。图片、17 首配乐、18 个音效、字体和 13 个三维手办都已内嵌。
3. 在「社交测试」点开「我们有多默契」，试玩后点「改这款」。在「题目」把第一题改成「周六去露营，几点出发？」，再改三个选项。
4. 点「应用并试玩」，试完点「返回编辑」。在「结果」中改结局文案，或在「首屏设计」中拖动图层。移动按钮后请同步检查点击热区。
5. 点「保存草稿」下载 JSON，然后点「导出作品」。换电脑时，从「我的草稿 → 导入 JSON 草稿」恢复。浏览器清理数据后，本机草稿可能丢失。

> **只想试玩和改稿，下载离线创作包即可。** GitHub 的 Code → Download ZIP 是项目源码，需自行构建。聊天软件、网盘或压缩包中的文件预览可能无法运行网页脚本。

## 用通用提示词做一款新作品

在「全部」或某个分类中，**第一款作品上方的彩色横条**就是该类通用提示词。也可以搜索“提示词”，一次查看全部五份。想直接复制，打开[五类通用提示词](docs/通用提示词.md)。

1. 例如点「社交测试通用提示词」，将主题改成“和老同学一起逛夜市，默契有几分”。示例中旅行角色的计分规则会自动换成通用要求。
2. 写上目标用户、画面风格和你的玩法。例如在「题目与计分」里填“两人轮流答六道夜市选择题，按相同答案的比例计算默契度，最后生成一张夜市搭档卡”。预览随输入实时更新。
3. 点「复制提示词」，粘贴给能编写网页的 AI 助手。若浏览器限制复制，可手动复制选中的文字或「下载 TXT」。离线包的「通用提示词」文件夹也附有五份原始示例。
4. 将 AI 返回的文件保存为 `index.html`，在浏览器里打开并检查交互。如果只返回代码，请把代码块内的完整内容保存为 UTF-8 网页。

工作台离线拼好提示词，本身不调用 AI，也不上传输入内容。提示词编辑只在当前页面保留。AI 返回的独立网页无法直接导入为工作台 JSON 草稿或当作小站上传包。要导出小站包，请从工作台内置作品开始改编。

## 选择导出格式

| 想做的事 | 导出内容 |
|---|---|
| 给朋友直接玩 | 单款离线 HTML |
| 给另一位创作者接着改 | 创作草稿 JSON，对方在工作台里导入 |
| 在小站自行上传 | 小站上传包 ZIP 和竖版封面 JPG |
| 编辑画面 | 首屏原图 PNG 或分层 SVG |
| 继续写代码 | 单款可编辑源码 ZIP |

上传时只选择当前作品导出的「小站上传包」ZIP，另存竖版封面 JPG。请自行登录平台上传，并在手机上检查推荐流、详情页、触控和声音。工作台不会代为发布。

想继续建模或做视觉设计，可以下载[独立素材包](https://github.com/cyberdaddyleo/light-interact/releases/latest/download/light-interact-assets.zip)（约 188 MB），完整解压后打开 `00-打开素材库.html`。其中还包含 16 份 Blender 工程、13 个带动画的 GLB、插画、音频和分层 SVG。

## 使用许可

本项目公开源码，采用[自定义使用许可](LICENSE)。**个人非商业自用免费，商用须事先取得创作者 @赛博老爸 的明确授权。** 个人可以非商业地分享自己改编的单款作品。商用请联系 [cyberdaddyleo@outlook.com](mailto:cyberdaddyleo@outlook.com)，说明内容、用途和发布渠道。第三方组件沿用各自的许可或适用条款，详见[第三方说明](third-party/README.md)。

## 拉取源码与构建

准备好 Git、Node.js 20 或更高版本和 npm，在终端中运行以下命令。

```sh
git clone https://github.com/cyberdaddyleo/light-interact.git
cd light-interact
npm ci
npm run build
npm test
```

双击 `dist/赛博老爸®轻互动工作台.html` 即可使用。首次安装依赖需要网络或已有的 npm 缓存。想直接启动本机预览，也可以在安装好依赖后运行 `npm run dev`，再手动打开 [http://127.0.0.1:60331/](http://127.0.0.1:60331/)。

### 更新已克隆的项目

先备份草稿并保存本地代码改动。在 `light-interact` 目录内运行下列命令。

```sh
git pull --ff-only
npm ci
npm run build
npm test
```

只下载了离线包的用户可从[最新版本](https://github.com/cyberdaddyleo/light-interact/releases/latest)重新下载，导入保存好的 JSON 草稿。

### 开发命令

| 命令 | 用途 |
|---|---|
| `npm run dev` | 生成按需加载的预览版并启动本地服务，默认访问地址为 `http://127.0.0.1:60331/` |
| `npm run preview` | 启动已构建的预览版。修改后重新运行构建并刷新浏览器 |
| `npm run build` | 同时生成本机预览版与可双击的单文件版 |
| `npm test` | 检查已构建网页内的资源、示例草稿、30 款玩法和导出文件 |
| `npm run bundle` | 从源码重新构建并生成带说明、示例、五份 TXT 提示词和第三方许可的离线创作包 |
| `npm run prompts` | 修改提示词后，同步更新 GitHub 上可复制的 Markdown 文档 |
| `npm run repack -- duo` | 修改该作品玩法或原生逻辑后使用，需要另装小站 CLI。详见[开发说明](docs/开发说明.md) |

## 从哪里改

- **品牌**　[名称、署名与联系邮箱](src/studio/identity.json) · [机器人原图与图标](branding) · [关于窗口](src/studio/about.js)
- **作品**　[30 款目录](docs/作品目录.md) · [猫咪关卡](works/link/template.json) · [双人测试题库](works/duo/template.json)
- **编辑器**　[作品库](src/studio/shelf.html) · [表单规则](src/studio/forms.js) · [首屏设计](src/studio/design.js) · [导出逻辑](src/studio/package.js)
- **美术和声音**　[配乐](assets/music) · [音效](assets/sounds) · [插图](assets/images) · [三维手办馆](src/booth)
- **维护**　[构建、测试与重新打包](docs/开发说明.md) · [第三方组件](third-party/README.md)
