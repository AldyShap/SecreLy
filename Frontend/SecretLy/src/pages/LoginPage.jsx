import { useState } from "react"
import { signIn } from "../api/auth.js"
import { runtimeMode } from "../config/runtimeMode.js"
import "./LoginPage.css"

function SecretlyBrand() {
  return (
    <a className="login-brand" href="/" aria-label="Secretly — на главную">
      <svg className="login-brand-mark" viewBox="0 0 38 42" fill="none" aria-hidden="true">
        <path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor" />
        <path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5" />
        <path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82" />
        <circle cx="17" cy="29" r="4.3" fill="#8B3442" />
        <path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1" />
      </svg>
      <span className="login-brand-word">secretly<span>.</span></span>
    </a>
  )
}

function WinterCardArt() {
  return (
    <div className="login-card-art" aria-hidden="true">
      <span className="login-art-rule" />
      <span className="login-art-star login-art-star-one">✦</span>
      <span className="login-art-star login-art-star-two">✧</span>
      <svg className="login-sprig" viewBox="0 0 110 92" fill="none">
        <path d="M7 82C34 63 52 39 92 9" stroke="currentColor" strokeWidth="1.3" />
        <path d="M26 67 14 47m24 7L22 36m31 3L42 20m25 7L60 11m-8 47 20 4m-2-25 20 2m-5-20 15-3" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        <circle cx="29" cy="49" r="2.2" fill="#873441" />
        <circle cx="68" cy="29" r="2" fill="#c5a56a" />
      </svg>
      <span className="login-art-caption">немного зимнего волшебства</span>
    </div>
  )
}

export default function LoginPage({ registrationComingSoon = false }) {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [notice, setNotice] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await signIn(form.get("email"), form.get("password"))
      window.location.assign("/dashboard?auth=1")
    } catch (error) {
      setNotice(error.message || "Не удалось войти. Проверьте подключение и попробуйте снова.")
    }
  }

  function handleForgotPassword(event) {
    event.preventDefault()
    setNotice("Восстановление пароля пока не подключено.")
  }

  return (
    <main className="login-page">
      <div className="login-snow" aria-hidden="true">
        <span className="login-bokeh login-bokeh-one" />
        <span className="login-bokeh login-bokeh-two" />
        <span className="login-bokeh login-bokeh-three" />
        <svg className="login-evergreen login-evergreen-left" viewBox="0 0 180 150" fill="none">
          <path d="M-7 139C33 98 73 55 155 2" stroke="#48694e" strokeWidth="2" />
          <path d="m17 116-12-24m31 3L17 70m34 7L36 49m34 6L57 27m-8 67 28 2m4-26 29-1m-9-27 28-7m-63 49-1 25m29-52 12 22m-18-49 8 23m-49 49-19 18" stroke="#537354" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="52" cy="76" r="4" fill="#873441" />
          <circle cx="107" cy="43" r="3.5" fill="#c5a56a" />
        </svg>
        <svg className="login-evergreen login-evergreen-right" viewBox="0 0 180 150" fill="none">
          <path d="M-7 139C33 98 73 55 155 2" stroke="#48694e" strokeWidth="2" />
          <path d="m17 116-12-24m31 3L17 70m34 7L36 49m34 6L57 27m-8 67 28 2m4-26 29-1m-9-27 28-7m-63 49-1 25m29-52 12 22m-18-49 8 23m-49 49-19 18" stroke="#537354" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="52" cy="76" r="4" fill="#873441" />
          <circle cx="107" cy="43" r="3.5" fill="#c5a56a" />
        </svg>
        <svg className="login-envelope-art" viewBox="0 0 90 64" fill="none">
          <path d="M8 13h74v43H8z" fill="#fffefa" fillOpacity=".62" stroke="#aa884d" strokeWidth="1.4" />
          <path d="m9 14 36 27 36-27M9 55l25-20m46 20L56 35" stroke="#c5a56a" strokeWidth="1.2" />
          <circle cx="45" cy="39" r="7" fill="#873441" stroke="#e9dfc9" strokeWidth="1.3" />
          <path d="m45 35 1.2 2.5 2.8.4-2 1.9.5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-1.9 2.8-.4L45 35Z" fill="#e9dfc9" />
        </svg>
        <span className="login-snowflake login-snowflake-one">✦</span>
        <span className="login-snowflake login-snowflake-two">✧</span>
        <span className="login-snowflake login-snowflake-three">·</span>
        <span className="login-snowflake login-snowflake-four">✦</span>
        <span className="login-snowfall login-snowfall-one">✧</span>
        <span className="login-snowfall login-snowfall-two">·</span>
        <span className="login-snowfall login-snowfall-three">✦</span>
        <span className="login-snowfall login-snowfall-four">·</span>
        <span className="login-snowfall login-snowfall-five">✧</span>
        <span className="login-snowfall login-snowfall-six">·</span>
        <span className="login-snowfall login-snowfall-seven">✦</span>
        <span className="login-snowfall login-snowfall-eight">·</span>
      </div>

      <a className="login-skip" href="#login-content">Перейти к форме</a>
      <div className="login-topbar">
        <SecretlyBrand />
        <a className="login-home-link" href="/">На главную <span aria-hidden="true">↗</span></a>
      </div>

      <div className="login-content" id="login-content">
        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-inner">
            <div className="login-card-heading">
              <span className="login-eyebrow"><i aria-hidden="true" /> ВАША ЗИМНЯЯ ТРАДИЦИЯ</span>
              <h1 id="login-title">{registrationComingSoon ? "Немного больше" : "С возвращением!"}<br /><span>{registrationComingSoon ? "волшебства впереди." : "Мы вам рады."}</span></h1>
              <p>{registrationComingSoon ? "Регистрация в Secretly скоро появится. Возвращайтесь за праздничной жеребьёвкой чуть позже." : "Войдите, чтобы снова собраться с близкими и продолжить вашу праздничную историю."}</p>
            </div>

            <WinterCardArt />

            {registrationComingSoon ? (
              <a className="login-submit" href="/login">Вернуться ко входу <span aria-hidden="true">→</span></a>
            ) : (
              <form className="login-form" onSubmit={handleSubmit}>
                <div className="login-field">
                  <label htmlFor="login-email">Электронная почта</label>
                  <input id="login-email" name="email" type="email" placeholder="example@gmail.com" autoComplete="email" required />
                </div>

                <div className="login-field">
                  <div className="login-label-row">
                    <label htmlFor="login-password">Пароль</label>
                    <a className="login-inline-link" href="#forgot-password" onClick={handleForgotPassword}>Забыли пароль?</a>
                  </div>
                  <div className="login-password-wrap">
                    <input id="login-password" name="password" type={passwordVisible ? "text" : "password"} placeholder="Введите пароль" autoComplete="current-password" required />
                    <button className="login-password-toggle" type="button" aria-label={passwordVisible ? "Скрыть пароль" : "Показать пароль"} aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)}>
                      {passwordVisible ? "Скрыть" : "Показать"}
                    </button>
                  </div>
                </div>

                <button className="login-submit" type="submit">Войти <span aria-hidden="true">→</span></button>
              </form>
            )}

            {!registrationComingSoon && runtimeMode === "demo" && <p className="login-register login-demo-access">Хотите посмотреть интерфейс? <a href="/dashboard">Открыть demo-кабинет</a></p>}

            <p className="login-notice" role="status" aria-live="polite">{notice}</p>

            {!registrationComingSoon && <p className="login-register">Впервые в Secretly? <a href="/register">Создать аккаунт</a></p>}
          </div>
          <span className="login-card-corner login-card-corner-top" aria-hidden="true" />
          <span className="login-card-corner login-card-corner-bottom" aria-hidden="true" />
        </section>
        <p className="login-footnote"><span aria-hidden="true">✦</span> Для подарков, окутанных тайной <span aria-hidden="true">✦</span></p>
      </div>

      <footer className="login-footer"><span>© 2026 Secretly</span><span>Создано с зимним волшебством <i aria-hidden="true">✦</i></span></footer>
    </main>
  )
}
