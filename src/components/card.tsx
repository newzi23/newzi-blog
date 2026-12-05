'use client'

import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { type CSSProperties } from 'react'
import { useEntrancePhase } from '@/components/entrance-screen'

interface Props {
	className?: string
	order: number
	width: number
	height?: number
	x: number
	y: number
	children: React.ReactNode
}

export default function Card({ children, order, width, height, x, y, className }: Props) {
	const phase = useEntrancePhase()
	const reducedMotion = useReducedMotion()

	return (
		<motion.div
			className={cn('card squircle max-sm:max-w-[calc(100vw-2rem)]', phase === 'revealing' && !reducedMotion && 'entrance-card-reveal', className)}
			style={{ '--entrance-card-delay': `${Math.min(Math.max(order, 0), 7) * 40}ms` } as CSSProperties}
			initial={false}
			animate={{ left: x, top: y, width, height }}
			transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 280, damping: 30 }}
			whileHover={reducedMotion ? undefined : { scale: 1.025 }}
			whileTap={reducedMotion ? undefined : { scale: 0.985 }}>
			{children}
		</motion.div>
	)
}
