import parse, { Element, domToReact, type HTMLReactParserOptions } from 'html-react-parser'
import { CodeBlock } from '@/components/code-block'
import { MarkdownImage } from '@/components/markdown-image'

// The HTML is generated from repository-owned Markdown at build time.
// Keep only small interactive controls in the browser bundle.
export function ArticleContent({ html }: { html: string }) {
	const options: HTMLReactParserOptions = {
		replace(node) {
			if (!(node instanceof Element)) return
			if (node.name === 'img') {
				return <MarkdownImage src={node.attribs.src} alt={node.attribs.alt} title={node.attribs.title} width={node.attribs.width ? Number(node.attribs.width) : undefined} height={node.attribs.height ? Number(node.attribs.height) : undefined} />
			}
			if (node.name === 'pre' && 'data-code' in node.attribs) {
				return <CodeBlock code={node.attribs['data-code']}><pre className={node.attribs.class}>{domToReact(node.children as Parameters<typeof domToReact>[0])}</pre></CodeBlock>
			}
			if (node.name === 'table') {
				return <div className='article-table-scroll' role='region' aria-label='文章表格，可横向滚动' tabIndex={0}><table>{domToReact(node.children as Parameters<typeof domToReact>[0], options)}</table></div>
			}
		}
	}
	return <>{parse(html, options)}</>
}
