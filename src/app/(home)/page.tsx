import { publicPosts } from '@/lib/posts.server'
import HomeClient from './home-client'

export default function Home() {
	return <HomeClient initialItems={publicPosts} />
}
