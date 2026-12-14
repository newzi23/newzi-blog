import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCenterStore } from '@/hooks/use-center'
import Card from '@/components/card'
import { useConfigStore } from './stores/config-store'
import { HomeDraggableLayer } from './home-draggable-layer'

function getGreeting() {
	const hour = new Date().getHours()

	if (hour >= 6 && hour < 12) {
		return 'Good Morning'
	} else if (hour >= 12 && hour < 18) {
		return 'Good Afternoon'
	} else if (hour >= 18 && hour < 22) {
		return 'Good Evening'
	} else {
		return 'Good Night'
	}
}

export default function HiCard() {
	const center = useCenterStore()
	const { cardStyles, siteContent } = useConfigStore()
	const [greeting, setGreeting] = useState('Hello')
	useEffect(() => {
		const update = () => setGreeting(getGreeting())
		update()
		const timer = window.setInterval(update, 60_000)
		return () => window.clearInterval(timer)
	}, [])
	const styles = cardStyles.hiCard
	const username = siteContent.meta.username || 'Suni'

	const x = styles.offsetX !== null ? center.x + styles.offsetX : center.x - styles.width / 2
	const y = styles.offsetY !== null ? center.y + styles.offsetY : center.y - styles.height / 2

	return (
		<HomeDraggableLayer cardKey='hiCard' x={x} y={y} width={styles.width} height={styles.height}>
			<Card order={styles.order} width={styles.width} height={styles.height} x={x} y={y} className='relative text-center max-sm:static max-sm:translate-0'>
				{siteContent.enableChristmas && (
					<>
						<img
							src='/images/christmas/snow-1.webp'
							alt='Christmas decoration'
							className='pointer-events-none absolute'
							style={{ width: 180, left: -20, top: -25, opacity: 0.9 }}
						/>
						<img
							src='/images/christmas/snow-2.webp'
							alt='Christmas decoration'
							className='pointer-events-none absolute'
							style={{ width: 160, bottom: -12, right: -8, opacity: 0.9 }}
						/>
					</>
				)}
				<img src='/images/avatar.png' alt={`${username} 的头像`} width={96} height={96} className='mx-auto rounded-full' style={{ boxShadow: ' 0 16px 32px -5px #E2D9CE' }} />
				<h1 className='font-averia mt-3 text-2xl'>
					{greeting} <br /> I'm <span className='text-linear text-[32px]'>{username}</span>
				</h1>
				<p className='text-secondary mx-auto mt-3 max-w-64 text-sm leading-relaxed'>
					想看：<Link href='/blog/niri-shortcuts-and-config' className='underline underline-offset-2'>桌面配置</Link> · <Link href='/blog/openlist-on-cloudflare-workers' className='underline underline-offset-2'>自建服务</Link> · <Link href='/blog/hexo-to-nextjs' className='underline underline-offset-2'>本站写作流程</Link>
				</p>
			</Card>
		</HomeDraggableLayer>
	)
}
