import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import siteContent from '@/config/site-content.json'

const title = siteContent.meta.title
const description = siteContent.meta.description

export const metadata: Metadata = {
	title: { absolute: title },
	description,
	alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
	openGraph: {
		type: 'website',
		locale: 'zh_CN',
		siteName: siteContent.meta.title,
		title,
		description,
		url: '/',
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
