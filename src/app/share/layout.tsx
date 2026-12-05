import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import siteContent from '@/config/site-content.json'

const title = '推荐分享'
const description = '分享值得一看的工具、资源与网站。'

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: '/share', types: { 'application/rss+xml': '/rss.xml' } },
	openGraph: {
		type: 'website',
		locale: 'zh_CN',
		siteName: siteContent.meta.title,
		title,
		description,
		url: '/share',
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
