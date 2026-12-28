import { useEffect, useMemo, useRef } from 'react';
import { splitByMarks } from '@/lib/marks';
import type { Task } from '@/lib/types';

type Props = {
	text: string;
	tasks: Task[];
	activeTask: number | null;
	onEdit: () => void;
};

const MARKS = {
	assignee: 'marker-who animate-mark',
	deadline: 'marker-when animate-mark'
};

export default function TranscriptWithMarks({ text, tasks, activeTask, onEdit }: Props) {
	const page = useRef<HTMLDivElement>(null);
	const segments = useMemo(() => splitByMarks(text, tasks), [text, tasks]);

	// Only the wide layout shows both sides at once. On a phone the task shows its quote itself.
	useEffect(() => {
		if (activeTask === null || !window.matchMedia('(min-width: 64rem)').matches) return;
		page.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'center' });
	}, [activeTask]);

	return (
		<>
			<div
				ref={page}
				tabIndex={0}
				role="region"
				aria-label="Расшифровка с пометками"
				className="mt-7 min-h-0 flex-1 overflow-y-auto border-y-2 border-ink/15 py-4 pr-3 font-serif text-lg leading-relaxed whitespace-pre-wrap"
			>
				{segments.map((segment) => {
					const active = activeTask !== null && segment.tasks.includes(activeTask);
					const className = [
						segment.mark && MARKS[segment.mark],
						active && 'underline decoration-ink decoration-2 underline-offset-[5px]'
					]
						.filter(Boolean)
						.join(' ');

					return (
						<span key={segment.start} data-active={active || undefined} className={className}>
							{segment.text}
						</span>
					);
				})}
			</div>

			<div className="mt-6">
				<button
					onClick={onEdit}
					className="rounded-md border-2 border-ink px-6 py-3 text-lg font-medium hover:bg-desk active:translate-y-px"
				>
					Изменить текст
				</button>
			</div>
		</>
	);
}
