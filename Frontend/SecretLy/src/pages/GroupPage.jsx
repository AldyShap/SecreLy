import GroupActions from "../features/groups/components/GroupActions.jsx"
import GroupInviteCard from "../features/groups/components/GroupInviteCard.jsx"
import GroupMemberList from "../features/groups/components/GroupMemberList.jsx"
import GroupOverviewHeader from "../features/groups/components/GroupOverviewHeader.jsx"
import GroupSummaryCards from "../features/groups/components/GroupSummaryCards.jsx"
import { useGroupDemoActions } from "../features/groups/hooks/useGroupDemoActions.js"
import { getGroupPageData } from "../features/groups/services/groupPageDataSource.js"
import "./GroupPage.css"

function BrandMark() {
  return <svg viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

function GroupNav({ groupId }) {
  return <header className="group-topbar"><div className="group-topbar-inner"><a className="group-brand" href="/dashboard" aria-label="Secretly — в кабинет"><BrandMark/><span>secretly<span>.</span></span></a><nav className="group-nav" aria-label="Навигация группы"><a href={`/groups/${groupId}/wishlist`}>Мой список</a><a href="#group-members">Участники</a><a href="#group-actions">Действия</a></nav><a className="group-dashboard-link" href="/dashboard"><span aria-hidden="true">←</span> Все группы</a></div></header>
}

function GroupNotFound({ groupId }) {
  return <main className="group-not-found"><span className="group-not-found-mark" aria-hidden="true">✧</span><span className="group-eyebrow">ДЕМО-РЕЖИМ</span><h1>Группа не найдена</h1><p>Для этого адреса нет демонстрационных данных. В реальном приложении сведения о группе будут загружаться после подключения Backend.</p><a href="/dashboard" className="group-back-button">Вернуться в кабинет <span aria-hidden="true">→</span></a><span className="sr-only">Идентификатор: {groupId}</span></main>
}

export default function GroupPage({ groupId }) {
  const group = getGroupPageData(groupId)
  const { notice, showUnavailableAction } = useGroupDemoActions()

  function handleAction(actionName) {
    showUnavailableAction(actionName)
  }

  if (!group) return <div className="group-page"><GroupNav groupId={groupId}/><GroupNotFound groupId={groupId}/></div>

  return (
    <div className="group-page">
      <a className="group-skip" href="#group-content">Перейти к содержимому</a>
      <GroupNav groupId={groupId}/>
      <main className="group-main" id="group-content">
        <GroupOverviewHeader group={group}/>
        <GroupSummaryCards group={group}/>
        <div className="group-demo-banner"><span aria-hidden="true">✧</span><strong>ДЕМО-РЕЖИМ</strong><i/><span>{group.isDemoCreated ? "Эта группа и её демонстрационные участники сохранены только в текущей вкладке." : "Все сведения, участники и код приглашения на этой странице — примеры."}</span></div>
        <div className="group-content-grid">
          <GroupMemberList members={group.members}/>
          <div className="group-side-column"><GroupInviteCard code={group.inviteCode} onAction={handleAction}/><GroupActions groupId={groupId} onAction={handleAction}/></div>
        </div>
        <div className="group-action-feedback" role="status" aria-live="polite">{notice}</div>
        <footer className="group-footer"><a className="group-footer-brand" href="/dashboard"><BrandMark/>secretly<span>.</span></a><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span><a href="/dashboard">В кабинет</a></footer>
      </main>
      <span className="group-page-snow snow-one" aria-hidden="true">✦</span><span className="group-page-snow snow-two" aria-hidden="true">✧</span>
    </div>
  )
}
