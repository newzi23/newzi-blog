import { publicPosts } from '@/lib/posts.server'
import BlogPage from './blog-index-client'

export default function Page() {
	return <BlogPage initialItems={publicPosts} />
}
