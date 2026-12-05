export default function DrawRulesCard({ rules }) {
  return (
    <section className="draw-panel draw-rules-panel" aria-labelledby="draw-rules-title">
      <div className="draw-panel-heading"><div><span className="draw-kicker">ПЕРЕД НАЧАЛОМ</span><h2 id="draw-rules-title">Правила демо-жеребьёвки</h2></div><span className="draw-rule-seal" aria-hidden="true">✦</span></div>
      <ul className="draw-rules-list">{rules.descriptions.map((rule) => <li key={rule}><span aria-hidden="true">✧</span>{rule}</li>)}</ul>
      <p className="draw-rule-note">Минимум {rules.minimumParticipants} участника — временное условие этой демонстрации, а не согласованное правило продукта.</p>
    </section>
  )
}
