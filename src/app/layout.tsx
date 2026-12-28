import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/golos-text';
import '@fontsource-variable/literata';
import './globals.css';

export const metadata: Metadata = {
	title: 'Итог: о чём договорились на встрече',
	description: 'Вставьте расшифровку встречи и получите краткое резюме и список задач.'
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="ru">
			<body className="bg-desk font-sans text-ink antialiased">{children}</body>
		</html>
	);
}
