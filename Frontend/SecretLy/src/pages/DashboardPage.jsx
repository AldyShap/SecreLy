import { useEffect, useState } from "react"
import { api, getCurrentUser, signOut } from "../api/auth.js"
import { getDashboardDemoEvents, getDashboardDemoGroups } from "../data/dashboardMockData.js"
import { getProfileData } from "../features/workspace/services/workspaceDemoDataSource.js"
import "./DashboardPage.css"
import "./DashboardRealMode.css"

function BrandMark() {
  return <svg className="dash-brand-mark" viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

function AccountMenu({ profile, realMode }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  async function handleSignOut() {
    try { await signOut(); window.location.replace("/login") }
    catch (cause) { setError(cause.message || "Не удалось завершить сессию.") }
  }
  return <div className="dash-account-wrap">
    <button className="dash-account" type="button" aria-expanded={open} aria-controls="dash-account-menu" onClick={() => setOpen((value) => !value)}>
      <span className="dash-avatar">{profile.initials}</span><span className="dash-account-copy"><strong>{profile.name}</strong><small>{realMode ? "Аккаунт Secretly" : "Демо-профиль"}</small></span><span className="dash-chevron" aria-hidden="true">⌄</span>
    </button>
    {open && <div className="dash-account-menu" id="dash-account-menu" role="menu">{profile.email && <span className="dash-menu-email">{profile.email}</span>}<a role="menuitem" href="/profile">Профиль</a><a role="menuitem" href="/settings">Настройки аккаунта</a><a role="menuitem" href="/notifications">Уведомления</a><a role="menuitem" href="/my-gifts">Мои подарки</a>{realMode ? <button className="dash-menu-note" role="menuitem" type="button" onClick={handleSignOut}>Выйти из аккаунта</button> : <a role="menuitem" href="/">На главную Secretly</a>}{error && <span className="dash-menu-note" role="alert">{error}</span>}{!realMode && <span className="dash-menu-note" role="status">Это пример интерфейса</span>}</div>}
  </div>
}

function DashboardNav({ groupCount, profile, realMode }) {
  return <header className="dash-topbar"><div className="dash-topbar-inner"><a className="dash-brand" href="/dashboard" aria-label="Secretly — кабинет"><BrandMark/><span>secretly<span>.</span></span></a><nav className="dash-nav" aria-label="Навигация кабинета"><a className="is-active" href="#overview" aria-current="page">Обзор</a><a href="#groups">Мои группы <span className="dash-nav-count">{groupCount}</span></a><a href="#events">Календарь</a></nav><AccountMenu profile={profile} realMode={realMode}/></div></header>
}

function DashboardWelcome({ profile }) {
  return <section className="dash-welcome" id="overview" aria-labelledby="dash-title"><div className="dash-welcome-copy"><span className="dash-eyebrow"><i/> ВАШ ЛИЧНЫЙ КАБИНЕТ</span><h1 id="dash-title">Добро пожаловать,<br/><em>{profile.name}.</em></h1><p>Праздник становится особенным, когда в нём есть немного тайны.</p><a className="dash-welcome-link" href="#groups">К вашим группам <span aria-hidden="true">↓</span></a></div><div className="dash-winter-art" aria-hidden="true"><div className="dash-art-glow"/><span className="dash-art-star star-a">✦</span><span className="dash-art-star star-b">✧</span><span className="dash-art-moon">✧</span><div className="dash-art-tree tree-back"/><div className="dash-art-tree tree-front"/><div className="dash-art-gift gift-one"><i/><b/></div><div className="dash-art-gift gift-two"><i/><b/></div><span className="dash-art-caption">пусть сбудется<br/>маленькое чудо</span></div><div className="dash-welcome-foot"><span>СЕЗОН ПОДАРКОВ</span><i/><span>ЗИМА · 2026</span></div></section>
}

function DashboardActionCard({ type, title, description, action, icon, href }) {
  return <article className={`dash-action-card dash-action-${type}`}><span className="dash-action-icon" aria-hidden="true">{icon}</span><div className="dash-action-content"><span className="dash-action-kicker">{type === "create" ? "НОВАЯ ТРАДИЦИЯ" : "ВАС ПРИГЛАСИЛИ"}</span><h3>{title}</h3><p>{description}</p><a href={href}>{action}<span aria-hidden="true">↗</span></a></div><span className="dash-action-decoration" aria-hidden="true">{type === "create" ? "✦" : "❄"}</span></article>
}

function GroupCard({ group }) {
  return <article className={`dash-group-card dash-group-${group.accent}`}><div className="dash-group-top"><span className="dash-group-mark" aria-hidden="true">{group.mark}</span><span className={`dash-status dash-status-${group.statusTone}`}><i/>{group.status}</span></div><span className="dash-group-subtitle">{group.subtitle}</span><h3>{group.name}</h3><div className="dash-group-meta"><span><span aria-hidden="true">♧</span>{group.members} участников</span><span><span aria-hidden="true">◷</span>{group.date}</span></div><a className="dash-group-link" href={`/groups/${group.id}`} aria-label={`Открыть группу ${group.name}`}>О группе <span aria-hidden="true">→</span></a></article>
}

function UpcomingEvents({ realMode }) {
  return <section className="dash-events-panel" id="events" aria-labelledby="dash-events-title"><div className="dash-section-head dash-event-head"><div><span className="dash-section-kicker">{realMode ? "РАСПИСАНИЕ ГРУПП" : "СОВСЕМ СКОРО"}</span><h2 id="dash-events-title">{realMode ? "Календарь" : "Ближайшие события"}</h2></div><span className="dash-event-spark" aria-hidden="true">✦</span></div>{realMode ? <p className="dash-calendar-link">События появятся после подключения календаря к серверу.</p> : <><div className="dash-events-list">{getDashboardDemoEvents().map((event) => <a className="dash-event" key={event.id} href={`/groups/${event.groupId}`} aria-label={`${event.title}: ${event.group}`}><div className={`dash-event-date date-${event.tone}`}><strong>{event.date}</strong><span>{event.month}</span></div><div className="dash-event-copy"><h3>{event.title}</h3><p>{event.group}</p></div><span className="dash-event-arrow" aria-hidden="true">↗</span></a>)}</div><span className="dash-calendar-link">Демо-календарь <span aria-hidden="true">✦</span></span></>}</section>
}

function getInitials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
}

function mapServerGroups(items) {
  return items.map((group, index) => ({
    id: group.id,
    name: group.name,
    subtitle: group.my_role === "owner" ? "ОРГАНИЗАТОР" : "УЧАСТНИК",
    status: group.status === "drawn" ? "Жеребьёвка проведена" : "Открыта",
    statusTone: group.status === "drawn" ? "ready" : "wishlist",
    members: group.member_count,
    date: group.exchange_at ? new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(new Date(group.exchange_at)) : "Дата не задана",
    accent: ["pine", "burgundy", "gold"][index % 3],
    mark: group.status === "drawn" ? "✦" : "❄",
  }))
}

export default function DashboardPage({ realMode = false }) {
  const [serverData, setServerData] = useState({ loading: realMode, error: "", user: null, groups: [] })
  const dashboardDemoGroups = realMode ? serverData.groups : getDashboardDemoGroups()
  const demoProfile = realMode ? null : getProfileData()
  const profile = realMode
    ? { name: serverData.user?.display_name || "", initials: getInitials(serverData.user?.display_name || "S"), email: "" }
    : demoProfile

  useEffect(() => {
    if (!realMode) return undefined
    try { window.localStorage.setItem("secretly-auth-mode", "real") } catch { /* The backend still validates every request. */ }
    let active = true
    Promise.all([getCurrentUser(), api.listGroups()]).then(([user, result]) => {
      if (active) setServerData({ loading: false, error: "", user, groups: mapServerGroups(result.items) })
    }).catch((error) => {
      if (!active) return
      if (error.status === 401) {
        window.location.replace("/login")
        return
      }
      setServerData({ loading: false, error: error.message || "Не удалось загрузить кабинет.", user: null, groups: [] })
    })
    return () => { active = false }
  }, [realMode])

  if (realMode && !serverData.user && !serverData.error) return <main className="dashboard-page" role="status"><p className="dash-demo-note">Подключаем ваш кабинет…</p></main>
  if (realMode && !serverData.user) return <main className="dashboard-page"><section className="dash-content"><p className="dash-demo-note" role="alert">Не удалось загрузить кабинет: {serverData.error}</p><div className="dash-actions"><button className="dash-retry-button" type="button" onClick={() => window.location.reload()}>Попробовать снова</button><a className="dash-retry-button secondary" href="/login">Ко входу</a></div></section></main>

  return <div className="dashboard-page"><a className="dash-skip" href="#dashboard-main">Перейти к содержимому</a><DashboardNav groupCount={dashboardDemoGroups.length} profile={profile} realMode={realMode}/><main className="dash-main" id="dashboard-main"><DashboardWelcome profile={profile}/><div className="dash-content">{realMode ? <div className="dash-demo-note" role="status"><span aria-hidden="true">✧</span> ДАННЫЕ АККАУНТА <i/> Группы и профиль загружены с сервера</div> : <div className="dash-demo-note"><span aria-hidden="true">✧</span> ДЕМО-РЕЖИМ <i/> Все группы, события и профиль на этой странице — примеры</div>}<section className="dash-actions" aria-label="Быстрые действия"><DashboardActionCard type="create" icon="＋" title="Создать новую группу" description="Соберите близких и придумайте новую праздничную традицию." action="Создать группу" href="/groups/new"/><DashboardActionCard type="join" icon="✉" title="Присоединиться к группе" description="Уже получили приглашение? Ваша компания ждёт вас." action="Код приглашения" href="/groups/join"/></section><div className="dash-lower-grid"><section className="dash-groups-section" id="groups" aria-labelledby="dash-groups-title"><div className="dash-section-head"><div><span className="dash-section-kicker">ВАШИ ПРАЗДНИЧНЫЕ ИСТОРИИ</span><h2 id="dash-groups-title">Мои группы <span>({dashboardDemoGroups.length})</span></h2></div><span className="dash-all-link">Все группы <span aria-hidden="true">→</span></span></div><div className="dash-groups-list">{dashboardDemoGroups.length ? dashboardDemoGroups.map((group) => <GroupCard group={group} key={group.id}/>) : <p className="dash-empty-state">{realMode ? "У вас пока нет групп. Создайте группу или вступите по приглашению." : "Пока нет demo-групп."}</p>}</div></section><UpcomingEvents realMode={realMode}/><footer className="dash-footer"><a className="dash-footer-brand" href="/dashboard"><BrandMark/>secretly<span>.</span></a><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span><a href="/dashboard">В кабинет</a></footer></div></div></main><span className="dash-page-snow dash-snow-one" aria-hidden="true">✦</span><span className="dash-page-snow dash-snow-two" aria-hidden="true">✧</span><span className="dash-candy-cane dash-candy-left" aria-hidden="true"/><span className="dash-candy-cane dash-candy-right" aria-hidden="true"/></div>
}
