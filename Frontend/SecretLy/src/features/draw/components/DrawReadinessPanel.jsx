export default function DrawReadinessPanel({ isReady, error, actionError, showConfirmation, onLaunch, onCancel, onConfirm }) {
  return (
    <section className={`draw-readiness-panel${isReady ? " is-ready" : " is-blocked"}`} aria-labelledby="draw-readiness-title">
      <div className="draw-readiness-icon" aria-hidden="true">{isReady ? "✦" : "◇"}</div>
      <div className="draw-readiness-copy"><span className="draw-kicker">ПРОВЕРКА ПОДГОТОВКИ</span><h2 id="draw-readiness-title">{isReady ? "Можно проводить демо-жеребьёвку" : "Есть что проверить"}</h2><p>{isReady ? "Количество участников и исключения позволяют составить распределение." : error}</p></div>
      <div className="draw-readiness-actions">
        {!showConfirmation ? <button className="draw-launch-button" type="button" onClick={onLaunch} disabled={!isReady}>Запустить демо <span aria-hidden="true">→</span></button> : <div className="draw-confirm-controls" role="group" aria-label="Подтверждение демонстрационной жеребьёвки"><span>Распределение будет видно по одному участнику за раз. Продолжить?</span><button type="button" onClick={onConfirm}>Подтвердить</button><button type="button" onClick={onCancel}>Отмена</button></div>}
      </div>
      {actionError && <p className="draw-action-error" role="alert">{actionError}</p>}
    </section>
  )
}
