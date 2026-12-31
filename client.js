window.__ModuleLoader__.load({
  id: '@local/dsh-anatomy',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    const h = React.createElement
    const NS = 'anatomy'
    const PANEL_ID = 'anatomy'
    const CATALOG_URL = '/anatomy/api/catalog'
    const DOCUMENT_URL = '/anatomy/api/document/'

    const ZH = {
      '_lang': 'zh',
      'nav.label': 'Anatomy 工坊',
      'embed.interactive': '可交互预览',
      'embed.running': '正在发布作品…',
      'embed.missingMeta': '这条发布记录来自旧版本，没有可用的内嵌预览元数据。',
      'embed.loading': '正在读取已发布作品…',
      'embed.failedTitle': '预览没有加载出来',
      'embed.failedBody': '本地作品库暂时没有回应。',
      'embed.retry': '重试',
      'embed.expand': '全屏',
      'embed.close': '关闭',
      'embed.reset': '重置',
      'embed.legacy': '这件作品使用旧版查看器，无法在沙箱内嵌交互。请在 Anatomy 工坊中打开，或重新发布为 Starter Kit 版本。',
      'embed.legacyShort': '请重新发布以获得对话内预览',
      'brand.kicker': '交互原理图 · 机械剖视',
      'brand.title': 'Anatomy 工坊',
      'brand.subtitle': '把原理做成一台能亲手摆弄的机器。',
      'header.copyPrompt': '复制创作提示词',
      'header.copied': '已复制',
      'header.copyFailed': '复制失败，请重试',
      'tabs.label': '作品来源',
      'tabs.builtin': '内置展廊',
      'tabs.mine': '我的作品',
      'toolbar.searchPlaceholder': '搜索标题或说明',
      'toolbar.searchLabel': '搜索作品',
      'toolbar.refresh': '刷新',
      'toolbar.refreshing': '刷新中…',
      'toolbar.clearSearch': '清除搜索',
      'badge.builtin': '内置示例',
      'badge.mine': '我的作品',
      'kind.svg': 'SVG',
      'kind.svg-webgl': 'SVG + WebGL',
      'kind.3d': '3D · Beta',
      'kind.custom': '独立 HTML',
      'card.openShort': '打开',
      'card.open': '打开《{title}》',
      'card.updated': '更新于 {date}',
      'loading.title': '正在打开工坊…',
      'loading.body': '读取作品目录与内置展廊。',
      'error.title': '作品目录没有加载出来',
      'error.body': '本地接口暂时没有回应。',
      'error.retry': '重试',
      'error.banner': '刷新失败，正在显示上一次读取到的作品。',
      'empty.mine.title': '这里还没有你的作品',
      'empty.mine.body': '在对话里说：“用 Anatomy 做一个……，完成后放进我的作品库。” 代理验证成品后，会把它发布到这里。',
      'empty.mine.cta': '复制起步提示词',
      'empty.search.title': '没有找到匹配的作品',
      'empty.search.body': '换个关键词，或者清除搜索，看看全部作品。',
      'empty.search.clear': '清除搜索',
      'diagnostics.count': '有 {n} 个作品条目无法读取，已跳过。',
      'detail.back': '返回作品列表',
      'detail.themeLabel': '展示版本',
      'detail.light': '浅色',
      'detail.dark': '深色',
      'detail.reset': '重置',
      'detail.export': '导出 HTML',
      'detail.howTitle': '怎么玩',
      'detail.hint': '打开后先点一下画面，让它接收指针和键盘。每件作品的操控方式不同；随时可以重置，回到最初的状态。',
      'detail.updated': '更新于 {date}',
      'detail.copyPrompt': '复制创作提示词',
      'preview.title': '《{title}》的可交互作品画面',
      'preview.loading': '正在装台…',
      'preview.errorTitle': '这个画面没能加载出来',
      'preview.errorBody': '本地接口没有回应，或这个版本已经不存在。请重新加载；如果仍然失败，可以从对话里重新发布这个作品。',
      'preview.retry': '重新加载',
      'preview.resetDone': '已重置，从头再玩一次。',
      'preview.exported': '已导出原始 HTML。',
      'preview.exportFailed': '导出失败，请重试。',
      'prompt.generic': '请使用 anatomy 技能，为我做一个解释某个原理的交互式等轴测图。先和我确认要解释的原理与真实参数；成品做成可独立运行的 HTML，完成验证后用 anatomy_publish 发布到「Anatomy 工坊 → 我的作品」。',
      'prompt.reference': '请使用 anatomy 技能，把内置作品《{title}》当作工艺与交互方式的参考，为我做一个解释新原理的交互式等轴测图。先和我确认要解释的原理与真实参数；成品做成可独立运行的 HTML，完成验证后用 anatomy_publish 发布到我的作品库。',
    }

    const EN = {
      '_lang': 'en',
      'nav.label': 'Anatomy workshop',
      'embed.interactive': 'Interactive preview',
      'embed.running': 'Publishing work…',
      'embed.missingMeta': 'This publish record is from an older version and has no inline preview metadata.',
      'embed.loading': 'Loading the published work…',
      'embed.failedTitle': 'Preview did not load',
      'embed.failedBody': 'The local work library did not respond.',
      'embed.retry': 'Retry',
      'embed.expand': 'Expand',
      'embed.close': 'Close',
      'embed.reset': 'Reset',
      'embed.legacy': 'This work uses the older viewer and cannot run interactively inside the sandbox. Open it in the Anatomy workshop, or publish it again with the Starter Kit.',
      'embed.legacyShort': 'Republish to enable the inline preview',
      'brand.kicker': 'INTERACTIVE EXPLAINERS · MECHANICAL CUTAWAYS',
      'brand.title': 'Anatomy workshop',
      'brand.subtitle': 'Turn an idea into a machine you can take apart by hand.',
      'header.copyPrompt': 'Copy a creation prompt',
      'header.copied': 'Copied',
      'header.copyFailed': 'Could not copy. Try again.',
      'tabs.label': 'Work source',
      'tabs.builtin': 'Built-in gallery',
      'tabs.mine': 'My works',
      'toolbar.searchPlaceholder': 'Search titles and descriptions',
      'toolbar.searchLabel': 'Search works',
      'toolbar.refresh': 'Refresh',
      'toolbar.refreshing': 'Refreshing…',
      'toolbar.clearSearch': 'Clear search',
      'badge.builtin': 'Built-in',
      'badge.mine': 'Mine',
      'kind.svg': 'SVG',
      'kind.svg-webgl': 'SVG + WebGL',
      'kind.3d': '3D · Beta',
      'kind.custom': 'Standalone HTML',
      'card.openShort': 'Open',
      'card.open': 'Open {title}',
      'card.updated': 'Updated {date}',
      'loading.title': 'Opening the workshop…',
      'loading.body': 'Reading the catalog and built-in gallery.',
      'error.title': 'The catalog did not load',
      'error.body': 'The local endpoint did not answer.',
      'error.retry': 'Try again',
      'error.banner': 'Refresh failed. Showing the works from the last successful read.',
      'empty.mine.title': 'No works of your own yet',
      'empty.mine.body': 'In a conversation, say: “Use Anatomy to build … and put it in my works library.” After checking the result, the agent publishes it here.',
      'empty.mine.cta': 'Copy a starter prompt',
      'empty.search.title': 'No matching works',
      'empty.search.body': 'Try another keyword, or clear the search to see everything.',
      'empty.search.clear': 'Clear search',
      'diagnostics.count': '{n} work entries could not be read and were skipped.',
      'detail.back': 'Back to all works',
      'detail.themeLabel': 'Display version',
      'detail.light': 'Light',
      'detail.dark': 'Dark',
      'detail.reset': 'Reset',
      'detail.export': 'Export HTML',
      'detail.howTitle': 'How to play',
      'detail.hint': 'Click the figure once so it receives pointer and keyboard input. Each machine has its own controls; reset returns it to its starting state.',
      'detail.updated': 'Updated {date}',
      'detail.copyPrompt': 'Copy a creation prompt',
      'preview.title': 'Interactive figure: {title}',
      'preview.loading': 'Setting up the figure…',
      'preview.errorTitle': 'This figure could not load',
      'preview.errorBody': 'The local endpoint did not answer, or this version no longer exists. Load it again; if it still fails, publish the work again from a conversation.',
      'preview.retry': 'Load again',
      'preview.resetDone': 'Reset. The figure starts fresh.',
      'preview.exported': 'Original HTML exported.',
      'preview.exportFailed': 'Could not export. Try again.',
      'prompt.generic': 'Use the anatomy skill to build an interactive isometric figure that explains a principle to me. First confirm the principle and its real numbers with me. Make the result a standalone HTML file, verify it, then call anatomy_publish to add it to Anatomy workshop → My works.',
      'prompt.reference': 'Use the anatomy skill. Treat the built-in work “{title}” as a reference for craft and interaction, and build an interactive isometric figure that explains a new principle to me. First confirm the principle and its real numbers with me. Make the result a standalone HTML file, verify it, then call anatomy_publish to add it to my works library.',
    }

    const CSS = `
.an-root, .an-root * { box-sizing: border-box; }
.an-root {
  height: 100%; min-height: 100%; overflow: auto; color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-family: inherit; font-size: 14px; line-height: 1.5; -webkit-font-smoothing: antialiased;
}
.an-shell { width: min(100%, 1240px); margin: 0 auto; padding: 30px 34px 56px; }
.an-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 26px; }
.an-brand { display: flex; align-items: center; gap: 15px; min-width: 0; }
.an-brandmark {
  width: 48px; height: 48px; border-radius: 14px; flex: none; display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1));
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1));
}
.an-kicker { font-size: 11px; line-height: 16px; letter-spacing: .11em; font-weight: 600; color: var(--dsw-alias-label-secondary); margin: 0 0 3px; }
.an-title { margin: 0; font-size: 26px; line-height: 34px; font-weight: 650; letter-spacing: -.025em; }
.an-subtitle { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 21px; }
.an-btn {
  --an-btn-bg: var(--dsw-alias-bg-layer-1);
  appearance: none; border: 1px solid var(--dsw-alias-border-l1); background: var(--an-btn-bg);
  color: var(--dsw-alias-label-primary); border-radius: 9px; padding: 8px 12px; font: inherit; font-size: 13px;
  font-weight: 550; line-height: 19px; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  cursor: pointer; white-space: nowrap; text-decoration: none; transition: background .16s ease, border-color .16s ease, color .16s ease, transform .16s ease;
}
.an-btn:hover:not(:disabled) { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); }
.an-btn:active:not(:disabled) { transform: translateY(1px); }
.an-btn:disabled { cursor: default; opacity: .5; }
.an-btn:focus-visible, .an-tab:focus-visible, .an-card:focus-visible, .an-seg:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
}
.an-btn--primary {
  color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-layer-1));
}
.an-btn--primary:hover:not(:disabled) {
  color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--dsw-alias-bg-layer-1));
}
.an-btn--quiet { background: transparent; border-color: transparent; color: var(--dsw-alias-label-secondary); }
.an-btn--quiet:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: transparent; }
.an-top-action { flex: none; margin-top: 5px; }
.an-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; flex-wrap: wrap; }
.an-tabs { display: inline-flex; gap: 3px; padding: 3px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; }
.an-tab {
  appearance: none; border: 1px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 13px; line-height: 19px; font-weight: 550; padding: 7px 12px; border-radius: 8px; cursor: pointer;
  display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; transition: background .16s ease, color .16s ease;
}
.an-tab:hover { color: var(--dsw-alias-label-primary); }
.an-tab[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-1); border-color: var(--dsw-alias-border-l1); color: var(--dsw-alias-label-primary); }
.an-count { min-width: 19px; height: 19px; border-radius: 99px; padding: 0 5px; display: inline-grid; place-items: center; font-size: 11px; line-height: 19px; color: var(--dsw-alias-label-secondary); background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); font-variant-numeric: tabular-nums; }
.an-tab[aria-pressed="true"] .an-count { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }
.an-search {
  display: flex; align-items: center; gap: 8px; flex: 1 1 200px; max-width: 360px; min-width: 160px; margin-left: auto;
  height: 38px; padding: 0 10px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);
}
.an-search:focus-within { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.an-search input { appearance: none; border: 0; outline: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; flex: 1; min-width: 0; }
.an-search input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .8; }
.an-iconbtn { appearance: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); width: 24px; height: 24px; padding: 0; display: grid; place-items: center; border-radius: 6px; cursor: pointer; flex: none; }
.an-iconbtn:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.an-iconbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.an-alert { border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, var(--dsw-alias-bg-layer-1)); border-radius: 10px; padding: 10px 12px; margin-bottom: 16px; color: var(--dsw-alias-label-primary); display: flex; align-items: center; gap: 9px; font-size: 13px; }
.an-alert > svg { color: var(--dsw-alias-state-error-primary); flex: none; }
.an-alert--warn { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); }
.an-alert--warn > svg { color: var(--dsw-alias-state-warn-primary); }
.an-alert .an-btn { margin-left: auto; padding: 5px 9px; font-size: 12px; }
.an-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(272px, 1fr)); gap: 18px; }
.an-card {
  appearance: none; font: inherit; color: inherit; text-align: left; padding: 0; width: 100%; min-width: 0;
  display: flex; flex-direction: column; overflow: hidden; cursor: pointer; border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1);
  transition: border-color .18s ease, transform .18s ease, background .18s ease;
  animation: an-rise .32s ease both; animation-delay: var(--an-delay, 0ms);
}
.an-card:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l1)); transform: translateY(-2px); background: var(--dsw-alias-bg-layer-2); }
.an-card-media { display: block; position: relative; width: 100%; aspect-ratio: 4 / 3; overflow: hidden; background: var(--dsw-alias-bg-layer-2); border-bottom: 1px solid var(--dsw-alias-border-l1); }
.an-card-img { display: block; width: 100%; height: 100%; object-fit: contain; }
.an-card-cover {
  display: grid; place-items: center; width: 100%; height: 100%; color: color-mix(in srgb, var(--dsw-alias-brand-primary) 78%, var(--dsw-alias-label-primary));
  background:
    radial-gradient(circle at 70% 28%, color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent), transparent 42%),
    linear-gradient(135deg, var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-base));
  position: relative; overflow: hidden;
}
.an-card-cover::before, .an-card-cover::after { content: ""; position: absolute; width: 150px; height: 150px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); transform: rotate(30deg) skew(-10deg); border-radius: 20px; pointer-events: none; }
.an-card-cover::before { left: -80px; bottom: -95px; }
.an-card-cover::after { right: -102px; top: -92px; }
.an-card-cover > svg { position: relative; z-index: 1; }
.an-card-badges { position: absolute; inset: 10px 10px auto 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; pointer-events: none; }
.an-badge {
  display: inline-flex; align-items: center; white-space: nowrap; font-size: 11px; line-height: 17px; font-weight: 600;
  padding: 3px 7px; border-radius: 6px; color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 89%, transparent); border: 1px solid var(--dsw-alias-border-l1);
  backdrop-filter: blur(8px);
}
.an-badge--source { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-l1)); }
.an-card-body { display: flex; flex-direction: column; flex: 1; padding: 15px 16px 14px; min-width: 0; }
.an-card-title { display: block; font-size: 16px; line-height: 23px; font-weight: 650; letter-spacing: -.012em; }
.an-card-summary {
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; margin-top: 6px; min-height: 60px;
}
.an-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 14px; padding-top: 11px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px; }
.an-card-open { display: inline-flex; align-items: center; gap: 3px; color: var(--dsw-alias-brand-primary); font-weight: 600; font-size: 12px; }
.an-state { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 68px 24px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }
.an-state-icon { width: 58px; height: 58px; display: grid; place-items: center; border-radius: 18px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); margin-bottom: 16px; }
.an-state-icon--error { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.an-state-title { margin: 0; font-size: 17px; line-height: 25px; font-weight: 650; }
.an-state-body { margin: 7px 0 0; color: var(--dsw-alias-label-secondary); max-width: 490px; font-size: 13px; line-height: 21px; }
.an-state .an-btn { margin-top: 18px; }
.an-spinner { width: 22px; height: 22px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); border-top-color: var(--dsw-alias-brand-primary); animation: an-spin .8s linear infinite; flex: none; }
.an-spinner--sm { width: 14px; height: 14px; border-width: 1.5px; }
.an-loading { min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--dsw-alias-label-secondary); text-align: center; padding: 40px; }
.an-loading strong { color: var(--dsw-alias-label-primary); font-weight: 600; }
.an-detail-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 18px; }
.an-back { flex: none; margin-top: 2px; padding: 7px 9px; }
.an-detail-heading { min-width: 0; flex: 1; }
.an-detail-title { margin: 0; font-size: 24px; line-height: 32px; font-weight: 650; letter-spacing: -.02em; overflow-wrap: anywhere; }
.an-detail-title:focus { outline: none; }
.an-detail-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-top: 7px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 19px; }
.an-detail-actions { display: flex; align-items: center; gap: 8px; flex: none; flex-wrap: wrap; justify-content: flex-end; }
.an-preview {
  border-radius: 16px; overflow: hidden; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1);
}
.an-preview-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 10px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.an-preview-tools { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.an-seg { display: inline-flex; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; padding: 2px; gap: 2px; }
.an-seg button { appearance: none; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; padding: 4px 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }
.an-seg button:hover { color: var(--dsw-alias-label-primary); }
.an-seg button[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-1); border-color: var(--dsw-alias-border-l1); color: var(--dsw-alias-label-primary); }
.an-stage { position: relative; height: clamp(540px, 78vh, 940px); min-height: 500px; background: #f4f2ec; }
.an-stage[data-theme="dark"] { background: #161616; }
.an-frame { display: block; width: 100%; height: 100%; border: 0; background: transparent; }
.an-stage-state { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 11px; text-align: center; padding: 30px; color: #55524c; background: #f4f2ec; }
.an-stage[data-theme="dark"] .an-stage-state { color: #c9c6c0; background: #161616; }
.an-stage-state strong { font-weight: 600; }
.an-stage-state .an-spinner { border-color: rgba(109,103,93,.24); border-top-color: #716b60; }
.an-stage[data-theme="dark"] .an-stage-state .an-spinner { border-color: rgba(220,215,205,.2); border-top-color: #d2cec6; }
.an-stage-state p { margin: 0; font-size: 13px; max-width: 480px; line-height: 20px; }
.an-preview-status { padding: 8px 13px; border-top: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; min-height: 36px; }
.an-preview-status:empty { display: none; }
.an-below { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(240px, .8fr); gap: 16px; margin-top: 16px; }
.an-note { border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); padding: 15px 17px; }
.an-note h3 { margin: 0 0 6px; font-size: 12px; line-height: 18px; font-weight: 650; letter-spacing: .035em; color: var(--dsw-alias-label-secondary); }
.an-note p { margin: 0; font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }
.an-note--hint { background: var(--dsw-alias-bg-layer-2); }
.an-note--hint p { color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 21px; }
@keyframes an-spin { to { transform: rotate(360deg); } }
@keyframes an-rise { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 900px) {
  .an-shell { padding: 24px 22px 44px; }
  .an-below { grid-template-columns: 1fr; }
  .an-detail-head { flex-wrap: wrap; }
  .an-detail-actions { margin-left: 42px; }
}
@media (max-width: 640px) {
  .an-shell { padding: 18px 14px 36px; }
  .an-top { flex-direction: column; gap: 14px; margin-bottom: 20px; }
  .an-top-action { margin-top: 0; }
  .an-brand { gap: 11px; }
  .an-brandmark { width: 42px; height: 42px; border-radius: 12px; }
  .an-title { font-size: 23px; line-height: 30px; }
  .an-toolbar { gap: 9px; margin-bottom: 17px; }
  .an-search { order: 3; flex-basis: 100%; max-width: none; margin-left: 0; }
  .an-toolbar > .an-btn { margin-left: auto; }
  .an-grid { grid-template-columns: 1fr; gap: 14px; }
  .an-card-summary { min-height: 0; }
  .an-detail-head { gap: 8px; margin-bottom: 14px; }
  .an-detail-title { font-size: 21px; line-height: 28px; }
  .an-detail-actions { margin-left: 0; width: 100%; justify-content: flex-start; }
  .an-stage { height: min(66vh, 520px); min-height: 360px; }
  .an-preview-bar { align-items: flex-start; }
  .an-state { padding: 48px 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .an-root *, .an-root *::before, .an-root *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
}
`

const PREVIEW_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "font-src data:",
  "media-src data: blob:",
  "connect-src 'none'",
  "worker-src blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

function sandboxDocument(html) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">`
  const withoutBom = html.replace(/^\uFEFF/, '')
  if (/<head\b[^>]*>/i.test(withoutBom)) {
    return withoutBom.replace(/<head\b[^>]*>/i, match => `${match}${meta}`)
  }
  if (/<html\b[^>]*>/i.test(withoutBom)) {
    return withoutBom.replace(/<html\b[^>]*>/i, match => `${match}<head>${meta}</head>`)
  }
  return `${meta}${withoutBom}`
}

    function format(template, values) {
      return String(template || '').replace(/\{(\w+)\}/g, (whole, key) => {
        const value = values && values[key]
        return value === undefined || value === null ? whole : String(value)
      })
    }

    function localized(value, lang) {
      if (typeof value === 'string') return value
      if (!value || typeof value !== 'object') return ''
      return value[lang] || value.en || value.zh || ''
    }

    function chooseTheme(work, scheme) {
      const variants = work.variants || []
      if (scheme === 'dark' && variants.includes('dark')) return 'dark'
      if (variants.includes('light')) return 'light'
      return variants[0] || 'light'
    }

    function dateText(value, lang) {
      if (!value) return ''
      const date = new Date(value)
      if (!Number.isFinite(date.getTime())) return ''
      try {
        return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en', { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
      } catch {
        return date.toISOString().slice(0, 10)
      }
    }

    function safeDownloadName(value) {
      const cleaned = String(value || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').trim().slice(0, 90)
      return cleaned || 'anatomy-work'
    }

    async function copyPlainText(text) {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text)
        return
      }
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      area.style.pointerEvents = 'none'
      document.body.appendChild(area)
      try {
        area.select()
        if (!document.execCommand('copy')) throw new Error('copy command refused')
      } finally {
        area.remove()
      }
    }

    function Icon({ name, size = 18 }) {
      const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false }
      let children
      if (name === 'search') children = [h('circle', { key: 'c', cx: 10.8, cy: 10.8, r: 6.3 }), h('path', { key: 'p', d: 'm15.5 15.5 4 4' })]
      else if (name === 'refresh') children = [h('path', { key: 'a', d: 'M20 7v5h-5' }), h('path', { key: 'b', d: 'M19.1 12a7.2 7.2 0 1 0 .2 4.2' })]
      else if (name === 'back') children = [h('path', { key: 'a', d: 'M19 12H5' }), h('path', { key: 'b', d: 'm11 6-6 6 6 6' })]
      else if (name === 'arrow-right') children = [h('path', { key: 'a', d: 'M5 12h14' }), h('path', { key: 'b', d: 'm13 6 6 6-6 6' })]
      else if (name === 'copy') children = [h('rect', { key: 'a', x: 8, y: 8, width: 11, height: 11, rx: 2 }), h('path', { key: 'b', d: 'M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2' })]
      else if (name === 'check') children = [h('path', { key: 'a', d: 'm5 12.5 4.2 4.2L19 7' })]
      else if (name === 'download') children = [h('path', { key: 'a', d: 'M12 4v11' }), h('path', { key: 'b', d: 'm7.5 10.5 4.5 4.5 4.5-4.5' }), h('path', { key: 'c', d: 'M5 19.5h14' })]
      else if (name === 'reset') children = [h('path', { key: 'a', d: 'M4.5 10.5A8 8 0 1 1 6 17' }), h('path', { key: 'b', d: 'M4 5v6h6' })]
      else if (name === 'sun') children = [h('circle', { key: 'c', cx: 12, cy: 12, r: 3.5 }), h('path', { key: 'r', d: 'M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4' })]
      else if (name === 'moon') children = [h('path', { key: 'a', d: 'M20 15.1A8.2 8.2 0 0 1 8.9 4a8.4 8.4 0 1 0 11.1 11.1Z' })]
      else if (name === 'alert') children = [h('path', { key: 'a', d: 'M12 3.7 21.2 20H2.8L12 3.7Z' }), h('path', { key: 'b', d: 'M12 9v5' }), h('circle', { key: 'c', cx: 12, cy: 17.1, r: .9, fill: 'currentColor', stroke: 'none' })]
      else if (name === 'info') children = [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 11v6' }), h('circle', { key: 'c', cx: 12, cy: 7.4, r: .9, fill: 'currentColor', stroke: 'none' })]
      else if (name === 'close') children = [h('path', { key: 'a', d: 'm6 6 12 12M18 6 6 18' })]
      else children = [h('circle', { key: 'c', cx: 12, cy: 12, r: 8 })]
      return h('svg', common, children)
    }

    function NavGlyph({ size = 22, active = false }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false },
        h('path', { d: 'M12 2.8 20.2 7.4v9.2L12 21.2l-8.2-4.6V7.4L12 2.8Z', fill: 'currentColor', fillOpacity: active ? .13 : 0 }),
        h('path', { d: 'M3.8 7.4 12 12l8.2-4.6M12 12v9.2' }),
        h('circle', { cx: 15.2, cy: 14.2, r: 2.25, fill: 'var(--dsw-alias-bg-base, transparent)', strokeWidth: 1.4 }),
        h('path', { d: 'm15.2 14.2 1.05-1.55', strokeWidth: 1.4 }),
        active ? h('circle', { cx: 6.3, cy: 16.6, r: .75, fill: 'currentColor', stroke: 'none' }) : null,
      )
    }

    function CopyPromptButton({ t, promptText, variant = 'default', className = '', label: idleLabel }) {
      const [state, setState] = useState('idle')
      const timer = useRef(0)
      useEffect(() => () => clearTimeout(timer.current), [])
      const click = async () => {
        clearTimeout(timer.current)
        try {
          await copyPlainText(promptText)
          setState('copied')
          timer.current = setTimeout(() => setState('idle'), 1900)
        } catch {
          setState('failed')
          timer.current = setTimeout(() => setState('idle'), 2600)
        }
      }
      const label = state === 'copied' ? t('header.copied') : state === 'failed' ? t('header.copyFailed') : (idleLabel || t('header.copyPrompt'))
      return h('button', {
        type: 'button',
        className: `an-btn ${variant === 'primary' ? 'an-btn--primary' : ''} ${variant === 'quiet' ? 'an-btn--quiet' : ''} ${className}`.trim(),
        onClick: click,
        title: label,
      }, h(Icon, { name: state === 'copied' ? 'check' : 'copy', size: 16 }), h('span', { 'aria-live': 'polite' }, label))
    }

    function WorkCard({ work, index, scheme, t, lang, onOpen }) {
      const title = localized(work.title, lang)
      const summary = localized(work.summary, lang)
      const previewUrl = work.source === 'builtin' && work.previews ? (work.previews[scheme] || work.previews.light) : null
      const kindLabel = t(`kind.${work.kind}`) || t('kind.custom')
      const date = work.source === 'personal' ? dateText(work.updatedAt, lang) : ''
      const themeLabel = (work.variants || []).map(variant => t(variant === 'dark' ? 'detail.dark' : 'detail.light')).join(' / ')
      const titleId = `an-title-${work.source}-${work.id}`
      const summaryId = `an-summary-${work.source}-${work.id}`
      const badgesId = `an-badges-${work.source}-${work.id}`
      return h('button', {
        type: 'button', className: 'an-card', 'data-work-key': work.key, onClick: onOpen, 'aria-labelledby': titleId, 'aria-describedby': `${summaryId} ${badgesId}`,
        style: { '--an-delay': `${Math.min(index, 8) * 34}ms` },
      },
        h('span', { className: 'an-card-media' },
          previewUrl
            ? h('img', { className: 'an-card-img', src: previewUrl, alt: '', loading: 'lazy', draggable: false })
            : h('span', { className: 'an-card-cover' }, h(NavGlyph, { size: 56, active: false })),
          h('span', { className: 'an-card-badges', id: badgesId },
            h('span', { className: 'an-badge an-badge--source' }, t(work.source === 'builtin' ? 'badge.builtin' : 'badge.mine')),
            h('span', { className: 'an-badge' }, kindLabel),
          ),
        ),
        h('span', { className: 'an-card-body' },
          h('span', { className: 'an-card-title', id: titleId }, title),
          h('span', { className: 'an-card-summary', id: summaryId }, summary),
          h('span', { className: 'an-card-foot' },
            h('span', null, date ? format(t('card.updated'), { date }) : themeLabel),
            h('span', { className: 'an-card-open' }, t('card.openShort'), h(Icon, { name: 'arrow-right', size: 15 })),
          ),
        ),
      )
    }

    function WorkDetail({ work, scheme, t, lang, onBack }) {
      const autoTheme = chooseTheme(work, scheme)
      const [manualTheme, setManualTheme] = useState(null)
      const theme = manualTheme && work.variants.includes(manualTheme) ? manualTheme : autoTheme
      const [rawHtml, setRawHtml] = useState('')
      const [loadState, setLoadState] = useState('loading')
      const [loadError, setLoadError] = useState('')
      const [reloadToken, setReloadToken] = useState(0)
      const [frameNonce, setFrameNonce] = useState(0)
      const [status, setStatus] = useState('')
      const title = localized(work.title, lang)
      const summary = localized(work.summary, lang)
      const kindLabel = t(`kind.${work.kind}`) || t('kind.custom')
      const promptText = work.source === 'builtin' ? format(t('prompt.reference'), { title }) : t('prompt.generic')

      useEffect(() => {
        const controller = new AbortController()
        let active = true
        setLoadState('loading')
        setLoadError('')
        setStatus('')
        setRawHtml('')
        const url = `${DOCUMENT_URL}${work.source}/${encodeURIComponent(work.id)}/${theme}`
        fetch(url, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
          .then(async response => {
            if (!response.ok) {
              let detail = ''
              try { detail = (await response.json()).message || '' } catch {}
              throw new Error(detail || `HTTP ${response.status}`)
            }
            return response.text()
          })
          .then(text => {
            if (!active) return
            setRawHtml(text)
            setLoadState('ready')
          })
          .catch(error => {
            if (!active || error.name === 'AbortError') return
            setLoadError(error instanceof Error ? error.message : String(error))
            setLoadState('error')
          })
        return () => { active = false; controller.abort() }
      }, [work.source, work.id, theme, reloadToken])

      const sandboxed = useMemo(() => rawHtml ? sandboxDocument(rawHtml) : '', [rawHtml])

      const reset = () => {
        setFrameNonce(value => value + 1)
        setStatus(t('preview.resetDone'))
      }

      const exportHtml = () => {
        if (!rawHtml) return
        try {
          const blob = new Blob([rawHtml], { type: 'text/html;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = `${safeDownloadName(title)}-${theme}.html`
          anchor.style.display = 'none'
          document.body.appendChild(anchor)
          anchor.click()
          anchor.remove()
          setTimeout(() => URL.revokeObjectURL(url), 1500)
          setStatus(t('preview.exported'))
        } catch {
          setStatus(t('preview.exportFailed'))
        }
      }

      return h('div', { className: 'an-detail' },
        h('div', { className: 'an-detail-head' },
          h('button', { type: 'button', className: 'an-btn an-btn--quiet an-back', onClick: onBack },
            h(Icon, { name: 'back', size: 17 }), h('span', null, t('detail.back'))),
          h('div', { className: 'an-detail-heading' },
            h('h2', { className: 'an-detail-title', tabIndex: -1 }, title),
            h('div', { className: 'an-detail-meta' },
              h('span', { className: 'an-badge an-badge--source' }, t(work.source === 'builtin' ? 'badge.builtin' : 'badge.mine')),
              h('span', { className: 'an-badge' }, kindLabel),
              work.source === 'personal' && work.updatedAt ? h('span', null, format(t('detail.updated'), { date: dateText(work.updatedAt, lang) })) : null,
            ),
          ),
          h('div', { className: 'an-detail-actions' },
            h(CopyPromptButton, { t, promptText, variant: 'primary' }),
          ),
        ),
        h('section', { className: 'an-preview', 'aria-label': format(t('preview.title'), { title }) },
          h('div', { className: 'an-preview-bar' },
            work.variants.length > 1
              ? h('div', { className: 'an-seg', role: 'group', 'aria-label': t('detail.themeLabel') },
                  work.variants.map(variant => h('button', {
                    key: variant, type: 'button', 'aria-pressed': theme === variant,
                    onClick: () => { setManualTheme(variant); setStatus('') },
                  }, h(Icon, { name: variant === 'dark' ? 'moon' : 'sun', size: 14 }), t(variant === 'dark' ? 'detail.dark' : 'detail.light'))),
                )
              : h('span', { className: 'an-badge' }, h(Icon, { name: theme === 'dark' ? 'moon' : 'sun', size: 13 }), ' ', t(theme === 'dark' ? 'detail.dark' : 'detail.light')),
            h('div', { className: 'an-preview-tools' },
              h('button', { type: 'button', className: 'an-btn', onClick: reset, disabled: loadState !== 'ready' },
                h(Icon, { name: 'reset', size: 16 }), t('detail.reset')),
              h('button', { type: 'button', className: 'an-btn', onClick: exportHtml, disabled: loadState !== 'ready' || !rawHtml },
                h(Icon, { name: 'download', size: 16 }), t('detail.export')),
            ),
          ),
          h('div', { className: 'an-stage', 'data-theme': theme },
            loadState === 'ready'
              ? h('iframe', {
                  key: `${work.key}:${theme}:${frameNonce}`,
                  className: 'an-frame',
                  title: format(t('preview.title'), { title }),
                  sandbox: 'allow-scripts',
                  referrerPolicy: 'no-referrer',
                  srcDoc: sandboxed,
                })
              : h('div', { className: 'an-stage-state', role: loadState === 'error' ? 'alert' : 'status' },
                  loadState === 'loading'
                    ? [h('div', { key: 's', className: 'an-spinner' }), h('strong', { key: 't' }, t('preview.loading'))]
                    : [h('strong', { key: 't' }, t('preview.errorTitle')), h('p', { key: 'e' }, t('preview.errorBody')), h('button', { key: 'r', type: 'button', className: 'an-btn', onClick: () => setReloadToken(value => value + 1) }, t('preview.retry'))],
                ),
          ),
          h('div', { className: 'an-preview-status', role: 'status', 'aria-live': 'polite' }, status),
        ),
        h('div', { className: 'an-below' },
          h('div', { className: 'an-note' }, h('h3', null, work.source === 'builtin' ? t('badge.builtin') : t('badge.mine')), h('p', null, summary || '—')),
          h('div', { className: 'an-note an-note--hint' }, h('h3', null, t('detail.howTitle')), h('p', null, t('detail.hint'))),
        ),
      )
    }

    function AnatomyApp({ t, scheme, subscribeLocale, category }) {
      const [localeRevision, setLocaleRevision] = useState(0)
      const [catalog, setCatalog] = useState(null)
      const [loading, setLoading] = useState(true)
      const [refreshing, setRefreshing] = useState(false)
      const [loadError, setLoadError] = useState('')
      const [tab, setTab] = useState(category === 'mine' ? 'mine' : 'builtin')
      const [query, setQuery] = useState('')
      const [selectedKey, setSelectedKey] = useState(null)
      const seq = useRef(0)
      const mounted = useRef(true)
      const rootRef = useRef(null)
      const returnFocus = useRef(null)
      const lang = t('_lang') === 'zh' ? 'zh' : 'en'
      void localeRevision

      useEffect(() => {
        if (typeof subscribeLocale !== 'function') return undefined
        return subscribeLocale(() => setLocaleRevision(value => (value + 1) % 1000000))
      }, [subscribeLocale])
      useEffect(() => {
        mounted.current = true
        return () => { mounted.current = false }
      }, [])

      const loadCatalog = useCallback(async first => {
        const request = ++seq.current
        if (first) setLoading(true)
        else setRefreshing(true)
        setLoadError('')
        try {
          const response = await fetch(CATALOG_URL, { credentials: 'same-origin', cache: 'no-store' })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const data = await response.json()
          if (!data || !Array.isArray(data.works)) throw new Error('invalid catalog response')
          if (!mounted.current || request !== seq.current) return
          setCatalog({ works: data.works, diagnostics: Array.isArray(data.diagnostics) ? data.diagnostics : [] })
        } catch (error) {
          if (!mounted.current || request !== seq.current) return
          setLoadError(error instanceof Error ? error.message : String(error))
        } finally {
          if (mounted.current && request === seq.current) {
            setLoading(false)
            setRefreshing(false)
          }
        }
      }, [])

      useEffect(() => { loadCatalog(true) }, [loadCatalog])

      const works = catalog ? catalog.works : []
      const selected = selectedKey ? works.find(work => work.key === selectedKey) || null : null
      useEffect(() => {
        if (selectedKey && catalog && !works.some(work => work.key === selectedKey)) setSelectedKey(null)
      }, [catalog, selectedKey])
      useEffect(() => {
        const root = rootRef.current
        if (!root) return undefined
        if (selectedKey) {
          root.scrollTop = 0
          const frame = requestAnimationFrame(() => {
            const heading = root.querySelector('.an-detail-title')
            if (heading) heading.focus({ preventScroll: true })
          })
          return () => cancelAnimationFrame(frame)
        }
        const previous = returnFocus.current
        if (!previous) return undefined
        returnFocus.current = null
        root.scrollTop = previous.scrollTop
        const frame = requestAnimationFrame(() => {
          const target = previous.element && previous.element.isConnected
            ? previous.element
            : [...root.querySelectorAll('[data-work-key]')].find(element => element.getAttribute('data-work-key') === previous.key)
          if (target) target.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      }, [selectedKey])

      const builtinWorks = works.filter(work => work.source === 'builtin')
      const personalWorks = works.filter(work => work.source === 'personal')
      const activeWorks = tab === 'builtin' ? builtinWorks : personalWorks
      const needle = query.trim().toLowerCase()
      const filtered = needle
        ? activeWorks.filter(work => {
            const values = [work.id, localized(work.title, 'zh'), localized(work.title, 'en'), localized(work.summary, 'zh'), localized(work.summary, 'en')]
            return values.join(' ').toLowerCase().includes(needle)
          })
        : activeWorks
      const openWork = (key, element) => {
        returnFocus.current = { key, element, scrollTop: rootRef.current ? rootRef.current.scrollTop : 0 }
        setSelectedKey(key)
      }
      const switchTab = next => {
        setTab(next)
        setSelectedKey(null)
        setQuery('')
        if (rootRef.current) rootRef.current.scrollTop = 0
      }

      let body
      if (selected && !loading) {
        body = h(WorkDetail, { key: selected.key, work: selected, scheme, t, lang, onBack: () => setSelectedKey(null) })
      } else if (loading && !catalog) {
        body = h('div', { className: 'an-loading', role: 'status' },
          h('div', { className: 'an-spinner' }), h('strong', null, t('loading.title')), h('span', null, t('loading.body')))
      } else if (!catalog) {
        body = h('div', { className: 'an-state', role: 'alert' },
          h('div', { className: 'an-state-icon an-state-icon--error' }, h(Icon, { name: 'alert', size: 27 })),
          h('h2', { className: 'an-state-title' }, t('error.title')),
          h('p', { className: 'an-state-body' }, `${t('error.body')} ${loadError || ''}`.trim()),
          h('button', { type: 'button', className: 'an-btn an-btn--primary', onClick: () => loadCatalog(true) }, h(Icon, { name: 'refresh', size: 16 }), t('error.retry')),
        )
      } else {
        let content
        if (filtered.length > 0) {
          content = h('div', { className: 'an-grid', role: 'list', 'aria-label': t(tab === 'builtin' ? 'tabs.builtin' : 'tabs.mine') },
            filtered.map((work, index) => h('div', { key: work.key, role: 'listitem', style: { display: 'flex', minWidth: 0 } },
              h(WorkCard, { work, index, scheme, t, lang, onOpen: event => openWork(work.key, event.currentTarget) }))),
          )
        } else if (needle) {
          content = h('div', { className: 'an-state' },
            h('div', { className: 'an-state-icon' }, h(Icon, { name: 'search', size: 26 })),
            h('h2', { className: 'an-state-title' }, t('empty.search.title')),
            h('p', { className: 'an-state-body' }, t('empty.search.body')),
            h('button', { type: 'button', className: 'an-btn', onClick: () => setQuery('') }, t('empty.search.clear')),
          )
        } else {
          content = h('div', { className: 'an-state' },
            h('div', { className: 'an-state-icon' }, h(NavGlyph, { size: 32, active: false })),
            h('h2', { className: 'an-state-title' }, t('empty.mine.title')),
            h('p', { className: 'an-state-body' }, t('empty.mine.body')),
            h(CopyPromptButton, { t, promptText: t('prompt.generic'), variant: 'primary', label: t('empty.mine.cta') }),
          )
        }
        body = h(React.Fragment, null,
          loadError ? h('div', { className: 'an-alert', role: 'alert' },
            h(Icon, { name: 'alert', size: 17 }), h('span', null, t('error.banner')),
            h('button', { type: 'button', className: 'an-btn', onClick: () => loadCatalog(false), disabled: refreshing }, t('error.retry')),
          ) : null,
          tab === 'mine' && catalog.diagnostics.length > 0
            ? h('div', { className: 'an-alert an-alert--warn', role: 'status' },
                h(Icon, { name: 'info', size: 17 }), h('span', null, format(t('diagnostics.count'), { n: catalog.diagnostics.length })))
            : null,
          content,
        )
      }

      const refreshDisabled = loading || refreshing
      return h('div', { className: 'an-root', ref: rootRef },
        h('style', null, CSS),
        h('div', { className: 'an-shell' },
          h('header', { className: 'an-top' },
            h('div', { className: 'an-brand' },
              h('div', { className: 'an-brandmark' }, h(NavGlyph, { size: 27, active: true })),
              h('div', null,
                h('p', { className: 'an-kicker' }, t('brand.kicker')),
                h('h1', { className: 'an-title' }, t('brand.title')),
                h('p', { className: 'an-subtitle' }, t('brand.subtitle')),
              ),
            ),
            selected ? null : h(CopyPromptButton, { t, promptText: t('prompt.generic'), variant: 'primary', className: 'an-top-action' }),
          ),
          selected ? body : h(React.Fragment, null,
            h('div', { className: 'an-toolbar' },
              h('div', { className: 'an-tabs', role: 'group', 'aria-label': t('tabs.label') },
                h('button', { type: 'button', className: 'an-tab', 'aria-pressed': tab === 'builtin', onClick: () => switchTab('builtin') },
                  t('tabs.builtin'), h('span', { className: 'an-count' }, builtinWorks.length)),
                h('button', { type: 'button', className: 'an-tab', 'aria-pressed': tab === 'mine', onClick: () => switchTab('mine') },
                  t('tabs.mine'), h('span', { className: 'an-count' }, personalWorks.length)),
              ),
              h('label', { className: 'an-search' },
                h(Icon, { name: 'search', size: 17 }),
                h('input', {
                  type: 'text', value: query, placeholder: t('toolbar.searchPlaceholder'), 'aria-label': t('toolbar.searchLabel'),
                  autoComplete: 'off', spellCheck: false,
                  onChange: event => setQuery(event.target.value),
                  onKeyDown: event => { if (event.key === 'Escape') setQuery('') },
                }),
                query ? h('button', { type: 'button', className: 'an-iconbtn', 'aria-label': t('toolbar.clearSearch'), title: t('toolbar.clearSearch'), onClick: () => setQuery('') }, h(Icon, { name: 'close', size: 15 })) : null,
              ),
              h('button', { type: 'button', className: 'an-btn', onClick: () => loadCatalog(false), disabled: refreshDisabled, 'aria-label': t('toolbar.refresh') },
                refreshing ? h('span', { className: 'an-spinner an-spinner--sm', 'aria-hidden': true }) : h(Icon, { name: 'refresh', size: 16 }),
                h('span', null, refreshing ? t('toolbar.refreshing') : t('toolbar.refresh')),
              ),
            ),
            body,
          ),
        ),
      )
    }

    function AnatomySlot({ t, subscribeLocale, useTheme, category }) {
      let scheme = 'light'
      if (typeof useTheme === 'function') {
        try { scheme = useTheme(state => state.active.colorScheme) === 'dark' ? 'dark' : 'light' } catch {}
      }
      return h(AnatomyApp, { t, scheme, subscribeLocale, category })
    }

    function SidebarIcon({ size = 22, active = false }) {
      return h(NavGlyph, { size, active })
    }

    // ---- anatomy_publish inline tool view -------------------------------------
    // The result is loaded from the local, authenticated Anatomy document route and mounted in a
    // script-only sandbox without forms, popups or top navigation. The viewer's own postMessage
    // bridge handles hover/click/explode while opaque.
    const ANATOMY_EMBED_W = 1400
    const ANATOMY_EMBED_H = 920
    const anEmbedStyles = {
      card: { margin: '6px 0 2px', width: '100%', maxWidth: 820, color: 'var(--dsw-alias-label-primary, inherit)' },
      bar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 5, minWidth: 0 },
      title: { fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
      tag: { marginLeft: 8, fontSize: 10, opacity: .55, whiteSpace: 'nowrap' },
      actions: { display: 'flex', gap: 4, flexShrink: 0 },
      btn: { border: '1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.14))', background: 'transparent', color: 'inherit', borderRadius: 5, padding: '2px 7px', fontSize: 11, cursor: 'pointer' },
      stage: { position: 'relative', width: '100%', aspectRatio: `${ANATOMY_EMBED_W} / ${ANATOMY_EMBED_H}`, overflow: 'hidden', borderRadius: 7, border: '1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.14))', background: '#f7f8f6' },
      frame: { position: 'absolute', left: 0, top: 0, width: ANATOMY_EMBED_W, height: ANATOMY_EMBED_H, border: 0, transformOrigin: 'top left', display: 'block', background: '#f7f8f6' },
      state: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '10px 2px', fontSize: 12, opacity: .8 },
      retry: { border: '1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.14))', background: 'transparent', color: 'inherit', borderRadius: 5, padding: '2px 7px', fontSize: 11, cursor: 'pointer' },
      overlay: { position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(8,12,16,.66)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(8px, 2vw, 24px)' },
      panel: { width: 'min(96vw, 1500px)', height: 'min(92vh, 1000px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 10, background: '#f7f8f6', color: '#2f393d', border: '1px solid rgba(255,255,255,.2)' },
      panelHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 12px', background: 'var(--dsw-alias-bg-layer-1, #111820)', color: 'var(--dsw-alias-label-primary, #e8f0f4)' },
      panelStage: { flex: 1, minHeight: 0, background: '#f7f8f6' },
      fullFrame: { width: '100%', height: '100%', border: 0, display: 'block', background: '#f7f8f6' },
    }

    function anatomyMetaFrom(meta) {
      if (typeof meta !== 'object' || meta === null) return undefined
      const m = meta
      if (m.kind !== 'anatomy-published') return undefined
      if (typeof m.id !== 'string' || m.id === '' || typeof m.title !== 'string' || m.title === '') return undefined
      const variants = Array.isArray(m.variants) ? m.variants.filter(value => value === 'light' || value === 'dark') : []
      const theme = variants.includes(m.theme) ? m.theme : (variants.includes('light') ? 'light' : variants[0])
      if (!theme) return undefined
      return { id: m.id, title: m.title, summary: typeof m.summary === 'string' ? m.summary : '', variants, theme }
    }
    function anatomyFirstLine(content) {
      let text = ''
      if (typeof content === 'string') text = content
      else if (Array.isArray(content)) text = content.map(part => typeof part === 'string' ? part : (part && typeof part.text === 'string' ? part.text : '')).join(' ')
      else if (content && typeof content === 'object') text = typeof content.text === 'string' ? content.text : (typeof content.message === 'string' ? content.message : '')
      return String(text).split(/\r?\n/)[0].slice(0, 180)
    }
    function anatomyLegacyViewer(raw) {
      const embedded = typeof raw === 'string' && raw.includes('<iframe')
      const kitViewer = typeof raw === 'string' && (raw.includes('__ANATOMY_VIEW__') || raw.includes('__LAB_DATA__'))
      return embedded && kitViewer && !raw.includes('anatomy-embed')
    }

    function AnatomyInlinePreview({ meta, callId, t }) {
      const tr = typeof t === 'function' ? t : key => key
      const lang = tr('_lang') === 'zh' ? 'zh' : 'en'
      const title = localized(meta.title, lang)
      const [rawHtml, setRawHtml] = useState('')
      const [loadState, setLoadState] = useState('loading')
      const [loadError, setLoadError] = useState('')
      const [reloadToken, setReloadToken] = useState(0)
      const [frameNonce, setFrameNonce] = useState(0)
      const [expanded, setExpanded] = useState(false)
      const [scale, setScale] = useState(0.5)
      const holderRef = useRef(null)
      useEffect(() => {
        const controller = new AbortController()
        let active = true
        setLoadState('loading'); setLoadError(''); setRawHtml('')
        const url = `${DOCUMENT_URL}personal/${encodeURIComponent(meta.id)}/${meta.theme}`
        fetch(url, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
          .then(async response => {
            if (!response.ok) {
              let detail = ''
              try { detail = (await response.json()).message || '' } catch {}
              throw new Error(detail || `HTTP ${response.status}`)
            }
            return response.text()
          })
          .then(text => { if (active) { setRawHtml(text); setLoadState('ready') } })
          .catch(error => {
            if (!active || error.name === 'AbortError') return
            setLoadError(error instanceof Error ? error.message : String(error)); setLoadState('error')
          })
        return () => { active = false; controller.abort() }
      }, [meta.id, meta.theme, reloadToken])

      useEffect(() => {
        const el = holderRef.current
        if (!el) return undefined
        const measure = () => {
          const width = el.clientWidth || 0
          if (width > 0) setScale(Math.max(0.12, Math.min(1, width / ANATOMY_EMBED_W)))
        }
        measure()
        let observer = null
        if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(measure); observer.observe(el) }
        window.addEventListener('resize', measure)
        return () => { if (observer) observer.disconnect(); window.removeEventListener('resize', measure) }
      }, [loadState, expanded])

      useEffect(() => {
        if (!expanded) return undefined
        const onKey = event => { if (event.key === 'Escape') setExpanded(false) }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [expanded])

      const sandboxed = useMemo(() => rawHtml ? sandboxDocument(rawHtml) : '', [rawHtml])
      const legacy = loadState === 'ready' && anatomyLegacyViewer(rawHtml)
      const stop = event => { event.stopPropagation() }
      const resetFrame = event => { stop(event); setFrameNonce(value => value + 1) }
      const expand = event => { stop(event); setExpanded(true) }
      const retry = event => { stop(event); setReloadToken(value => value + 1) }
      const close = event => { stop(event); setExpanded(false) }
      const button = (label, handler, attrs = {}) => h('button', { type: 'button', style: anEmbedStyles.btn, onClick: handler, onMouseDown: stop, ...attrs }, label)
      let body
      if (loadState === 'loading') body = h('div', { style: anEmbedStyles.state, role: 'status' }, h('span', null, tr('embed.loading')))
      else if (loadState === 'error') body = h('div', { style: anEmbedStyles.state, role: 'alert' }, h('span', null, `${tr('embed.failedTitle')}: ${loadError || tr('embed.failedBody')}`), h('button', { type: 'button', style: anEmbedStyles.retry, onClick: retry }, tr('embed.retry')))
      else if (legacy) body = h('div', { style: anEmbedStyles.state, role: 'status' }, h('span', null, tr('embed.legacy')))
      else body = h('div', { ref: holderRef, style: { ...anEmbedStyles.stage, display: expanded ? 'none' : 'block' } },
        h('iframe', {
          key: `${callId}:${frameNonce}`, title: `${title} — ${tr('embed.interactive')}`, sandbox: 'allow-scripts', referrerPolicy: 'no-referrer', srcDoc: sandboxed,
          style: { ...anEmbedStyles.frame, transform: `scale(${scale})` },
        }),
      )
      const header = h('div', { style: anEmbedStyles.bar },
        h('div', { style: { display: 'flex', alignItems: 'baseline', minWidth: 0 } },
          h('strong', { style: anEmbedStyles.title, title }, title),
          h('span', { style: anEmbedStyles.tag }, tr('embed.interactive')),
        ),
        h('div', { style: anEmbedStyles.actions }, button(tr('embed.reset'), resetFrame, { title: tr('embed.reset') }), button(`⛶ ${tr('embed.expand')}`, expand, { title: tr('embed.expand') })),
      )
      const modal = expanded ? h('div', { style: anEmbedStyles.overlay, role: 'dialog', 'aria-modal': true, 'aria-label': title, onMouseDown: event => { if (event.target === event.currentTarget) setExpanded(false) } },
        h('div', { style: anEmbedStyles.panel },
          h('div', { style: anEmbedStyles.panelHead },
            h('strong', { style: { fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, `${title} · ${tr('embed.interactive')}`),
            h('button', { type: 'button', style: { ...anEmbedStyles.btn, color: 'inherit' }, onClick: close }, `✕ ${tr('embed.close')}`),
          ),
          h('div', { style: anEmbedStyles.panelStage },
            legacy ? h('div', { style: { ...anEmbedStyles.state, padding: 20 } }, tr('embed.legacy')) : h('iframe', {
              key: `full:${callId}:${frameNonce}`, title, sandbox: 'allow-scripts', referrerPolicy: 'no-referrer', srcDoc: sandboxed, style: anEmbedStyles.fullFrame,
            }),
          ),
        ),
      ) : null
      return h(React.Fragment, null, h('div', { style: anEmbedStyles.card, 'data-anatomy-toolview': callId }, header, body), modal)
    }

    function AnatomyToolCard({ callId, phase, block, t }) {
      const tr = typeof t === 'function' ? t : key => key
      // DSH 0.4 supplies an explicit phase and a stage-specific block. Fall back
      // to the recorded result kind only for older callers that omit phase.
      const isResult = phase === undefined ? Boolean(block && block.kind === 'tool-result') : phase === 'result'
      if (!isResult || !block) return h('div', { style: anEmbedStyles.state }, h('span', null, tr('embed.running')))
      if (block.isError) return h('div', { style: anEmbedStyles.state, role: 'alert' }, h('span', null, `${tr('embed.failedTitle')}: ${anatomyFirstLine(block.content)}`))
      const meta = anatomyMetaFrom(block.meta)
      if (meta === undefined) return h('div', { style: anEmbedStyles.state }, h('span', null, tr('embed.missingMeta')))
      return h(AnatomyInlinePreview, { meta, callId, t: tr })
    }

    return {
      inject: ['slots', 'locale', 'theme'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'anatomy: dictionaries')
        const translate = ctx.locale.bind(NS)
        const subscribeLocale = callback => ctx.locale.subscribe(callback)
        const disposers = []
        disposers.push(ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 40, label: () => translate('nav.label'),
        }, SidebarIcon)))
        disposers.push(ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
        }, props => h(AnatomySlot, { ...props, t: typeof props.t === 'function' ? props.t : translate, subscribeLocale }))))
        disposers.push(ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
          name: 'tool.call.toolview', key: 'anatomy_publish', locale: NS,
        }, AnatomyToolCard)))
        return () => {
          for (const dispose of disposers.splice(0).reverse()) dispose()
        }
      },
      __test: { AnatomyApp, WorkDetail, WorkCard, AnatomyToolCard, AnatomyInlinePreview, anatomyMetaFrom, anatomyLegacyViewer, sandboxDocument, PREVIEW_CSP, format, localized, safeDownloadName, ZH, EN },
    }
  },
})
