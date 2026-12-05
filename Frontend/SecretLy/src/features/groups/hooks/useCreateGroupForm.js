import { useState } from "react"
import { createDemoGroup } from "../../../data/demoRepository.js"
import { toGroupCreationInput } from "../services/groupCreationAdapter.js"
import { getLocalDateString, validateGroupForm } from "../validation/groupFormValidation.js"

const initialValues = { name: "", description: "", budget: "", exchangeDate: "" }

export function useCreateGroupForm() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState("")
  const [preparedInput, setPreparedInput] = useState(null)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: "" }))
    setNotice("")
    setPreparedInput(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateGroupForm(values)
    setErrors(nextErrors)
    setPreparedInput(null)

    if (Object.keys(nextErrors).length) {
      setNotice("Проверьте поля, отмеченные сообщениями ниже.")
      return
    }

    const prepared = toGroupCreationInput(values)
    const createdGroup = createDemoGroup(prepared)
    if (!createdGroup) {
      setNotice("Браузер не сохранил demo-группу. Проверьте настройки хранения и попробуйте ещё раз.")
      return
    }

    setPreparedInput(prepared)
    setNotice("Группа создана только в demo-состоянии этой вкладки. Серверных данных не меняли.")
    window.location.assign(`/groups/${encodeURIComponent(createdGroup.id)}`)
  }

  return {
    values,
    errors,
    notice,
    isReady: Boolean(preparedInput),
    minDate: getLocalDateString(),
    handleChange,
    handleSubmit,
  }
}
