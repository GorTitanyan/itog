export default function IntroPanel() {
	return (
		<div className="max-w-xl">
			<p className="font-serif text-2xl leading-[1.7] sm:text-[1.75rem]">
				«Выпускаем в пятницу. <span className="marker-who">Аня</span> доделает макет{' '}
				<span className="marker-when">к среде</span>, а форму проверит{' '}
				<span className="marker-who">Борис</span>».
			</p>

			<div className="mt-10 space-y-4 text-lg leading-relaxed">
				<p>
					Из длинного разговора останутся резюме на пару предложений и список задач.{' '}
					<span className="marker-who">Жёлтым</span> отмечено, кто отвечает,{' '}
					<span className="marker-when">розовым</span> — к какому сроку.
				</p>
				<p>
					Пятница здесь не отмечена: это дата выпуска, а не срок Ани или Бориса. Если ответственного
					или срок не назвали, так и будет написано.
				</p>
			</div>
		</div>
	);
}
