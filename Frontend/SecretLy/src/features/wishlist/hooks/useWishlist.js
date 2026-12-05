import { useState } from "react"
import { validateWish } from "../validation/wishlistValidation.js"

const emptyValues = { title: "", description: "", url: "" }
let nextLocalId = 0

export function useWishlist(initialItems, isOwn, onItemsChange = () => true) {
  const [items, setItems] = useState(() => initialItems.map((item) => ({ ...item })))
  const [activeWishId, setActiveWishId] = useState(null)
  const [formValues, setFormValues] = useState(emptyValues)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState("")
  const [deleteConfirmationId, setDeleteConfirmationId] = useState(null)

  function startAdd() {
    setActiveWishId("new")
    setFormValues(emptyValues)
    setErrors({})
    setNotice("")
    setDeleteConfirmationId(null)
  }

  function startEdit(item) {
    setActiveWishId(item.id)
    setFormValues({ title: item.title, description: item.description, url: item.url ?? "" })
    setErrors({})
    setNotice("")
    setDeleteConfirmationId(null)
  }

  function cancelForm() {
    setActiveWishId(null)
    setFormValues(emptyValues)
    setErrors({})
  }

  function handleChange(event) {
    const { name, value } = event.target
    setFormValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: "" }))
    setNotice("")
  }

  function saveWish(event) {
    event.preventDefault()
    if (!isOwn) return
    const nextErrors = validateWish(formValues)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setNotice("Проверьте поля формы.")
      return
    }

    const preparedWish = {
      title: formValues.title.trim(),
      description: formValues.description.trim(),
      url: formValues.url.trim(),
    }

    if (activeWishId === "new") {
      nextLocalId += 1
      const nextItems = [{ ...preparedWish, id: `local-wish-${Date.now().toString(36)}-${nextLocalId}` }, ...items]
      setItems(nextItems)
      const stored = onItemsChange(nextItems)
      setNotice(stored ? "Желание добавлено в demo-список этой вкладки. На сервер оно не отправлено." : "Желание добавлено до закрытия страницы, но браузер не сохранил demo-данные.")
    } else {
      const nextItems = items.map((item) => item.id === activeWishId ? { ...item, ...preparedWish } : item)
      setItems(nextItems)
      const stored = onItemsChange(nextItems)
      setNotice(stored ? "Изменение сохранено в demo-списке этой вкладки; серверных данных не меняли." : "Изменение действует до закрытия страницы; браузер не сохранил demo-данные.")
    }

    setActiveWishId(null)
    setFormValues(emptyValues)
    setErrors({})
    setDeleteConfirmationId(null)
  }

  function requestDelete(itemId) {
    if (isOwn) setDeleteConfirmationId(itemId)
  }

  function cancelDelete() {
    setDeleteConfirmationId(null)
  }

  function confirmDelete(itemId) {
    if (!isOwn) return
    const nextItems = items.filter((item) => item.id !== itemId)
    setItems(nextItems)
    const stored = onItemsChange(nextItems)
    setDeleteConfirmationId(null)
    setActiveWishId(null)
    setNotice(stored ? "Желание убрано из demo-списка этой вкладки. Серверные данные не менялись." : "Желание убрано до закрытия страницы; браузер не сохранил demo-данные.")
  }

  return {
    items,
    activeWishId,
    formValues,
    errors,
    notice,
    deleteConfirmationId,
    startAdd,
    startEdit,
    cancelForm,
    handleChange,
    saveWish,
    requestDelete,
    cancelDelete,
    confirmDelete,
  }
}
