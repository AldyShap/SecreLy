import JoinGroupForm from "../features/groups/components/JoinGroupForm.jsx"
import { useJoinGroupCode } from "../features/groups/hooks/useJoinGroupCode.js"
import "./JoinGroupPage.css"

function BrandMark() {
  return <svg viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

export default function JoinGroupPage() {
  const form = useJoinGroupCode()

  return (
    <main className="join-group-page">
      <a className="join-group-skip" href="#join-group-content">Перейти к форме</a>
      <header className="join-group-topbar">
        <a className="join-group-brand" href="/dashboard" aria-label="Secretly — в кабинет"><BrandMark/><span>secretly<span>.</span></span></a>
        <a className="join-group-back" href="/dashboard"><span aria-hidden="true">←</span> В кабинет</a>
      </header>

      <div className="join-group-atmosphere" aria-hidden="true">
        <span className="join-group-star star-one">✦</span><span className="join-group-star star-two">✧</span>
        <span className="join-group-glow glow-one"/><span className="join-group-glow glow-two"/>
      </div>

      <section className="join-group-layout" id="join-group-content" aria-labelledby="join-group-title">
        <div className="join-group-intro">
          <span className="join-group-eyebrow"><i aria-hidden="true"/> ВАС ПРИГЛАСИЛИ</span>
          <h1 id="join-group-title">Праздник<br/><em>ближе, чем кажется.</em></h1>
          <p>Если организатор поделился кодом, введите его здесь. Мы подготовим проверку приглашения, как только согласуем формат.</p>
          <div className="join-group-note"><span aria-hidden="true">✧</span><span>Один маленький код — и впереди большая праздничная история.</span></div>
          <div className="join-group-art" aria-hidden="true"><span className="join-art-halo"/><span className="join-art-tree tree-left"/><span className="join-art-tree tree-right"/><span className="join-art-gift"><i/><b/></span><span className="join-art-envelope"><i>✦</i></span><span className="join-art-caption">для вас<br/>есть место</span></div>
        </div>

        <section className="join-group-card" aria-label="Ввод кода приглашения">
          <div className="join-group-card-heading"><div><span>ПРИСОЕДИНЯЙТЕСЬ К КОМПАНИИ</span><h2>У вас есть код?</h2></div><span className="join-group-seal" aria-hidden="true">✦</span></div>
          <p className="join-group-card-copy">Вставьте приглашение от организатора, чтобы продолжить.</p>
          <JoinGroupForm {...form} onChange={form.handleChange} onSubmit={form.handleSubmit}/>
          <p className="join-group-demo"><span aria-hidden="true">✧</span> ДЕМО-РЕЖИМ <i/> Формат ещё не согласован; вступление в группу недоступно</p>
        </section>
      </section>
      <footer className="join-group-footer"><span>© 2026 Secretly</span><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span></footer>
    </main>
  )
}
