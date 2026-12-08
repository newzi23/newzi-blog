import type { MetadataRoute } from 'next'
import blogIndex from '@/../public/blogs/index.json'
import type { BlogIndexItem } from '@/app/blog/types'
import { getSiteUrl } from '@/lib/site-url'
import pictures from './pictures/list.json'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = getSiteUrl()
	const posts = blogIndex as BlogIndexItem[]

	const postEntries: MetadataRoute.Sitemap = posts
		.filter(post => post.slug && !post.hidden)
		.map(post => ({
			url: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
			changeFrequency: 'monthly',
			priority: 0.8
		}))

	// No modification date is recorded yet. Omit lastModified instead of
	// presenting publication or build time as the last content update.
	const staticEntries: MetadataRoute.Sitemap = ['', '/blog', '/about', '/projects', '/share', '/bloggers', '/snippets', ...(pictures.length > 0 ? ['/pictures'] : [])].map(route => ({
		url: `${baseUrl}${route}`,
		changeFrequency: 'weekly',
		priority: route === '' ? 1 : 0.6
	}))

	return [...staticEntries, ...postEntries]
}
