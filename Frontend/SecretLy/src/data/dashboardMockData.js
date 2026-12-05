import { getDemoGroups } from "./demoRepository.js"
import { dashboardDemoProfile } from "./demoPeopleMockData.js"

export { dashboardDemoProfile }

const dashboardDemoEventSeeds = [
  { id: "wishlist", date: "18", month: "ДЕК", title: "Заполнить список желаний", groupId: "office-secret", tone: "burgundy" },
  { id: "gathering", date: "20", month: "ДЕК", title: "Вечер обмена подарками", groupId: "winter-evening", tone: "pine" },
  { id: "reveal", date: "24", month: "ДЕК", title: "Открытие подарков", groupId: "office-secret", tone: "gold" },
]

export function getDashboardDemoGroups() {
  return getDemoGroups().map((group) => ({
    id: group.id,
    name: group.name,
    subtitle: group.subtitle,
    status: group.status,
    statusTone: group.statusTone,
    members: group.members.length,
    date: group.exchangeDate.replace(/\s+\d{4}$/, ""),
    accent: group.accent ?? "pine",
    mark: group.mark ?? "✦",
    isDemoCreated: Boolean(group.isDemoCreated),
  }))
}

export function getDashboardDemoEvents() {
  const groups = new Map(getDemoGroups().map((group) => [group.id, group]))
  return dashboardDemoEventSeeds.flatMap((event) => {
    const group = groups.get(event.groupId)
    return group ? [{ ...event, group: group.name }] : []
  })
}
