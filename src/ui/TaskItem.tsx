import type { Task } from '@/lib/types';

type Props = {
	task: Task;
	quote: string | null;
	active: boolean;
	onSelect: () => void;
};

export default function TaskItem({ task, quote, active, onSelect }: Props) {
	const { title, assignee, deadline } = task;

	return (
		<li className="border-b-2 border-ink/15">
			<button
				onClick={onSelect}
				disabled={!quote}
				aria-pressed={active}
				className="group block w-full py-4 text-left disabled:cursor-default"
			>
				<span
					className={`text-xl leading-snug font-medium underline-offset-[5px] ${
						active ? 'underline decoration-2' : 'group-enabled:group-hover:underline'
					}`}
				>
					{title}
				</span>
				<span className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-lg">
					{assignee ? (
						<span className="marker-who">{assignee.text}</span>
					) : (
						<span className="text-faded">ответственного не назвали</span>
					)}
					{deadline ? (
						<span className="marker-when">{deadline.text}</span>
					) : (
						<span className="text-faded">срок не назвали</span>
					)}
				</span>
			</button>

			{active && quote && (
				<blockquote className="pb-5 font-serif text-lg leading-relaxed lg:hidden">
					«{quote}»
				</blockquote>
			)}
		</li>
	);
}
