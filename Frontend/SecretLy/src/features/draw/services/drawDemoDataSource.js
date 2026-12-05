import { drawDemoExclusionsByGroup } from "../../../data/drawMockData.js"
import { getDemoGroupById } from "../../../data/demoRepository.js"

export function getDrawPageData(groupId) {
  const group = getDemoGroupById(groupId)
  if (!group) return null

  const participants = group.members.map((member) => ({
    id: member.id,
    name: member.name,
    initials: member.initials,
    role: member.role,
    tone: member.tone,
  }))

  if (participants.some((participant) => !participant.id)) return null

  return {
    groupId,
    groupName: group.name,
    exchangeDate: group.exchangeDate,
    participants,
    initialExclusions: (drawDemoExclusionsByGroup[groupId] ?? []).map((item) => ({ ...item })),
  }
}
