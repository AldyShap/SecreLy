import "./WorkspaceShell.css"

export default function WorkspaceShell({ title, kicker, description, children, group, current = "" }) {
  const links = group
    ? [
      { href: `/groups/${group.id}`, label: "Группа" },
      { href: `/groups/${group.id}/wishlist`, label: "Wishlist" },
      { href: `/groups/${group.id}/chat`, label: "Чат" },
      { href: `/groups/${group.id}/settings`, label: "Настройки" },
    ]
    : [
      { href: "/dashboard", label: "Кабинет" },
      { href: "/notifications", label: "Уведомления" },
      { href: "/my-gifts", label: "Мои подарки" },
      { href: "/profile", label: "Профиль" },
      { href: "/settings", label: "Настройки" },
    ]

  return (
    <div className="workspace-page">
      <a className="workspace-skip" href="#workspace-content">Перейти к содержимому</a>
      <header className="workspace-topbar">
        <div className="workspace-topbar-inner">
          <a className="workspace-brand" href="/dashboard" aria-label="Secretly — в кабинет">secretly<span>.</span></a>
          <nav className="workspace-nav" aria-label="Навигация раздела">
            {links.map((link) => <a href={link.href} key={link.href} aria-current={current === link.href ? "page" : undefined}>{link.label}</a>)}
          </nav>
          <a className="workspace-back" href={group ? `/groups/${group.id}` : "/dashboard"}>← {group ? "К группе" : "В кабинет"}</a>
        </div>
      </header>
      <main className="workspace-main" id="workspace-content">
        <div className="workspace-heading">
          <div><span className="workspace-kicker">{kicker}</span><h1>{title}</h1><p>{description}</p></div>
          {group && <span className="workspace-group-tag">{group.name}</span>}
        </div>
        <div className="workspace-demo-banner" role="note"><span aria-hidden="true">✧</span><strong>DEMO</strong><i aria-hidden="true"/>Данные и действия на этой странице не отправляются на сервер.</div>
        {children}
        <footer className="workspace-footer"><a href="/dashboard">secretly<span>.</span></a><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span><a href="/dashboard">В кабинет</a></footer>
      </main>
      <span className="workspace-snow workspace-snow-one" aria-hidden="true">✧</span><span className="workspace-snow workspace-snow-two" aria-hidden="true">✦</span>
    </div>
  )
}
