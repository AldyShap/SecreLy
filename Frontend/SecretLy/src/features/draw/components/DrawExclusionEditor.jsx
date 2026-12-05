function participantName(participants, id) {
  return participants.find((person) => person.id === id)?.name ?? "Участник"
}

export default function DrawExclusionEditor({ participants, exclusions, giverId, receiverId, entryError, onGiverChange, onReceiverChange, onAdd, onRemove }) {
  return (
    <section className="draw-panel draw-exclusions-panel" aria-labelledby="draw-exclusions-title">
      <div className="draw-panel-heading"><div><span className="draw-kicker">ПО ЖЕЛАНИЮ</span><h2 id="draw-exclusions-title">Исключения</h2></div><span className="draw-panel-spark" aria-hidden="true">◇</span></div>
      <p className="draw-panel-copy">Укажите пары, которым не следует дарить друг другу. Правило направленное: «А не дарит Б» само по себе не означает «Б не дарит А».</p>
      <div className="draw-exclusion-entry">
        <div className="draw-select-field"><label htmlFor="draw-giver">Кто не дарит</label><select id="draw-giver" value={giverId} onChange={(event) => onGiverChange(event.target.value)}>{participants.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></div>
        <span className="draw-exclusion-arrow" aria-hidden="true">→</span>
        <div className="draw-select-field"><label htmlFor="draw-receiver">Кому</label><select id="draw-receiver" value={receiverId} onChange={(event) => onReceiverChange(event.target.value)}>{participants.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></div>
        <button className="draw-add-exclusion" type="button" onClick={onAdd}>Добавить</button>
      </div>
      {entryError && <p className="draw-inline-error" role="alert">{entryError}</p>}
      {exclusions.length > 0 ? (
        <ul className="draw-exclusion-list">{exclusions.map((item, index) => <li key={`${item.giverId}-${item.receiverId}`}><span>{participantName(participants, item.giverId)} <span aria-hidden="true">не дарит →</span> {participantName(participants, item.receiverId)}</span><button type="button" aria-label={`Удалить исключение: ${participantName(participants, item.giverId)} не дарит ${participantName(participants, item.receiverId)}`} onClick={() => onRemove(index)}>Убрать</button></li>)}</ul>
      ) : <p className="draw-no-exclusions">Пока исключений нет.</p>}
    </section>
  )
}
