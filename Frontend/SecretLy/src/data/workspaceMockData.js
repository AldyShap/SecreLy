// Все записи ниже предназначены только для демонстрационных экранов.
export const workspaceChatMessages = [
  { id: "chat-welcome", body: "Кажется, этот вечер уже становится особенным ✨", time: "17:42", side: "theirs" },
  { id: "chat-gift-note", body: "Подскажите, пожалуйста, можно ли завернуть подарок в крафтовую бумагу?", time: "18:06", side: "theirs" },
  { id: "chat-reply", body: "Конечно! Главное — сохранить маленькую праздничную тайну.", time: "18:13", side: "mine" },
]

export const workspaceNotificationSeeds = [
  { id: "notice-draw", type: "draw", title: "Назначение уже готово", body: "Можно открыть свой личный результат.", groupId: "friends-gifts", route: "draw", time: "Сегодня, 10:24" },
  { id: "notice-message", type: "message", title: "Новое анонимное сообщение", body: "Участник оставил заметку в праздничном чате.", groupId: "winter-evening", route: "chat", time: "Вчера, 18:06" },
  { id: "notice-reminder", type: "reminder", title: "Скоро обмен подарками", body: "Проверьте дату встречи и список желаний.", groupId: "office-secret", route: "group", time: "2 дня назад" },
]

export const revealDemoAvailability = {
  "winter-evening": false,
  "office-secret": false,
  "friends-gifts": true,
}

// Подставные результаты — это лишь фиксированный сценарий, не настоящий розыгрыш.
export function buildWorkspaceDemoAssignments(participants) {
  if (participants.length < 2) return []
  return participants.map((person, index) => ({
    giverId: person.id,
    receiverId: participants[(index + 1) % participants.length].id,
  }))
}

export const giftStatusLabels = {
  preparing: "Идея подарка",
  purchased: "Подарок куплен",
  handedOver: "Подарок вручён",
}
