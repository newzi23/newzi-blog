'use client'

import { useState } from 'react'
import { DialogModal } from '@/components/dialog-modal'

type MarkdownImageProps = {
	src: string
	alt?: string
	title?: string
	width?: number
	height?: number
}

export function MarkdownImage({ src, alt = '', title = '', width, height }: MarkdownImageProps) {
	const [display, setDisplay] = useState(false)

	return (
		<>
			<button type='button' onClick={() => setDisplay(true)} aria-label={`放大图片${alt ? `：${alt}` : ''}`} className='block w-full cursor-zoom-in rounded-xl'>
				<img src={src} alt={alt} title={title} width={width && Number.isFinite(width) && width > 0 ? width : undefined} height={height && Number.isFinite(height) && height > 0 ? height : undefined} loading='lazy' decoding='async' className='h-auto max-w-full transition-opacity hover:opacity-80' />
			</button>
			<DialogModal open={display} onClose={() => setDisplay(false)} label={alt || '图片预览'} className='relative max-w-none bg-transparent p-0'>
				<button type='button' onClick={() => setDisplay(false)} className='absolute top-2 right-2 z-10 rounded-full bg-white px-3 py-2 text-sm text-black' aria-label='关闭图片预览'>关闭</button>
				<img src={src} alt={alt} className='max-h-[90vh] max-w-full rounded-2xl object-contain' />
			</DialogModal>
		</>
	)
}
