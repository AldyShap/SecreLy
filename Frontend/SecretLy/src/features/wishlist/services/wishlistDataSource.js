import { getDemoGroupById, getDemoWishlistItems } from "../../../data/demoRepository.js"
import { dashboardDemoProfile } from "../../../data/demoPeopleMockData.js"

// Изолированный demo-источник. Подключение реальных данных и правила доступа
// добавляются только после согласования Backend-контрактов.
export function getOwnWishlistPageData(groupId) {
  const group = getDemoGroupById(groupId)
  const person = group?.members.find((member) => member.id === dashboardDemoProfile.id)
  if (!group || !person) return null
  return {
    groupId,
    groupName: group.name,
    person: { id: person.id, name: person.name },
    items: getDemoWishlistItems(groupId, person.id) ?? [],
    isOwn: true,
    previewMember: group.members.find((member) => member.id !== person.id) ?? null,
  }
}

export function getMemberWishlistPageData(groupId, memberId) {
  const group = getDemoGroupById(groupId)
  const person = group?.members.find((member) => member.id === memberId)
  const items = person ? getDemoWishlistItems(groupId, memberId) : null
  if (!group || !person || !items) return null
  return {
    groupId,
    groupName: group.name,
    person: { id: person.id, name: person.name },
    items,
    isOwn: false,
  }
}
