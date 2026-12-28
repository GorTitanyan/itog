'use client';

import { useEffect, useRef, useState } from 'react';
import { MAX_TRANSCRIPT_LENGTH, type Summary } from '@/lib/types';
import FailedPanel from './FailedPanel';
import IntroPanel from './IntroPanel';
import LoadingPanel from './LoadingPanel';
import SummaryPanel from './SummaryPanel';
import TranscriptForm from './TranscriptForm';
import TranscriptWithMarks from './TranscriptWithMarks';

type State =
	| { status: 'idle' }
	| { status: 'loading' }
	| { status: 'failed'; message: string }
	| { status: 'done'; summary: Summary };

const NO_CONNECTION = 'Нет связи с сервером. Проверьте интернет и повторите.';

export default function MeetingComponent() {
	const [transcript, setTranscript] = useState('');
	const [hint, setHint] = useState('');
	const [state, setState] = useState<State>({ status: 'idle' });
	const [activeTask, setActiveTask] = useState<number | null>(null);

	const request = useRef<AbortController | null>(null);
	const panel = useRef<HTMLElement>(null);

	// On a phone the result is below the transcript, so bring it into view.
	useEffect(() => {
		if (state.status !== 'idle') panel.current?.scrollIntoView({ block: 'nearest' });
	}, [state.status]);

	const changeTranscript = (text: string) => {
		setTranscript(text);
		setHint('');
	};

	const submit = async () => {
		if (!transcript.trim()) {
			setHint('Здесь пока пусто. Вставьте текст встречи или возьмите пример.');
			return;
		}
		if (transcript.length > MAX_TRANSCRIPT_LENGTH) {
			const limit = MAX_TRANSCRIPT_LENGTH.toLocaleString('ru');
			setHint(`Текст длиннее ${limit} знаков. Разделите встречу на части.`);
			return;
		}

		const controller = new AbortController();
		request.current = controller;
		setActiveTask(null);
		setState({ status: 'loading' });

		try {
			const res = await fetch('/api/summarize', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ transcript }),
				signal: controller.signal
			});
			const data = await res.json().catch(() => null);

			if (controller.signal.aborted) return;
			if (res.ok && data) setState({ status: 'done', summary: data });
			else
				setState({
					status: 'failed',
					message: data?.error ?? 'Сервер не ответил. Повторите запрос.'
				});
		} catch {
			if (!controller.signal.aborted) setState({ status: 'failed', message: NO_CONNECTION });
		}
	};

	const backToText = () => {
		request.current?.abort();
		setState({ status: 'idle' });
	};

	return (
		<main className="lg:grid lg:h-dvh lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
			<section className="flex min-h-[85dvh] flex-col bg-paper px-5 pt-7 pb-6 sm:px-10 lg:h-dvh lg:min-h-0 lg:px-14 lg:pt-11 lg:pb-9">
				<h1 className="text-[2.1rem] leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
					О чём договорились на встрече?
				</h1>

				{state.status === 'done' ? (
					<TranscriptWithMarks
						text={transcript}
						tasks={state.summary.tasks}
						activeTask={activeTask}
						onEdit={backToText}
					/>
				) : (
					<TranscriptForm
						text={transcript}
						hint={hint}
						loading={state.status === 'loading'}
						onChange={changeTranscript}
						onSubmit={submit}
					/>
				)}
			</section>

			<section
				ref={panel}
				aria-live="polite"
				className="scroll-mt-4 px-5 py-10 sm:px-10 lg:h-dvh lg:overflow-y-auto lg:px-14 lg:py-12"
			>
				{state.status === 'idle' && <IntroPanel />}
				{state.status === 'loading' && <LoadingPanel onStop={backToText} />}
				{state.status === 'failed' && <FailedPanel message={state.message} onRetry={submit} />}
				{state.status === 'done' && (
					<SummaryPanel
						summary={state.summary}
						transcript={transcript}
						activeTask={activeTask}
						onSelectTask={setActiveTask}
					/>
				)}
			</section>
		</main>
	);
}
