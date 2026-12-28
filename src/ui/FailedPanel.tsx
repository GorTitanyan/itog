type Props = { message: string; onRetry: () => void };

export default function FailedPanel({ message, onRetry }: Props) {
	return (
		<div className="max-w-xl">
			<h2 className="text-2xl font-semibold text-redpen">Итог не готов</h2>
			<p className="mt-3 text-lg leading-relaxed">{message}</p>
			<p className="mt-1 text-lg leading-relaxed text-faded">Ваш текст на месте.</p>
			<button
				onClick={onRetry}
				className="mt-7 rounded-md bg-ink px-6 py-3.5 text-lg font-medium text-white hover:bg-ink/90 active:translate-y-px"
			>
				Повторить
			</button>
		</div>
	);
}
