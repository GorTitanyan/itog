import type { Summary } from '@/lib/types';
import CopyButton from './CopyButton';
import TaskItem from './TaskItem';

type Props = {
	summary: Summary;
	transcript: string;
	activeTask: number | null;
	onSelectTask: (index: number | null) => void;
};

function toPlainText({ summary, tasks }: Summary) {
	const lines = tasks.map(({ title, assignee, deadline }) => {
		const details = [assignee?.text, deadline?.text].filter(Boolean).join(', ');
		return details ? `- ${title} (${details})` : `- ${title}`;
	});
	return `Резюме встречи\n${summary}\n\nЗадачи\n${lines.join('\n') || 'Задач не ставили'}`;
}

export default function SummaryPanel({ summary, transcript, activeTask, onSelectTask }: Props) {
	const { tasks } = summary;

	return (
		<div className="max-w-xl">
			<h2 className="text-2xl font-semibold">Резюме встречи</h2>
			<p className="mt-3 text-xl leading-relaxed">{summary.summary}</p>

			<h2 className="mt-11 text-2xl font-semibold">Задачи</h2>
			{tasks.length ? (
				<>
					<p className="mt-2 text-faded">Нажмите на задачу, чтобы увидеть, откуда она взялась.</p>
					<ul className="mt-4 border-t-2 border-ink/15">
						{tasks.map((task, i) => (
							<TaskItem
								key={i}
								task={task}
								quote={task.source && transcript.slice(task.source.start, task.source.end)}
								active={i === activeTask}
								onSelect={() => onSelectTask(i === activeTask ? null : i)}
							/>
						))}
					</ul>
				</>
			) : (
				<p className="mt-3 text-xl leading-relaxed">На этой встрече задач не ставили.</p>
			)}

			<CopyButton text={toPlainText(summary)} />
		</div>
	);
}
