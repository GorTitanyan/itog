type Provider = {
	url: string;
	model: string;
	/** Fields that differ between providers. */
	body: (schema: object) => object;
};

const jsonSchema = (schema: object) => ({
	response_format: {
		type: 'json_schema',
		json_schema: { name: 'meeting_summary', strict: true, schema }
	}
});

// They all speak the same "chat completions" language, so one function is enough for them.
const PROVIDERS: Record<string, Provider> = {
	deepseek: {
		url: 'https://api.deepseek.com/chat/completions',
		model: 'deepseek-v4-pro',
		body: () => ({ response_format: { type: 'json_object' } })
	},
	openai: {
		url: 'https://api.openai.com/v1/chat/completions',
		model: 'gpt-6.2-sol',
		body: jsonSchema
	},
	anthropic: {
		url: 'https://api.anthropic.com/v1/chat/completions',
		model: 'claude-sonnet-5-6',
		body: (schema) => ({ max_tokens: 16_000, ...jsonSchema(schema) })
	},
	// OpenAI's open model on Groq's servers, has a free plan.
	groq: {
		url: 'https://api.groq.com/openai/v1/chat/completions',
		model: 'openai/gpt-oss-120b',
		body: jsonSchema
	},
	// Free model for development only.
	openrouter: {
		url: 'https://openrouter.ai/api/v1/chat/completions',
		model: 'particle-ai/particle-1:free',
		body: jsonSchema
	}
};

/** An error with a text we can show to the user. The technical reason goes to the log. */
export class ModelError extends Error {
	constructor(
		public userMessage: string,
		reason: string
	) {
		super(reason);
	}
}

type Question = { system: string; user: string; schema: object; signal: AbortSignal };

export async function askModel({ system, user, schema, signal }: Question): Promise<string> {
	const provider = PROVIDERS[process.env.AI_PROVIDER || 'deepseek'];
	const apiKey = process.env.AI_API_KEY;

	if (!provider || !apiKey) {
		throw new ModelError(
			'Сервис ещё не настроен: не указан ключ модели.',
			'AI_API_KEY is empty or AI_PROVIDER is unknown, see .env.example'
		);
	}

	const res = await fetch(provider.url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
		body: JSON.stringify({
			model: process.env.AI_MODEL || provider.model,
			messages: [
				{ role: 'system', content: system },
				{ role: 'user', content: user }
			],
			...provider.body(schema)
		}),
		cache: 'no-store',
		signal
	});

	if (!res.ok) {
		const busy = res.status === 429 || res.status >= 500;
		throw new ModelError(
			busy
				? 'Модель сейчас перегружена. Подождите минуту и повторите.'
				: 'Модель не приняла запрос. Попробуйте ещё раз чуть позже.',
			`Provider answered ${res.status}: ${(await res.text()).slice(0, 300)}`
		);
	}

	const data = await res.json();
	return data.choices?.[0]?.message?.content ?? '';
}
