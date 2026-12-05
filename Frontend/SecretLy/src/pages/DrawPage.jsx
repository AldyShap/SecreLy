import { useMemo } from "react"
import DrawExclusionEditor from "../features/draw/components/DrawExclusionEditor.jsx"
import DrawParticipantRoster from "../features/draw/components/DrawParticipantRoster.jsx"
import DrawReadinessPanel from "../features/draw/components/DrawReadinessPanel.jsx"
import DrawRulesCard from "../features/draw/components/DrawRulesCard.jsx"
import PersonalDrawResult from "../features/draw/components/PersonalDrawResult.jsx"
import { useDrawDemo } from "../features/draw/hooks/useDrawDemo.js"
import { getDrawPageData } from "../features/draw/services/drawDemoDataSource.js"
import { drawDemoRules } from "../data/drawMockData.js"
import "./DrawPage.css"

function BrandMark() {
  return <svg viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

function DrawHeader({ groupId }) {
  return <header className="draw-topbar"><div className="draw-topbar-inner"><a className="draw-brand" href="/dashboard" aria-label="Secretly — в кабинет"><BrandMark/><span>secretly<span>.</span></span></a><nav className="draw-nav" aria-label="Навигация жеребьёвки"><a href={`/groups/${groupId}`}>Группа</a><a href={`/groups/${groupId}/wishlist`}>Мой Wishlist</a></nav><a className="draw-back-link" href={`/groups/${groupId}`}><span aria-hidden="true">←</span> К группе</a></div></header>
}

function DrawNotFound({ groupId }) {
  return <main className="draw-not-found"><span aria-hidden="true">✧</span><span className="draw-kicker">ДЕМО-РЕЖИМ</span><h1>Группа не найдена</h1><p>Для этого адреса нет демонстрационных участников. Результаты реальной жеребьёвки будут определяться Backend.</p><a className="draw-not-found-link" href="/dashboard">Вернуться в кабинет <span aria-hidden="true">→</span></a><span className="sr-only">Идентификатор группы: {groupId}</span></main>
}

export default function DrawPage({ groupId }) {
  const data = useMemo(() => getDrawPageData(groupId), [groupId])
  const draw = useDrawDemo(data?.participants ?? [], groupId, data?.initialExclusions ?? [])

  if (!data) return <div className="draw-page"><DrawHeader groupId={groupId}/><DrawNotFound groupId={groupId}/></div>

  const recipient = data.participants.find((person) => person.id === draw.recipientId)
  if (draw.assignments) {
    return <div className="draw-page"><a className="draw-skip" href="#draw-main">Перейти к содержимому</a><DrawHeader groupId={groupId}/><PersonalDrawResult participants={data.participants} selectedGiverId={draw.selectedGiverId} recipient={recipient ? { ...recipient, groupId } : null} isEnvelopeOpen={draw.isEnvelopeOpen} onSelectGiver={draw.selectGiver} onOpenEnvelope={draw.openEnvelope} onBack={draw.returnToSetup}/><span className="draw-page-snow draw-snow-one" aria-hidden="true">✦</span><span className="draw-page-snow draw-snow-two" aria-hidden="true">✧</span></div>
  }

  return (
    <div className="draw-page">
      <a className="draw-skip" href="#draw-main">Перейти к содержимому</a>
      <DrawHeader groupId={groupId}/>
      <main className="draw-main" id="draw-main">
        <section className="draw-hero" aria-labelledby="draw-title">
          <div className="draw-hero-copy"><div className="draw-breadcrumb"><a href={`/groups/${groupId}`}>{data.groupName}</a><span aria-hidden="true">／</span><span>Жеребьёвка</span></div><span className="draw-hero-eyebrow"><i aria-hidden="true"/> СЕКРЕТНЫЙ ПОДАРОК НАЧИНАЕТСЯ ЗДЕСЬ</span><h1 id="draw-title">Подготовьте<br/><em>тайное распределение.</em></h1><p>Проверьте компанию и исключения, затем откройте персональные demo-результаты по одному.</p><div className="draw-hero-meta"><span>◷ {data.exchangeDate}</span><span>✦ {data.participants.length} участников</span></div></div>
          <div className="draw-hero-art" aria-hidden="true"><span className="draw-art-halo"/><span className="draw-art-star star-a">✦</span><span className="draw-art-star star-b">✧</span><span className="draw-art-tree tree-back"/><span className="draw-art-tree tree-front"/><span className="draw-art-gift"><i/><b/></span><span className="draw-art-letter">✉</span></div>
        </section>

        <div className="draw-demo-banner" role="note"><span aria-hidden="true">✧</span><strong>ДЕМО-РЕЖИМ</strong><i/><span>Настройки и результаты сохраняются только в текущей вкладке; серверных данных не меняют.</span></div>
        <div className="draw-content-grid">
          <div className="draw-main-column"><DrawParticipantRoster participants={data.participants}/><DrawExclusionEditor participants={data.participants} exclusions={draw.exclusions} giverId={draw.giverId} receiverId={draw.receiverId} entryError={draw.entryError} onGiverChange={draw.changeGiver} onReceiverChange={draw.changeReceiver} onAdd={draw.addExclusion} onRemove={draw.removeExclusion}/></div>
          <aside className="draw-side-column"><DrawRulesCard rules={drawDemoRules}/><DrawReadinessPanel isReady={draw.isReady} error={draw.readinessError} actionError={draw.actionError} showConfirmation={draw.showConfirmation} onLaunch={draw.requestLaunch} onCancel={draw.cancelLaunch} onConfirm={draw.confirmLaunch}/></aside>
        </div>
        <footer className="draw-footer"><a className="draw-footer-brand" href="/dashboard">secretly<span>.</span></a><span>Назначения отображаются только по одному.</span><a href={`/groups/${groupId}`}>Вернуться к группе</a></footer>
      </main>
      <span className="draw-page-snow draw-snow-one" aria-hidden="true">✦</span><span className="draw-page-snow draw-snow-two" aria-hidden="true">✧</span>
    </div>
  )
}
