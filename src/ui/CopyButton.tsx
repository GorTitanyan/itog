import { useState } from 'react';

const LABELS = {
	idle: 'Скопировать итог',
	copied: 'Скопировано',
	failed: 'Браузер не дал скопировать'
};

export default function CopyButton({ text }: { text: string }) {
	const [state, setState] = useState<keyof typeof LABELS>('idle');

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			setState('copied');
		} catch {
			setState('failed');
		}
		setTimeout(() => setState('idle'), 2000);
	};

	return (
		<button
			onClick={copy}
			className="mt-9 rounded-md border-2 border-ink px-6 py-3 text-lg font-medium hover:bg-paper active:translate-y-px"
		>
			{LABELS[state]}
		</button>
	);
}
