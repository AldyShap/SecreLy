import WishlistForm from "../features/wishlist/components/WishlistForm.jsx"
import WishlistHeader from "../features/wishlist/components/WishlistHeader.jsx"
import WishlistList from "../features/wishlist/components/WishlistList.jsx"
import { useWishlist } from "../features/wishlist/hooks/useWishlist.js"
import { saveDemoWishlistItems } from "../data/demoRepository.js"
import { getMemberWishlistPageData, getOwnWishlistPageData } from "../features/wishlist/services/wishlistDataSource.js"
import "./WishlistPage.css"

function WishlistNotFound({ groupId }) {
  return <main className="wishlist-not-found"><span aria-hidden="true">✧</span><span className="wishlist-kicker">ДЕМО-РЕЖИМ</span><h1>Список не найден</h1><p>Для этой группы или участника нет демонстрационных Wishlist-данных. Реальные списки будут загружаться после согласования Backend-контракта и правил доступа.</p><a className="wishlist-primary-link" href={`/groups/${groupId}`}>Вернуться к группе <span aria-hidden="true">→</span></a></main>
}

export default function WishlistPage({ groupId, memberId }) {
  const data = memberId ? getMemberWishlistPageData(groupId, memberId) : getOwnWishlistPageData(groupId)
  const wishlist = useWishlist(data?.items ?? [], Boolean(data?.isOwn), (items) => (
    data?.isOwn ? saveDemoWishlistItems(groupId, data.person.id, items) : false
  ))

  if (!data) return <div className="wishlist-page"><WishlistHeader groupId={groupId} isOwn/><WishlistNotFound groupId={groupId}/></div>

  const personName = data.person.name
  const previewMember = data.previewMember
  const pageTitle = data.isOwn ? "Мои пожелания" : `Wish list: ${personName}`

  return (
    <div className="wishlist-page">
      <a className="wishlist-skip" href="#wishlist-content">Перейти к содержимому</a>
      <WishlistHeader groupId={groupId} isOwn={data.isOwn} personName={personName}/>
      <main className="wishlist-main" id="wishlist-content">
        <section className="wishlist-hero" aria-labelledby="wishlist-title">
          <div className="wishlist-hero-copy">
            <div className="wishlist-breadcrumb"><a href={`/groups/${groupId}`}>{data.groupName}</a><span aria-hidden="true">／</span><span>{data.isOwn ? "Мой список" : "Пожелания участника"}</span></div>
            <span className="wishlist-eyebrow"><i aria-hidden="true"/>{data.isOwn ? "ВАШ ЛИЧНЫЙ СПИСОК" : "ДЕМО-ПРОСМОТР УЧАСТНИКА"}</span>
            <h1 id="wishlist-title">{pageTitle}</h1>
            <p>{data.isOwn ? "Соберите идеи для подарков, которые действительно порадуют вас в этот праздник." : `Посмотрите демонстрационные пожелания ${personName}.`}</p>
          </div>
          <div className="wishlist-hero-art" aria-hidden="true"><span className="wishlist-art-halo"/><span className="wishlist-art-star">✦</span><span className="wishlist-art-envelope"><i>✦</i></span><span className="wishlist-art-ribbon"/></div>
        </section>

        <div className={`wishlist-demo-banner${data.isOwn ? "" : " is-view"}`} role="note"><span aria-hidden="true">✧</span><strong>{data.isOwn ? "ДЕМО-РЕЖИМ" : "ДЕМО-ПРОСМОТР"}</strong><i/><span>{data.isOwn ? "Изменения сохраняются в demo-состоянии этой вкладки и не отправляются на сервер." : "Это пример. Реальный список другого участника будет доступен только разрешённому дарителю после жеребьёвки."}</span></div>
        {wishlist.notice && <p className="wishlist-notice" role="status" aria-live="polite">{wishlist.notice}</p>}

        <div className="wishlist-content-grid">
          <section className="wishlist-panel" aria-labelledby="wishlist-list-title">
            <div className="wishlist-panel-heading"><div><span className="wishlist-kicker">ИДЕИ ДЛЯ ПРАЗДНИКА</span><h2 id="wishlist-list-title">{data.isOwn ? "Список желаний" : `Пожелания ${personName}`} <span>({wishlist.items.length})</span></h2></div>{data.isOwn && !wishlist.activeWishId && <button className="wishlist-add-button" type="button" onClick={wishlist.startAdd}><span aria-hidden="true">＋</span> Добавить</button>}</div>
            {data.isOwn && wishlist.activeWishId === "new" && <WishlistForm mode="add" values={wishlist.formValues} errors={wishlist.errors} onChange={wishlist.handleChange} onSubmit={wishlist.saveWish} onCancel={wishlist.cancelForm}/>}
            {data.isOwn && wishlist.activeWishId && wishlist.activeWishId !== "new" && <WishlistForm mode="edit" values={wishlist.formValues} errors={wishlist.errors} onChange={wishlist.handleChange} onSubmit={wishlist.saveWish} onCancel={wishlist.cancelForm}/>}
            <WishlistList items={wishlist.items} canEdit={data.isOwn} activeWishId={wishlist.activeWishId} deleteConfirmationId={wishlist.deleteConfirmationId} onEdit={wishlist.startEdit} onDeleteRequest={wishlist.requestDelete} onDeleteCancel={wishlist.cancelDelete} onDeleteConfirm={wishlist.confirmDelete}/>
          </section>

          <aside className="wishlist-side-column">
            <section className="wishlist-owner-card" aria-label="Владелец списка"><span className="wishlist-owner-avatar" aria-hidden="true">{personName.slice(0, 1)}</span><div><span className="wishlist-kicker">{data.isOwn ? "ВАШ СПИСОК" : "СПИСОК УЧАСТНИКА"}</span><strong>{personName}</strong><small>{data.isOwn ? "В группе · демонстрационный профиль" : "Демо-участник группы"}</small></div></section>
            {data.isOwn && previewMember && <section className="wishlist-other-card"><span className="wishlist-other-mark" aria-hidden="true">♡</span><span className="wishlist-kicker">ДЛЯ ПРИМЕРА</span><h2>Список участника</h2><p>Откройте только демонстрационный пример Wishlist другого участника.</p><a href={`/groups/${groupId}/members/${previewMember.id}/wishlist`}>Посмотреть список {previewMember.name}<span aria-hidden="true">→</span></a></section>}
            {!data.isOwn && <section className="wishlist-privacy-card"><span aria-hidden="true">✉</span><h2>Подарок остаётся сюрпризом</h2><p>Эта страница содержит только demo-данные. Реальный доступ к wishlist должен определяться разрешённым назначением на стороне Backend.</p></section>}
          </aside>
        </div>
        <footer className="wishlist-footer"><a className="wishlist-footer-brand" href="/dashboard">secretly<span>.</span></a><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span><a href={`/groups/${groupId}`}>К группе</a></footer>
      </main>
      <span className="wishlist-page-snow snow-one" aria-hidden="true">✦</span><span className="wishlist-page-snow snow-two" aria-hidden="true">✧</span>
    </div>
  )
}
