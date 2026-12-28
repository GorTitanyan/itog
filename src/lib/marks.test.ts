import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findQuote, splitByMarks } from './marks.ts';

const cut = (text: string, quote: string) => {
	const range = findQuote(text, quote);
	return range && text.slice(range.start, range.end);
};

test('finds a quote even if spaces, dashes and quotation marks changed', () => {
	assert.equal(
		cut('Пришлю  отчёт\nво вторник', 'пришлю отчет во вторник'),
		'Пришлю  отчёт\nво вторник'
	);
	assert.equal(
		cut('Проект «Маяк» — в пятницу', 'проект "Маяк" - в пятницу'),
		'Проект «Маяк» — в пятницу'
	);
});

test('does not find a name inside another name', () => {
	assert.equal(cut('Ваня проверит форму', 'Аня'), null);
	assert.equal(cut('Ваня и Аня проверят форму', 'Аня'), 'Аня');
});

test('takes the name closest to the task, not the first one', () => {
	const text = 'Марина: Начнём.\nБорис: Да.\nМарина: Я позвоню клиенту.\nМарина: Всё.';
	const source = findQuote(text, 'Я позвоню клиенту');
	assert.equal(findQuote(text, 'Марина', source)?.start, text.indexOf('Марина: Я'));
});

test('does not find words nobody said', () => {
	assert.equal(cut('Борис проверит форму', 'до среды'), null);
	assert.equal(cut('Борис проверит форму', '  '), null);
});

test('treats special characters as plain text', () => {
	assert.equal(
		cut('Бюджет (черновик) 50% + НДС?', '(черновик) 50% + НДС?'),
		'(черновик) 50% + НДС?'
	);
	assert.equal(cut('Релиз 1.2 готов', '1x2'), null);
});

test('segments always add up to the original text', () => {
	const text = 'Аня подготовит макет к среде. Борис проверит форму.';
	const at = (quote: string) => findQuote(text, quote)!;
	const segments = splitByMarks(text, [
		{
			title: 'Макет',
			source: at('Аня подготовит макет к среде'),
			assignee: { text: 'Аня', at: at('Аня') },
			deadline: { text: 'к среде', at: at('к среде') }
		}
	]);

	assert.equal(segments.map((segment) => segment.text).join(''), text);
	assert.deepEqual(
		segments.filter((segment) => segment.mark).map((segment) => [segment.text, segment.mark]),
		[
			['Аня', 'assignee'],
			['к среде', 'deadline']
		]
	);
});
