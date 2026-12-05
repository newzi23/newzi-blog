import { Marked, type Token, type Tokens } from 'marked'
import sanitizeHtml from 'sanitize-html'

// Keep Markdown, Shiki and KaTeX markup, while removing executable raw HTML.
const lengthStyle = [/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:em|ex|px|rem|%)?$/]
const markdownHtmlOptions: sanitizeHtml.IOptions = {
	allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'details', 'summary', 'input', 'svg', 'path', 'line'],
	allowedAttributes: {
		...sanitizeHtml.defaults.allowedAttributes,
		'*': ['class', 'id', 'style', 'aria-hidden'],
		img: ['src', 'alt', 'title', 'width', 'height'],
		pre: ['class', 'style', 'data-code'],
		input: ['type', 'checked', 'disabled'],
		svg: ['width', 'height', 'viewbox', 'preserveaspectratio', 'aria-hidden'],
		path: ['d'],
		line: ['x1', 'x2', 'y1', 'y2', 'stroke', 'stroke-width']
	},
	allowedStyles: {
		'*': {
			...Object.fromEntries(['height', 'width', 'min-width', 'top', 'left', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'padding-left', 'border-bottom-width', 'border-top-width', 'vertical-align', 'font-size'].map(property => [property, lengthStyle])),
			color: [/^#[\da-f]{3,8}$/i],
			'background-color': [/^#[\da-f]{3,8}$/i],
			'font-style': [/^(?:normal|italic)$/],
			'font-weight': [/^(?:normal|bold|[1-9]00)$/]
		}
	},
	transformTags: {
		input: (_tagName, attributes) => ({ tagName: 'input', attribs: { type: 'checkbox', disabled: '', ...('checked' in attributes ? { checked: '' } : {}) } })
	}
}

export type TocItem = { id: string; text: string; level: number }
export interface MarkdownRenderResult {
	html: string
	toc: TocItem[]
}

export function slugify(text: string): string {
	return text.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff\s-]/g, '').trim().replace(/\s+/g, '-')
}

function escapeHtml(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

function plainText(tokens: Token[]): string {
	return tokens.map(token => {
		if ('tokens' in token && token.tokens) return plainText(token.tokens)
		return 'text' in token ? String(token.text) : ''
	}).join('')
}

function stripFrontmatter(markdown: string): string {
	return markdown.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\s*(\r?\n|$)/, '')
}

// Share imports, never mutable parser configuration, between concurrent renders.
let shikiPromise: Promise<typeof import('shiki') | null> | undefined
let katexPromise: Promise<Pick<typeof import('katex'), 'renderToString'> | null> | undefined
function loadShiki() {
	return shikiPromise ??= import('shiki').catch(() => null)
}
function loadKatex() {
	return katexPromise ??= import('katex').then(mod => mod.default ?? mod).catch(() => null)
}

export async function renderMarkdown(markdown: string): Promise<MarkdownRenderResult> {
	const source = stripFrontmatter(markdown)
	const parser = new Marked()
	const toc: TocItem[] = []
	const headingIds = new Set<string>()
	const codeBlocks = new Map<string, { html: string; original: string }>()
	const katex = source.includes('$') ? await loadKatex() : null

	const renderMath = (text: string, displayMode: boolean) => {
		if (!katex) return escapeHtml(displayMode ? `$$${text}$$` : `$${text}$`)
		return katex.renderToString(text, { displayMode, throwOnError: false, output: 'html', strict: 'ignore' })
	}

	parser.use({
		renderer: {
			heading(token: Tokens.Heading) {
				const text = plainText(token.tokens)
				const base = slugify(text) || 'section'
				let id = base
				let suffix = 2
				while (headingIds.has(id)) id = `${base}-${suffix++}`
				headingIds.add(id)
				if (token.depth <= 3) toc.push({ id, text, level: token.depth })
				return `<h${token.depth} id="${id}">${this.parser.parseInline(token.tokens)}</h${token.depth}>`
			},
			code(token: Tokens.Code) {
				const block = codeBlocks.get(token.text)
				const original = block?.original ?? token.text
				const attribute = `data-code="${escapeHtml(original)}"`
				if (block?.html) return block.html.replace('<pre ', `<pre ${attribute} `)
				return `<pre ${attribute}><code>${escapeHtml(original)}</code></pre>`
			}
		},
		extensions: [
			{
				name: 'mathBlock', level: 'block',
				start: src => src.indexOf('$$'),
				tokenizer(src) {
					const match = src.match(/^\$\$([\s\S]+?)\$\$(?:\n+|$)/)
					if (match) return { type: 'mathBlock', raw: match[0], text: match[1].trim() }
				},
				renderer: token => `${renderMath(String(token.text ?? ''), true)}\n`
			},
			{
				name: 'mathInline', level: 'inline',
				start: src => { const index = src.indexOf('$'); return index < 0 ? undefined : index },
				tokenizer(src) {
					if (src.startsWith('$$') || src.startsWith('\\$')) return
					const match = src.match(/^\$([^\n$]+?)\$/)
					if (match?.[1].trim()) return { type: 'mathInline', raw: match[0], text: match[1].trim() }
				},
				renderer: token => renderMath(String(token.text ?? ''), false)
			}
		]
	})

	const tokens = parser.lexer(source)
	const codeTokens: Tokens.Code[] = []
	parser.walkTokens(tokens, token => { if (token.type === 'code') codeTokens.push(token as Tokens.Code) })
	const shiki = codeTokens.length ? await loadShiki() : null
	await Promise.all(codeTokens.map(async (token, index) => {
		const original = token.text
		const key = `__HIGHLIGHTED_CODE_${index}__`
		let html = ''
		if (shiki) {
			try { html = await shiki.codeToHtml(original, { lang: token.lang || 'text', theme: 'one-light' }) } catch { /* Unknown languages use escaped plain text. */ }
		}
		codeBlocks.set(key, { html, original })
		token.text = key
	}))
	return { html: sanitizeHtml(parser.parser(tokens), markdownHtmlOptions), toc }
}
