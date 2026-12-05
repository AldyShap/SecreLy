import { useMemo, useState } from "react"
import WorkspaceShell from "../components/WorkspaceShell.jsx"
import WorkspaceConfirm from "./WorkspaceConfirm.jsx"
import { getGroupExclusions, getGroupSettingsData, removeGroupFromDemo, saveGroupExclusions, saveGroupSettingsData } from "../features/workspace/services/workspaceDemoDataSource.js"
import "./WorkspacePages.css"

const months = { "января": "01", "февраля": "02", "марта": "03", "апреля": "04", "мая": "05", "июня": "06", "июля": "07", "августа": "08", "сентября": "09", "октября": "10", "ноября": "11", "декабря": "12" }
function toDateInput(value) { const parts = value?.match(/^(\d{1,2})\s+([а-яё]+)\s+(\d{4})(?:\s+г\.?)?$/i); return parts && months[parts[2].toLocaleLowerCase("ru-RU")] ? `${parts[3]}-${months[parts[2].toLocaleLowerCase("ru-RU")]}-${parts[1].padStart(2, "0")}` : "" }
function toDisplayDate(value) { if (!value) return ""; const [year, month, day] = value.split("-").map(Number); return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(year, month - 1, day, 12)) }
function offsetDate(value, amount) { const date = new Date(`${value}T12:00:00`); date.setDate(date.getDate() + amount); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` }

export default function GroupSettingsPage({ groupId }) {
  const group = getGroupSettingsData(groupId)
  const initialExclusions = useMemo(() => getGroupExclusions(groupId), [groupId])
  const [values, setValues] = useState(() => group ? { name: group.name, description: group.description, budget: Number(group.giftBudget.replace(/[^\d,]/g, "").replace(",", ".")) || 5000, exchangeDate: toDateInput(group.exchangeDate), drawDate: toDateInput(group.drawDate) || offsetDate(toDateInput(group.exchangeDate), -2) } : null)
  const [exclusions, setExclusions] = useState(initialExclusions)
  const [giver, setGiver] = useState(group?.members[0]?.id ?? "")
  const [receiver, setReceiver] = useState(group?.members[1]?.id ?? "")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [confirm, setConfirm] = useState("")
  const [savedGroupName, setSavedGroupName] = useState(group?.name ?? "")
  if (!group || !values) return <WorkspaceShell title="Настройки группы" kicker="ДЕМО-ГРУППА" description="Управление настройками"><div className="workspace-card"><h2>Группа не найдена</h2><p>Для этого адреса нет демонстрационных данных.</p><a href="/dashboard">Вернуться в кабинет</a></div></WorkspaceShell>
  function change(event) { setValues((current) => ({ ...current, [event.target.name]: event.target.value })); setError(""); setNotice("") }
  function save(event) {
    event.preventDefault()
    if (!values.name.trim() || !values.exchangeDate || !values.drawDate || Number(values.budget) <= 0) { setError("Проверьте название, сумму и обе даты."); return }
    if (values.drawDate > values.exchangeDate) { setError("Дата жеребьёвки должна быть не позже даты вручения подарков."); return }
    const next = { name: values.name.trim(), description: values.description.trim(), giftBudget: `${Number(values.budget).toLocaleString("ru-RU")} ₸`, exchangeDate: toDisplayDate(values.exchangeDate), drawDate: toDisplayDate(values.drawDate) }
    if (!saveGroupSettingsData(groupId, next) || !saveGroupExclusions(groupId, exclusions)) { setError("Браузер не смог сохранить demo-настройки."); return }
    setSavedGroupName(next.name)
    setNotice("Настройки обновлены только в demo-состоянии этой вкладки.")
  }
  function addExclusion() {
    if (!giver || !receiver || giver === receiver) { setError("Для исключения выберите двух разных участников."); return }
    if (exclusions.some((item) => item.giverId === giver && item.receiverId === receiver)) { setError("Такое направленное исключение уже добавлено."); return }
    const next = [...exclusions, { giverId: giver, receiverId: receiver }]
    if (!saveGroupExclusions(groupId, next)) { setError("Браузер не смог сохранить demo-исключение."); return }
    setExclusions(next)
    setError(""); setNotice("Исключение добавлено в demo-настройки.")
  }
  function removeExclusion(index) {
    const next = exclusions.filter((_, currentIndex) => currentIndex !== index)
    if (!saveGroupExclusions(groupId, next)) { setError("Браузер не смог обновить demo-исключения."); return }
    setExclusions(next); setError(""); setNotice("Исключение удалено из demo-настроек.")
  }
  function confirmManagementAction() {
    if (confirm === "cancel") {
      const saved = saveGroupSettingsData(groupId, { status: "Группа отменена", statusTone: "cancelled" })
      setNotice(saved ? "Группа отмечена как отменённая только в demo-состоянии этой вкладки." : "Не удалось обновить demo-состояние.")
    } else if (removeGroupFromDemo(groupId)) window.location.assign("/dashboard")
    setConfirm("")
  }
  return <WorkspaceShell title="Настройки группы" kicker="УПРАВЛЕНИЕ ПРАЗДНИКОМ" description="Обновите информацию, правила и состав демонстрационной группы." group={{ ...group, name: savedGroupName }} current={`/groups/${groupId}/settings`}><div className="workspace-grid"><section className="workspace-card"><span className="workspace-card-kicker">ИНФОРМАЦИЯ О ГРУППЕ</span><h2>Основные сведения</h2><form className="workspace-form" onSubmit={save} noValidate style={{ marginTop: 15 }}><div className="workspace-field"><label htmlFor="settings-group-name">Название</label><input id="settings-group-name" name="name" value={values.name} onChange={change} maxLength={80} required /></div><div className="workspace-field"><label htmlFor="settings-group-description">Описание</label><textarea id="settings-group-description" name="description" value={values.description} onChange={change} maxLength={500} /></div><div className="workspace-field"><label htmlFor="settings-group-budget">Бюджет подарка · ₸</label><input id="settings-group-budget" name="budget" type="number" min="1" step="1" value={values.budget} onChange={change} required /></div><div className="workspace-field"><label htmlFor="settings-draw-date">Дата жеребьёвки · demo</label><input id="settings-draw-date" name="drawDate" type="date" value={values.drawDate} onChange={change} required /></div><div className="workspace-field"><label htmlFor="settings-exchange-date">Дата вручения подарков</label><input id="settings-exchange-date" name="exchangeDate" type="date" value={values.exchangeDate} onChange={change} required /></div><p className="workspace-feedback" role={error ? "alert" : "status"} aria-live="polite">{error || notice}</p><div className="workspace-actions"><button className="workspace-button" type="submit">Сохранить demo-настройки</button></div></form></section><section className="workspace-card"><span className="workspace-card-kicker">СОСТАВ КОМПАНИИ</span><h2>Участники <span className="workspace-status-pill">{group.members.length}</span></h2><div className="workspace-list" style={{ marginTop: 15 }}>{group.members.map((member) => <div className="workspace-row" key={member.id}><span className="workspace-avatar" aria-hidden="true">{member.initials}</span><div className="workspace-row-main"><strong>{member.name}</strong><small>{member.role === "organizer" ? "Организатор" : "Участник"}</small></div>{member.role === "organizer" && <span className="workspace-status-pill">Ведущий</span>}</div>)}</div><p className="workspace-muted">Изменение состава в demo не подключено. Показан текущий mock-состав группы.</p></section><section className="workspace-card"><span className="workspace-card-kicker">ПРИГЛАШЕНИЯ</span><h2>Код группы</h2><div className="workspace-preview-box" style={{ marginTop: 14 }}><strong>{group.inviteCode}</strong><p>Демонстрационный код, он не приглашает пользователей.</p></div><div className="workspace-actions"><button className="workspace-button secondary" type="button" onClick={() => setNotice("Демо-код показан для макета; отправка и создание приглашений не подключены.")}>Управление приглашениями</button></div></section><section className="workspace-card"><span className="workspace-card-kicker">ПРАВИЛА ЖЕРЕБЬЁВКИ</span><h2>Исключения</h2><p>Правило направленное: кто не дарит кому.</p><div className="workspace-grid workspace-exclusion-selects"><div className="workspace-field"><label htmlFor="settings-giver">Кто не дарит</label><select id="settings-giver" value={giver} onChange={(event) => setGiver(event.target.value)}>{group.members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}</select></div><div className="workspace-field"><label htmlFor="settings-receiver">Кому</label><select id="settings-receiver" value={receiver} onChange={(event) => setReceiver(event.target.value)}>{group.members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}</select></div></div><button className="workspace-button secondary" type="button" onClick={addExclusion}>Добавить исключение</button><div className="workspace-list" style={{ marginTop: 12 }}>{exclusions.length ? exclusions.map((item, index) => <div className="workspace-row" key={`${item.giverId}-${item.receiverId}`}><div className="workspace-row-main"><strong>{group.members.find((m) => m.id === item.giverId)?.name} не дарит {group.members.find((m) => m.id === item.receiverId)?.name}</strong></div><button className="workspace-button secondary" type="button" aria-label="Удалить исключение" onClick={() => removeExclusion(index)}>Удалить</button></div>) : <div className="workspace-empty">Исключений пока нет.</div>}</div></section><section className="workspace-card"><span className="workspace-card-kicker">ДЕЙСТВИЯ ОРГАНИЗАТОРА</span><h2>Управление группой</h2><p>Отмена и удаление изменяют только demo-состояние этой вкладки.</p><div className="workspace-actions"><button className="workspace-button secondary" type="button" onClick={() => setConfirm("cancel")}>Отменить группу…</button><button className="workspace-button danger" type="button" onClick={() => setConfirm("delete")}>Удалить группу…</button></div><p className="workspace-feedback" role="status" aria-live="polite">{notice}</p></section></div>{confirm && <WorkspaceConfirm title={confirm === "cancel" ? "Отменить группу?" : "Удалить группу?"} danger={confirm === "delete"} confirmLabel={confirm === "cancel" ? "Отменить в demo" : "Удалить из demo"} onCancel={() => setConfirm("")} onConfirm={confirmManagementAction}>{confirm === "cancel" ? "Группа получит demo-статус «Отменена». Серверное состояние не изменится." : "Группа будет удалена только из demo-данных этой вкладки. Это действие нельзя отменить в рамках этой демонстрации."}</WorkspaceConfirm>}</WorkspaceShell>
}
