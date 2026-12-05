// Единый справочник demo-профилей. Идентификатор и имя задаются в одном месте.
export const demoPeopleByName = {
  Александра: { id: "alexandra", name: "Александра", initials: "А" },
  Михаил: { id: "mikhail", name: "Михаил", initials: "М" },
  Елена: { id: "elena", name: "Елена", initials: "Е" },
  Данияр: { id: "daniyar", name: "Данияр", initials: "Д" },
  Алина: { id: "alina", name: "Алина", initials: "А" },
  Тимур: { id: "timur", name: "Тимур", initials: "Т" },
  София: { id: "sofia", name: "София", initials: "С" },
  Илья: { id: "ilya", name: "Илья", initials: "И" },
  Мария: { id: "maria", name: "Мария", initials: "М" },
  Артём: { id: "artem", name: "Артём", initials: "А" },
  Жанна: { id: "zhanna", name: "Жанна", initials: "Ж" },
  Руслан: { id: "ruslan", name: "Руслан", initials: "Р" },
  Диана: { id: "diana", name: "Диана", initials: "Д" },
  Алихан: { id: "alikhan", name: "Алихан", initials: "А" },
  Виктория: { id: "viktoria", name: "Виктория", initials: "В" },
  Никита: { id: "nikita", name: "Никита", initials: "Н" },
  Карина: { id: "karina", name: "Карина", initials: "К" },
  Ерлан: { id: "erlan", name: "Ерлан", initials: "Е" },
  Лаура: { id: "laura", name: "Лаура", initials: "Л" },
  Павел: { id: "pavel", name: "Павел", initials: "П" },
  Нурсулу: { id: "nursulu", name: "Нурсулу", initials: "Н" },
  Марат: { id: "marat", name: "Марат", initials: "М" },
  Асем: { id: "asem", name: "Асем", initials: "А" },
  Айгерим: { id: "aigerim", name: "Айгерим", initials: "А" },
  Дамир: { id: "damir", name: "Дамир", initials: "Д" },
}

export const demoPeopleById = Object.fromEntries(
  Object.values(demoPeopleByName).map((person) => [person.id, person]),
)

export const dashboardDemoProfile = {
  ...demoPeopleById.alexandra,
  email: "alexandra@example.com",
}
