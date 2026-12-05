import CreateGroupForm from "../features/groups/components/CreateGroupForm.jsx"
import { useCreateGroupForm } from "../features/groups/hooks/useCreateGroupForm.js"
import "./CreateGroupPage.css"

function BrandMark() {
  return <svg viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

export default function CreateGroupPage() {
  const form = useCreateGroupForm()

  return (
    <main className="create-group-page">
      <a className="create-group-skip" href="#create-group-content">Перейти к форме</a>
      <header className="create-group-topbar">
        <a className="create-group-brand" href="/dashboard" aria-label="Secretly — в кабинет"><BrandMark/><span>secretly<span>.</span></span></a>
        <a className="create-group-back" href="/dashboard"><span aria-hidden="true">←</span> В кабинет</a>
      </header>

      <div className="create-group-scene" aria-hidden="true">
        <span className="create-group-star star-one">✦</span><span className="create-group-star star-two">✧</span>
        <span className="create-group-glow glow-one"/><span className="create-group-glow glow-two"/>
      </div>

      <section className="create-group-layout" id="create-group-content" aria-labelledby="create-group-title">
        <div className="create-group-intro">
          <span className="create-group-eyebrow"><i aria-hidden="true"/> НОВАЯ ПРАЗДНИЧНАЯ ИСТОРИЯ</span>
          <h1 id="create-group-title">Соберите всех<br/><em>вокруг тайны.</em></h1>
          <p>Создайте группу, чтобы близким было проще подготовить подарки и разделить ожидание праздника.</p>
          <div className="create-group-note"><span aria-hidden="true">✧</span><span>Всего несколько деталей — и можно будет пригласить компанию.</span></div>
          <div className="create-group-art" aria-hidden="true"><span className="art-halo"/><span className="art-tree tree-left"/><span className="art-tree tree-right"/><span className="art-gift"><i/><b/></span><span className="art-envelope">✦</span><span className="art-caption">пусть начнётся<br/>маленькое чудо</span></div>
        </div>

        <section className="create-group-card" aria-label="Параметры группы">
          <div className="create-group-card-heading"><div><span>НАСТРОЙТЕ ВАШ ОБМЕН</span><h2>О группе</h2></div><span className="create-group-seal" aria-hidden="true">✦</span></div>
          <CreateGroupForm {...form} onChange={form.handleChange} onSubmit={form.handleSubmit}/>
          <p className="create-group-demo"><span aria-hidden="true">✧</span> ДЕМО-РЕЖИМ <i/> Группа сохраняется только в этой вкладке; серверные данные не меняются</p>
        </section>
      </section>
      <footer className="create-group-footer"><span>© 2026 Secretly</span><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span></footer>
    </main>
  )
}
