import { useRef } from 'react';
import { SAMPLES } from '@/lib/samples';

type Props = {
	text: string;
	hint: string;
	loading: boolean;
	onChange: (text: string) => void;
	onSubmit: () => void;
};

export default function TranscriptForm({ text, hint, loading, onChange, onSubmit }: Props) {
	const field = useRef<HTMLTextAreaElement>(null);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (loading) return;
		if (!text.trim()) field.current?.focus();
		onSubmit();
	};

	return (
		<form onSubmit={handleSubmit} noValidate className="mt-7 flex min-h-0 flex-1 flex-col">
			<label htmlFor="transcript" className="text-faded">
				Вставьте расшифровку целиком, править её не нужно
			</label>
			<textarea
				id="transcript"
				ref={field}
				value={text}
				readOnly={loading}
				onChange={(e) => onChange(e.target.value)}
				aria-invalid={!!hint}
				aria-describedby="transcript-hint"
				placeholder={'Марина: Выпускаем в пятницу.\nАня: Макет доделаю к среде…'}
				className="mt-3 min-h-64 flex-1 resize-none border-y-2 border-ink/15 py-4 font-serif text-lg leading-relaxed outline-none placeholder:text-faded/70 read-only:text-faded focus:border-ink aria-invalid:border-redpen"
			/>
			<p id="transcript-hint" role="alert" className="min-h-6 pt-2 text-redpen">
				{hint}
			</p>

			<div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-4">
				<button
					disabled={loading}
					className="rounded-md bg-ink px-6 py-3.5 text-lg font-medium text-white hover:bg-ink/90 active:translate-y-px disabled:cursor-default disabled:bg-faded"
				>
					{loading ? 'Подводим итог…' : 'Подвести итог'}
				</button>

				{!loading && (
					<p className="flex flex-wrap gap-x-5 gap-y-1 text-faded">
						Примеры:
						{SAMPLES.map((sample) => (
							<button
								key={sample.label}
								type="button"
								onClick={() => onChange(sample.text)}
								className="text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
							>
								{sample.label}
							</button>
						))}
					</p>
				)}
			</div>
		</form>
	);
}
