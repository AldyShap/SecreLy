export default function WishlistForm({ mode, values, errors, onChange, onSubmit, onCancel }) {
  const titleId = "wish-title-error"
  const descriptionId = "wish-description-error"
  const urlId = "wish-url-error"

  return (
    <form className="wishlist-form" onSubmit={onSubmit} noValidate aria-labelledby="wishlist-form-title">
      <div className="wishlist-form-heading"><div><span className="wishlist-kicker">{mode === "edit" ? "ИЗМЕНИТЕ ДЕТАЛИ" : "НОВОЕ ПОЖЕЛАНИЕ"}</span><h3 id="wishlist-form-title">{mode === "edit" ? "Редактировать желание" : "Добавить желание"}</h3></div><span aria-hidden="true">✦</span></div>
      <div className="wishlist-field">
        <label htmlFor="wish-title">Название <span aria-hidden="true">*</span></label>
        <input id="wish-title" name="title" type="text" maxLength={100} autoComplete="off" placeholder="Например, книга для зимних вечеров" value={values.title} onChange={onChange} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? `${titleId} wish-title-hint` : "wish-title-hint"} required />
        <small id="wish-title-hint">Коротко назовите то, что хотелось бы получить.</small>
        {errors.title && <span className="wishlist-field-error" id={titleId}>{errors.title}</span>}
      </div>
      <div className="wishlist-field">
        <label htmlFor="wish-description">Описание <span aria-hidden="true">*</span></label>
        <textarea id="wish-description" name="description" rows="3" maxLength={500} placeholder="Цвет, размер или другие детали" value={values.description} onChange={onChange} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? `${descriptionId} wish-description-hint` : "wish-description-hint"} required />
        <small id="wish-description-hint">Добавьте детали, которые помогут выбрать подходящий подарок.</small>
        {errors.description && <span className="wishlist-field-error" id={descriptionId}>{errors.description}</span>}
      </div>
      <div className="wishlist-field">
        <label htmlFor="wish-url">Ссылка <span className="wishlist-optional">Необязательно</span></label>
        <input id="wish-url" name="url" type="url" inputMode="url" autoComplete="url" placeholder="https://example.com/item" value={values.url} onChange={onChange} aria-invalid={Boolean(errors.url)} aria-describedby={errors.url ? `${urlId} wish-url-hint` : "wish-url-hint"} />
        <small id="wish-url-hint">Ссылка-подсказка на конкретный вариант. Поддерживаются http и https.</small>
        {errors.url && <span className="wishlist-field-error" id={urlId}>{errors.url}</span>}
      </div>
      {Object.keys(errors).length > 0 && <p className="wishlist-form-error-summary" role="alert">Проверьте поля, отмеченные сообщениями ниже.</p>}
      <div className="wishlist-form-actions"><button type="button" className="wishlist-cancel" onClick={onCancel}>Отмена</button><button type="submit" className="wishlist-save">{mode === "edit" ? "Сохранить в демо" : "Добавить в демо"}<span aria-hidden="true">→</span></button></div>
    </form>
  )
}
