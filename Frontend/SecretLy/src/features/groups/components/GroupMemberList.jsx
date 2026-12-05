export default function GroupMemberList({ members }) {
  return (
    <section className="group-panel group-members-panel" id="group-members" aria-labelledby="group-members-title">
      <div className="group-panel-heading"><div><span className="group-panel-kicker">ВАША ПРАЗДНИЧНАЯ КОМПАНИЯ</span><h2 id="group-members-title">Участники <span>({members.length})</span></h2></div><span className="group-panel-spark" aria-hidden="true">✦</span></div>
      <ul className="group-members-list">
        {members.map((person) => (
          <li className="group-member" key={`${person.name}-${person.role}`}>
            <span className={`group-member-avatar avatar-${person.tone}`} aria-hidden="true">{person.initials}</span>
            <span className="group-member-name">{person.name}</span>
            {person.role === "organizer" && <span className="group-organizer-badge"><span aria-hidden="true">✦</span> Организатор</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}
