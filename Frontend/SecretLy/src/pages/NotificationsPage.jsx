import { useState } from "react"
import WorkspaceShell from "../components/WorkspaceShell.jsx"
import { getNotificationsData, markNotificationRead } from "../features/workspace/services/workspaceDemoDataSource.js"
import "./WorkspacePages.css"

const icons = { draw: "✦", message: "✉", reminder: "◷" }
export default function NotificationsPage() {
  const [items, setItems] = useState(() => getNotificationsData())
  function read(id) { if (markNotificationRead(id)) setItems(getNotificationsData()) }
  function markAll() { items.filter((item) => !item.isRead).forEach((item) => markNotificationRead(item.id)); setItems(getNotificationsData()) }
  const unread = items.filter((item) => !item.isRead).length
  return <WorkspaceShell title="Уведомления" kicker="ВАШИ НОВОСТИ SECRETLY" description="Напоминания о группах, сообщениях и демонстрационных результатах." current="/notifications"><section className="workspace-card"><div className="workspace-card-heading"><div><span className="workspace-card-kicker">ВХОДЯЩИЕ</span><h2>Последние события <span className="workspace-status-pill">{unread} новых</span></h2></div>{unread > 0 && <button className="workspace-button secondary" type="button" onClick={markAll}>Отметить все прочитанными</button>}</div>{items.length ? <div className="workspace-list">{items.map((item) => <article className={`workspace-row${item.isRead ? "" : " workspace-unread"}`} key={item.id}><span className="workspace-round-icon" aria-hidden="true">{icons[item.type]}</span><div className="workspace-row-main"><strong>{item.title}</strong><small>{item.body}</small><small>{item.groupName} · {item.time}</small></div><div className="workspace-gift-actions"><a className="workspace-button secondary" href={item.href} onClick={() => read(item.id)}>Открыть</a>{!item.isRead && <button className="workspace-button secondary" type="button" onClick={() => read(item.id)}>Прочитано</button>}</div></article>)}</div> : <div className="workspace-empty">Пока уведомлений нет.</div>}</section></WorkspaceShell>
}
