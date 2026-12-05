import { getDemoGroupById, getDemoGroups, getDemoDrawAssignments, getDemoDrawExclusions, saveDemoDrawExclusions, getDemoGiftStatuses, getDemoNotificationReads, getDemoProfile, getDemoWishlistItems, markDemoNotificationRead, saveDemoGiftStatus, saveDemoProfile, updateDemoGroup, deleteDemoGroup } from "../../../data/demoRepository.js"
import { buildWorkspaceDemoAssignments, giftStatusLabels, revealDemoAvailability, workspaceChatMessages, workspaceNotificationSeeds } from "../../../data/workspaceMockData.js"

export function getProfileData() { return getDemoProfile() }
export function saveProfileData(values) { return saveDemoProfile(values) }
export function getAccountGroups() { return getDemoGroups() }
export function getGroupSettingsData(groupId) { return getDemoGroupById(groupId) }
export function saveGroupSettingsData(groupId, values) { return updateDemoGroup(groupId, values) }
export function removeGroupFromDemo(groupId) { return deleteDemoGroup(groupId) }
export function getGroupExclusions(groupId) { return getDemoDrawExclusions(groupId) }
export function saveGroupExclusions(groupId, exclusions) { return saveDemoDrawExclusions(groupId, exclusions) }

export function getGroupChatData(groupId) {
  const group = getDemoGroupById(groupId)
  return group ? { group, messages: group.isDemoCreated ? [] : workspaceChatMessages.map((message) => ({ ...message })) } : null
}

export function getNotificationsData() {
  const reads = new Set(getDemoNotificationReads())
  return workspaceNotificationSeeds.map((notice) => {
    const group = getDemoGroupById(notice.groupId)
    return group ? { ...notice, groupName: group.name, href: `/groups/${group.id}/${notice.route === "group" ? "" : notice.route}`.replace(/\/$/, ""), isRead: reads.has(notice.id) } : null
  }).filter(Boolean)
}

export function markNotificationRead(id) { return markDemoNotificationRead(id) }

export function getMyGiftsData() {
  const statuses = getDemoGiftStatuses()
  return getDemoGroups().flatMap((group) => {
    const giver = group.members.find((member) => member.id === "alexandra")
    if (!giver) return []
    const assignments = getDemoDrawAssignments(group.id) ?? buildWorkspaceDemoAssignments(group.members)
    const receiverId = assignments.find((assignment) => assignment.giverId === giver.id)?.receiverId
    const recipient = group.members.find((member) => member.id === receiverId)
    if (!recipient) return []
    const key = `${group.id}:${giver.id}`
    const defaultStatus = group.id === "friends-gifts" ? "handedOver" : "preparing"
    const status = statuses[key] ?? defaultStatus
    return [{ key, group, giver, recipient, status, statusLabel: giftStatusLabels[status], wishlist: getDemoWishlistItems(group.id, recipient.id) ?? [] }]
  })
}

export function updateMyGiftStatus(key, status) { return saveDemoGiftStatus(key, status) }

export function getRevealData(groupId) {
  const group = getDemoGroupById(groupId)
  if (!group) return null
  const isAllowed = Boolean(revealDemoAvailability[groupId])
  const assignments = getDemoDrawAssignments(groupId) ?? buildWorkspaceDemoAssignments(group.members)
  const results = isAllowed ? assignments.map((assignment) => ({
    giver: group.members.find((member) => member.id === assignment.giverId),
    recipient: group.members.find((member) => member.id === assignment.receiverId),
  })).filter((entry) => entry.giver && entry.recipient) : []
  return { group, isAllowed, results }
}
