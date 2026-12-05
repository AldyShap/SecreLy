import Reveal from "../Reveal.jsx"
import heroIllustration from "../../assets/hero-illustration.svg"
import { useRef } from "react"

export default function ProductPreviewSection({ activeDemo, onSelectDemo }) {
  const tabRefs = useRef([])
  const handleTabKeyDown = (event) => {
    const current = tabRefs.current.indexOf(event.currentTarget)
    let next = current
    if (event.key === "ArrowRight") next = (current + 1) % tabRefs.current.length
    if (event.key === "ArrowLeft") next = (current - 1 + tabRefs.current.length) % tabRefs.current.length
    if (event.key === "Home") next = 0
    if (event.key === "End") next = tabRefs.current.length - 1
    if (next === current) return
    event.preventDefault()
    onSelectDemo(next === 0 ? "room" : "secret")
    tabRefs.current[next]?.focus()
  }
  const demoTabClass = (key, base, active) => `${base}${active === key ? " is-active" : ""}`
  return (
    <>
      <section className="product-section" id="product-preview" aria-labelledby="product-title">
        <div className="shell product-shell">
          <Reveal as="div" className="section-heading product-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-mark" aria-hidden="true" />
                {" Не просто жеребьёвка"}
              </div>
              <h2 id="product-title">
                {"Вот как выглядит"}
                <br />
                <span>
                  {"ваш праздник внутри"}
                </span>
              </h2>
            </div>
            <p>
              {"Одна комната для всей компании. И отдельный, только ваш, конверт с именем получателя."}
            </p>
          </Reveal>
          <div className="demo-switch-wrap">
            <div className="demo-switch-copy">
              <span className="demo-switch-icon" aria-hidden="true">
                {"⌁"}
              </span>
              <span>
                <strong>
                  {"Посмотрите с двух сторон"}
                </strong>
                <small>
                  {"Обзор комнаты и личное назначение — разные экраны"}
                </small>
              </span>
            </div>
            <div className="demo-tabs" role="tablist" aria-label="Режим просмотра демо-комнаты">
              <button className={demoTabClass("room", "demo-tab", activeDemo)} id="tab-room" type="button" role="tab" aria-selected={activeDemo === "room"} aria-controls="panel-room" tabIndex={activeDemo === "room" ? 0 : -1} onClick={() => onSelectDemo("room")} onKeyDown={handleTabKeyDown} ref={(element) => { tabRefs.current[0] = element }}>
                <span className="tab-room-icon" aria-hidden="true">
                  {"▦"}
                </span>
                {" Обзор комнаты"}
              </button>
              <button className={demoTabClass("secret", "demo-tab", activeDemo)} id="tab-secret" type="button" role="tab" aria-selected={activeDemo === "secret"} aria-controls="panel-secret" tabIndex={activeDemo === "secret" ? 0 : -1} onClick={() => onSelectDemo("secret")} onKeyDown={handleTabKeyDown} ref={(element) => { tabRefs.current[1] = element }}>
                <span className="tab-envelope-icon" aria-hidden="true">
                  {"✉"}
                </span>
                {" Моё назначение "}
                <span className="tab-private-mark" aria-hidden="true">
                  {"✦"}
                </span>
              </button>
            </div>
          </div>
          <div className="demo-window">
            <div className="demo-window-bar">
              <div className="window-controls" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="window-path">
                <span className="path-lock" aria-hidden="true">
                  {"●"}
                </span>
                {" secretly.app "}
                <span>
                  {"/"}
                </span>
                {" room "}
                <span>
                  {"/"}
                </span>
                {" winter-evening"}
              </div>
              <div className="window-profile">
                <span className="window-profile-avatar">
                  {"А"}
                </span>
                <span>
                  {"Анна"}
                </span>
                <span className="profile-chevron" aria-hidden="true">
                  {"⌄"}
                </span>
              </div>
            </div>
            <section className="demo-panel room-panel" id="panel-room" role="tabpanel" aria-labelledby="tab-room" tabIndex="0" hidden={activeDemo !== "room"}>
              <div className="room-app-header">
                <div>
                  <div className="app-kicker">
                    <span className="tag-pin" aria-hidden="true" />
                    {" ВАША КОМНАТА"}
                  </div>
                  <h3>
                    {"Зимний вечер в «Севере»"}
                  </h3>
                  <p>
                    {"Собрали здесь всё, чтобы обмен подарками прошёл легко."}
                  </p>
                </div>
                <span className="game-state">
                  <i />
                  {" Жеребьёвка завершена"}
                </span>
              </div>
              <div className="room-app-grid">
                <div className="room-main-column">
                  <div className="room-stats-row">
                    <div className="room-stat">
                      <span className="stat-icon date-icon" aria-hidden="true">
                        {"◷"}
                      </span>
                      <span>
                        <small>
                          {"ДАТА ОБМЕНА"}
                        </small>
                        <strong>
                          {"24 декабря"}
                        </strong>
                      </span>
                    </div>
                    <div className="room-stat">
                      <span className="stat-icon people-icon" aria-hidden="true">
                        {"♧"}
                      </span>
                      <span>
                        <small>
                          {"В КОМНАТЕ"}
                        </small>
                        <strong>
                          {"8 участников"}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <div className="members-panel">
                    <div className="panel-title-row">
                      <div>
                        <h4>
                          {"Участники комнаты"}
                        </h4>
                        <p>
                          {"Состав вашей компании"}
                        </p>
                      </div>
                      <span className="member-count">
                        {"08 "}
                        <small>
                          {"/ 08"}
                        </small>
                      </span>
                    </div>
                    <div className="member-list" aria-label="Демонстрационные участники комнаты">
                      <div className="member-chip">
                        <span className="avatar avatar-cream">
                          {"А"}
                        </span>
                        <span>
                          {"Анна"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-rose">
                          {"М"}
                        </span>
                        <span>
                          {"Миша"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-sage">
                          {"И"}
                        </span>
                        <span>
                          {"Ира"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-blue">
                          {"Д"}
                        </span>
                        <span>
                          {"Даня"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-gold">
                          {"С"}
                        </span>
                        <span>
                          {"Саша"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-lilac">
                          {"Л"}
                        </span>
                        <span>
                          {"Лена"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-olive">
                          {"Р"}
                        </span>
                        <span>
                          {"Рома"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                      <div className="member-chip">
                        <span className="avatar avatar-coral">
                          {"А"}
                        </span>
                        <span>
                          {"Алина"}
                        </span>
                        <i className="member-check" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                  <div className="progress-panel">
                    <div className="progress-copy">
                      <span>
                        <strong>
                          {"Праздник приближается"}
                        </strong>
                        <small>
                          {"Общий прогресс комнаты"}
                        </small>
                      </span>
                      <span className="progress-number">
                        {"3 "}
                        <small>
                          {"из 8 подарков куплено"}
                        </small>
                      </span>
                    </div>
                    <div className="progress-track" role="img" aria-label="Куплено 3 из 8 подарков">
                      <span />
                    </div>
                    <div className="progress-foot">
                      <span>
                        {"Обновляется только общий счётчик"}
                      </span>
                    </div>
                  </div>
                </div>
                <aside className="room-side-column">
                  <div className="invite-card">
                    <div className="invite-card-top">
                      <span className="invite-icon" aria-hidden="true">
                        {"↗"}
                      </span>
                      <span className="invite-badge">
                        {"КОМНАТА"}
                      </span>
                    </div>
                    <h4>
                      {"Вместе теплее"}
                    </h4>
                    <p>
                      {"Комната уже собрана. Осталось только выбрать подарок."}
                    </p>
                    <div className="invite-paper">
                      <span className="paper-tag" aria-hidden="true">
                        {"s"}
                      </span>
                      <span>
                        <small>
                          {"ОБМЕН ПОДАРКАМИ"}
                        </small>
                        <strong>
                          {"24 декабря · студия «Север»"}
                        </strong>
                      </span>
                    </div>
                    <div className="invite-card-bottom">
                      <span>
                        <i />
                        {" 8 друзей участвуют"}
                      </span>
                      <span aria-hidden="true">
                        {"✦"}
                      </span>
                    </div>
                  </div>
                  <div className="privacy-explainer">
                    <span className="privacy-seal" aria-hidden="true">
                      {"✦"}
                    </span>
                    <span>
                      <strong>
                        {"Тайна — личная"}
                      </strong>
                      <small>
                        {"Общая комната не раскрывает, кто кому дарит."}
                      </small>
                    </span>
                  </div>
                </aside>
              </div>
              <div className="demo-data-note">
                <span aria-hidden="true">
                  {"✳"}
                </span>
                {" Все имена и цифры на странице — демонстрационные."}
              </div>
            </section>
            <section className="demo-panel secret-panel" id="panel-secret" role="tabpanel" aria-labelledby="tab-secret" tabIndex="0" hidden={activeDemo !== "secret"}>
              <div className="secret-panel-heading">
                <div>
                  <div className="app-kicker">
                    <span className="tag-pin" aria-hidden="true" />
                    {" ЛИЧНЫЙ ЭКРАН УЧАСТНИКА"}
                  </div>
                  <h3>
                    {"У каждого свой секрет"}
                  </h3>
                  <p>
                    {"Это назначение видит только участник, который готовит подарок."}
                  </p>
                </div>
                <span className="private-only">
                  <span aria-hidden="true">
                    {"✦"}
                  </span>
                  {" Только для тебя"}
                </span>
              </div>
              <div className="secret-view-grid">
                <div className="secret-ticket">
                  <div className="ticket-topline">
                    <span className="ticket-brand">
                      {"secretly "}
                      <span>
                        {"· личное"}
                      </span>
                    </span>
                    <span className="ticket-number">
                      {"ДЕМО-НАЗНАЧЕНИЕ"}
                    </span>
                  </div>
                  <div className="ticket-art">
                    <div className="ticket-orbit" aria-hidden="true" />
                    <img alt="Запечатанный конверт с подарочной биркой" src={heroIllustration} />
                    <span className="ticket-spark ticket-spark-a" aria-hidden="true">
                      {"✧"}
                    </span>
                    <span className="ticket-spark ticket-spark-b" aria-hidden="true">
                      {"✦"}
                    </span>
                  </div>
                  <details className="assignment-disclosure">
                    <summary className="ticket-reveal-prompt">
                      <strong>
                        <span className="reveal-sealed-copy">
                          {"Ваш получатель внутри"}
                        </span>
                        <span className="reveal-open-copy">
                          {"Письмо открыто"}
                        </span>
                      </strong>
                      <span className="reveal-sealed-copy">
                        {"Откройте личное письмо, чтобы узнать имя."}
                      </span>
                      <span className="reveal-open-copy">
                        {"Имя и wishlist видны только вам."}
                      </span>
                      <span className="reveal-button">
                        <span className="reveal-closed">
                          {"Открыть конверт"}
                        </span>
                        <span className="reveal-open">
                          {"Закрыть конверт"}
                        </span>
                        <span aria-hidden="true">
                          {"↗"}
                        </span>
                      </span>
                    </summary>
                  </details>
                  <div className="ticket-reveal" id="assignment-content">
                    <span className="ticket-eyebrow">
                      {"ВАШ ПОЛУЧАТЕЛЬ"}
                    </span>
                    <h4>
                      {"Алина "}
                      <span>
                        {"С."}
                      </span>
                    </h4>
                    <p>
                      {"Её желания помогут выбрать подарок, который точно порадует."}
                    </p>
                    <span className="ticket-seal" aria-hidden="true">
                      {"s"}
                    </span>
                  </div>
                  <div className="ticket-bottom">
                    <span>
                      {"Комната «Зимний вечер в „Севере“»"}
                    </span>
                    <span>
                      {"24 ДЕК"}
                    </span>
                  </div>
                </div>
                <div className="wishlist-card">
                  <div className="wishlist-head">
                    <span className="wishlist-kicker">
                      <i />
                      {" СПИСОК ЖЕЛАНИЙ"}
                    </span>
                    <span className="wishlist-lock" aria-label="Доступно только назначенному дарителю">
                      {"✦"}
                    </span>
                  </div>
                  <h4>
                    {"Что порадует Алину"}
                  </h4>
                  <p className="wishlist-subtitle">
                    {"Личный wishlist получателя"}
                  </p>
                  <div className="wish-item">
                    <span className="wish-number">
                      {"01"}
                    </span>
                    <span className="wish-thumb wish-book" aria-hidden="true">
                      {"▤"}
                    </span>
                    <span className="wish-copy">
                      <strong>
                        {"Книга с красивой обложкой"}
                      </strong>
                      <small>
                        {"Люблю истории, к которым возвращаются"}
                      </small>
                    </span>
                    <span className="wish-kind">
                      {"Хочу"}
                    </span>
                  </div>
                  <div className="wish-item">
                    <span className="wish-number">
                      {"02"}
                    </span>
                    <span className="wish-thumb wish-mug" aria-hidden="true">
                      {"◡"}
                    </span>
                    <span className="wish-copy">
                      <strong>
                        {"Чайная пара ручной работы"}
                      </strong>
                      <small>
                        {"Тёплые оттенки, без ярких рисунков"}
                      </small>
                    </span>
                    <span className="wish-kind">
                      {"Хочу"}
                    </span>
                  </div>
                  <div className="wish-item">
                    <span className="wish-number">
                      {"03"}
                    </span>
                    <span className="wish-thumb wish-scarf" aria-hidden="true">
                      {"〰"}
                    </span>
                    <span className="wish-copy">
                      <strong>
                        {"Мягкий шарф цвета хвои"}
                      </strong>
                      <small>
                        {"Натуральные материалы"}
                      </small>
                    </span>
                    <span className="wish-kind">
                      {"Хочу"}
                    </span>
                  </div>
                  <div className="wishlist-foot">
                    <span aria-hidden="true">
                      {"✦"}
                    </span>
                    {" Этот список доступен только её Тайному Санте"}
                  </div>
                </div>
              </div>
              <div className="secret-privacy-note">
                <span className="privacy-seal" aria-hidden="true">
                  {"✦"}
                </span>
                <span>
                  <strong>
                    {"В комнате никто не увидит это имя."}
                  </strong>
                  <small>
                    {"Назначение и wishlist доступны только вам — до общего раскрытия."}
                  </small>
                </span>
              </div>
              <div className="demo-data-note">
                <span aria-hidden="true">
                  {"✳"}
                </span>
                {" Имя и wishlist — демонстрационные. Переключатель показывает два разных уровня доступа."}
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  )
}
