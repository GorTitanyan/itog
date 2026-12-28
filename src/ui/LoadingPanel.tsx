import { useEffect, useState } from 'react';

const STROKES = ['w-3/4 bg-who', 'w-2/5 bg-when', 'w-11/12 bg-who', 'w-1/2 bg-when'];
const LONG_WAIT_MS = 12_000;

export default function LoadingPanel({ onStop }: { onStop: () => void }) {
	const [slow, setSlow] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => setSlow(true), LONG_WAIT_MS);
		return () => clearTimeout(timer);
	}, []);

	return (
		<div className="max-w-xl">
			<h2 className="text-2xl font-semibold">Читаем разговор</h2>
			<p className="mt-2 text-lg text-faded">
				{slow
					? 'Ещё немного: длинные встречи читаются дольше.'
					: 'Обычно это занимает меньше минуты.'}
			</p>

			<div aria-hidden="true" className="mt-8 space-y-4">
				{STROKES.map((stroke, i) => (
					<div
						key={stroke}
						style={{ animationDelay: `${i * 0.25}s` }}
						className={`h-7 origin-left animate-stroke rounded-[4px_10px_5px_9px] ${stroke}`}
					/>
				))}
			</div>

			<button
				onClick={onStop}
				className="mt-8 text-lg underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
			>
				Остановить
			</button>
		</div>
	);
}
