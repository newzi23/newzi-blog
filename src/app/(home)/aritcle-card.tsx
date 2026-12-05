import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { useBlogIndex, type BlogIndexItem } from '@/hooks/use-blog-index'
import { useConfigStore } from './stores/config-store'
import { CARD_SPACING } from '@/consts'
import dayjs from 'dayjs'
import Link from 'next/link'
import { HomeDraggableLayer } from './home-draggable-layer'

export default function ArticleCard({ initialItems }: { initialItems: BlogIndexItem[] }) {
	const center = useCenterStore()
	const { cardStyles, siteContent } = useConfigStore()
	const { items, loading, error, retry } = useBlogIndex(initialItems)
	// Never mutate SWR's shared array when ordering the public homepage preview.
	const latestPosts = [...items].filter(item => !item.hidden).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3)
	const styles = cardStyles.articleCard
	const hiCardStyles = cardStyles.hiCard
	const socialButtonsStyles = cardStyles.socialButtons
	const navStyles = cardStyles.navCard

	// Occupy the two left columns; the clock/calendar keep their separate right column.
	const x = styles.offsetX !== null ? center.x + styles.offsetX : center.x - hiCardStyles.width / 2 - CARD_SPACING - navStyles.width
	const y = styles.offsetY !== null ? center.y + styles.offsetY : center.y + hiCardStyles.height / 2 + CARD_SPACING + (socialButtonsStyles.enabled !== false ? socialButtonsStyles.height + CARD_SPACING : 0)

	return (
		<HomeDraggableLayer cardKey='articleCard' x={x} y={y} width={styles.width}>
			<Card order={styles.order} width={styles.width} x={x} y={y} className='space-y-4 max-sm:static'>
				{siteContent.enableChristmas && <img src='/images/christmas/snow-9.webp' alt='' className='pointer-events-none absolute' style={{ width: 140, left: -12, top: -16, opacity: 0.8 }} />}
				<div className='flex items-center justify-between gap-3'>
					<h2 className='text-base font-medium'>最新文章</h2>
					<Link href='/blog' className='text-secondary rounded-lg px-2 py-2 text-xs hover:text-primary'>全部文章 ↗</Link>
				</div>
				{latestPosts.length > 0 ? (
					<ul className='divide-y divide-white/70'>
						{latestPosts.map(blog => (
							<li key={blog.slug}>
								<Link href={`/blog/${blog.slug}`} className='flex gap-4 rounded-xl py-4 transition-opacity hover:opacity-80 max-sm:gap-3'>
									{blog.cover && <img src={blog.cover} alt='' width={72} height={72} loading='lazy' className='h-[72px] w-[72px] shrink-0 rounded-xl border object-cover max-sm:h-12 max-sm:w-12' />}
									<div className='min-w-0 flex-1'>
										<h3 className='line-clamp-2 text-sm leading-relaxed font-medium'>{blog.title || blog.slug}</h3>
										{blog.summary && <p className='text-secondary mt-1 line-clamp-2 text-xs leading-relaxed'>{blog.summary}</p>}
										<time dateTime={blog.date} className='text-secondary mt-2 block text-xs'>{dayjs(blog.date).format('YYYY/M/D')}</time>
									</div>
								</Link>
							</li>
						))}
					</ul>
				) : error ? (
					<div role='status' className='text-secondary py-4 text-sm'>文章加载失败。<button type='button' onClick={() => void retry()} className='ml-2 underline'>重试</button></div>
				) : <p className='text-secondary py-4 text-sm'>{loading ? '加载中...' : '暂无文章'}</p>}
			</Card>
		</HomeDraggableLayer>
	)
}
