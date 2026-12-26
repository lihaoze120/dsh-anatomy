# Anatomy 工坊

> GitHub：<https://github.com/lihaoze120/dsh-anatomy> · MIT

把原理做成一台能亲手摆弄的机器。Anatomy 工坊把上游 [Anatomy](https://github.com/wheresryan22/anatomy) 的交互式等轴测剖视图方法带进 DeepSeek Harness：代理可以按需学会它，你也可以在 DSH 里直接打开、操作和收藏作品。

## 安装

需要 DeepSeek Harness Desktop（本仓库面向 `engines.dsh` `^0.3.0-rc.5` 编写）与 Node.js ≥ 20.10 用于开发/测试。

1. 克隆本仓库到本地任意目录。
2. 在 DSH Desktop 的插件管理里把该目录安装/启用为本地 bundle；当前 profile 的已验证接线是 `package.json` 中的 `"@local/dsh-anatomy": "link:<仓库路径>"`，bundle 自带 `cordis.patch.yml`。
3. 重载插件或刷新 DSH 页面，侧边栏出现 **Anatomy 工坊**，技能目录出现 `anatomy`，代理工具出现 `anatomy_publish`。

运行时没有 npm 依赖，不需要 `npm install`；开发检查运行 `npm test`（Node ≥ 20.10）。本包名保留为本地 bundle 名 `@local/dsh-anatomy`，`private: true`，不作为 npm 公共包发布姿势依赖。

## 你会得到什么

- **一项代理技能 `anatomy`**：包含上游完整的绘图工具库、长文档、8 个示例项目、几何审计和截图检查脚本；通过 DSH 的技能机制按需加载，不把长说明塞进每轮对话。
- **一座内置展廊**：拨盘指示器、桌面电脑、街机柜、猛禽发动机试车台、水波槽、转动的密码盘，共 6 件可直接运行的交互作品，各带浅色与深色版。
- **一个个人作品库**：把聊天里完成并验证过的独立 HTML 发布进「我的作品」，以后随时回来操作、切换明暗版、重置或导出。
- **一个原生界面**：点击侧边栏的 **Anatomy 工坊** 图标打开主面板。它使用 DSH 的主题、语言、键盘焦点与布局，不是另一个网页。

## 怎么用

### 看和玩

1. 点侧边栏里的 **Anatomy 工坊** 图标，默认进入「内置展廊」。
2. 点任意作品卡片打开大画面。作品是独立的可交互页面：悬停、拖动、点击或按键的方式因作品而异；**先点一下画面**让它获得指针与键盘焦点。
3. 画面上方可以切换浅色/深色版、**重置**、**导出 HTML**。点「复制创作提示词」会复制一段可直接改写的需求。
4. 搜索框按标题和说明过滤；点「刷新」重新读取作品库。

### 在对话里创作并收藏

对 DSH 说：

> 用 Anatomy 做一个解释 TCP 三次握手的交互式等轴测图，做好后放进我的作品库。

代理会加载 `anatomy` 技能，在会话工作区里建立项目、制作并验证独立 HTML。完成后它会调用 `anatomy_publish` 把成品复制进个人作品库。回到 **Anatomy 工坊 → 我的作品**，点一下「刷新」就能看到并直接操作它。

`anatomy_publish` 的参数：

| 参数 | 含义 |
|---|---|
| `title` | 展廊卡片标题，必填，最多 120 个字符。 |
| `summary` | 可选的一两句说明，最多 500 个字符。 |
| `id` | 可选的稳定 ID：小写字母、数字、连字符，最多 48 个字符；省略时自动生成。 |
| `lightPath` / `darkPath` | 浅色/深色独立 HTML 的路径，至少提供一个。路径相对当前会话工作区，或位于其中的绝对路径。 |
| `replace` | 默认 `false`；同 ID 已存在会报冲突。明确传 `true` 才整体替换旧作品的主题集合，不保留历史。 |

只接受**当前会话工作区内、非符号链接的普通 HTML 文件**。典型上限为 16 MiB/主题。HTML 必须是完整文档，并把脚本、样式、字体与图像内嵌；明显依赖外部脚本、样式表、图片、带 `src` 的 iframe 或本地服务器的页面会在入馆前被拒绝。允许无 `src` 的自包含内嵌框（例如 Anatomy Viewer 用 `srcdoc` 装载自身机械图并通过 `postMessage` 桥接交互）。静态检查只是早期提示，真正的隔离在预览时生效。

### 内置展廊的 6 件作品

| 作品 | 类型 | 可以看什么 |
|---|---|---|
| 拨盘指示器 | SVG | 滑架经过三个不同高度的量块，测杆、指针和读数同步变化。 |
| 桌面电脑 | SVG | 用键盘在 1984 年风格的桌面电脑上打字；关机时显像管画面收束。 |
| 街机柜 | SVG | 投币沿币道滚落，触发开关，让主板和显像管醒来。 |
| 猛禽发动机试车台 | SVG + WebGL | 悬停拆开 11 个组件，用同一台等轴测相机渲染尾焰、激波、水花和蒸汽。 |
| 水波槽 | SVG + WebGL | 两个振源叠出干涉图样，改变频率观察波峰和纸面焦散。 |
| 转动的密码盘 | 3D（beta） | 拖动密码盘，看机器人手与指尖灯一起作三维重投影和重着色。 |

上游另外两件 React 源码示例（测试台、点滴板）完整保留在技能资料里供代理参考，它们需要宿主 React 项目，所以不作为独立展廊卡片。

## 数据放在哪里

作品库默认是 DSH 用户数据下的 `anatomy-library`（Windows desktop 通常为 `%USERPROFILE%\.dsh\anatomy-library`）。每件作品一个目录：

```text
anatomy-library/
  my-clock/
    work.json        # 标题、说明、时间、可用主题
    light.html       # 可选
    dark.html        # 可选
```

HTML 原样保存，导出就是字节不变的下载。若某个条目的元数据损坏或路径可疑，只跳过并报告那一条，不会让整座图库打不开。第一版没有删除/重命名界面，可以直接管理这些文件夹；重新发布同一 ID 会整体替换主题集合。

加载本插件的行可接受两个可选配置：`libraryDir`（绝对路径，更换作品库位置）和 `maxHtmlBytes`（256 KiB–64 MiB，默认 16 MiB）。不配置时使用上面的默认值。

## 安全与边界

- **发布不执行作品。** `anatomy_publish` 只读取、静态检查并复制当前工作区里的文件。
- **预览是沙箱里的艺术品。** 预览 iframe 只开放 `allow-scripts`，不开放同源、表单、弹窗、下载或顶层导航。注入的内容安全策略禁止外部连接、外部页面/对象嵌入与表单提交；只允许内联/数据/Blob 形式的脚本、样式与图片，以及 Blob Worker。作品能运行 WebGL 和自身交互，但读不到 DSH 页面 DOM、Cookie、登录态或本地只读接口。Anatomy Viewer 自身可通过无 src 的内嵌槽和 `postMessage` 桥接子页；导出的是未注入策略的原始 HTML。
- **不联网、不新增模型调用。** 插件没有遥测、账号、API 密钥或第三方请求。内置作品的画面和提示词来自上游；画廊说明与界面文案是中英文内置的。
- **质量取决于代理。** 技能不是一键生成器。Anatomy 的完整流程很慢，会做部件清单、几何审计与截图检查；简单的提示不保证得到和上游手工示例同等质量的图。插件不会在后台偷偷调用模型生成。
- **只支持独立 HTML。** React/Next.js 组件、多文件依赖项目、需要本地服务器的应用不能作为作品发布；可以先用技能把它们构建成一个自包含 HTML。
- **当前为 v0.6.0。** 没有浏览器内编辑器、可视化配置生成、版本历史、评论、云同步或社区发布按钮。内置作品画面保留上游的英文提示与设计，不翻译、不重绘。

## 机构优先、机械解剖与对话内预览（v0.6.0）

面向机器、流体、热、机构、电路等所有新的交互结构，技能包新增 `skill/anatomy/workshop/`：

- `STRUCTURE.md`：先写结构契约、再做几何；真实接触/导向、真实液位、运动绑定、五道证据门与发布门槛。
- `contract.mjs` 与 `scripts/check-contract.mjs`：校验参数来源、部件父子关系、端口连接、状态、控件、状态→视觉绑定、简化声明和验证门；悬空引用、无依据绑定和空边界会被拒绝。
- `primitives/`：`liquidCylinder` 连续真实液柱、`liquidFrames` 静态兜底、`gaugeScale` 刻度/标签/指针同源、`flowPipe` 有端口流向、`revoluteTransform`/`stateTranslation` 姿态助手。
- `physics.mjs` + `vendor/planck.min.js`（planck.js 1.5.1，MIT）：视角平面内的刚体、转动/滑动关节、限位、电机/压力力、固定 120Hz 步长与插值。契约 `physics` 段要求动态刚体 id 对应部件，声明关节/执行器；机械部件缺物理 body 会被拒绝。
- `ANATOMY-UI.md`：机械解剖类作品的界面与交互规范——真实 SVG `data-ana` 分组、大图白画布+窄侧栏、真正沿用几何的连续爆炸与系统分组、悬停只保留一个淡灰引线名称、点击解释放在所选结构旁并避让、iframe 坐标换算、单文件 `srcdoc` 封装和浏览器验收清单。
- `primitives/anatomy-view.mjs`：从 ESPRESSO LAB 实战提炼的纯函数——`explodeEase`、`viewBoxFor`、`unionRects`、`boundaryPoint`、`overlapArea`、`placeBesidePart`、`leaderEnd`、`embedJsonForHtml`、`indexLabelText`、`focusClasses`、`partProgress`。
- `tests/workshop.test.mjs`、`tests/physics.test.mjs`、`tests/anatomy-view.test.mjs`、`tests/anatomy-viewer-kit.test.mjs`：契约正反例、CLI、连续液位、仪表、关节约束、导轨、固定步长确定性、“没接关节会掉、坐实不漂移”，爆炸 ease、标注避让、多组矩形合并、单文件 JSON 转义、经验文档存在性，以及 Starter Kit 的通用性、临时目录构建、阀门示例与 ESPRESSO LAB dogfood 结构校验。
- **`anatomy-viewer/` Starter Kit**：固定极简白画布查看器（悬停隔离、淡灰引线、旁置解释避让、连续爆炸、系统分组、可选演示桥接、单文件内嵌）与通用 `build.mjs`；新项目只写机械绘制生成器 + `parts.js` + `anatomy.config.mjs`。附 `check.mjs` 自动浏览器验收：把成品单独复制到空目录，检查初始/悬停/点击/空白清除/100% 爆炸标签数、说明与零件矩形不重叠、可选演示启停、390px 溢出和 console。返回码非零即失败。
- **`anatomy-viewer/examples/spring-check-valve/`**：第二个不同机械结构的完整示例（7 个真实 SVG 分组、3 系统、4 步流程、无演示）。与 ESPRESSO LAB 同用一份查看器：阀门的 10/10 检查和咖啡机的 12/12 检查均通过；前者验证 `demo:false` 路径，后者验证保留的外部按钮桥接。
- **ESPRESSO LAB 已 dogfood 迁移**：其 `build.mjs` 调用 `buildAnatomyViewer`，项目内只保留 `machine/`、`src/parts.js`、`anatomy.config.mjs`，不再复制查看器 CSS/JS；README 给出了配置与数据契约。
- **`anatomy_publish` 对话内交互预览（v0.6.0）**：Host 工具输出新增 `presentationMeta: { kind: 'anatomy-published', id, title, summary, variants, theme }`；客户端注册 `tool.call.toolview` 的 `anatomy_publish` 视图。发布成功后，工具卡片从本地认证文档路由读取已发布 HTML，在只含 `allow-scripts` 的沙箱里显示约 820px 宽的交互缩略图，支持重置、全屏、Esc 关闭；不启用同源、表单、弹窗或顶层导航。预览缩放 1400×920 的完整页面并仍可真实悬停/点击/拖动；全屏改用响应式 iframe。旧版无预览元数据的记录显示简短说明。
- **不透明沙箱兼容桥**：Anatomy Viewer 的机械子 iframe 在 `sandbox="allow-scripts"` 外层中不能直接访问 `contentDocument`；Starter Kit 现自动在内嵌机械页注入 `embed-bridge.js`，通过 `postMessage` 传递 hover/select/clear、focus class、连续爆炸/相机 viewBox、布局矩形、demo 控件点击与状态。独立打开时仍走原有直接模式；`window.__ANATOMY_FORCE_REMOTE__` 可用于强制验证桥接路径。
- **静态发布规则修正**：允许**无 `src` 的自包含 iframe 槽**（Starter Kit 用于装载自己的 `srcdoc` 子页），仍拒绝带 `src` 的 iframe、frame、object、embed、外部脚本/样式/图片和网络连接；预览 CSP 持续 `default-src 'none'; connect-src 'none'`。

技能正文要求所有新机构图先读 `workshop/STRUCTURE.md` 并过门禁；当目标是机械解剖、拆解与零件学习时还要读 `workshop/ANATOMY-UI.md`，不要反过来把解剖图扩成实验仪表盘。`anatomy_publish` 的发布动作本身仍只校验文件，不替代模型与视觉验收。

## 开发与验证

需要 Node.js ≥ 20.10；运行时零 npm 依赖。浏览器截图/检查脚本需要 Chrome 或 Chromium；在 Windows 上也会自动寻找 Edge，`CHROME_PATH` 仍可显式指定。

```powershell
npm run build   # 把 lib/sandbox.js 注入 src/client.js，生成 client.js
npm test        # 发布库、只读接口、技能/工具注册、沙箱策略与前端模块结构
```

目录：

- `index.js`：Host 入口，注册 `anatomy` 技能、`anatomy_publish` 与需登录认证的只读路由。
- `client.js`：构建产物；浏览器模块加载器格式，只从浏览器模块表取 React。
- `lib/library.js`：作品校验、文件型作品库与原子发布。
- `lib/catalog.js`：内置目录、只读 HTTP 处理。
- `lib/sandbox.js`：预览的内容安全策略与文档包装。
- `src/client.js`：原生界面的可读源码；`scripts/build-client.mjs` 生成 `client.js`。
- `skill/anatomy/workshop/`：机构优先的契约、基础件与验证规范。
- `skill/anatomy/`：上游资料与 `DSH-PATCHES.md`。
- `assets/previews/`：由 6 件上游作品的浅/深色版本真实截取的 12 张缩略图。

实现设计见 [设计稿](docs/superpowers/specs/2026-12-26-anatomy-workshop-design.md)，步骤见 [实施计划](docs/superpowers/plans/2026-12-26-anatomy-workshop-plan.md)。

实际验证范围、浏览器组件/隔离证据、已知未覆盖项与修复记录见 [验证记录](docs/VERIFICATION.md)。

## 许可与归属

本插件的集成代码采用 MIT 许可。上游 Anatomy 由 Ryan（@wheresryan22）创作，采用 MIT 许可；原始许可、来源与改动清单见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。内置预览是上游示例的截图，不是图库或 AI 生成的替代品。
