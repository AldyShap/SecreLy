export default function GroupInviteCard({ code, onAction }) {
  return (
    <section className="group-invite-card" aria-labelledby="group-invite-title">
      <span className="group-invite-seal" aria-hidden="true">✉</span>
      <span className="group-invite-kicker">ПРИГЛАШЕНИЕ · ДЕМО</span>
      <h2 id="group-invite-title">Поделитесь ожиданием</h2>
      <p>Пример кода для макета. Он не является действительным приглашением.</p>
      <div className="group-demo-code" aria-label={`Демонстрационный код ${code}`}>{code}</div>
      <button type="button" className="group-invite-action" onClick={() => onAction("Приглашения")}>Управление приглашениями <span aria-hidden="true">→</span></button>
    </section>
  )
}
