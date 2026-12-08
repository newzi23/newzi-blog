'use client'

import Card from '@/components/card'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { useCenterStore } from '@/hooks/use-center'
import { CARD_SPACING } from '@/consts'
import ScrollOutlineSVG from '@/svgs/scroll-outline.svg'
import ScrollFilledSVG from '@/svgs/scroll-filled.svg'
import ProjectsFilledSVG from '@/svgs/projects-filled.svg'
import ProjectsOutlineSVG from '@/svgs/projects-outline.svg'
import AboutFilledSVG from '@/svgs/about-filled.svg'
import AboutOutlineSVG from '@/svgs/about-outline.svg'
import ShareFilledSVG from '@/svgs/share-filled.svg'
import ShareOutlineSVG from '@/svgs/share-outline.svg'
import WebsiteFilledSVG from '@/svgs/website-filled.svg'
import WebsiteOutlineSVG from '@/svgs/website-outline.svg'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { cn } from '@/lib/utils'
import { useSize } from '@/hooks/use-size'
import { useConfigStore } from '@/app/(home)/stores/config-store'
import { HomeDraggableLayer } from '@/app/(home)/home-draggable-layer'

const list = [
	{
		icon: ScrollOutlineSVG,
		iconActive: ScrollFilledSVG,
		label: '近期文章',
		shortLabel: '文章',
		href: '/blog'
	},
	{
		icon: ProjectsOutlineSVG,
		iconActive: ProjectsFilledSVG,
		label: '项目与服务',
		shortLabel: '项目',
		href: '/projects'
	},
	{
		icon: AboutOutlineSVG,
		iconActive: AboutFilledSVG,
		label: '关于网站',
		shortLabel: '关于',
		href: '/about'
	},
	{
		icon: ShareOutlineSVG,
		iconActive: ShareFilledSVG,
		label: '推荐分享',
		shortLabel: '推荐',
		href: '/share'
	},
	{
		icon: WebsiteOutlineSVG,
		iconActive: WebsiteFilledSVG,
		label: '优秀博客',
		shortLabel: '博客',
		href: '/bloggers'
	}
]

const extraSize = 2

export default function NavCard() {
	const pathname = usePathname()
	const center = useCenterStore()
	const [show, setShow] = useState(false)
	const { maxSM } = useSize()
	const [hoveredIndex, setHoveredIndex] = useState<number>(0)
	const { siteContent, cardStyles } = useConfigStore()
	const styles = cardStyles.navCard
	const hiCardStyles = cardStyles.hiCard

	const activeIndex = useMemo(() => {
		const index = list.findIndex(item => pathname === item.href || pathname.startsWith(`${item.href}/`))
		return index >= 0 ? index : undefined
	}, [pathname])

	useEffect(() => {
		setShow(true)
	}, [])

	let form = useMemo(() => {
		if (pathname == '/') return 'full'
		else if (pathname == '/write') return 'mini'
		else return 'icons'
	}, [pathname])
	const compactHome = pathname === '/' && center.width < 1200
	if (maxSM || compactHome) form = 'icons'

	const itemHeight = form === 'full' ? 52 : 44

	let position = useMemo(() => {
		if (form === 'full') {
			const x = styles.offsetX !== null ? center.x + styles.offsetX : center.x - hiCardStyles.width / 2 - styles.width - CARD_SPACING
			const y = styles.offsetY !== null ? center.y + styles.offsetY : center.y + hiCardStyles.height / 2 - styles.height
			return { x, y }
		}

		return {
			x: 24,
			y: 16
		}
	}, [form, center, styles, hiCardStyles])

	const size = useMemo(() => {
		if (form === 'mini') return { width: 64, height: 64 }
		else if (form === 'icons') return { width: Math.min(340, Math.max(0, (center.width || 372) - 32)), height: 76 }
		else return { width: styles.width, height: styles.height }
	}, [form, styles, center.width])
	const iconGap = Math.max(0, (size.width - 24 - 32 - list.length * itemHeight) / list.length)

	useEffect(() => {
		if (form === 'icons' && activeIndex !== undefined && hoveredIndex !== activeIndex) {
			const timer = setTimeout(() => {
				setHoveredIndex(activeIndex)
			}, 1500)
			return () => clearTimeout(timer)
		}
	}, [hoveredIndex, activeIndex, form])

	if (maxSM || compactHome) position = { x: center.x - size.width / 2, y: 16 }

	if (show)
		return (
			<nav aria-label='主导航'>
				<HomeDraggableLayer cardKey='navCard' x={position.x} y={position.y} width={styles.width} height={styles.height}>
					<Card
						order={styles.order}
						width={size.width}
						height={size.height}
						x={position.x}
						y={position.y}
						className={clsx(form != 'full' && 'overflow-hidden', form === 'mini' && 'p-3', form === 'icons' && 'flex items-center p-3')}>
						{form === 'full' && siteContent.enableChristmas && (
							<>
								<img
									src='/images/christmas/snow-4.webp'
									alt='Christmas decoration'
									className='pointer-events-none absolute'
									style={{ width: 160, left: -18, top: -20, opacity: 0.9 }}
								/>
							</>
						)}

						<Link
							className='flex shrink-0 items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
							href='/'
							aria-label={`${siteContent.meta.title} 首页`}
							title='返回首页'
							aria-current={pathname === '/' ? 'page' : undefined}
							style={form === 'icons' ? { marginRight: iconGap } : undefined}>
							<img src='/images/avatar.png' alt='' width={40} height={40} style={{ boxShadow: ' 0 12px 20px -5px #E2D9CE' }} className={cn('rounded-full', form === 'icons' && 'h-8 w-8')} />
							{form === 'full' && <span className='font-averia mt-1 text-2xl leading-none font-medium'>{siteContent.meta.title}</span>}
						</Link>

						{(form === 'full' || form === 'icons') && (
							<>
								{form !== 'icons' && <div className='text-secondary mt-6 text-sm uppercase'>General</div>}

								<div
									className={cn('relative mt-2 space-y-2', form === 'icons' && 'mt-0 flex items-center space-y-0')}
									style={form === 'icons' ? { gap: iconGap } : undefined}>
									<motion.div
										aria-hidden='true'
										className='pointer-events-none absolute max-w-[230px] rounded-full border'
										layoutId='nav-hover'
										initial={false}
										animate={
											form === 'icons'
												? {
														left: hoveredIndex * (itemHeight + iconGap) - extraSize,
														top: -extraSize,
														width: itemHeight + extraSize * 2,
														height: 52 + extraSize * 2
													}
												: { top: hoveredIndex * (itemHeight + 8), left: 0, width: '100%', height: itemHeight }
										}
										transition={{
											type: 'spring',
											stiffness: 400,
											damping: 30
										}}
										style={{ backgroundImage: 'linear-gradient(to right bottom, var(--color-border) 60%, var(--color-card) 100%)' }}
									/>

									{list.map((item, index) => (
										<Link
											key={item.href}
											href={item.href}
											aria-label={item.label}
											title={item.label}
											aria-current={pathname === item.href ? 'page' : activeIndex === index ? 'location' : undefined}
											className={cn('text-secondary text-md relative z-10 flex items-center gap-3 rounded-full px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand', form === 'icons' && 'h-[52px] w-11 shrink-0 flex-col justify-center gap-1 p-0')}
											onFocus={() => setHoveredIndex(index)}
											onMouseEnter={() => setHoveredIndex(index)}>
											<div aria-hidden='true' className={cn('relative flex h-7 w-7 items-center justify-center', form === 'icons' && 'h-5 w-5')}>
												{hoveredIndex == index ? <item.iconActive className={cn('text-brand-ink absolute h-7 w-7', form === 'icons' && 'h-5 w-5')} /> : <item.icon className={cn('absolute h-7 w-7', form === 'icons' && 'h-5 w-5')} />}
											</div>
											<span className={clsx(index == hoveredIndex && 'text-primary font-medium', form === 'icons' && 'text-[10px] leading-3')}>{form === 'icons' ? item.shortLabel : item.label}</span>
										</Link>
									))}
								</div>
							</>
						)}
					</Card>
				</HomeDraggableLayer>
			</nav>
		)
}
