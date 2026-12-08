import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { absoluteUrl, getSiteUrl } from '@/lib/site-url'
import { getPost, publicPosts } from '@/lib/posts.server'
import { ArticleContent } from '@/components/article-content'
import { ArticleSummary } from '@/components/article-summary'
import { parsePostDate } from '@/lib/post-date'
import { BlogSidebar } from '@/components/blog-sidebar'
import { PostNavigation } from '@/components/post-navigation'
import BlogInteractions from './blog-client'

export const dynamicParams = false
export function generateStaticParams() {
	return publicPosts.map(post => ({ id: post.slug }))
}

type PageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { id } = await params
	const post = await getPost(id)
	if (!post) notFound()
	const url = `${getSiteUrl()}/blog/${encodeURIComponent(post.slug)}`
	const image = absoluteUrl(post.cover) || absoluteUrl('/og-default.png')
	const description = post.summary || post.title
	return {
		title: post.title,
		description,
		alternates: { canonical: url },
		openGraph: {
			type: 'article', title: post.title, description, url,
			images: image ? [{ url: image, alt: post.title }] : undefined,
			tags: post.tags,
			publishedTime: parsePostDate(post.date)?.toISOString(),
			modifiedTime: post.updated ? parsePostDate(post.updated)?.toISOString() : undefined
		},
		twitter: { card: 'summary_large_image', title: post.title, description, images: image ? [image] : undefined }
	}
}

export default async function Page({ params }: PageProps) {
	const { id } = await params
	const post = await getPost(id)
	if (!post) notFound()
	const publishedDate = parsePostDate(post.date)
	const updatedDate = post.updated ? parsePostDate(post.updated) : null
	const formatDate = (value: Date) => new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Shanghai' }).format(value)
	const date = publishedDate ? formatDate(publishedDate) : null
	return (
		<div className='mx-auto flex max-w-[1140px] justify-center gap-6 px-6 pt-28 pb-12 max-sm:px-3'>
			<article className='card bg-article static min-w-0 flex-1 rounded-2xl p-8 max-sm:p-5'>
				<header>
					<h1 className='text-center text-2xl leading-snug font-semibold text-balance'>{post.title}</h1>
					<div className='text-secondary mt-4 flex flex-wrap justify-center gap-3 text-sm'>{post.tags.map(tag => <span key={tag}>#{tag}</span>)}</div>
					{date && <time dateTime={publishedDate!.toISOString()} className='text-secondary mt-3 block text-center text-sm'>{date}</time>}
					{updatedDate && <p className='text-secondary mt-2 text-center text-xs'>内容更新于 <time dateTime={updatedDate.toISOString()}>{formatDate(updatedDate)}</time></p>}
					{post.environment && <p className='text-secondary mt-4 rounded-xl border bg-white/30 p-3 text-sm leading-relaxed'>适用环境：{post.environment}</p>}
					{post.summary && <ArticleSummary summary={post.summary} />}
				</header>
				{post.toc.length > 0 && (
					<details className='my-6 rounded-xl border bg-white/30 p-4 sm:hidden'>
						<summary className='cursor-pointer text-sm font-medium'>文章目录 · {post.toc.length} 节</summary>
						<nav aria-label='文章目录' className='mt-3 max-h-72 space-y-3 overflow-auto text-sm'>
							{post.toc.map(item => <a key={item.id} href={`#${item.id}`} className='hover:text-brand block leading-relaxed' style={{ paddingLeft: Math.max(0, item.level - 2) * 12 }}>{item.text}</a>)}
						</nav>
					</details>
				)}
				<div className='prose mt-6 max-w-none cursor-text'><ArticleContent html={post.html} /></div>
				<PostNavigation post={post} posts={publicPosts} />
			</article>
			<BlogSidebar cover={post.cover} summary={post.summary} toc={post.toc} slug={post.slug} />
			<BlogInteractions slug={post.slug} />
		</div>
	)
}
