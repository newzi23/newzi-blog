import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import blogIndex from '@/../public/blogs/index.json'
import type { BlogIndexItem } from '@/app/blog/types'
import { renderMarkdown } from '@/lib/markdown-renderer'

export const publicPosts = (blogIndex as BlogIndexItem[]).filter(post => !post.hidden)

export const getPost = cache(async (slug: string) => {
	// Resolve through the published index before touching the filesystem.
	const post = publicPosts.find(item => item.slug === slug)
	if (!post) return null
	try {
		const markdown = await readFile(path.join(process.cwd(), 'public', 'blogs', post.slug, 'index.md'), 'utf8')
		return { ...post, ...await renderMarkdown(markdown) }
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
		throw error
	}
})
