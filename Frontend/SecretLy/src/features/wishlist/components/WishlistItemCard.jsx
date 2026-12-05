export default function WishlistItemCard({ item, canEdit, isConfirmingDelete, onEdit, onDeleteRequest, onDeleteCancel, onDeleteConfirm }) {
  return (
    <article className="wishlist-item-card">
      <span className="wishlist-item-mark" aria-hidden="true">✧</span>
      <div className="wishlist-item-content">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        {item.url && <a className="wishlist-item-link" href={item.url} target="_blank" rel="noreferrer">Открыть ссылку <span aria-hidden="true">↗</span></a>}
      </div>
      {canEdit && <div className="wishlist-item-controls"><button type="button" className="wishlist-icon-button" aria-label={`Редактировать: ${item.title}`} onClick={onEdit}>Изменить</button><button type="button" className="wishlist-icon-button is-remove" aria-label={`Удалить: ${item.title}`} onClick={onDeleteRequest}>Удалить</button></div>}
      {canEdit && isConfirmingDelete && <div className="wishlist-delete-confirm" role="group" aria-label={`Подтверждение удаления: ${item.title}`}><span>Убрать это желание из демо-списка?</span><button type="button" onClick={onDeleteConfirm}>Убрать</button><button type="button" onClick={onDeleteCancel}>Оставить</button></div>}
    </article>
  )
}
