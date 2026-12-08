import Link from 'next/link'
import type { BlogIndexItem } from '@/app/blog/types'
import { GITHUB_CONFIG } from '@/consts'
import { parsePostDate } from '@/lib/post-date'
import { getSiteUrl } from '@/lib/site-url'

type PostNavigationProps = {
	post: BlogIndexItem
	posts: BlogIndexItem[]
}

const postHref = (post: BlogIndexItem) => `/blog/${encodeURIComponent(post.slug)}`
const linkStyle = 'rounded-xl border bg-white/30 p-4 transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'

export function PostNavigation({ post, posts }: PostNavigationProps) {
	const orderedPosts = posts
		.filter(item => !item.hidden)
		.toSorted((a, b) => (parsePostDate(a.date)?.getTime() ?? 0) - (parsePostDate(b.date)?.getTime() ?? 0) || a.slug.localeCompare(b.slug))
	const index = orderedPosts.findIndex(item => item.slug === post.slug)
	const previous = index > 0 ? orderedPosts[index - 1] : undefined
	const next = index >= 0 ? orderedPosts[index + 1] : undefined
	const tags = new Set(post.tags)
	const related = orderedPosts
		.filter(item => item.slug !== post.slug)
		.map(item => ({
			item,
			score: (post.category && item.category === post.category ? 2 : 0) + item.tags.filter(tag => tags.has(tag)).length
		}))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score || (parsePostDate(b.item.date)?.getTime() ?? 0) - (parsePostDate(a.item.date)?.getTime() ?? 0))
		.slice(0, 2)
	const feedbackUrl = `https://github.com/${GITHUB_CONFIG.OWNER}/${GITHUB_CONFIG.REPO}/issues/new?${new URLSearchParams({
		title: `文章反馈：${post.title}`,
		body: `文章：${post.title}\n链接：${getSiteUrl()}${postHref(post)}\n\n问题或建议：\n`
	})}`

	return (
		<footer className='mt-10 space-y-6 border-t pt-6'>
			<nav aria-label='文章前后导航' className='grid gap-3 sm:grid-cols-2'>
				{previous && <Link href={postHref(previous)} rel='prev' className={linkStyle}>
					<span className='text-secondary block text-xs'>← 上一篇 · 更早发布</span>
					<span className='mt-2 block text-sm leading-relaxed break-words'>{previous.title}</span>
				</Link>}
				{next && <Link href={postHref(next)} rel='next' className={`${linkStyle} sm:col-start-2`}>
					<span className='text-secondary block text-xs'>下一篇 · 更新发布 →</span>
					<span className='mt-2 block text-sm leading-relaxed break-words'>{next.title}</span>
				</Link>}
			</nav>
			{related.length > 0 && <section aria-labelledby='related-posts-title'>
				<h2 id='related-posts-title' className='text-base font-semibold'>相关阅读</h2>
				<ul className='mt-3 space-y-2'>
					{related.map(({ item }) => <li key={item.slug}>
						<Link href={postHref(item)} className='inline-block rounded text-sm leading-relaxed underline decoration-current/30 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4'>{item.title}</Link>
					</li>)}
				</ul>
			</section>}
			<div className='flex flex-wrap items-center justify-between gap-4 text-sm'>
				<Link href='/blog' className='rounded underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4'>← 返回全部文章</Link>
				<a href={feedbackUrl} target='_blank' rel='noopener noreferrer' className='text-secondary rounded underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4'>发现错误？去 GitHub 反馈 ↗</a>
			</div>
		</footer>
	)
}
