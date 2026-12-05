export default function JoinGroupForm({ code, error, notice, onChange, onSubmit }) {
  return (
    <form className="join-group-form" onSubmit={onSubmit} noValidate>
      <div className="join-group-field">
        <label htmlFor="invite-code">Код приглашения</label>
        <input
          id="invite-code"
          name="code"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          placeholder="Вставьте или введите код"
          value={code}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "invite-code-hint invite-code-error" : "invite-code-hint"}
          required
        />
        <small id="invite-code-hint">Введите код в том виде, в котором его передал организатор.</small>
        {error && <span className="join-group-error" id="invite-code-error">{error}</span>}
      </div>

      <p className={`join-group-feedback${error ? " has-error" : ""}`} role={error ? "alert" : "status"} aria-live="polite">
        {error ? <><span aria-hidden="true">◇</span>{error}</> : notice && <><span aria-hidden="true">✧</span>{notice}</>}
      </p>

      <button className="join-group-submit" type="submit">Проверить формат <span aria-hidden="true">→</span></button>
    </form>
  )
}
