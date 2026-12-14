import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import siteContent from '@/config/site-content.json'

const title = '博客推荐'
const description = '个人整理的博客推荐与阅读理由，从本站原作者开始逐步收录。'

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: '/bloggers', types: { 'application/rss+xml': '/rss.xml' } },
	openGraph: {
		type: 'website',
		locale: 'zh_CN',
		siteName: siteContent.meta.title,
		title,
		description,
		url: '/bloggers',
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
