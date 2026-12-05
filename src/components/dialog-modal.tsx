'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'

interface DialogModalProps {
	label?: string
	open: boolean
	onClose: () => void
	children: ReactNode
	className?: string
	overlayClassName?: string
	disableCloseOnOverlay?: boolean
	lockScroll?: boolean
	closeOnEsc?: boolean
}

export function DialogModal({ open, onClose, children, label = '对话框', className, disableCloseOnOverlay = false, lockScroll = true, closeOnEsc = true }: DialogModalProps) {
	const [mounted, setMounted] = useState(false)
	const panelRef = useRef<HTMLDivElement>(null)
	const onCloseRef = useRef(onClose)
	onCloseRef.current = onClose

	useEffect(() => {
		setMounted(true)
	}, [])

	useEffect(() => {
		if (!lockScroll || !open) return
		const previous = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.body.style.overflow = previous
		}
	}, [lockScroll, open])

	useEffect(() => {
		if (!mounted || !open) return
		const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
		const selector = 'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]'
		const timer = requestAnimationFrame(() => {
			const panel = panelRef.current
			;(panel?.querySelector<HTMLElement>(selector) ?? panel)?.focus({ preventScroll: true })
		})
		const handler = (event: KeyboardEvent) => {
			const panel = panelRef.current
			if (!panel || panel.closest('[aria-hidden="true"]')) return
			// Only the topmost portal owns keyboard focus when dialogs are nested.
			const dialogs = document.querySelectorAll('[data-dialog-panel]')
			if (dialogs[dialogs.length - 1] !== panel) return
			if (event.key === 'Escape' && closeOnEsc) {
				event.preventDefault()
				onCloseRef.current()
			}
			if (event.key !== 'Tab') return
			const items = Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(item => item.getClientRects().length > 0)
			const first = items[0] ?? panel
			const last = items[items.length - 1] ?? panel
			if (!panel.contains(document.activeElement) || (event.shiftKey && (document.activeElement === first || document.activeElement === panel))) {
				event.preventDefault(); (event.shiftKey ? last : first).focus()
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault(); first.focus()
			}
		}
		window.addEventListener('keydown', handler)
		return () => {
			cancelAnimationFrame(timer)
			window.removeEventListener('keydown', handler)
			if (previous?.isConnected) previous.focus({ preventScroll: true })
		}
	}, [closeOnEsc, mounted, open])

	if (!mounted) return null

	return createPortal(
		<AnimatePresence>
			{open && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className={'fixed inset-0 z-50 flex items-center justify-center bg-card p-4 backdrop-blur-xl'}
					onClick={disableCloseOnOverlay ? undefined : onClose}>
					<motion.div
						ref={panelRef}
						data-dialog-panel
						role='dialog'
						aria-modal='true'
						aria-label={label}
						tabIndex={-1}
						initial={{ opacity: 0, scale: 0.8, y: 20 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.8, y: 20 }}
						className={cn('static', className)}
						onClick={e => e.stopPropagation()}>
						{children}
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>,
		document.body
	)
}
