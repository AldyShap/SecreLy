import { useState } from "react"
import { prepareJoinCode } from "../services/joinCodeAdapter.js"
import { validateJoinCodeInput } from "../validation/joinCodeValidation.js"

export function useJoinGroupCode() {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  function handleChange(event) {
    setCode(event.target.value)
    setError("")
    setNotice("")
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextError = validateJoinCodeInput(code)
    setError(nextError)

    if (nextError) {
      setNotice("")
      return
    }

    prepareJoinCode(code)
    setNotice("Код введён. Его формат и действительность пока не проверены: формат приглашения ещё согласуется с Backend.")
  }

  return { code, error, notice, handleChange, handleSubmit }
}
