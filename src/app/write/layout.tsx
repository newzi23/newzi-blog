import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import siteContent from '@/config/site-content.json'

const title = '写作编辑器'
const description = '博客写作与管理。'

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: '/write', types: { 'application/rss+xml': '/rss.xml' } },
	openGraph: {
		type: 'website',
		locale: 'zh_CN',
		siteName: siteContent.meta.title,
		title,
		description,
		url: '/write',
		images: [{ url: '/og-default.png', width: 1200, height: 630, alt: siteContent.meta.title }]
	},
	twitter: {
		card: 'summary_large_image',
		title,
		description,
		images: ['/og-default.png']
	},
	robots: { index: false, follow: false }
}

export default function SectionLayout({ children }: { children: ReactNode }) {
	return children
}
