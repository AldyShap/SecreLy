function BrandMark() {
  return <svg viewBox="0 0 38 42" fill="none" aria-hidden="true"><path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor"/><path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5"/><path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82"/><circle cx="17" cy="29" r="4.3" fill="#8B3442"/><path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1"/></svg>
}

export default function WishlistHeader({ groupId, isOwn, personName }) {
  return (
    <header className="wishlist-topbar">
      <div className="wishlist-topbar-inner">
        <a className="wishlist-brand" href="/dashboard" aria-label="Secretly — в кабинет"><BrandMark/><span>secretly<span>.</span></span></a>
        <nav className="wishlist-nav" aria-label="Навигация Wishlist"><a href={`/groups/${groupId}`}>Группа</a><a href={`/groups/${groupId}/wishlist`} aria-current={isOwn ? "page" : undefined}>{isOwn ? "Мой список" : "Мой Wishlist"}</a></nav>
        <a className="wishlist-back" href={`/groups/${groupId}`}><span aria-hidden="true">←</span><span>К группе</span></a>
        <span className="sr-only">{isOwn ? "Личный список" : `Демо-список участника ${personName}`}</span>
      </div>
    </header>
  )
}
