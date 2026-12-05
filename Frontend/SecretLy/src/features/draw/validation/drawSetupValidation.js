import { drawDemoRules } from "../../../data/drawMockData.js"

export function validateDrawSetup(participants, exclusions) {
  const errors = []
  const ids = participants.map((participant) => participant.id)
  const participantIds = new Set(ids)

  if (participants.length < drawDemoRules.minimumParticipants) {
    errors.push({
      code: "insufficient_participants",
      message: `Для демонстрационной жеребьёвки нужно не менее ${drawDemoRules.minimumParticipants} участников.`,
    })
  }

  if (ids.some((id) => !id) || participantIds.size !== ids.length) {
    errors.push({ code: "invalid_participants", message: "В списке участников есть пустой или повторяющийся идентификатор." })
  }

  const seenPairs = new Set()
  for (const exclusion of exclusions) {
    const { giverId, receiverId } = exclusion
    const pairKey = `${giverId}\u0000${receiverId}`

    if (!participantIds.has(giverId) || !participantIds.has(receiverId)) {
      errors.push({ code: "unknown_participant", message: "В исключении выбран участник, которого нет в этой группе." })
      continue
    }
    if (giverId === receiverId) {
      errors.push({ code: "self_exclusion", message: "Исключение должно относиться к двум разным участникам." })
      continue
    }
    if (seenPairs.has(pairKey)) {
      errors.push({ code: "duplicate_exclusion", message: "Такое исключение уже добавлено." })
      continue
    }
    seenPairs.add(pairKey)
  }

  return { errors, isValid: errors.length === 0 }
}
