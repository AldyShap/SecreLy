import { getDemoGroupById } from "../../../data/demoRepository.js"

// Сейчас страница получает только demo-данные. Источник заменяется на
// согласованный Backend-сервис после определения реального контракта.
export function getGroupPageData(groupId) {
  return getDemoGroupById(groupId)
}
