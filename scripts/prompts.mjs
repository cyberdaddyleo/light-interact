import {promptTypes,makePrompt} from '../src/studio/prompt-data.js';
import {save} from './shared.mjs';

const intro = [
  '# 五类通用提示词',
  '挑一个分类，复制整段提示词，修改开头的主题、目标用户、视觉风格和玩法要求，交给能编写网页的 AI 助手。若要边填写边预览，请[下载离线创作包](https://github.com/cyberdaddyleo/light-interact/releases/latest/download/light-interact-studio.zip)，在作品库里搜索“提示词”。',
  '将生成的网页保存为 `index.html` 后用浏览器打开。可用性取决于实际生成结果，请逐项试玩。这个网页不能直接当作工作台草稿或小站上传包。',
  promptTypes.map(({name})=>'['+name+'](#'+name+')').join('　')
];
const sections = promptTypes.map(({name,tagline},i) =>
  ['## '+name,tagline+'。','```text\n'+makePrompt(i)+'\n```'].join('\n\n'));
save('docs/通用提示词.md', [...intro,...sections].join('\n\n')+'\n');
