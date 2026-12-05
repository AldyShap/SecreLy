// Состав групп ссылается на единый справочник людей, роли и тона принадлежат группе.
import { demoPeopleByName } from "./demoPeopleMockData.js"

const member = (name, role = "member", tone = "cream") => ({ ...demoPeopleByName[name], role, tone })

export const groupPageDemoGroups = {
  "winter-evening": {
    id: "winter-evening",
    name: "Зимний вечер",
    subtitle: "Семейная традиция",
    description: "Собираемся вместе, чтобы порадовать друг друга подарками и сохранить нашу тёплую зимнюю традицию.",
    giftBudget: "до 5 000 ₸",
    exchangeDate: "20 декабря 2026",
    status: "Сбор участников",
    statusTone: "open",
    accent: "pine",
    mark: "✦",
    inviteCode: "DEMO-WINTER-2026",
    members: [
      member("Александра", "organizer", "pine"),
      member("Михаил", "member", "rose"),
      member("Елена", "member", "sage"),
      member("Данияр", "member", "gold"),
      member("Алина", "member", "blue"),
      member("Тимур", "member", "lilac"),
      member("София", "member", "olive"),
      member("Илья", "member", "coral"),
    ],
  },
  "office-secret": {
    id: "office-secret",
    name: "Тайный Санта · команда",
    subtitle: "Праздник в офисе",
    description: "Небольшой обмен подарками, чтобы завершить рабочий год на праздничной ноте.",
    giftBudget: "до 10 000 ₸",
    exchangeDate: "24 декабря 2026",
    status: "Список желаний",
    statusTone: "wishlist",
    accent: "burgundy",
    mark: "❄",
    inviteCode: "DEMO-OFFICE-2026",
    members: [
      member("Мария", "organizer", "rose"), member("Александра", "member", "pine"), member("Артём", "member", "pine"),
      member("Жанна", "member", "gold"), member("Руслан", "member", "blue"),
      member("Диана", "member", "lilac"), member("Алихан", "member", "olive"),
      member("Виктория", "member", "coral"), member("Никита", "member", "sage"),
      member("Карина", "member", "rose"), member("Ерлан", "member", "pine"),
      member("Лаура", "member", "gold"), member("Павел", "member", "blue"),
    ],
  },
  "friends-gifts": {
    id: "friends-gifts",
    name: "Подарки друзьям",
    subtitle: "Наша компания",
    description: "Друзья, уютный вечер и сюрпризы, выбранные с заботой.",
    giftBudget: "до 7 500 ₸",
    exchangeDate: "31 декабря 2026",
    status: "Жеребьёвка готова",
    statusTone: "ready",
    accent: "gold",
    mark: "✧",
    inviteCode: "DEMO-FRIENDS-2026",
    members: [
      member("Нурсулу", "organizer", "sage"), member("Александра", "member", "pine"), member("Марат", "member", "pine"),
      member("Асем", "member", "rose"), member("Руслан", "member", "gold"),
      member("Айгерим", "member", "blue"), member("Дамир", "member", "lilac"),
    ],
  },
}

export function getDemoGroupById(groupId) {
  return groupPageDemoGroups[groupId] ?? null
}
