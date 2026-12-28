import type { Range, Task } from './types';

/**
 * Finds a quote in the transcript. Models often change spaces, quotation marks or "ё" while
 * quoting, so those are allowed to differ. Everything else has to match.
 *
 * The same name can be said many times. With `near` we take the one inside that range, or the
 * closest one before it, which is usually the speaker's name at the start of the line.
 */
export function findQuote(text: string, quote: string, near?: Range | null): Range | null {
	const words = quote.trim();
	if (!words) return null;

	const pattern = words
		.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')
		.replace(/\s+/g, '\\s+')
		.replace(/[её]/gi, '[её]')
		.replace(/[«»"“”„]/g, '[«»"“”„]')
		.replace(/\\-|[–—]/g, '[-–—]');

	// Whole words only: "Аня" must not be found inside "Ваня".
	const regex = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, 'giu');

	const found = [...text.matchAll(regex)].map(({ index, 0: match }) => ({
		start: index,
		end: index + match.length
	}));
	if (!near) return found[0] ?? null;

	return (
		found.find(({ start, end }) => start >= near.start && end <= near.end) ??
		found.findLast(({ start }) => start < near.start) ??
		found[0] ??
		null
	);
}

export type Segment = {
	text: string;
	start: number;
	mark: 'assignee' | 'deadline' | null;
	/** Indexes of the tasks that came from this piece of the transcript. */
	tasks: number[];
};

const covers = (range: Range | null | undefined, start: number) =>
	!!range && range.start <= start && start < range.end;

/** Cuts the transcript into pieces, so every piece has one look on the screen. */
export function splitByMarks(text: string, tasks: Task[]): Segment[] {
	const edges = new Set([0, text.length]);
	for (const { source, assignee, deadline } of tasks) {
		for (const range of [source, assignee?.at, deadline?.at]) {
			if (range) edges.add(range.start).add(range.end);
		}
	}

	const points = [...edges].sort((a, b) => a - b);

	return points.slice(0, -1).map((start, i) => ({
		text: text.slice(start, points[i + 1]),
		start,
		mark: tasks.some((task) => covers(task.assignee?.at, start))
			? 'assignee'
			: tasks.some((task) => covers(task.deadline?.at, start))
				? 'deadline'
				: null,
		tasks: tasks.flatMap((task, index) => (covers(task.source, start) ? [index] : []))
	}));
}
