/** Obsidian dates without an offset are authored in China Standard Time. */
export function parsePostDate(value: string): Date | null {
	const input = value.trim()
	if (!input) return null
	const normalized = /^\d{4}-\d{2}-\d{2}$/.test(input)
		? `${input}T00:00:00+08:00`
		: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(input)
			? `${input}+08:00`
			: input
	const date = new Date(normalized)
	return Number.isNaN(date.getTime()) ? null : date
}
