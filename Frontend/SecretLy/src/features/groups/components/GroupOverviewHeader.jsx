export default function GroupOverviewHeader({ group }) {
  return (
    <section className="group-overview-hero" aria-labelledby="group-title">
      <div className="group-overview-hero-copy">
        <div className="group-breadcrumb"><a href="/dashboard">Мои группы</a><span aria-hidden="true">／</span><span>Обзор группы</span></div>
        <span className="group-eyebrow"><i aria-hidden="true"/> {group.subtitle}</span>
        <h1 id="group-title">{group.name}</h1>
        <p>{group.description}</p>
        <div className={`group-status group-status-${group.statusTone}`}><i aria-hidden="true"/>{group.status}</div>
      </div>
      <div className="group-hero-art" aria-hidden="true"><span className="group-hero-glow"/><span className="group-hero-star star-one">✦</span><span className="group-hero-star star-two">✧</span><span className="group-hero-tree tree-back"/><span className="group-hero-tree tree-front"/><span className="group-hero-gift gift-one"><i/><b/></span><span className="group-hero-gift gift-two"><i/><b/></span><span className="group-hero-note">пусть сбудется<br/>маленькое чудо</span></div>
    </section>
  )
}
