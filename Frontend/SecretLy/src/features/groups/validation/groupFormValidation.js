function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function validateGroupForm(values, today = localDateString()) {
  const errors = {}
  const name = values.name.trim()
  const description = values.description.trim()
  const budget = Number(values.budget)

  if (!name) errors.name = "Введите название группы."
  else if (name.length > 80) errors.name = "Название не должно превышать 80 символов."

  if (description.length > 500) errors.description = "Описание не должно превышать 500 символов."

  if (!values.budget.trim()) errors.budget = "Укажите бюджет подарка."
  else if (!Number.isFinite(budget) || budget <= 0) errors.budget = "Введите сумму больше нуля."

  if (!values.exchangeDate) errors.exchangeDate = "Выберите дату обмена подарками."
  else {
    const [year, month, day] = values.exchangeDate.split("-").map(Number)
    const parsedDate = new Date(year, month - 1, day)
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(values.exchangeDate)
      && parsedDate.getFullYear() === year
      && parsedDate.getMonth() === month - 1
      && parsedDate.getDate() === day
    if (!isValidDate || values.exchangeDate < today) {
      errors.exchangeDate = "Выберите сегодняшнюю или будущую дату."
    }
  }

  return errors
}

export function getLocalDateString(date = new Date()) {
  return localDateString(date)
}
