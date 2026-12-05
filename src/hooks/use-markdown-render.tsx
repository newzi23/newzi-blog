import { useEffect, useState, type ReactElement } from 'react'
import { renderMarkdown, type TocItem } from '@/lib/markdown-renderer'
import { ArticleContent } from '@/components/article-content'

type MarkdownRenderResult = {
	content: ReactElement | null
	toc: TocItem[]
	loading: boolean
}

export function useMarkdownRender(markdown: string): MarkdownRenderResult {
	const [content, setContent] = useState<ReactElement | null>(null)
	const [toc, setToc] = useState<TocItem[]>([])
	const [loading, setLoading] = useState<boolean>(true)

	useEffect(() => {
		let cancelled = false

		async function render() {
			setLoading(true)
			try {
				const { html, toc } = await renderMarkdown(markdown)
				if (!cancelled) {
					// Preview and published articles must preserve the same code/table structure.
					setContent(<ArticleContent html={html} />)
					setToc(toc)
				}
			} catch (error) {
				console.error('Markdown render error:', error)
				if (!cancelled) {
					setContent(null)
					setToc([])
				}
			} finally {
				if (!cancelled) setLoading(false)
			}
		}

		render()
		return () => { cancelled = true }
	}, [markdown])

	return { content, toc, loading }
}
