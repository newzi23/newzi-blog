import { renderMarkdown } from '@/lib/markdown-renderer'
import initialData from './list.json'
import AboutClient from './about-client'

export default async function Page() {
	const { html } = await renderMarkdown(initialData.content)
	return <AboutClient initialHtml={html} />
}
