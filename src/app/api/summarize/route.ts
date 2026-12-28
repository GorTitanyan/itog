import { NextResponse } from 'next/server';
import { ModelError } from '@/lib/model';
import { summarize } from '@/lib/summarize';
import { MAX_TRANSCRIPT_LENGTH } from '@/lib/types';

export const maxDuration = 60;

// A bit less than maxDuration, so the user gets our message and not a platform error page.
const TIMEOUT_MS = 55_000;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
	const body = await req.json().catch(() => null);
	const transcript = body?.transcript;

	if (typeof transcript !== 'string' || !transcript.trim()) {
		return fail('Вставьте текст встречи.', 400);
	}
	if (transcript.length > MAX_TRANSCRIPT_LENGTH) {
		return fail('Текст слишком длинный. Разделите встречу на части.', 413);
	}

	try {
		const signal = AbortSignal.any([req.signal, AbortSignal.timeout(TIMEOUT_MS)]);
		return NextResponse.json(await summarize(transcript, signal));
	} catch (error) {
		// The user pressed "stop" or closed the page, there is nobody to answer.
		if (req.signal.aborted) return new Response(null, { status: 499 });

		console.error('Summarize error:', error);

		if (error instanceof ModelError) return fail(error.userMessage, 502);
		if (error instanceof Error && error.name === 'TimeoutError') {
			return fail('Модель не успела ответить. Повторите или сократите текст.', 504);
		}
		return fail('Не получилось связаться с моделью. Повторите запрос.', 502);
	}
}
