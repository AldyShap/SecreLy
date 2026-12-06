import { useState } from "react"
import { signUp } from "../api/auth.js"
import { runtimeMode } from "../config/runtimeMode.js"
import "./LoginPage.css"
import "./RegisterPage.css"

export default function RegisterPage() {
  const [values, setValues] = useState({ displayName: "", email: "", password: "", passwordConfirmation: "" })
  const [errors, setErrors] = useState({})
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [confirmationVisible, setConfirmationVisible] = useState(false)
  const [notice, setNotice] = useState("")

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: "" }))
    setNotice("")
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const nextErrors = {}
    const trimmedName = values.displayName.trim()

    if (!trimmedName) {
      nextErrors.displayName = "Введите ваше имя."
    } else if (trimmedName.length > 80) {
      nextErrors.displayName = "Имя должно содержать не более 80 символов."
    }

    if (!values.email.trim()) {
      nextErrors.email = "Введите адрес электронной почты."
    } else if (!form.elements.email.validity.valid) {
      nextErrors.email = "Проверьте формат адреса электронной почты."
    }

    if (!values.password) {
      nextErrors.password = "Придумайте пароль."
    } else if (values.password.length < 8 || values.password.length > 128) {
      nextErrors.password = "Пароль должен содержать от 8 до 128 символов."
    }

    if (!values.passwordConfirmation) {
      nextErrors.passwordConfirmation = "Повторите пароль."
    } else if (values.passwordConfirmation !== values.password) {
      nextErrors.passwordConfirmation = "Пароли не совпадают."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setNotice("Проверьте заполнение полей.")
      return
    }

    try {
      await signUp({ email: values.email.trim(), password: values.password, displayName: trimmedName })
      window.location.assign("/dashboard?auth=1")
    } catch (error) {
      setNotice(error.message || "Не удалось создать аккаунт. Попробуйте позже.")
    }
  }

  return (
    <main className="login-page register-page">
      <div className="login-snow" aria-hidden="true">
        <span className="login-bokeh login-bokeh-one" />
        <span className="login-bokeh login-bokeh-two" />
        <span className="login-bokeh login-bokeh-three" />
        <svg className="login-evergreen login-evergreen-left" viewBox="0 0 180 150" fill="none">
          <path d="M-7 139C33 98 73 55 155 2" stroke="#48694e" strokeWidth="2" />
          <path d="m17 116-12-24m31 3L17 70m34 7L36 49m34 6L57 27m-8 67 28 2m4-26 29-1m-9-27 28-7m-63 49-1 25m29-52 12 22m-18-49 8 23m-49 49-19 18" stroke="#537354" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <svg className="login-evergreen login-evergreen-right" viewBox="0 0 180 150" fill="none">
          <path d="M-7 139C33 98 73 55 155 2" stroke="#48694e" strokeWidth="2" />
          <path d="m17 116-12-24m31 3L17 70m34 7L36 49m34 6L57 27m-8 67 28 2m4-26 29-1m-9-27 28-7m-63 49-1 25m29-52 12 22m-18-49 8 23m-49 49-19 18" stroke="#537354" strokeWidth="1.7" strokeLinecap="round" />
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
      </div>

      <a className="login-skip" href="#register-content">Перейти к форме регистрации</a>
      <div className="login-topbar">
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
        <a className="login-home-link" href="/">На главную <span aria-hidden="true">↗</span></a>
      </div>

      <div className="login-content" id="register-content">
        <section className="login-card" aria-labelledby="register-title">
          <div className="login-card-inner">
            <div className="login-card-heading">
              <span className="login-eyebrow"><i aria-hidden="true" /> СОЗДАЙТЕ СВОЮ ЗИМНЮЮ ТРАДИЦИЮ</span>
              <h1 id="register-title">Создайте<br /><span>аккаунт Secretly.</span></h1>
              <p>Ещё пара шагов — и можно будет планировать обмен подарками с близкими.</p>
            </div>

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

            <form className="login-form register-form" onSubmit={handleSubmit} noValidate>
              <div className="login-field">
                <label htmlFor="register-display-name">Имя пользователя</label>
                <input id="register-display-name" name="displayName" type="text" placeholder="Как к вам обращаться?" autoComplete="name" value={values.displayName} onChange={handleChange} required aria-invalid={Boolean(errors.displayName)} aria-describedby={errors.displayName ? "register-display-name-error" : undefined} />
                {errors.displayName && <span className="register-error" id="register-display-name-error">{errors.displayName}</span>}
              </div>

              <div className="login-field">
                <label htmlFor="register-email">Электронная почта</label>
                <input id="register-email" name="email" type="email" placeholder="example@gmail.com" autoComplete="email" value={values.email} onChange={handleChange} required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "register-email-error" : undefined} />
                {errors.email && <span className="register-error" id="register-email-error">{errors.email}</span>}
              </div>

              <div className="login-field">
                <label htmlFor="register-password">Пароль</label>
                <div className="login-password-wrap">
                  <input id="register-password" name="password" type={passwordVisible ? "text" : "password"} placeholder="Не менее 8 символов" autoComplete="new-password" value={values.password} onChange={handleChange} required aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "register-password-error" : undefined} />
                  <button className="login-password-toggle" type="button" aria-label={passwordVisible ? "Скрыть пароль" : "Показать пароль"} aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)}>{passwordVisible ? "Скрыть" : "Показать"}</button>
                </div>
                {errors.password && <span className="register-error" id="register-password-error">{errors.password}</span>}
              </div>

              <div className="login-field">
                <label htmlFor="register-password-confirmation">Повторите пароль</label>
                <div className="login-password-wrap">
                  <input id="register-password-confirmation" name="passwordConfirmation" type={confirmationVisible ? "text" : "password"} placeholder="Введите пароль ещё раз" autoComplete="new-password" value={values.passwordConfirmation} onChange={handleChange} required aria-invalid={Boolean(errors.passwordConfirmation)} aria-describedby={errors.passwordConfirmation ? "register-password-confirmation-error" : undefined} />
                  <button className="login-password-toggle" type="button" aria-label={confirmationVisible ? "Скрыть повтор пароля" : "Показать повтор пароля"} aria-pressed={confirmationVisible} onClick={() => setConfirmationVisible((visible) => !visible)}>{confirmationVisible ? "Скрыть" : "Показать"}</button>
                </div>
                {errors.passwordConfirmation && <span className="register-error" id="register-password-confirmation-error">{errors.passwordConfirmation}</span>}
              </div>

              <button className="login-submit" type="submit">Создать аккаунт <span aria-hidden="true">→</span></button>
            </form>

            <p className="login-notice register-notice" role="status" aria-live="polite">{notice}</p>
            <p className="login-register">Уже есть аккаунт? <a href="/login">Войти</a></p>
            {runtimeMode === "demo" && <p className="login-register login-demo-access">Продолжить без регистрации? <a href="/dashboard">Открыть demo-кабинет</a></p>}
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
