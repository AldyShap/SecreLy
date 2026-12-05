const actions = [
  { id: "wishlist", icon: "♡", title: "Списки желаний", text: "Подготовка пожеланий участников" },
  { id: "draw", icon: "✦", title: "Жеребьёвка", text: "Проведение Тайного Санты" },
  { id: "chat", icon: "✉", title: "Анонимный чат", text: "Демонстрационная переписка" },
  { id: "reveal", icon: "❄", title: "Финальное раскрытие", text: "После разрешённого момента" },
  { id: "settings", icon: "⚙", title: "Настройки группы", text: "Параметры и участники" },
]

export default function GroupActions({ groupId }) {
  return (
    <section className="group-panel group-actions-panel" id="group-actions" aria-labelledby="group-actions-title">
      <div className="group-panel-heading"><div><span className="group-panel-kicker">ЧТО ДАЛЬШЕ</span><h2 id="group-actions-title">Действия группы</h2></div></div>
      <div className="group-actions-list">
        {actions.map((action) => <a className="group-action" key={action.id} href={action.id === "wishlist" || action.id === "draw" ? `/groups/${groupId}/${action.id}` : action.id === "settings" ? `/groups/${groupId}/settings` : `/groups/${groupId}/${action.id}`}><span className={`group-action-icon action-${action.id}`} aria-hidden="true">{action.icon}</span><span className="group-action-copy"><strong>{action.title}</strong><small>{action.text}</small></span><span className="group-action-arrow" aria-hidden="true">↗</span></a>)}
      </div>
    </section>
  )
}
