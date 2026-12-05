export default function PersonalDrawResult({ participants, selectedGiverId, recipient, isEnvelopeOpen, onSelectGiver, onOpenEnvelope, onBack }) {
  const selectedGiver = participants.find((person) => person.id === selectedGiverId)

  return (
    <main className="draw-result-main" id="draw-main">
      <section className="draw-result-hero" aria-labelledby="draw-result-title">
        <span className="draw-result-spark spark-one" aria-hidden="true">✦</span><span className="draw-result-spark spark-two" aria-hidden="true">✧</span>
        <span className="draw-result-eyebrow"><i aria-hidden="true"/> ДЕМО-РЕЗУЛЬТАТ · ТОЛЬКО ДЛЯ ОДНОГО УЧАСТНИКА</span>
        <h1 id="draw-result-title">Тайна в конверте</h1>
        <p>Результаты доступны только в demo-состоянии этой вкладки и не отправляются на сервер.</p>
        <div className="draw-result-person-picker"><label htmlFor="draw-result-person">Показать результат от лица</label><select id="draw-result-person" value={selectedGiverId} onChange={(event) => onSelectGiver(event.target.value)}>{participants.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></div>
      </section>

      <section className="draw-reveal-card" aria-labelledby="draw-reveal-heading">
        <div className={`draw-envelope${isEnvelopeOpen ? " is-open" : ""}`} aria-hidden="true"><span className="draw-envelope-flap"/><span className="draw-envelope-paper">✦</span><span className="draw-envelope-seal">✦</span></div>
        {!isEnvelopeOpen ? <div className="draw-reveal-copy"><span className="draw-kicker">ДЛЯ УЧАСТНИКА</span><h2 id="draw-reveal-heading">{selectedGiver?.name ?? "Ваш"}, откройте свой результат</h2><p>В этом демо-конверте спрятан только один персональный вариант.</p><button className="draw-open-envelope" type="button" onClick={onOpenEnvelope}>Открыть конверт <span aria-hidden="true">✦</span></button></div> : <div className="draw-revealed-result" role="status" aria-live="polite"><span className="draw-kicker">ВАШ ПОЛУЧАТЕЛЬ</span><h2 id="draw-reveal-heading">Вы дарите подарок</h2><p className="draw-recipient-name">{recipient?.name}</p><p>Пусть выбор подарка станет ещё одной маленькой тайной.</p><a className="draw-wishlist-link" href={`/groups/${recipient?.groupId}/members/${recipient?.id}/wishlist`}>Посмотреть demo-Wishlist <span aria-hidden="true">→</span></a></div>}
      </section>

      <div className="draw-result-footer"><span className="draw-result-privacy">Назначения не показаны общим списком.</span><button type="button" className="draw-back-setup" onClick={onBack}>Вернуться к настройкам</button></div>
    </main>
  )
}
