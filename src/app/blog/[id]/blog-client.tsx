'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useReadArticles } from '@/hooks/use-read-articles'
import { useConfigStore } from '@/app/(home)/stores/config-store'

export default function BlogInteractions({ slug }: { slug: string }) {
	const markAsRead = useReadArticles(state => state.markAsRead)
	const hideEditButton = useConfigStore(state => state.siteContent.hideEditButton ?? false)
	useEffect(() => { markAsRead(slug) }, [slug, markAsRead])
	return hideEditButton ? null : <Link href={`/write/${encodeURIComponent(slug)}`} className='absolute top-4 right-6 rounded-xl border bg-white/60 px-6 py-2 text-sm max-sm:hidden'>编辑</Link>
}
