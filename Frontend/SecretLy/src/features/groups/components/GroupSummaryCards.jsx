export default function GroupSummaryCards({ group }) {
  return (
    <section className="group-summary-grid" aria-label="Параметры обмена">
      <article className="group-summary-card budget-card"><span className="group-summary-icon" aria-hidden="true">◇</span><div><span className="group-summary-label">БЮДЖЕТ ПОДАРКА</span><strong>{group.giftBudget}</strong><small>Ориентир для участников</small></div></article>
      <article className="group-summary-card date-card"><span className="group-summary-icon" aria-hidden="true">◷</span><div><span className="group-summary-label">ДАТА ОБМЕНА</span><strong>{group.exchangeDate}</strong><small>День вручения подарков</small></div></article>
      <article className="group-summary-card status-card"><span className="group-summary-icon" aria-hidden="true">✦</span><div><span className="group-summary-label">СТАТУС ГРУППЫ</span><strong>{group.status}</strong><small>Демонстрационное состояние</small></div></article>
    </section>
  )
}
