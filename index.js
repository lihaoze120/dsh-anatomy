import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAnatomyHandler, ROUTE_PREFIX, validateBuiltinCatalog } from './lib/catalog.js'
import { normalizeConfig, publishWork, VARIANTS } from './lib/library.js'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
export const name = 'anatomy'
export const inject = ['skills', 'tools', 'webServer', 'workingDirectory']

function readSkill() {
  const raw = readFileSync(path.join(rootDir, 'skill', 'anatomy', 'SKILL.md'), 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw)
  if (!match) throw new Error('Anatomy 技能文件缺少 frontmatter。')
  const description = /^description:\s*(.+)$/m.exec(match[1])?.[1]?.trim()
  if (!description) throw new Error('Anatomy 技能文件缺少 description。')
  return { description, content: match[2].trim() }
}

function registerPublishTool(ctx, settings) {
  const outputSchema = {
    type: 'object',
    additionalProperties: false,
    required: ['id', 'title', 'summary', 'variants', 'createdAt', 'updatedAt', 'replaced', 'libraryDir'],
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      summary: { type: 'string' },
      variants: { type: 'array', items: { type: 'string', enum: [...VARIANTS] } },
      createdAt: { type: 'string' },
      updatedAt: { type: 'string' },
      replaced: { type: 'boolean' },
      libraryDir: { type: 'string' },
    },
  }
  return ctx.tools.register({
    name: 'anatomy_publish',
    description:
      '把一个已经完成并验证过的 Anatomy 独立 HTML 成品发布到「Anatomy 工坊 → 我的作品」，并让用户在对话里的发布卡片内直接交互预览、全屏或继续在工坊查看。只有用户要把作品收进 Anatomy 工坊时调用；普通文件交付不要调用。只接受当前会话工作区内自包含的 .html：脚本、样式、字体和图像须内嵌，不能依赖外部资源、带 src 的 iframe 或本地服务器；仅允许无 src 的自包含 srcdoc 内嵌框。入馆前会复制文件并校验，不会运行作品。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['title'],
      properties: {
        title: { type: 'string', description: '作品在画廊里显示的标题，1–120 个字符。' },
        summary: { type: 'string', description: '可选的一两句说明：它解释了哪个原理、用户能怎么操作，最多 500 个字符。' },
        id: { type: 'string', description: '可选的稳定 ID，只含小写字母、数字和连字符，最长 48。省略时自动生成；更新同一作品时复用 ID 并传 replace: true。' },
        lightPath: { type: 'string', description: '浅色版独立 HTML 的路径，相对当前会话工作区或位于其中的绝对路径。与 darkPath 至少提供一个。' },
        darkPath: { type: 'string', description: '深色版独立 HTML 的路径，相对当前会话工作区或位于其中的绝对路径。与 lightPath 至少提供一个。' },
        replace: { type: 'boolean', description: '默认 false；同 ID 已存在时会报冲突。只有明确要更新时才传 true：新发布给出的主题集合会整体替换旧版本，旧版本不保留历史。' },
      },
    },
    output: {
      schema: outputSchema,
      render: (_args, value) => [{
        type: 'text',
        text: `${value.replaced ? '已更新' : '已发布'}到 Anatomy 工坊 → 我的作品：「${value.title}」（ID：${value.id}；版本：${value.variants.join('、')}）。让用户打开侧边栏的 Anatomy 工坊，在「我的作品」里点刷新即可看到。库目录：${value.libraryDir}`,
      }],
      presentationMeta: (_args, value) => ({
        kind: 'anatomy-published',
        id: value.id,
        title: value.title,
        summary: value.summary || '',
        variants: value.variants,
        theme: value.variants.includes('light') ? 'light' : value.variants[0],
      }),
    },
    async execute(args, exec) {
      if (!exec.agent) throw new Error('anatomy_publish 只能在代理会话中发布当前工作区的作品。')
      let workspace
      try {
        workspace = ctx.workingDirectory.get(exec.agent.session)
      } catch {
        throw new Error('anatomy_publish 无法确定当前会话的工作区。')
      }
      const result = await publishWork({
        libraryDir: settings.libraryDir,
        workspace,
        input: args,
        maxHtmlBytes: settings.maxHtmlBytes,
        signal: exec.signal,
      })
      return { ...result.work, replaced: result.replaced, libraryDir: settings.libraryDir }
    },
  })
}

export function apply(ctx, config = {}) {
  const settings = normalizeConfig(config)
  const builtinRaw = JSON.parse(readFileSync(path.join(rootDir, 'assets', 'builtin.json'), 'utf8'))
  const builtins = validateBuiltinCatalog(builtinRaw, rootDir)
  const skill = readSkill()
  const disposers = []
  disposers.push(ctx.skills.register({
    name: 'anatomy',
    description: skill.description,
    source: 'bundled',
    provider: 'anatomy',
    content: skill.content,
    path: path.join(rootDir, 'skill', 'anatomy', 'SKILL.md'),
    resourceBase: { kind: 'directory', path: path.join(rootDir, 'skill', 'anatomy') },
  }))
  disposers.push(registerPublishTool(ctx, settings))
  const handler = createAnatomyHandler({
    rootDir,
    libraryDir: settings.libraryDir,
    maxHtmlBytes: settings.maxHtmlBytes,
    builtins,
  })
  try {
    disposers.push(ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      auth: 'required',
      handler,
    }))
  } catch (error) {
    // During a hot reload the old Anatomy fiber can still own `/anatomy` when
    // the new one activates. The route handler is the same local library API;
    // keep that route alive rather than leaving the whole plugin disabled.
    if (!/duplicate .*route/i.test(String(error?.message || ''))) throw error
    console.warn('[anatomy] reusing the existing /anatomy route during hot reload')
  }
  return () => {
    for (const dispose of disposers.splice(0).reverse()) {
      try {
        dispose()
      } catch (error) {
        console.error('[anatomy] cleanup failed:', error)
      }
    }
  }
}
