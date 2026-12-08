import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import siteContent from '@/config/site-content.json'
import pictures from './list.json'

const title = '图片收藏'
const description = 'newzi 的图片收藏。'

export const metadata: Metadata = {
	robots: pictures.length === 0 ? { index: false, follow: true } : undefined,
	title,
	description,
	alternates: { canonical: '/pictures', types: { 'application/rss+xml': '/rss.xml' } },
	openGraph: {
		type: 'website',
		locale: 'zh_CN',
		siteName: siteContent.meta.title,
		title,
		description,
		url: '/pictures',
		images: [{ url: '/og-default.png', width: 1200, height: 630, alt: siteContent.meta.title }]
	},
	twitter: {
		card: 'summary_large_image',
		title,
		description,
		images: ['/og-default.png']
	}
}

export default function SectionLayout({ children }: { children: ReactNode }) {
	return children
}
