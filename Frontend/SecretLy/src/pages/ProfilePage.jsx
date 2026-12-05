import { useState } from "react"
import WorkspaceShell from "../components/WorkspaceShell.jsx"
import { getProfileData, saveProfileData } from "../features/workspace/services/workspaceDemoDataSource.js"
import "./WorkspacePages.css"

export default function ProfilePage() {
  const profile = getProfileData()
  const [values, setValues] = useState({ name: profile.name, initials: profile.initials, email: profile.email })
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  function change(event) { setValues((current) => ({ ...current, [event.target.name]: event.target.value })); setNotice(""); setError("") }
  function submit(event) {
    event.preventDefault()
    if (!values.name.trim()) { setError("Введите имя для профиля."); return }
    const initials = values.initials.trim().slice(0, 2).toLocaleUpperCase("ru-RU") || values.name.trim().slice(0, 1).toLocaleUpperCase("ru-RU")
    if (!saveProfileData({ name: values.name.trim(), initials })) { setError("Браузер не сохранил demo-профиль."); return }
    setValues((current) => ({ ...current, initials }))
    setNotice("Изменения профиля сохранены только в demo-состоянии этой вкладки.")
  }
  return <WorkspaceShell title="Ваш профиль" kicker="ВАША ИСТОРИЯ SECRETLY" description="Управляйте отображаемым именем и тем, как вас узнают в демонстрационных группах." current="/profile"><div className="workspace-grid"><section className="workspace-card"><div className="workspace-card-heading"><div><span className="workspace-card-kicker">ЛИЧНЫЕ ДАННЫЕ</span><h2>Профиль</h2></div><div className="workspace-avatar workspace-avatar-large" aria-label={`Аватар ${values.name}`}>{values.initials}</div></div><form className="workspace-form" onSubmit={submit} noValidate><div className="workspace-field"><label htmlFor="profile-name">Имя</label><input id="profile-name" name="name" value={values.name} onChange={change} maxLength={80} required aria-invalid={Boolean(error)} /></div><div className="workspace-field"><label htmlFor="profile-initials">Буквы на аватаре</label><input id="profile-initials" name="initials" value={values.initials} onChange={change} maxLength={2} aria-describedby="profile-avatar-help" /><small id="profile-avatar-help">Показываем аккуратную заглушку вместо загрузки фото.</small></div><div className="workspace-field"><label htmlFor="profile-email">Электронная почта</label><input id="profile-email" type="email" value={values.email} readOnly aria-describedby="profile-email-help" /><small id="profile-email-help">Адрес демонстрационного профиля нельзя изменить здесь.</small></div><p className="workspace-feedback" role={error ? "alert" : "status"} aria-live="polite">{error || notice}</p><div className="workspace-actions"><button className="workspace-button" type="submit">Сохранить в demo <span aria-hidden="true">✦</span></button></div></form></section><aside className="workspace-card"><span className="workspace-card-kicker">ВАША КОМПАНИЯ</span><h2>Профиль в группах</h2><p>Ваше имя и инициалы отображаются в составе демонстрационных групп. Изменения остаются в этой вкладке и не затрагивают сервер.</p><a className="workspace-button secondary" href="/dashboard">Вернуться в кабинет</a></aside></div></WorkspaceShell>
}
