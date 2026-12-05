export default function CreateGroupForm({ values, errors, notice, isReady, minDate, onChange, onSubmit }) {
  return (
    <form className="create-group-form" onSubmit={onSubmit} noValidate>
      <div className="create-group-field">
        <label htmlFor="group-name">Название группы <span aria-hidden="true">*</span></label>
        <input id="group-name" name="name" type="text" autoComplete="off" maxLength={80} placeholder="Например, Зимний вечер" value={values.name} onChange={onChange} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "group-name-hint group-name-error" : "group-name-hint"} required />
        <small id="group-name-hint">Придумайте короткое название, которое узнают участники.</small>
        {errors.name && <span className="create-group-error" id="group-name-error">{errors.name}</span>}
      </div>

      <div className="create-group-field">
        <label htmlFor="group-description">Описание <span className="create-group-optional">Необязательно</span></label>
        <textarea id="group-description" name="description" rows="3" maxLength={500} placeholder="Добавьте пару слов о вашей праздничной традиции" value={values.description} onChange={onChange} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "group-description-hint group-description-error" : "group-description-hint"} />
        <small id="group-description-hint">Подсказка для участников. До 500 символов.</small>
        {errors.description && <span className="create-group-error" id="group-description-error">{errors.description}</span>}
      </div>

      <div className="create-group-fields-row">
        <div className="create-group-field">
          <label htmlFor="group-budget">Бюджет подарка <span aria-hidden="true">*</span></label>
          <div className="create-group-input-affix">
            <input id="group-budget" name="budget" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="Например, 5000" value={values.budget} onChange={onChange} aria-invalid={Boolean(errors.budget)} aria-describedby={errors.budget ? "group-budget-hint group-budget-error" : "group-budget-hint"} required />
            <span aria-hidden="true">сумма</span>
          </div>
          <small id="group-budget-hint">Укажите сумму в валюте вашей договорённости.</small>
          {errors.budget && <span className="create-group-error" id="group-budget-error">{errors.budget}</span>}
        </div>

        <div className="create-group-field">
          <label htmlFor="group-exchange-date">Дата обмена подарками <span aria-hidden="true">*</span></label>
          <input id="group-exchange-date" name="exchangeDate" type="date" min={minDate} value={values.exchangeDate} onChange={onChange} aria-invalid={Boolean(errors.exchangeDate)} aria-describedby={errors.exchangeDate ? "group-date-hint group-date-error" : "group-date-hint"} required />
          <small id="group-date-hint">Выберите сегодняшний или будущий день.</small>
          {errors.exchangeDate && <span className="create-group-error" id="group-date-error">{errors.exchangeDate}</span>}
        </div>
      </div>

      <div className={`create-group-feedback${isReady ? " is-ready" : ""}`} role={Object.keys(errors).length ? "alert" : "status"} aria-live="polite">
        {notice && <><span aria-hidden="true">{isReady ? "✦" : "◇"}</span>{notice}</>}
      </div>

      <div className="create-group-actions">
        <a className="create-group-cancel" href="/dashboard">Отмена</a>
        <button className="create-group-submit" type="submit">Создать группу <span aria-hidden="true">→</span></button>
      </div>
    </form>
  )
}
