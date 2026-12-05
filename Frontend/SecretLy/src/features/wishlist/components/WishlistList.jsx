import WishlistItemCard from "./WishlistItemCard.jsx"

export default function WishlistList({ items, canEdit, activeWishId, deleteConfirmationId, onEdit, onDeleteRequest, onDeleteCancel, onDeleteConfirm }) {
  if (!items.length) return <div className="wishlist-empty"><span aria-hidden="true">✦</span><h3>Пока нет пожеланий</h3><p>Когда появится первое желание, оно будет бережно ждать здесь.</p></div>

  return (
    <div className="wishlist-items">
      {items.map((item) => activeWishId === item.id ? null : <WishlistItemCard key={item.id} item={item} canEdit={canEdit} isConfirmingDelete={deleteConfirmationId === item.id} onEdit={() => onEdit(item)} onDeleteRequest={() => onDeleteRequest(item.id)} onDeleteCancel={onDeleteCancel} onDeleteConfirm={() => onDeleteConfirm(item.id)} />)}
    </div>
  )
}
