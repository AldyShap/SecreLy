import { useCallback, useEffect, useRef, useState } from "react"
import { api, getCurrentUser, signOut } from "../api/auth.js"
import "./RealWorkspacePage.css"

function useLoad(loader, dependency = "") {
  const [state, setState] = useState({ loading: true, error: "", data: null })
  const loaderRef = useRef(loader)
  const dependencyRef = useRef(dependency)
  useEffect(() => { loaderRef.current = loader }, [loader])
  useEffect(() => { dependencyRef.current = dependency }, [dependency])
  const reload = useCallback(async () => {
    const requestDependency = dependency
    setState((current) => ({ ...current, loading: true, error: "" }))
    try {
      const data = await loaderRef.current()
      if (dependencyRef.current === requestDependency) setState({ loading: false, error: "", data })
    } catch (error) {
      if (dependencyRef.current === requestDependency) setState({ loading: false, error: error.message, data: null })
    }
  }, [dependency])
  useEffect(() => { const timer = window.setTimeout(reload, 0); return () => window.clearTimeout(timer) }, [reload])
  return { ...state, reload }
}

function SecretlyMark() {
  return <svg className="real-brand-mark" viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

function Shell({ user, children, title = "Secretly" }) {
  const [logoutError, setLogoutError] = useState("")
  async function logout() {
    try { await signOut(); window.location.assign("/login") }
    catch (error) { setLogoutError(error.message) }
  }
  const isDashboard = title.startsWith("Здравствуйте,")
  return <main className={`real-app${isDashboard ? " real-dashboard" : ""}`}>{isDashboard && <div className="real-winter-decor" aria-hidden="true"><span className="real-candy-cane candy-left"/><span className="real-candy-cane candy-right"/><i>✦</i><i>✧</i><i>·</i></div>}<header className="real-top"><a className="real-brand" href="/dashboard" aria-label="Secretly — в кабинет"><SecretlyMark/><span>secretly<span>.</span></span></a><nav aria-label="Навигация аккаунта"><a href="/dashboard">Группы</a><a href="/my-gifts">Подарки</a><a href="/notifications">Уведомления</a><a href="/profile">Профиль</a><a href="/settings">Настройки</a></nav><span className="real-user">{user.display_name}</span><button className="real-link-button" type="button" onClick={logout}>Выйти</button></header>{logoutError && <p className="real-error" role="alert">{logoutError}</p>}<section className="real-heading"><span className="real-kicker">ВАШЕ ПРОСТРАНСТВО</span><h1>{title}</h1></section>{children}<footer className="real-footer"><a href="/dashboard" className="real-footer-brand"><SecretlyMark/><span>secretly<span>.</span></span></a><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span></footer></main>
}

function Feedback({ error, message }) { return <>{error && <p className="real-error" role="alert">{error}</p>}{message && <p className="real-success" role="status">{message}</p>}</> }
function Busy({ loading, children }) { return loading ? <p className="real-muted" role="status">Загружаем данные…</p> : children }
function PageSeal({ variant = "star" }) {
  return <svg className={`real-page-seal seal-${variant}`} viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="21"/><path d="m32 18 3.8 9.6 10.2.7-7.8 6.5 2.6 9.9-8.8-5.5-8.8 5.5 2.6-9.9-7.8-6.5 10.2-.7L32 18Z"/><path d="M12 49c5 4 12 7 20 7s15-3 20-7"/></svg>
}
function localDateTime(value) {
  if (!value) return ""
  const date = new Date(value)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function Dashboard({ user }) {
  const data = useLoad(() => api.listGroups())
  return <Shell user={user} title={`Здравствуйте, ${user.display_name}`}><Feedback error={data.error}/><Busy loading={data.loading}>{data.data && <><section className="real-dashboard-welcome"><div><span className="real-chat-kicker">ВАШИ ПРАЗДНИЧНЫЕ ИСТОРИИ</span><h2>Подарки становятся теплее, когда готовятся вместе.</h2><p>Создайте комнату для друзей или присоединитесь к уже существующей.</p></div><div className="real-dashboard-art" aria-hidden="true"><span>🎁</span><i>✦</i><i>✧</i></div></section><div className="real-actions"><a className="real-button" href="/groups/new">Создать группу <span aria-hidden="true">＋</span></a><a className="real-button secondary" href="/groups/join">Вступить по приглашению <span aria-hidden="true">→</span></a></div><div className="real-section-heading"><div><span className="real-chat-kicker">ВАШИ КОМНАТЫ</span><h2>Мои группы</h2></div><span className="real-pill">{data.data.items.length} {data.data.items.length === 1 ? "группа" : "групп"}</span></div>{data.data.items.length ? <div className="real-grid real-room-grid">{data.data.items.map((group) => <a className="real-card real-room-card" href={`/groups/${group.id}`} key={group.id}><div className="real-room-card-top"><span className="real-room-icon" aria-hidden="true">✦</span><span className={`real-pill ${group.status === "drawn" ? "is-drawn" : "is-open"}`}><i/>{group.status === "drawn" ? "Жеребьёвка завершена" : "Набор участников"}</span></div><h3>{group.name}</h3><p>{group.description || "Ваша праздничная комната"}</p><div className="real-room-card-meta"><span>♧ {group.member_count} участников</span><span>{group.my_role === "owner" ? "Организатор" : "Участник"}</span></div><span className="real-room-card-link">Открыть комнату <b aria-hidden="true">↗</b></span></a>)}</div> : <div className="real-empty-card real-dashboard-empty"><span className="real-empty-seal" aria-hidden="true">✦</span><h2>Пока здесь тихо</h2><p>Создайте первую группу или присоединитесь к друзьям по приглашению.</p><div className="real-actions"><a className="real-button" href="/groups/new">Создать группу</a><a className="real-button secondary" href="/groups/join">Вступить по коду</a></div></div>}</>}</Busy></Shell>
}

function CreateGroup({ user }) {
  const [values, setValues] = useState({ name: "", description: "", exchange_at: "", reveal_at: "" })
  const [error, setError] = useState("")
  async function submit(event) {
    event.preventDefault(); setError("")
    try {
      const payload = { name: values.name, description: values.description || null }
      for (const key of ["exchange_at", "reveal_at"]) if (values[key]) payload[key] = new Date(values[key]).toISOString()
      const group = await api.createGroup(payload); window.location.assign(`/groups/${group.id}`)
    } catch (cause) { setError(cause.message) }
  }
  return <Shell user={user} title="Создать группу"><form className="real-card real-form" onSubmit={submit}><label>Название<input required maxLength="100" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })}/></label><label>Описание<textarea maxLength="2000" value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })}/></label><label>Дата обмена<input type="datetime-local" value={values.exchange_at} onChange={(e) => setValues({ ...values, exchange_at: e.target.value })}/></label><label>Дата раскрытия (необязательно)<input type="datetime-local" value={values.reveal_at} onChange={(e) => setValues({ ...values, reveal_at: e.target.value })}/></label><Feedback error={error}/><button className="real-button">Создать</button></form></Shell>
}

function JoinGroup({ user }) {
  const inviteParams = new URLSearchParams(window.location.search)
  const [groupId, setGroupId] = useState(inviteParams.get("groupId") || "")
  const [token, setToken] = useState(inviteParams.get("token") || "")
  const [error, setError] = useState("")
  async function submit(event) { event.preventDefault(); setError(""); try { const group = await api.joinGroup(groupId.trim(), token.trim()); window.location.assign(`/groups/${group.id}`) } catch (cause) { setError(cause.message) } }
  return <Shell user={user} title="Вступить в группу"><form className="real-card real-form" onSubmit={submit}><p>Попросите организатора прислать ID группы и код приглашения.</p><label>ID группы<input required value={groupId} onChange={(e) => setGroupId(e.target.value)}/></label><label>Код приглашения<input required value={token} onChange={(e) => setToken(e.target.value)}/></label><Feedback error={error}/><button className="real-button">Вступить</button></form></Shell>
}

function roomDate(value) {
  if (!value) return "Дата пока не выбрана"
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value))
}

function GroupProgress({ groupId }) {
  const progress = useLoad(() => api.getGroupProgress(groupId), groupId)
  if (progress.loading) return <section className="real-progress-card" aria-busy="true"><span className="real-chat-kicker">ОБЩИЙ ПРОГРЕСС</span><p>Обновляем прогресс подарков…</p></section>
  if (progress.error || !progress.data) return <section className="real-progress-card"><span className="real-chat-kicker">ОБЩИЙ ПРОГРЕСС</span><p>Сводка подарков доступна организатору группы.</p></section>
  const total = progress.data.member_count
  const bought = progress.data.purchased_count
  const percent = total ? Math.round((bought / total) * 100) : 0
  return <section className="real-progress-card"><div className="real-progress-head"><div><span className="real-chat-kicker">ПРАЗДНИК ПРИБЛИЖАЕТСЯ</span><h2>Подарочный прогресс</h2><p>Общий счётчик комнаты</p></div><strong>{bought}<small> / {total}</small></strong></div><div className="real-progress-track" role="progressbar" aria-label="Подарки отмечены купленными" aria-valuenow={bought} aria-valuemin="0" aria-valuemax={total}><span style={{ width: `${percent}%` }}/></div><div className="real-progress-foot"><span>{percent}% готово</span><span>{progress.data.received_count} уже вручено</span></div></section>
}

function GroupDetail({ user, groupId }) {
  const group = useLoad(() => api.getGroup(groupId), groupId)
  const members = useLoad(() => api.listMembers(groupId), groupId)
  const [invite, setInvite] = useState("")
  const [inviteCopied, setInviteCopied] = useState(false)
  const [error, setError] = useState("")
  const [edit, setEdit] = useState(null)
  async function createInvite() { setError(""); setInvite(""); setInviteCopied(false); try { const result = await api.createInvite(groupId); setInvite(result.token) } catch (cause) { setError(cause.message) } }
  async function copyInvite(value) { try { await navigator.clipboard.writeText(value); setInviteCopied(true) } catch { setError("Не удалось скопировать автоматически. Выделите ссылку или код и скопируйте вручную.") } }
  async function update(event) { event.preventDefault(); setError(""); try { await api.updateGroup(groupId, { name: edit.name, description: edit.description || null, exchange_at: edit.exchange_at ? new Date(edit.exchange_at).toISOString() : null, reveal_at: edit.reveal_at ? new Date(edit.reveal_at).toISOString() : null }); setEdit(null); await group.reload() } catch (cause) { setError(cause.message) } }
  const groupData = group.data
  return <Shell user={user} title="Комната">
    <Feedback error={group.error || members.error || error}/>
    <Busy loading={group.loading || members.loading}>{groupData && members.data && <>
      <section className="real-room-hero"><div><span className="real-chat-kicker">ВАША КОМНАТА</span><h2>{groupData.name}</h2><p>{groupData.description || "Собрали здесь всё, чтобы обмен подарками прошёл легко."}</p></div><span className={`real-pill real-room-status ${groupData.status === "drawn" ? "is-drawn" : "is-open"}`}><i/>{groupData.status === "drawn" ? "Жеребьёвка завершена" : "Набор участников"}</span></section>
      <div className="real-room-layout"><div className="real-room-main">
        <div className="real-room-stats"><article className="real-room-stat"><span className="real-stat-icon" aria-hidden="true">◷</span><div><small>ДАТА ОБМЕНА</small><strong>{roomDate(groupData.exchange_at)}</strong></div></article><article className="real-room-stat"><span className="real-stat-icon members" aria-hidden="true">♧</span><div><small>В КОМНАТЕ</small><strong>{members.data.items.length} {members.data.items.length === 1 ? "участник" : "участников"}</strong></div></article></div>
        <section className="real-room-panel"><div className="real-section-heading"><div><h2>Участники комнаты</h2><p>Ваша праздничная компания</p></div><strong>{String(members.data.items.length).padStart(2, "0")}</strong></div><div className="real-member-chips">{members.data.items.map((member, index) => <span className={`real-member-chip tone-${index % 5}`} key={member.user_id}><i>{member.display_name.trim().slice(0, 1).toUpperCase()}</i>{member.display_name}{member.user_id === user.id && <small>ВЫ</small>}</span>)}</div></section>
        {groupData.my_role === "owner" && groupData.status === "drawn" && <GroupProgress groupId={groupId}/>}
        <nav className="real-room-actions" aria-label="Разделы комнаты"><a className="real-room-action" href={`/groups/${groupId}/wishlist`}><i aria-hidden="true">☷</i><span><strong>Список желаний</strong><small>Добавить или посмотреть пожелания</small></span><b aria-hidden="true">↗</b></a><a className="real-room-action" href={`/groups/${groupId}/draw`}><i aria-hidden="true">✦</i><span><strong>Жеребьёвка</strong><small>Назначения и ограничения</small></span><b aria-hidden="true">↗</b></a><a className="real-room-action" href={`/groups/${groupId}/chat`}><i aria-hidden="true">✉</i><span><strong>Анонимный чат</strong><small>Личная беседа вашей пары</small></span><b aria-hidden="true">↗</b></a><a className="real-room-action" href={`/groups/${groupId}/gifts`}><i aria-hidden="true">♧</i><span><strong>Статус подарка</strong><small>Отметить покупку и вручение</small></span><b aria-hidden="true">↗</b></a></nav>
      </div><aside className="real-room-aside"><section className="real-room-aside-card"><span className="real-room-aside-icon" aria-hidden="true">↗</span><small>КОМНАТА</small><h2>Вместе теплее</h2><p>Комната уже собрана. Осталось выбрать подарок и добавить немного волшебства.</p><div className="real-aside-date"><i>✦</i><span><small>ОБМЕН ПОДАРКАМИ</small><strong>{roomDate(groupData.exchange_at)}</strong></span></div><footer><span><i/> {members.data.items.length} {members.data.items.length === 1 ? "участник" : "участников"} в комнате</span><b>✦</b></footer></section><section className="real-room-privacy"><span aria-hidden="true">✧</span><div><strong>Тайна — главная</strong><p>Каждый увидит только своё назначение.</p></div></section><p className="real-room-id">ID комнаты <code>{groupId}</code></p></aside></div>
      {groupData.my_role === "owner" && groupData.status === "open" && <section className="real-room-settings"><div className="real-section-heading"><div><span className="real-chat-kicker">УПРАВЛЕНИЕ</span><h2>Настройки комнаты</h2></div></div>{!edit ? <button className="real-button secondary" onClick={() => setEdit({ name: groupData.name, description: groupData.description || "", exchange_at: localDateTime(groupData.exchange_at), reveal_at: localDateTime(groupData.reveal_at) })}>Изменить параметры</button> : <form className="real-form" onSubmit={update}><label>Название<input required maxLength="100" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })}/></label><label>Описание<textarea maxLength="2000" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })}/></label><label>Дата обмена<input type="datetime-local" value={edit.exchange_at} onChange={(e) => setEdit({ ...edit, exchange_at: e.target.value })}/></label><label>Дата раскрытия<input type="datetime-local" value={edit.reveal_at} onChange={(e) => setEdit({ ...edit, reveal_at: e.target.value })}/></label><button className="real-button">Сохранить</button> <button type="button" className="real-link-button" onClick={() => setEdit(null)}>Отмена</button></form>}</section>}
      <section className="real-room-settings real-invite-card"><div className="real-section-heading"><div><span className="real-chat-kicker">ПРИГЛАШЕНИЕ</span><h2>Позвать участников</h2></div></div>{groupData.my_role === "owner" && groupData.status === "open" ? <><p>Создайте одноразовый код и отправьте ссылку участникам. Код показывается только организатору.</p><button className="real-button secondary" onClick={createInvite}>Создать код приглашения</button>{invite && <div className="real-invite-result"><label>Ссылка для приглашения<input readOnly value={`${window.location.origin}/groups/join?groupId=${encodeURIComponent(groupId)}&token=${encodeURIComponent(invite)}`} onFocus={(event) => event.target.select()}/></label><div className="real-actions"><button className="real-button secondary" onClick={() => copyInvite(`${window.location.origin}/groups/join?groupId=${encodeURIComponent(groupId)}&token=${encodeURIComponent(invite)}`)}>Скопировать ссылку</button><button className="real-button secondary" onClick={() => copyInvite(invite)}>Скопировать код</button></div>{inviteCopied && <p role="status">Скопировано</p>}</div>}</> : groupData.my_role !== "owner" ? <p>Код приглашения может создать только организатор группы.</p> : <p>Приглашения закрыты, потому что жеребьёвка уже проведена.</p>}</section>
    </>}</Busy>
  </Shell>
}
function Wishlist({ user, groupId }) {
  const data = useLoad(() => api.getWishlist(groupId), groupId)
  const group = useLoad(() => api.getGroup(groupId), groupId)
  const [form, setForm] = useState({ title: "", kind: "want", description: "", url: "" })
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState("")
  async function add(event) { event.preventDefault(); setError(""); try { await api.addWishlistItem(groupId, { ...form, description: form.description || null, url: form.url || null }); setForm({ title: "", kind: "want", description: "", url: "" }); await data.reload() } catch (cause) { setError(cause.message) } }
  async function remove(id) { setError(""); try { await api.deleteWishlistItem(id); await data.reload() } catch (cause) { setError(cause.message) } }
  async function saveEdit(event) { event.preventDefault(); try { await api.updateWishlistItem(editing.id, { title: editing.title, description: editing.description || null, url: editing.url || null }); setEditing(null); await data.reload() } catch (cause) { setError(cause.message) } }
  const canEdit = group.data?.status === "open"
  const wishes = data.data?.items.filter((item) => item.kind === "want") || []
  const avoids = data.data?.items.filter((item) => item.kind === "avoid") || []
  function renderWish(item, avoid = false) {
    return <article className={`real-wish-item${avoid ? " is-avoid" : ""}`} key={item.id}><span className="real-wish-mark" aria-hidden="true">{avoid ? "–" : "✦"}</span><div className="real-wish-copy"><span className="real-wish-kind">{avoid ? "ЛУЧШЕ НЕ ДАРИТЬ" : "БУДЕТ ПРИЯТНО"}</span>{canEdit && editing?.id === item.id ? <form className="real-form" onSubmit={saveEdit}><label>Название<input required maxLength="160" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })}/></label><label>Комментарий<textarea maxLength="2000" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })}/></label><label>Ссылка<input type="url" value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })}/></label><button className="real-button">Сохранить</button><button type="button" className="real-link-button" onClick={() => setEditing(null)}>Отмена</button></form> : <><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}{item.url && <a className="real-wish-link" href={item.url} target="_blank" rel="noreferrer">Открыть ссылку <span aria-hidden="true">↗</span></a>}{canEdit && <div className="real-wish-controls"><button className="real-link-button" onClick={() => setEditing({ id: item.id, title: item.title, description: item.description || "", url: item.url || "" })}>Изменить</button><button className="real-link-button" onClick={() => remove(item.id)}>Удалить</button></div>}</>}</div></article>
  }
  return <Shell user={user} title="Мои пожелания"><Feedback error={data.error || group.error || error}/><Busy loading={data.loading || group.loading}>{data.data && <>
    <section className="real-wishlist-hero"><span className="real-wish-hero-icon" aria-hidden="true">☷</span><div><span className="real-chat-kicker">ЛИЧНЫЙ СПИСОК ЖЕЛАНИЙ</span><h2>{group.data?.name || "Ваша праздничная комната"}</h2><p>Поделитесь идеями, чтобы тайному дарителю было легче выбрать.</p></div><span className="real-wish-total"><strong>{data.data.items.length}</strong><small>пожеланий</small></span></section>
    {!canEdit && <p className="real-wishlist-locked"><span aria-hidden="true">✦</span> После жеребьёвки список можно просматривать, но нельзя менять.</p>}
    <div className="real-wishlist-layout"><div className="real-wishlist-lists">
      <section className="real-wishlist-panel"><div className="real-section-heading"><div><h2>Мои желания</h2><p>Что сделает праздник приятнее</p></div><span>{String(wishes.length).padStart(2, "0")}</span></div>{wishes.length ? <div className="real-wish-list">{wishes.map((item) => renderWish(item))}</div> : <div className="real-wish-empty">Добавьте первую идею подарка — это поможет вашему Тайному Санте.</div>}</section>
      {avoids.length > 0 && <section className="real-wishlist-panel avoid-panel"><div className="real-section-heading"><div><h2>Лучше не дарить</h2><p>Чтобы подарок точно порадовал</p></div><span>{String(avoids.length).padStart(2, "0")}</span></div><div className="real-wish-list">{avoids.map((item) => renderWish(item, true))}</div></section>}
    </div><aside className="real-wishlist-aside">{canEdit ? <form className="real-wishlist-form" onSubmit={add}><span className="real-chat-kicker">НОВАЯ ИДЕЯ</span><h2>Добавить пожелание</h2><p>Можно указать подарок, комментарий и ссылку.</p><label>Тип<select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="want">Хочу</option><option value="avoid">Не дарить</option></select></label><label>Название<input required maxLength="160" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Например, книга"/></label><label>Комментарий<textarea maxLength="2000" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Цвет, размер или другие детали"/></label><label>Ссылка<input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://…"/></label><button className="real-button">Добавить в список <span aria-hidden="true">＋</span></button></form> : <section className="real-wishlist-note"><span aria-hidden="true">✧</span><h2>Пожелания остаются тайной</h2><p>Этот список видите только вы. После жеребьёвки он откроется только участнику, которому предстоит выбрать вам подарок.</p></section>}<section className="real-wishlist-note privacy"><span aria-hidden="true">✦</span><h2>Немного свободы</h2><p>Добавьте несколько идей — так у дарителя останется место для сюрприза.</p></section></aside></div>
  </>}</Busy></Shell>
}
function Draw({ user, groupId }) {
  const group = useLoad(() => api.getGroup(groupId), groupId)
  const status = useLoad(() => api.getDrawStatus(groupId), groupId)
  const members = useLoad(() => api.listMembers(groupId), groupId)
  const exclusions = useLoad(() => api.getExclusions(groupId), groupId)
  const [assignment, setAssignment] = useState(null)
  const [error, setError] = useState("")
  async function updateExclusions(ids) { setError(""); try { await api.setExclusions(groupId, ids); await exclusions.reload() } catch (cause) { setError(cause.message) } }
  async function run() { setError(""); try { await api.runDraw(groupId); await status.reload() } catch (cause) { setError(cause.message) } }
  async function revealMine() { setError(""); try { setAssignment(await api.getMyAssignment(groupId)) } catch (cause) { setError(cause.message) } }
  const selected = new Set(exclusions.data?.receiver_user_ids || [])
  return <Shell user={user} title="Жеребьёвка"><Feedback error={error || group.error || status.error || members.error || exclusions.error}/><Busy loading={group.loading || status.loading || members.loading || exclusions.loading}>{group.data && status.data && members.data && <><section className="real-card"><p>Состояние: <strong>{status.data.status === "drawn" ? "жеребьёвка проведена" : "ожидает запуска"}</strong></p><p>Участников: {members.data.items.length} (для запуска нужно минимум 3)</p>{status.data.status === "open" && <><h2>Кого вы не можете получить</h2>{members.data.items.filter((m) => m.user_id !== user.id).map((m) => <label className="real-check" key={m.user_id}><input type="checkbox" checked={selected.has(m.user_id)} onChange={() => updateExclusions(selected.has(m.user_id) ? [...selected].filter((id) => id !== m.user_id) : [...selected, m.user_id])}/>{m.display_name}</label>)}{group.data.my_role === "owner" && <button className="real-button" disabled={members.data.items.length < 3} onClick={run}>Запустить жеребьёвку</button>}</>}</section>{status.data.status === "drawn" && <section className="real-card"><h2>Ваше назначение</h2>{!assignment ? <button className="real-button" onClick={revealMine}>Показать только моё назначение</button> : <><p>Вы дарите: <strong>{assignment.receiver.display_name}</strong></p><h3>Разрешённые пожелания</h3>{assignment.wishlist.length ? <ul>{assignment.wishlist.map((item, index) => <li key={`${item.title}-${index}`}>{item.kind === "avoid" ? "Избегать: " : "Хочет: "}{item.title}{item.description ? ` — ${item.description}` : ""}{item.url && <> · <a href={item.url} target="_blank" rel="noreferrer">ссылка</a></>}</li>)}</ul> : <p>Получатель пока не добавил пожеланий.</p>}</>}</section>}</>}</Busy></Shell>
}

function Chat({ user, groupId }) {
  const conversations = useLoad(() => api.listConversations(), groupId)
  const [activeRole, setActiveRole] = useState("giver")
  const groupConversations = conversations.data?.items.filter((item) => item.group_id === groupId) || []
  const conversation = groupConversations.find((item) => item.role === activeRole)
  const [chatState, setChatState] = useState({ conversationId: null, messages: [], olderCursor: null })
  const [chatLoading, setChatLoading] = useState(false)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")
  const conversationId = conversation?.id
  const messages = chatState.conversationId === conversationId ? chatState.messages : []
  const olderCursor = chatState.conversationId === conversationId ? chatState.olderCursor : null
  useEffect(() => {
    if (!conversationId) return undefined
    let active = true
    async function refresh() {
      try {
        const result = await api.getMessages(conversationId)
        if (!active) return
        setChatState((current) => {
          const currentMessages = current.conversationId === conversationId ? current.messages : []
          return { conversationId, messages: mergeMessages(currentMessages, result.items), olderCursor: current.conversationId === conversationId ? current.olderCursor || result.next_cursor : result.next_cursor }
        })
      } catch (cause) {
        if (active) setError(cause.message)
      }
    }
    const initial = window.setTimeout(refresh, 0)
    const timer = window.setInterval(refresh, 5000)
    return () => { active = false; window.clearTimeout(initial); window.clearInterval(timer) }
  }, [conversationId])
  async function loadOlder() {
    if (!olderCursor || chatLoading || !conversationId) return
    const requestedConversationId = conversationId
    setChatLoading(true)
    try {
      const page = await api.getMessages(requestedConversationId, { before: olderCursor })
      setChatState((current) => current.conversationId === requestedConversationId
        ? { ...current, messages: mergeMessages(current.messages, page.items), olderCursor: page.next_cursor }
        : current)
    } catch (cause) {
      setError(cause.message)
    } finally {
      setChatLoading(false)
    }
  }
  async function send(event) {
    event.preventDefault()
    setError("")
    if (!conversation) return
    try {
      await api.sendMessage(conversation.id, draft)
      setDraft("")
      const result = await api.getMessages(conversation.id)
      setChatState((current) => {
        const currentMessages = current.conversationId === conversation.id ? current.messages : []
        return { conversationId: conversation.id, messages: mergeMessages(currentMessages, result.items), olderCursor: current.conversationId === conversation.id ? current.olderCursor || result.next_cursor : result.next_cursor }
      })
    } catch (cause) {
      setError(cause.message)
    }
  }
  return <Shell user={user} title="Анонимный чат"><Feedback error={conversations.error || error}/><Busy loading={conversations.loading}>{conversation ? <section className="real-chat-card">
    <header className="real-chat-heading"><div><span className="real-chat-kicker">ЛИЧНАЯ ПАРНАЯ БЕСЕДА</span><h2>{activeRole === "giver" ? "Моё назначение" : "Мой Тайный Санта"}</h2><p>Имена участников скрыты. Переписка доступна только вашей паре.</p></div><span className="real-chat-seal" aria-hidden="true">✦</span></header>
    <div className="real-chat-switch" role="tablist" aria-label="Выбор анонимной беседы">
      {[{ role: "giver", title: "Моё назначение" }, { role: "receiver", title: "Мой Тайный Санта" }].filter((option) => groupConversations.some((item) => item.role === option.role)).map((option) => <button className={activeRole === option.role ? "is-active" : ""} key={option.role} id={`chat-tab-${option.role}`} type="button" role="tab" aria-selected={activeRole === option.role} aria-controls="chat-messages" onClick={() => setActiveRole(option.role)}><span>{option.title}</span><small>{option.role === "giver" ? "Кому я дарю" : "Кто дарит мне"}</small></button>)}
    </div>
    {olderCursor && <button className="real-button secondary real-chat-older" disabled={chatLoading} onClick={loadOlder}>{chatLoading ? "Загружаем…" : "Загрузить предыдущие сообщения"}</button>}
    <div className="real-messages" id="chat-messages" role="tabpanel" aria-labelledby={`chat-tab-${activeRole}`} aria-live="polite">{messages.map((message) => <article className={`real-message ${message.sender === "me" ? "is-mine" : "is-theirs"}`} key={message.id}><small>{message.sender === "me" ? "Вы" : "Тайный участник"} · {new Date(message.created_at).toLocaleString()}</small><p>{message.body}</p></article>)}{!messages.length && <p className="real-chat-empty">Начните анонимный разговор — только участники этой пары увидят сообщения.</p>}</div>
    <form className="real-chat-form" onSubmit={send}><label className="real-chat-compose"><span>Ваше сообщение</span><textarea required maxLength="4000" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Напишите что-нибудь доброе…"/><button className="real-button" type="submit" aria-label="Отправить сообщение">Отправить <span aria-hidden="true">↗</span></button></label></form>
    <p className="real-chat-note"><span aria-hidden="true">✦</span> Новые сообщения появляются автоматически.</p>
  </section> : <section className="real-empty-card"><span className="real-empty-seal" aria-hidden="true">✦</span><span className="real-chat-kicker">ПОКА ТИХО</span><h2>{groupConversations.length ? "Беседа недоступна" : "Чат откроется после жеребьёвки"}</h2><p>{groupConversations.length ? "Не удалось открыть личную беседу. Обновите страницу и попробуйте снова." : "После назначения получателя у вас появится личный анонимный чат."}</p></section>}</Busy></Shell>
}

function mergeMessages(current, incoming) {
  const merged = new Map(current.map((message) => [message.id, message]))
  for (const message of incoming) merged.set(message.id, message)
  return [...merged.values()].sort((left, right) => left.created_at.localeCompare(right.created_at))
}

function Gifts({ user, groupId }) {
  const status = useLoad(() => api.getGiftStatus(groupId), groupId)
  const [error, setError] = useState("")
  async function markPurchased() { try { await api.markGiftPurchased(groupId); await status.reload() } catch (cause) { setError(cause.message) } }
  async function markReceived() { try { await api.markGiftReceived(groupId); setError(""); await status.reload() } catch (cause) { setError(cause.message) } }
  const progress = useLoad(async () => { try { return await api.getGroupProgress(groupId) } catch (error) { if (error.status === 403) return null; throw error } }, groupId)
  return <Shell user={user} title="Подарки и прогресс"><Feedback error={error || status.error}/><Busy loading={status.loading}>{status.data && <section className="real-card"><p>Ваш подарок получателю: <strong>{status.data.status}</strong></p><p>Подарок для вас: <strong>{status.data.received_status}</strong></p>{status.data.status === "pending" && <button className="real-button" onClick={markPurchased}>Отметить «куплен»</button>}{status.data.received_status !== "received" && <button className="real-button secondary" onClick={markReceived}>Отметить «получен»</button>}</section>}</Busy><Busy loading={progress.loading}>{progress.data && <section className="real-card"><h2>Прогресс группы</h2><p>Подарков: {progress.data.member_count} · куплено: {progress.data.purchased_count} · получено: {progress.data.received_count}</p></section>}</Busy></Shell>
}

function GroupGiftCard({ group }) {
  const data = useLoad(async () => {
    try { return await api.getMyAssignment(group.id) }
    catch (error) { if (error.status === 404) return null; throw error }
  }, group.id)
  const status = useLoad(() => api.getGiftStatus(group.id), group.id)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  async function mark(action) {
    try { setError(""); await action(); await status.reload(); setMessage("Статус обновлён.") }
    catch (cause) { setError(cause.message) }
  }
  if (group.status !== "drawn") return null
  return <article className="real-card"><span className="real-pill">{group.name}</span><Busy loading={data.loading || status.loading}>{data.error || status.error ? <Feedback error={data.error || status.error}/> : data.data ? <><h3>Ваш получатель: {data.data.receiver.display_name}</h3><ul>{data.data.wishlist.map((wish, index) => <li key={`${wish.title}-${index}`}>{wish.title}{wish.description ? ` — ${wish.description}` : ""}{wish.url && <> · <a href={wish.url} target="_blank" rel="noreferrer">ссылка</a></>}</li>)}</ul><p>Ваш подарок: {status.data?.status} · подарок для вас: {status.data?.received_status}</p>{status.data?.status === "pending" && <button className="real-button" onClick={() => mark(() => api.markGiftPurchased(group.id))}>Отметить «куплен»</button>}{status.data?.received_status !== "received" && <button className="real-button secondary" onClick={() => mark(() => api.markGiftReceived(group.id))}>Отметить «получен»</button>}<Feedback error={error} message={message}/></> : <p>Назначение пока недоступно.</p>}</Busy></article>
}

function MyGifts({ user }) {
  const groups = useLoad(() => api.listGroups())
  return <Shell user={user} title="Мои подарки"><Feedback error={groups.error}/><Busy loading={groups.loading}>{groups.data && <>{groups.data.items.some((group) => group.status === "drawn") ? <div className="real-grid">{groups.data.items.filter((group) => group.status === "drawn").map((group) => <GroupGiftCard key={group.id} group={group}/>)}</div> : <p className="real-card">Жеребьёвки ещё не проводились.</p>}</>}</Busy></Shell>
}

export default function RealWorkspacePage() {
  const [user, setUser] = useState(null)
  const [error, setError] = useState("")
  useEffect(() => { let active = true; getCurrentUser().then((current) => { if (active) setUser(current) }).catch((cause) => { if (active) { setError(cause.message); window.location.replace("/login") } }); return () => { active = false } }, [])
  if (!user) return <main className="real-app"><p role="status">{error ? "Проверка сессии не пройдена. Перенаправляем ко входу…" : "Проверяем сессию…"}</p></main>
  const path = window.location.pathname.replace(/\/+$/, "") || "/dashboard"
  const groupRoute = path.match(/^\/groups\/([^/]+)(?:\/(wishlist|draw|chat|gifts|settings))?$/)
  if (path === "/dashboard" || path === "/") return <Dashboard user={user}/>
  if (path === "/groups/new") return <CreateGroup user={user}/>
  if (path === "/groups/join") return <JoinGroup user={user}/>
  if (path === "/my-gifts") return <MyGifts user={user}/>
  if (path === "/profile") return <Shell user={user} title="Профиль"><section className="real-profile-layout">
    <article className="real-profile-card"><div className="real-profile-avatar">{user.avatar_url ? <img src={user.avatar_url} alt={`Аватар пользователя ${user.display_name}`}/> : <span>{user.display_name.trim().slice(0, 1).toUpperCase()}</span>}</div><span className="real-chat-kicker">ВАШ АККАУНТ SECRETLY</span><h2>{user.display_name}</h2><p>Участник Secretly</p><span className="real-profile-status"><i/> Профиль подтверждён сервером</span></article>
    <section className="real-profile-details"><div className="real-profile-section-heading"><div><span className="real-chat-kicker">ЛИЧНЫЕ ДАННЫЕ</span><h2>Ваш профиль</h2></div><PageSeal variant="profile"/></div><div className="real-profile-row"><span>Имя</span><strong>{user.display_name}</strong></div><div className="real-profile-row"><span>Фото профиля</span><strong>{user.avatar_url ? "Аватар добавлен" : "Пока не добавлено"}</strong></div><p className="real-profile-note">Редактирование имени и добавление аватара появятся после подключения соответствующей функции к серверу.</p></section>
  </section></Shell>
  if (path === "/settings") return <Shell user={user} title="Настройки"><section className="real-settings-layout">
    <div className="real-settings-intro"><PageSeal variant="settings"/><span className="real-chat-kicker">ВАШЕ ПРОСТРАНСТВО</span><h2>Всё важное<br/><em>под рукой.</em></h2><p>Здесь будут настройки аккаунта и уведомлений, когда сервер сможет сохранять эти параметры.</p></div>
    <div className="real-settings-list"><article className="real-settings-item"><span className="real-settings-number">01</span><div><h3>Аккаунт</h3><p>Смена имени, аватара и других личных данных пока не поддерживается.</p></div><span className="real-settings-state">СКОРО</span></article><article className="real-settings-item"><span className="real-settings-number">02</span><div><h3>Уведомления</h3><p>Настройки каналов доставки станут доступны после подключения уведомлений.</p></div><a className="real-settings-link" href="/notifications">Посмотреть раздел <span aria-hidden="true">↗</span></a></article></div>
  </section></Shell>
  if (path === "/notifications") return <Shell user={user} title="Уведомления"><section className="real-notifications-empty"><div className="real-notification-art" aria-hidden="true"><PageSeal variant="notification"/><span className="notification-dot dot-one"/><span className="notification-dot dot-two"/><span className="notification-envelope"><i/></span></div><span className="real-chat-kicker">ВАШЕ ПРОСТРАНСТВО</span><h2>Пока новых писем нет.</h2><p>Когда серверные уведомления появятся, здесь будут сообщения о жеребьёвке, новых сообщениях и дате обмена подарками.</p><a className="real-button secondary" href="/dashboard">Вернуться к группам <span aria-hidden="true">→</span></a></section></Shell>
  if (/^\/groups\/[^/]+\/reveal$/.test(path)) return <Shell user={user} title="Раскрытие жеребьёвки"><p className="real-card">Автоматическое раскрытие пока недоступно: backend не предоставляет endpoint, который подтверждает наступление даты раскрытия.</p></Shell>
  if (/^\/groups\/[^/]+\/members\/[^/]+\/wishlist$/.test(path)) return <Shell user={user} title="Пожелания получателя"><p className="real-card">Нельзя открывать wishlist по ID участника. Разрешённый список получателя показывается только внутри вашего личного результата жеребьёвки.</p></Shell>
  if (groupRoute) {
    const [, groupId, section] = groupRoute
    if (section === "wishlist") return <Wishlist user={user} groupId={groupId}/>
    if (section === "draw") return <Draw user={user} groupId={groupId}/>
    if (section === "chat") return <Chat user={user} groupId={groupId}/>
    if (section === "gifts") return <Gifts user={user} groupId={groupId}/>
    return <GroupDetail user={user} groupId={groupId}/>
  }
  return <Shell user={user} title="Страница не найдена"><p className="real-card">Проверьте адрес или вернитесь к <a href="/dashboard">группам</a>.</p></Shell>
}
