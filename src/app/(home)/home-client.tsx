'use client'

import HiCard from '@/app/(home)/hi-card'
import ArtCard from '@/app/(home)/art-card'
import ClockCard from '@/app/(home)/clock-card'
import CalendarCard from '@/app/(home)/calendar-card'
import SocialButtons from '@/app/(home)/social-buttons'
import ShareCard from '@/app/(home)/share-card'
import AritcleCard from '@/app/(home)/aritcle-card'
import WriteButtons from '@/app/(home)/write-buttons'
import LikePosition from './like-position'
import HatCard from './hat-card'
import BeianCard from './beian-card'
import { useSize } from '@/hooks/use-size'
import { motion } from 'motion/react'
import { useLayoutEditStore } from './stores/layout-edit-store'
import { useConfigStore } from './stores/config-store'
import { toast } from 'sonner'
import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import SnowfallBackground from '@/layout/backgrounds/snowfall'
import type { BlogIndexItem } from '@/hooks/use-blog-index'
import { useCenterStore } from '@/hooks/use-center'
import './home-layout.css'

const ConfigDialog = dynamic(() => import('./config-dialog/index'), { ssr: false })

export default function HomeClient({ initialItems }: { initialItems: BlogIndexItem[] }) {
	const { maxSM } = useSize()
	const flowLayout = useCenterStore(state => state.width < 1200)
	const { cardStyles, configDialogOpen, setConfigDialogOpen, siteContent } = useConfigStore()
	const editing = useLayoutEditStore(state => state.editing)
	const saveEditing = useLayoutEditStore(state => state.saveEditing)
	const cancelEditing = useLayoutEditStore(state => state.cancelEditing)

	const handleSave = () => {
		saveEditing()
		toast.success('首页布局偏移已保存（尚未提交到远程配置）')
	}

	const handleCancel = () => {
		cancelEditing()
		toast.info('已取消此次拖拽布局修改')
	}

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === ',')) {
				e.preventDefault()
				setConfigDialogOpen(true)
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => {
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [setConfigDialogOpen])

	return (
		<>
			{siteContent.enableChristmas && <SnowfallBackground zIndex={0} count={!maxSM ? 125 : 20} />}

			{editing && (
				<div className='pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-6'>
					<div className='pointer-events-auto flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-2 shadow-lg backdrop-blur'>
						<span className='text-xs text-gray-600'>正在编辑首页布局，拖拽卡片调整位置</span>
						<div className='flex gap-2'>
							<motion.button
								type='button'
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
								onClick={handleCancel}
								className='rounded-xl border bg-white px-3 py-1 text-xs font-medium text-gray-700'>
								取消
							</motion.button>
							<motion.button type='button' whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSave} className='brand-btn px-3 py-1 text-xs'>
								保存偏移
							</motion.button>
						</div>
					</div>
				</div>
			)}

			<div className='home-cards' data-flow-layout={flowLayout}>
				{cardStyles.artCard?.enabled !== false && <div className='home-slot home-art'><ArtCard /></div>}
				{cardStyles.hiCard?.enabled !== false && <div className='home-slot home-profile'><HiCard /></div>}
				{!maxSM && cardStyles.clockCard?.enabled !== false && <div className='home-slot home-clock'><ClockCard /></div>}
				{!maxSM && cardStyles.calendarCard?.enabled !== false && <div className='home-slot home-calendar'><CalendarCard /></div>}
				{cardStyles.socialButtons?.enabled !== false && <div className='home-slot home-social'><SocialButtons /></div>}
				{!maxSM && cardStyles.shareCard?.enabled !== false && <div className='home-slot home-share'><ShareCard /></div>}
				{cardStyles.articleCard?.enabled !== false && <div className='home-slot home-articles'><AritcleCard initialItems={initialItems} /></div>}
				{!maxSM && cardStyles.writeButtons?.enabled !== false && <div className='home-slot home-write'><WriteButtons /></div>}
				{cardStyles.likePosition?.enabled !== false && <div className='home-slot home-like'><LikePosition /></div>}
				{cardStyles.hatCard?.enabled !== false && <div className='home-slot home-hat'><HatCard /></div>}
				{cardStyles.beianCard?.enabled !== false && <div className='home-slot home-beian'><BeianCard /></div>}
			</div>

			{siteContent.enableChristmas && <SnowfallBackground zIndex={2} count={!maxSM ? 125 : 20} />}
			{configDialogOpen && <ConfigDialog open onClose={() => setConfigDialogOpen(false)} />}
		</>
	)
}
