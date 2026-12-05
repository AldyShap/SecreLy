export default function DrawParticipantRoster({ participants }) {
  return (
    <section className="draw-panel draw-roster-panel" aria-labelledby="draw-roster-title">
      <div className="draw-panel-heading"><div><span className="draw-kicker">ВАША ПРАЗДНИЧНАЯ КОМПАНИЯ</span><h2 id="draw-roster-title">Участники <span>({participants.length})</span></h2></div><span className="draw-panel-spark" aria-hidden="true">✦</span></div>
      <ul className="draw-roster">
        {participants.map((participant) => <li className="draw-roster-person" key={participant.id}><span className={`draw-avatar draw-avatar-${participant.tone}`} aria-hidden="true">{participant.initials}</span><span className="draw-person-name">{participant.name}</span>{participant.role === "organizer" && <span className="draw-organizer"><span aria-hidden="true">✦</span> Организатор</span>}</li>)}
      </ul>
    </section>
  )
}
