import { groupPageDemoGroups } from "./groupPageMockData.js"
import { demoPeopleById } from "./demoPeopleMockData.js"
import { wishlistDemoFallbackItems, wishlistDemoItemsByGroup } from "./wishlistMockData.js"
import { dashboardDemoProfile } from "./demoPeopleMockData.js"

const storageKey = "secretly-demo-state-v1"

function emptyState() {
  return { groups: [], groupOverrides: {}, deletedGroupIds: [], wishlists: {}, draws: {}, drawExclusions: {}, notificationReads: [], giftStatuses: {}, profileOverride: null }
}

function readState() {
  try {
    const serialized = window.sessionStorage.getItem(storageKey)
    if (!serialized) return emptyState()
    const parsed = JSON.parse(serialized)
    return {
      groups: Array.isArray(parsed.groups) ? parsed.groups : [],
      groupOverrides: parsed.groupOverrides && typeof parsed.groupOverrides === "object" ? parsed.groupOverrides : {},
      deletedGroupIds: Array.isArray(parsed.deletedGroupIds) ? parsed.deletedGroupIds : [],
      wishlists: parsed.wishlists && typeof parsed.wishlists === "object" ? parsed.wishlists : {},
      draws: parsed.draws && typeof parsed.draws === "object" ? parsed.draws : {},
      drawExclusions: parsed.drawExclusions && typeof parsed.drawExclusions === "object" ? parsed.drawExclusions : {},
      notificationReads: Array.isArray(parsed.notificationReads) ? parsed.notificationReads : [],
      giftStatuses: parsed.giftStatuses && typeof parsed.giftStatuses === "object" ? parsed.giftStatuses : {},
      profileOverride: parsed.profileOverride && typeof parsed.profileOverride === "object" ? parsed.profileOverride : null,
    }
  } catch {
    return emptyState()
  }
}

function writeState(state) {
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

function wishlistKey(groupId, memberId) {
  return `${groupId}:${memberId}`
}

function copyGroup(group) {
  return { ...group, members: group.members.map((member) => ({ ...member })) }
}

export function getDemoGroups() {
  const state = readState()
  const ids = [...Object.keys(groupPageDemoGroups), ...state.groups.map((group) => group.id)]
  return ids.filter((id) => !state.deletedGroupIds.includes(id)).map((id) => getDemoGroupById(id)).filter(Boolean)
}

export function getDemoGroupById(groupId) {
  const state = readState()
  if (state.deletedGroupIds.includes(groupId)) return null
  const group = groupPageDemoGroups[groupId] ?? state.groups.find((item) => item.id === groupId)
  if (!group) return null
  const result = { ...copyGroup(group), ...(state.groupOverrides[groupId] ?? {}) }
  if (Array.isArray(state.groupOverrides[groupId]?.members)) result.members = state.groupOverrides[groupId].members.map((member) => ({ ...member }))
  if (state.profileOverride) result.members = result.members.map((member) => member.id === dashboardDemoProfile.id ? { ...member, name: state.profileOverride.name, initials: state.profileOverride.initials } : member)
  return result
}

export function updateDemoGroup(groupId, values) {
  if (!getDemoGroupById(groupId)) return false
  const state = readState()
  state.groupOverrides[groupId] = { ...(state.groupOverrides[groupId] ?? {}), ...values }
  return writeState(state)
}

export function deleteDemoGroup(groupId) {
  if (!getDemoGroupById(groupId)) return false
  const state = readState()
  state.deletedGroupIds = [...new Set([...state.deletedGroupIds, groupId])]
  state.groups = state.groups.filter((group) => group.id !== groupId)
  delete state.groupOverrides[groupId]
  delete state.draws[groupId]
  delete state.drawExclusions[groupId]
  Object.keys(state.wishlists).filter((key) => key.startsWith(`${groupId}:`)).forEach((key) => delete state.wishlists[key])
  Object.keys(state.giftStatuses).filter((key) => key.startsWith(`${groupId}:`)).forEach((key) => delete state.giftStatuses[key])
  return writeState(state)
}

export function getDemoProfile() {
  const profile = readState().profileOverride
  return { ...dashboardDemoProfile, ...(profile ?? {}) }
}

export function saveDemoProfile(values) {
  const state = readState()
  state.profileOverride = { ...dashboardDemoProfile, ...values }
  return writeState(state)
}

export function getDemoNotificationReads() {
  return readState().notificationReads
}

export function markDemoNotificationRead(notificationId) {
  const state = readState()
  state.notificationReads = [...new Set([...state.notificationReads, notificationId])]
  return writeState(state)
}

export function getDemoGiftStatuses() {
  return { ...readState().giftStatuses }
}

export function saveDemoGiftStatus(giftKey, status) {
  const state = readState()
  state.giftStatuses[giftKey] = status
  return writeState(state)
}

export function createDemoGroup(input) {
  const state = readState()
  const id = `demo-group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  const createdGroup = {
    id,
    name: input.name.trim(),
    subtitle: "Ваша новая традиция",
    description: input.description.trim(),
    giftBudget: `${Number(input.giftBudget).toLocaleString("ru-RU")} ₸`,
    exchangeDate: formatExchangeDate(input.exchangeDate),
    status: "Демо-группа",
    statusTone: "open",
    inviteCode: `DEMO-ONLY-${id.slice(-6).toUpperCase()}`,
    members: [
      { ...demoPeopleById.alexandra, role: "organizer", tone: "pine" },
      { ...demoPeopleById.mikhail, role: "member", tone: "rose" },
      { ...demoPeopleById.elena, role: "member", tone: "sage" },
    ],
    isDemoCreated: true,
  }

  state.groups = [...state.groups, createdGroup]
  if (!writeState(state)) return null
  return copyGroup(createdGroup)
}

function formatExchangeDate(value) {
  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(year, month - 1, day, 12)
  const shortDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(date)
  return `${shortDate} ${year}`
}

export function getDemoWishlistItems(groupId, memberId) {
  const group = getDemoGroupById(groupId)
  if (!group?.members.some((member) => member.id === memberId)) return null

  const state = readState()
  const savedItems = state.wishlists[wishlistKey(groupId, memberId)]
  if (Array.isArray(savedItems)) return savedItems.map((item) => ({ ...item }))

  const staticItems = wishlistDemoItemsByGroup[groupId]?.[memberId]
  if (staticItems) return staticItems.map((item) => ({ ...item }))

  const isOrganizer = group.members.some((member) => member.id === memberId && member.role === "organizer")
  return isOrganizer ? [] : wishlistDemoFallbackItems.map((item) => ({ ...item, id: `${memberId}-${item.id}` }))
}

export function saveDemoWishlistItems(groupId, memberId, items) {
  const group = getDemoGroupById(groupId)
  if (!group?.members.some((member) => member.id === memberId)) return false

  const state = readState()
  state.wishlists[wishlistKey(groupId, memberId)] = items.map((item) => ({ ...item }))
  return writeState(state)
}

export function getDemoDrawAssignments(groupId) {
  const assignments = readState().draws[groupId]
  return Array.isArray(assignments) ? assignments.map((item) => ({ ...item })) : null
}

export function getDemoDrawExclusions(groupId, fallback = []) {
  const exclusions = readState().drawExclusions[groupId]
  return Array.isArray(exclusions) ? exclusions.map((item) => ({ ...item })) : fallback.map((item) => ({ ...item }))
}

export function saveDemoDrawExclusions(groupId, exclusions) {
  const state = readState()
  state.drawExclusions[groupId] = exclusions.map((item) => ({ ...item }))
  return writeState(state)
}

export function saveDemoDrawAssignments(groupId, assignments) {
  const state = readState()
  state.draws[groupId] = assignments.map((item) => ({ ...item }))
  return writeState(state)
}

export function clearDemoDrawAssignments(groupId) {
  const state = readState()
  delete state.draws[groupId]
  writeState(state)
}
