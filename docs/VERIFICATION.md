# Anatomy 工坊验证记录

日期：2026-12-26。目标运行环境：DeepSeek Harness 0.3.0-rc.5，Windows desktop profile。

## 已经直接验证

### 安装与运行中的 Host 能力

- `plugin_manager install_bundle` 返回 `application: applied`、`enabled: true`、`warnings: []`。
- 安装后，DSH 的可用技能目录出现 **anatomy**；通过 `skill` 工具实际加载，资源根解析为 `<repo>\skill\anatomy`，正文包含 DSH 适配与 `anatomy_publish` 指引。
- 运行时会话实际出现 **anatomy_publish** 工具。用它发布了一个临时的双主题棘轮验证样机（`anatomy-smoke-ratchet`）：工具成功写入库目录，`work.json`、浅/深 HTML 与源文件 SHA-256 一致。
- 用同一 ID 再次发布且未传 `replace`，工具返回明确冲突，原作品未被覆盖。
- 普通只读 `cordis_inspect` 观测到 `sidebar.panellist` 的 `anatomy` 条目和 `main` 的 `anatomy` 占用者均为 active；重新组合 profile 后仍为 applied。
- 验证后已从真实作品库删除临时样机及工作区测试源码；`anatomy-library` 现在是空目录。截图中的「验证样机」是清理前留下的测试证据，不是随插件交付的示例。

### 自动化测试

`npm test`：18 项，17 通过，0 失败，1 跳过。

| 范围 | 验证 |
|---|---|
| 作品库 | 双主题发布、字节不变、自动 ID、标题/说明校验、同 ID 冲突、显式原子替换、替换前失败保留旧作品、缺失/越界/目录/非 UTF-8/超限/外部依赖拒绝、坏条目隔离、不泄漏任意路径 |
| 独立 HTML 检查 | 六个内置作品共 12 个明暗 HTML 全部通过同样的自包含规则 |
| 只读接口 | 目录、6 个内置与 1 个临时个人作品、原始文档、HEAD、未知作品/版本/目录穿越拒绝、只写方法 405、目录响应不含库绝对路径 |
| 插件注册 | 技能名称/正文/资源根、工具注册/参数/输出/真实发布调用、路由 auth 必填、重复 dispose 幂等 |
| 客户端模块 | 包名与注入、真实 React 模块结构、双语词条键完全一致、沙箱策略、槽位注册/卸载、无障碍源码约定 |

跳过的唯一测试是「拒绝符号链接」：当前 Windows 进程没有创建符号链接的权限，测试平台分支明确 skip；不是验证失败。静态路径解析仍会在真实路径阶段拒绝解析到工作区外的符号链接目录。

### 浏览器中的真实客户端组件

由于 Computer Use 对 DSH 窗口的授权请求超时，**没有直接截取运行中 DSH 窗口**。替代地，用已安装的 `client.js` 真实构建产物，挂载到无头 Microsoft Edge（Chromium）中的真实 React 19.3.1，并用真实 Host 请求处理函数与真实作品库提供数据。页面外壳使用 DSH 同名主题变量与近似取值，仅用于组件行为与布局检查，不等同于 DSH 完整外壳的像素验收。

实际通过的断言见 [浏览器 QA 机器结果](verification/browser-qa-results.json)：

- 浅/深主题目录各显示 6 张内置卡片，使用对应主题的真实预览图；浅色和深色均无文档横向溢出。
- 搜索「水波」只剩「水波槽」。
- 打开「拨盘指示器」：标题正确；iframe `sandbox="allow-scripts"`；`srcdoc` 含内容安全策略；浅/深主题切换进入上游对应主题 (dark palette `#131313`)。
- 重置创建了新的 iframe、旧 iframe 已脱离 DOM、状态提示「已重置，从头再玩一次」。
- 导出产生 `拨盘指示器-dark.html`，下载字节与上游原始 dark HTML 完全相同。
- 详情提示词写入被控制为返回成功的剪贴板测试桩，按钮显示「已复制」，内容含参考作品标题与 `anatomy_publish`。
- 「我的作品」显示真实发布读取到的 1 个个人作品，使用文字封面，不伪装截图；宿主深色主题下默认加载其深色版。
- 沙箱 iframe 有独立上下文 `origin === "null"`。用调试协议向这个沙箱内真实作品点击「推进一格」，读数从 `齿位 00 / 12 · 0°` 变为 `齿位 01 / 12 · 30°`；点击「抬起棘爪」后状态与按钮文字同步变化。这验证了预览不是静态截图。
- 390 CSS px 宽：一列卡片、顶部纵排、详情预览宽度 362px、文档宽度 390px，无横向溢出。
- 英文界面标题、标签、首张卡片和按钮文案正确。
- 浏览器 `console.error`、`console.warn`、未捕获异常与注入的全局错误列表均为空。
- 无障碍修复后：打开详情把 `.an-root.scrollTop` 置 0 并聚焦详情标题；返回后恢复先前滚动位置并把焦点还给同名卡片；标签容器为 group，两个按钮用 `aria-pressed`；卡片以可解析的 `aria-labelledby` / `aria-describedby` 关联标题、摘要与徽标。

### 预览隔离与官方作品兼容

- 对六个内置作品全部 12 个页面注入同款 CSP 后用无头 Chromium 逐页截图，全部 `console: clean`，没有失效的内置作品。
- 独立 iframe 探针（真正的 `sandbox="allow-scripts"`、opaque origin）：`origin === "null"`、读取 `window.parent.document` 得到 `SecurityError`、`fetch("https://example.com/anatomy-probe")` 被拒（`TypeError`）；沙箱内的拨盘指示器仍正常渲染。
- 上游归档 ZIP 与随包 `skill/anatomy` 逐文件 SHA-256 比较：139 个文件完全相同，4 个文件为已记录的最小适配（`SKILL.md`、`capture.mjs`、`drive.mjs`、`turn-check.mjs`），无缺失；新增 `DSH-PATCHES.md` 说明改动。
- `npm pack --dry-run` 清单含 176 个文件，打包约 3.96 MB、解包约 13.51 MB，关键运行时文件、12 张预览、上游示例与许可均在。

## 验证发现并已修复

1. **详情被条件分支挡住**：最初进入作品详情只剩标题。真实 Chromium 运行时发现后，改为选中时渲染详情 body；重跑后详情、预览、重置、导出全部通过。
2. **视觉反馈重复**：详情同时显示两个相同提示词按钮，且卡片底栏重复作品类型。已去掉详情顶部重复按钮；卡片底栏显示可用主题或更新时间。
3. **桌面预览偏矮**：拨盘指示器的图注被截断。提高桌面舞台高度后，整张图、图例和说明都在画面内。
4. **UX 审阅的无障碍两项 Major**：已补滚动/焦点管理与标题聚焦、返回恢复；标签页改用普通按钮 + `aria-pressed`，不再声明未实现的 tabs。并采纳卡片可读名称与英文错误本地化、空态按钮专用文案两项 Minor。修复有新的浏览器断言覆盖。
5. **真实面板打开后 HTTP 404（交付后由用户截图发现）**：路由原先注册为前缀 `/anatomy/`。DSH 的 prefix 规则只匹配 `p` 与 `p/<anything>`，带尾斜杠的 `p/` 反而匹配不到 `/anatomy/api/catalog`，实际被当成了 `p//...`。已改为 `/anatomy`，回归测试明确断言前缀无尾斜杠且目录路径以 `prefix + "/"` 开头；Host 重载后，同一无凭证探测从 404 变为 401，证明路由现在已命中并被登录认证保护。组件 QA 直接调用处理函数，无法发现这层注册匹配错误，是本次验证的真实盲点。

## 仍未被本次验证覆盖

- **真实 DSH 窗口的视觉与外壳集成**：侧边栏图标的最终位置/原生提示/选中样式、真实 DSH 主题令牌值、语言切换广播、DSH 主区域嵌套滚动，仅通过在线 Slots 注册、实际 React 模块和近似主题的独立浏览器验证；没有取得运行中 DSH 窗口的截图。Computer Use 授权在本次请求中未获批，未绕过该限制。
- **真实 DSH 界面中的认证只读路由**：修复前缀后已确认路由匹配并受登录保护（无凭证返回 401，未返回作品内容）；处理函数与认证选项也有测试。尚未由本助手直接取得带登录 Cookie 的 200 响应或查看用户点击重试后的最终界面，因为 Computer Use 授权未获批。
- **Electron 中真实系统剪贴板**：无头浏览器未授予真实剪贴板写入，界面正确反馈失败；成功路径用测试桩验证了写入文本与按钮反馈。实际 DSH 浏览器上下文的剪贴板权限仍需在真实界面点击确认。
- **触屏与低性能设备上的官方作品手感**：仅验证桌面 1440px 与 390px 布局、内置页面无横向滚动、单件个人作品的沙箱点击与 WebGL 页面可截图；未逐件跑上游完整几何审计、3D 全轨道审计或触屏手势。
- **上游长时间创作流程**：技能加载与实机调用发布已证明，可读工具链与原示例构建/截图也验证过；没有在本会话从零生成一张新的完整 Anatomy 艺术品，因此新作品的创作质量仍取决于真实使用时的模型与耗时。

## v0.2.0：按机构优先思路重做（2026-12-26 后续迭代）

用户验收咖啡机后指出杯口凸起、假液位、杆与圆柱脱节、压力表不可读、交互过少，以及整套制作缺少机构约束。v0.2.0 没有只补丁式修改，而是先增加机制方法层，再重做发布样本：

- 插件新增 `skill/anatomy/workshop/STRUCTURE.md`、`contract.mjs`、`scripts/check-contract.mjs` 与 `primitives/`（真实液位帧、仪表量程、流向管段、转动/位移助手）；插件自动化测试加入 5 项机构工程测试。技能正文把结构契约和五道证据门设为交互结构的前置要求。
- 重做版 `espresso-pressure-and-puck` 位于 `<workspace>\espresso-pressure-and-puck`：`mechanism.contract.json` 校验接受（16 部件、8 绑定、6 门）；纯 `model.mjs` 的 Node 测试 3 项通过；原 v1 项目仅保留作为被否决原型。
- 视觉/几何修正：小凸起删除；透明玻璃杯 + 49 帧真实液柱（包围盒 y 379.4→363.7→343.7，高 31.4→47.1→67.1），咖啡流底端随液面上升；冲煮杆改为带轮廓实体、同轴铜凸台/木握把/固定座；压力表放大并显示 0/3/6/9/12/15，红9限压刻线/数字，指针不再压字，单位移出表圈；泵柱塞、OPV阀芯、气泡、流线和液面都有状态驱动的可见变化；移除无关暖杯/蒸汽棒装饰。
- 浏览器确定性结果：标准 27.0 s/36.0 g/9.0 bar、粗磨 15.3 s（56%）、细磨 38.7 s（144%）、提前停 8.0 s 留 10.4 g；泵位移 −3.80/−0.49 的相位差，OPV −4.38 active vs 0 idle；console clean。最终库内文件将用 `anatomy_publish(replace:true)` 原子替换为同一验证版。
- 仍不声称自动化几何审计全零：自定义屏幕空间杆、旋钮、气泡等未全部进入 `audit.mjs` 的记录体系；采用结构契约 + 纯模型测试 + 4×近景/多状态读取作为本次门禁证据，限制已写入作品 README。

## v0.3.0：view-plane 物理约束层与咖啡机 v3

- 内置 planck.js 1.5.1（MIT，纯 JS，`workshop/vendor/planck.min.js` + Node 测试用 `.mjs` 与许可），新增 `workshop/physics.mjs`：屏幕像素世界、固定 120Hz、真实转动/滑动关节、限位、电机/力、确定性步进和插值。扩展结构契约 `physics` 段：机械运动部件需同名 physics body，关节必须引用存在 body 且轴非零；缺 physics、缺关节目标都会拒绝。
- 新增 `tests/physics.test.mjs` 4 项通过：带关节杆到限位且锚点误差<0.05px；删掉关节的自由体在重力下掉落、坐实体 5 秒几乎不动；滑动体不偏离导轨且限位；固定步长确定性/插值。插件完整测试 **27 项：26 通过，1 个 Windows 符号链接测试平台跳过**。
- v3 工程 `<workspace>\espresso-physics-v3`：契约 `physicsBodies:6, physicsJoints:3` 通过；纯模型 3 项通过。浏览器真实 planck 读数：冲煮杆 35.9995°、锚点误差0px、完成回0.0005°；泵行程在0–4.5px内随相位变化，完成回0（求解器 −0.08 容差）；OPV压力升程实测0→1.25→5.006px，完成回0（求解器 −0.21 容差），回水线仅在阀抬升>10%时 on，完成后 off；泵流线和 OPV 回水读取状态正确。
- 连续液位替代离散帧：浏览器每60fps连续10次更新，真实液位高度 4.5391→4.6999px 严格递增，最大步长0.0179px；DOM 液柱包围盒随质量平滑上升，流线底端跟随。
- 新发布版约 626 KB，内嵌 planck、物理封装、连续液位、纯模型与图形；`console: clean`、390px 无横向溢出。验证后以 `anatomy_publish(replace:true)` 替换同一作品 ID，库文件与验证 HTML 逐字节一致。
- 边界：planck 仅视角平面刚体；压力、温度、流体、指针仍由领域模型负责；OPV 抬升控制回水显示，但尚未将阀开度反馈修正液压包络。未声称 3D 任意轴、全部自动几何审计或零求解器容差。

## v0.4.0：机械解剖界面经验回写（ESPRESSO LAB 重设计）

v0.3 只沉淀了机构/物理层；后续 ESPRESSO LAB 从“功能很多的实验平台”被用户否决并重做为极简机械解剖后，把真正复现所需的设计与工程经验补进插件：

- 新增 `skill/anatomy/workshop/ANATOMY-UI.md`：白画布大图 + 窄侧栏（无仪表盘）、原 SVG 分组 `data-ana` 而非热区贴片、真实零件组的连续爆炸（ease、视图扩大、系统分组、管路原位淡化）、悬停隔离的透明度层级、单个淡灰无框引线名称、点击说明放在所选结构旁且通过候选位置评分避免遮挡、iframe 坐标偏移陷阱、rAF 回调会把 timestamp 传给 `renderAnnotations` 的坑、CSS transition 后二次布局、单文件 `srcdoc` JSON 转义、空目录独立验证、验收清单。
- 新增 `workshop/primitives/anatomy-view.mjs`（经 `primitives/index.mjs` 再导出）：`explodeEase`、`viewBoxFor`、`boxFrom`、`unionRects`、`overlapArea`、`boundaryPoint`、`placeBesidePart`、`leaderEnd`、`embedJsonForHtml`、`indexLabelText`、`focusClasses`、`partProgress`。全部为无 DOM 纯函数，Node 可直接测试。
- `STRUCTURE.md` 增加 Mechanical anatomy presentation layer 与第 7 道门 `anatomy-presentation`，反模式补充“堆参数/图表把机械图挤小”“爆炸时给所有零件常驻标签”“iframe rect 偏移错误”“单 HTML 仍依赖旁文件”。
- `SKILL.md` 要求在机械解剖任务中同时读 `ANATOMY-UI.md`，不要把解剖扩成实验平台；README、DSH-PATCHES 同步更新到 v0.4.0。
- 新测试 `tests/anatomy-view.test.mjs`：ease 数值/端点、相机插值、系统过滤、多 SVG 组矩形并集、边界锚点/引线、说明放在零件旁边且不重叠（含左/右边候选）、单文件 JSON 不产生 `</script>` 并可逆、单标签/focus 分类，以及经验文档关键步骤存在。完整插件测试通过：**33 项，32 通过，1 项 Windows symlink 平台跳过**。
- 实际来源项目 `espresso-lab`：Node 结构/备份测试 5 项通过；真实 Edge 页面验证 initial labels=0、hover 只1标签1引线、click 5段且说明与所选锅炉矩形不重叠、100% exploded labels=0、exploded hover仍1标签、系统分组仅锅炉移动、demo/reset正常、390px无横向溢出、console clean。单文件从空目录独立打开并完成点击与演示验证。详见 `espresso-lab/README.md`、`minimal-final.log`、`exploded-hover-test.log`。
- 未覆盖：这些经验仍以 ESPRESSO LAB 一个项目为主要样本（纯函数测试可跨项目复用，但“至少两个图使用后才推广”的结构规范对 anatomy-view 仍是 v1）。未把该项目骨架模板化成一键生成器，也未声称所有窄视口/字号下自由文本都完美避让。

## v0.5.0：Starter Kit 落地、ESPRESSO LAB dogfood 与第二个结构验证

- 新增 `skill/anatomy/workshop/anatomy-viewer/`：`template.html`、`viewer.js`、`viewer.css`、`build.mjs`、`check.mjs`、`README.md`。查看器与项目数据解耦（`window.__ANATOMY_VIEW__` 包含 parts/systems/relations/workflow/machineHtml/demo/childCss），系统芯片与水路数量由数据生成；demo 控件可按 `demo.enabled/startId/resetId` 配置隐藏或桥接原按钮。
- ESPRESSO LAB 已 dogfood 迁移：项目 `build.mjs` 调用 `buildAnatomyViewer`；删除项目内重复的 `src/app.js`、`src/styles.css`、`src/index.template.html`，只保留 `machine/`、`src/parts.js`、`anatomy.config.mjs`、测试与 README。迁移后 5 项 Node 测试通过，浏览器实测初始0标签、悬停锅炉1标签、说明5段不重叠、demo 启动/复位、console clean。
- 第二个不同结构 `anatomy-viewer/examples/spring-check-valve/`：7 个真实 `data-ana` 分组（body/inlet/outlet/seat/poppet/spring/bonnet），3 个系统，4 步流程，弹簧阀芯剖面和实际轴向/横向拆解向量；`demo.enabled:false`，完整由 View Kit 构建，输出 `valve-machine.html` 与单文件 `spring-check-valve.html`。这证实查看器不只适用于咖啡机。
- 新 `anatomy-viewer/check.mjs` 自动把单个 HTML 复制到空目录，用 headless Edge/Chrome 扫描各零件可见绘制像素，再验证：初始标签0、真实 hover 1标签+1引线、click 5段且说明矩形与所选零件重叠=0、空白点击清除、100%爆炸标签0、可选 demo 启动/复位、390px无横向溢出、console clean。实际结果：**ESPRESSO LAB 12/12，止回阀 10/10**；截图为 `checks/check-*.png`，报告 `checks/report.json`。
- 新增 `tests/anatomy-viewer-kit.test.mjs`：Starter 文件/通用性、checker 关键断言、阀门示例数据岛与 7 分组、临时目录 fresh build、ESPRESSO LAB 迁移后无重复源码检查。完整插件测试通过：**37 项，36 通过，1 项 Windows symlink 平台跳过**。
- 仍未覆盖：自动 checker 检查展示交互及说明/零件矩形关系，不等价于全部几何审计；Starter 需要项目作者正确划分真实 SVG 组、给出合理拆解向量和教学事实。它也不是任意机械的一键生成器；复杂三维、流体/物理演示仍走 `STRUCTURE.md`、`physics.mjs` 与相应模型/测试。

## v0.6.0：anatomy_publish 对话内交互预览（第一层）

- Host：`anatomy_publish` 的 `output.presentationMeta` 返回 `{kind:'anatomy-published', id, title, summary, variants, theme}`；工具结果现在写入持久化 `meta`。真实会话记录中已核对到该 meta（id=`espresso-pressure-and-puck`、title=`ESPRESSO LAB · 交互式机械结构解剖`、variants light）。
- Client：在 `tool.call.toolview` 以 key `anatomy_publish` 注册 `AnatomyToolCard`。成功结果从本地认证 `/anatomy/api/document/personal/<id>/<theme>` 取 HTML，`sandboxDocument` 注入 CSP，`iframe sandbox="allow-scripts"`（无 allow-same-origin/forms/popups/top-navigation）显示 1400×920 页面的缩放交互缩略图；有重置、全屏对话框、Esc 关闭、加载/错误重试、旧版未桥接查看器的说明回退。运行中/失败/缺 meta 都有简洁行显示。
- Opaque sandbox 关键修复（Starter Kit）：当外层是 `sandbox="allow-scripts"` 时，Viewer 无法读嵌套 child 的 `contentDocument`。新增 `embed-bridge.js`，通过 `postMessage` 传 hover id+指针坐标、矩形布局、focus classes、爆炸进度/系统/viewBox、demo 点击与 phase；Style 必须插在第一个 `</head>`，bridge 必须插在最后一个 `</body>`（否则会插进 kit 内联脚本的模板字符串）。独立打开的直接模式保持；`__ANATOMY_FORCE_REMOTE__` 可强制桥接路径。
- `assertStandaloneHtml` 允许无 `src` 的自包含 iframe 槽，仍拒绝带 src 的 iframe、frame/object/embed、外部脚本/样式/图片与网络；`anatomy_publish` 工具说明同步。新 Viewer 现在能通过发布校验并在 DSH sandbox + CSP 下工作。
- 实测：
  - 独立（非沙箱）`check.mjs`：ESPRESSO LAB 12/12、弹簧止回阀 10/10；
  - 强制远程桥接（非沙箱但强制 messaging）：hover 锅炉 1 标签、select 说明 5 段；explode 100% 时 child body `iso ana-exploding`、tank transform `-178px,8px`、viewBox `-150 -100 1160 800`、0 标签；demo 启动/复位 state 与按钮正确；
  - 真正 `iframe sandbox="allow-scripts"` + CSP（`default-src none; connect-src none`）外层：初始装配可见，hover 锅炉出现淡灰引线名，click 锅炉显示结构旁 5 段解释；
  - 模拟 toolview 尺寸（`scale(0.55)`、srcdoc、CSP+sandbox）：页面可缩放显示，真实 hover/click 仍命中零件并出现引线/解释；
  - 插件测试通过：`npm test` 37 项，36 通过，1 项 Windows symlink 跳过。新增客户端测试覆盖 meta whitespace/components 与 slot 注册；Host 测试覆盖 `presentationMeta`；library 测试覆盖无 src iframe 允许且带 src iframe 仍拒绝。
- 未覆盖：实际 DSH 窗口中的新工具卡片尚未由本代理截图目视确认（已在 live Slots 查看器确认 `anatomy_publish` occupant `active:true`，并核对真实 session tool/result `meta`、以及同等 srcdoc+CSP+sandbox+缩放的模拟页）。用户刷新/重开页面后，新一次发布卡片应直接显示；旧发布记录缺 meta 会显示简短提示。
