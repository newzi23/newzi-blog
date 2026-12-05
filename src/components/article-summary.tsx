'use client'

import { useConfigStore } from '@/app/(home)/stores/config-store'
import { cn } from '@/lib/utils'

export function ArticleSummary({ summary }: { summary: string }) {
	const summaryInContent = useConfigStore(state => state.siteContent.summaryInContent ?? false)
	return <p className={cn('text-secondary mt-6 text-sm leading-relaxed', !summaryInContent && 'sm:hidden')}>{summary}</p>
}
