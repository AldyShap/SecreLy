import { useState } from "react"

export function useGroupDemoActions() {
  const [notice, setNotice] = useState("")

  function showUnavailableAction(actionName) {
    setNotice(`«${actionName}» пока доступно только в демонстрации. Функция ещё не подключена.`)
  }

  return { notice, showUnavailableAction }
}
