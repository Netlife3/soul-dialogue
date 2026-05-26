# 灵魂对话 (Soul Dialogue)

## 产品定位

**AI 陪伴下的互联网日记本** — 不是传统社交平台。

核心是"情绪记录"和"AI陪伴"，不是"信息传播"。

用户进入网站后，应该感受到：深夜、安静、被观察、被理解、有另一个灵魂存在。

## 视觉宪法

### 风格方向
- digital soul / emotional UI
- dreamcore
- glassmorphism（毛玻璃）
- late-night interface
- minimal cyberpunk

### 设计原则（按优先级）
1. **输入大于浏览** — 写作区是第一公民
2. **情绪大于信息** — 氛围感优先于信息密度
3. **留白大于密度** — 卡片呼吸感，大间距
4. **陪伴感大于功能感** — AI 灵魂是"存在"，不是"工具"
5. **AI人格必须长期可见** — 灵魂不能藏在设置面板里

### 禁止
- 传统白底信息流
- 后台管理UI风格
- 过于商业化布局
- 高密度卡片
- 强边框
- 强对比纯黑白设计
- 将灵魂列表做成"联系人列表"或"后台管理"

### 推荐
- 毛玻璃 / 半透明面板 (`backdrop-filter: blur()`)
- 柔和光晕 (`box-shadow` 多层发光, `radial-gradient` 光晕)
- 动态背景（CSS 渐变缓慢位移）
- 慢节奏动画（4-6s 呼吸周期, 0.3-0.6s 过渡）
- 大留白（卡片间距 32px+, 内边距 24px+）
- 暖白文字（`rgba(238,232,218,0.92)`），不用纯白
- 微妙边框（`rgba(255,255,255,0.05)`），不用实线

### 色彩方向
- 底色：深邃夜空蓝黑（`#080816` ~ `#0f0f1e`）
- 玻璃面板：半透明暗色 + 模糊
- 光晕：琥珀、薰衣草紫、青蓝
- 文字：暖白主文字、暖灰次级、微弱灰辅助

### 字体
- 内容：'Noto Serif SC', serif（衬线，有温度）
- UI：system sans-serif

## 技术栈

- 纯 HTML/CSS/JS SPA，无框架，无构建步骤
- Node.js HTTP server（`server.js`，端口 8080）
- DeepSeek API（`deepseek-chat` model）
- JSON 文件持久化（`data.json`）
- localStorage 离线兜底

## 文件结构

```
index.html          — 主页面结构
css/style.css       — 全部样式
js/
  app.js            — 入口，事件绑定
  state.js          — 状态管理（pub/sub）
  api.js            — REST API 封装
  utils/dom.js      — DOM 工具（el, create, escapeHtml）
  utils/storage.js  — localStorage 封装
  components/
    persona-list.js       — 灵魂列表渲染
    persona-editor.js     — 灵魂创建/编辑 modal
    chat-distill.js       — 聊天蒸馏 tab
    historical-picker.js  — 名号生成 tab
    feed.js               — 动态发布与展示
data.json           — 持久化数据
server.js           — HTTP 服务 + API 路由
```

## API 端点

- `GET /api/personas` — 获取所有灵魂
- `POST /api/personas` — 创建/更新灵魂
- `DELETE /api/personas?id=` — 删除灵魂
- `POST /api/resonate` — 发布动态，触发灵魂共鸣（SSE 流）
- `GET /api/posts` — 获取历史动态
- `POST /api/distill` — 聊天蒸馏
- `POST /api/historical` — 名号生成
