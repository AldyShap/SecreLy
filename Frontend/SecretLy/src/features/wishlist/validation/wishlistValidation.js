export function validateWish(values) {
  const errors = {}
  const title = values.title.trim()
  const description = values.description.trim()
  const url = values.url.trim()

  if (!title) errors.title = "Введите название желания."
  else if (title.length > 100) errors.title = "Название не должно превышать 100 символов."

  if (!description) errors.description = "Добавьте короткое описание."
  else if (description.length > 500) errors.description = "Описание не должно превышать 500 символов."

  if (url) {
    try {
      const parsed = new URL(url)
      if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) errors.url = "Укажите ссылку, начинающуюся с http:// или https://."
    } catch {
      errors.url = "Проверьте формат ссылки."
    }
  }

  return errors
}
