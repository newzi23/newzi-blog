'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type PropsWithChildren } from 'react'
import { usePathname } from 'next/navigation'
import siteContent from '@/config/site-content.json'

type EntrancePhase = 'idle' | 'playing' | 'revealing'
const EntranceContext = createContext<EntrancePhase>('idle')
const SESSION_KEY = 'newzi:entrance-seen:v1'
let seenInThisDocument = false

export const useEntrancePhase = () => useContext(EntranceContext)

/** The page is never hidden: this optional, client-only curtain can always fail open. */
export function EntranceProvider({ children }: PropsWithChildren) {
	const pathname = usePathname()
	const [phase, setPhase] = useState<EntrancePhase>('idle')
	const skipRef = useRef<HTMLButtonElement>(null)
	const previousFocus = useRef<HTMLElement | null>(null)
	const decision = useRef<{ pathname: string; play: boolean } | null>(null)
	const close = useCallback(() => setPhase(current => current === 'playing' ? 'revealing' : current), [])

	useEffect(() => {
		setPhase('idle')
		if (pathname !== '/') {
			decision.current = { pathname, play: false }
			return
		}
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
		if (decision.current?.pathname !== pathname) {
			let seen = seenInThisDocument
			try {
				seen ||= sessionStorage.getItem(SESSION_KEY) === '1'
				sessionStorage.setItem(SESSION_KEY, '1')
			} catch {
				// Private browsing or unavailable storage still gets a document-level guard.
			}
			decision.current = { pathname, play: !seen && !reducedMotion.matches }
			seenInThisDocument = true
		}
		if (!decision.current.play || reducedMotion.matches) return

		previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
		setPhase('playing')
		const exitTimer = window.setTimeout(close, 2700)
		const safetyTimer = window.setTimeout(() => setPhase('idle'), 4800)
		const onMotionChange = () => { if (reducedMotion.matches) setPhase('idle') }
		reducedMotion.addEventListener('change', onMotionChange)
		return () => {
			window.clearTimeout(exitTimer)
			window.clearTimeout(safetyTimer)
			reducedMotion.removeEventListener('change', onMotionChange)
		}
	}, [pathname, close])

	useEffect(() => {
		if (phase === 'idle') return
		if (phase === 'revealing') {
			if (document.activeElement === skipRef.current) {
				const target = previousFocus.current
				if (target && target !== document.body && target.isConnected) target.focus({ preventScroll: true })
				else skipRef.current?.blur()
			}
			const timer = window.setTimeout(() => setPhase('idle'), 1100)
			return () => window.clearTimeout(timer)
		}
		skipRef.current?.focus({ preventScroll: true })
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Tab') {
				event.preventDefault()
				skipRef.current?.focus({ preventScroll: true })
			} else if (['Escape', 'Enter', ' '].includes(event.key)) {
				event.preventDefault()
				close()
			}
		}
		window.addEventListener('keydown', onKeyDown)
		return () => window.removeEventListener('keydown', onKeyDown)
	}, [phase, close])

	const visiblePhase = pathname === '/' ? phase : 'idle'
	return (
		<EntranceContext.Provider value={visiblePhase}>
			{children}
			{visiblePhase !== 'idle' && (
				<div
					className={`entrance-screen${visiblePhase === 'revealing' ? ' entrance-screen--exit' : ''}`}
					role={visiblePhase === 'playing' ? 'dialog' : undefined}
					aria-modal={visiblePhase === 'playing' ? true : undefined}
					aria-labelledby='entrance-title'
					aria-hidden={visiblePhase === 'revealing' ? true : undefined}
					style={{ '--entrance-accent': siteContent.theme.colorBrand, '--entrance-gold': siteContent.theme.colorBrandSecondary } as CSSProperties}>
					<div className='entrance-halo entrance-halo--blue' aria-hidden='true' />
					<div className='entrance-halo entrance-halo--gold' aria-hidden='true' />
					<div className='entrance-grid' aria-hidden='true' />
					<div className='entrance-orbit' aria-hidden='true'><span /><span /><span /></div>
					<div className='entrance-monogram' aria-hidden='true'><span /><span /></div>
					<div className='entrance-profile'>
						<div className='entrance-eyebrow'>A LITTLE SPACE ON THE INTERNET</div>
						<div className='entrance-avatar-frame'>
							<span className='entrance-avatar-ring' aria-hidden='true' />
							<img src='/images/avatar.png' alt='' width={96} height={96} loading='eager' decoding='async' />
							<span className='entrance-avatar-spark' aria-hidden='true'>✦</span>
						</div>
						<p className='entrance-author'>{siteContent.meta.username}</p>
						<div className='entrance-rule' aria-hidden='true' />
						<h2 id='entrance-title'>{siteContent.meta.title}</h2>
						<p className='entrance-signature'>记录折腾，也收藏生活里的微光。</p>
						<div className='entrance-rule entrance-rule--bottom' aria-hidden='true' />
					</div>
					<div className='entrance-footer'>
						<span className='entrance-welcome'><i aria-hidden='true' /> 很高兴在这里遇见你</span>
						<button ref={skipRef} type='button' onClick={close} tabIndex={visiblePhase === 'playing' ? 0 : -1} className='entrance-skip'>进入博客 <span aria-hidden='true'>↗</span><kbd>Esc</kbd></button>
					</div>
					<div className='entrance-progress' aria-hidden='true' />
				</div>
			)}
		</EntranceContext.Provider>
	)
}
