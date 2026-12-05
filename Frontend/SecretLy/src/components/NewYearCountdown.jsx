import { useEffect, useState } from "react"

const timeZone = "Asia/Almaty"
const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
})

function zoneOffset(epoch) {
  const instant = Math.floor(epoch / 1000) * 1000
  const parts = Object.fromEntries(formatter.formatToParts(new Date(instant))
    .filter((part) => part.type !== "literal")
    .map((part) => [part.type, Number(part.value)]))
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - instant
}

function zonedEpoch(year, month, day, hour, minute, second) {
  const wallTime = Date.UTC(year, month - 1, day, hour, minute, second)
  let guess = wallTime
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const next = wallTime - zoneOffset(guess)
    if (next === guess) break
    guess = next
  }
  return guess
}

const newYear = zonedEpoch(2027, 1, 1, 0, 0, 0)
const units = [["days", "ДНЕЙ"], ["hours", "ЧАСОВ"], ["minutes", "МИНУТ"], ["seconds", "СЕКУНД"]]

function getTimeLeft() {
  const remaining = newYear - Date.now()
  if (remaining <= 0) return null
  const total = Math.ceil(remaining / 1000)
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export default function NewYearCountdown() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updateMotionPreference = () => setReducedMotion(motion.matches)
    let interval = null
    const update = () => {
      const next = getTimeLeft()
      setTimeLeft(next)
      if (!next && interval !== null) window.clearInterval(interval)
    }
    const onVisibility = () => { if (!document.hidden) update() }
    motion.addEventListener("change", updateMotionPreference)
    update()
    if (getTimeLeft()) interval = window.setInterval(update, 1000)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      if (interval !== null) window.clearInterval(interval)
      motion.removeEventListener("change", updateMotionPreference)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  return (
    <div className="countdown-block" id="new-year-countdown" aria-label="Обратный отсчёт до Нового года по времени Астаны">
      <div className="countdown-topline"><span className="countdown-star" aria-hidden="true">✦</span><span>До Нового года</span><span className="countdown-zone">Астана · Asia/Almaty</span></div>
      {timeLeft ? (
        <div className="countdown-grid" role="timer" aria-label="Осталось времени до 1 января 2027 года, полуночи в часовом поясе Asia/Almaty" aria-live="off">
          {units.map(([key, label]) => <div className="countdown-unit" key={key}><strong key={`${key}-${timeLeft[key]}`} className={`countdown-value${reducedMotion ? "" : " is-ticking"}`}>{String(timeLeft[key]).padStart(2, "0")}</strong><span>{label}</span></div>)}
        </div>
      ) : (
        <div className="countdown-celebration" role="status"><strong>С Новым годом!</strong><span>Пусть в новом году будет больше маленьких чудес.</span></div>
      )}
    </div>
  )
}
