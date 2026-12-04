# Повторный архитектурный обзор SecretLy

## Объём проверки

Повторно сопоставлены `ARCHITECTURE.md`, `DATABASE.md`, `API_SPEC.md`, `DEVELOPMENT_PLAN.md`, `SECURITY.md` с историческим `ARCHITECTURE_AUDIT.md`. Исторический аудит сохранён без изменений. Изменения ограничены архитектурной и API документацией; приложение и тестовый код не создавались. Проверка исходного ТЗ остаётся ограниченной: файл ТЗ/PDF в доступном каталоге отсутствует.

Статусы означают: **Fixed** — правило теперь определено и согласовано в документах; **Partially Fixed** — часть устранена, но остаётся зависимость/проверка; **Not Fixed** — исходная проблема остаётся.

## 1. Проблемы исторического аудита

| ID | Проблема из `ARCHITECTURE_AUDIT.md` | Статус | Результат повторной проверки |
|---|---|---|---|
| C1 | Нет refresh-session storage, ротации, logout/reuse detection | **Fixed** | `refresh_sessions` хранит хеш текущего секрета и срок/отзыв; транзакционная ротация и отзыв при reuse описаны в `DATABASE.md`, `API_SPEC.md`, `SECURITY.md`. Logout доступен по refresh cookie и CSRF. |
| C2 | FK не связывают assignment/conversation с теми же группой и draw | **Fixed** | Добавлены `draw_participants`, составные FK и UNIQUE для draw/group/participant, giver/receiver и conversation/assignment. Обязательность зафиксирована как требование к Alembic migrations. |
| M1 | Состав draw не зафиксирован и подвержен конкурентным изменениям | **Fixed** | Отдельный snapshot участников; операции membership/exclusions и draw сериализованы блокировкой одной строки группы; после draw состав неизменяем. |
| M2 | DTO wishlist назначенного пол    учателя не определён | **Fixed** | Определены только назначенный получатель, доступ после draw и поля `kind,name,description,url` для `want`/`avoid`; общий wishlist остаётся собственным. |
| M3 | Неясны state machine и membership lifecycle | **Fixed** | Создание открывает группу атомарно; определены min 3, max 50, переходы, запрет join после draw и операция удаления участника до draw. Reject workflow исключён и удалён из критериев приёмки. |
| M4 | Гонка лимита приглашений | **Fixed** | Join блокирует group и invitation в фиксированном порядке; проверка лимита, вставка membership и инкремент use count происходят в одной транзакции. |
| M5 | Не заданы cascade/delete правила | **Fixed** | Физическое удаление пользователей запрещено; история сохраняется. Группа удаляема только до draw с каскадом временных данных; для исторических связей заданы RESTRICT правила. |
| M6 | Нет гарантии единственного organizer | **Fixed** | Определён частичный UNIQUE index по `group_id WHERE role='organizer'`; создание группы и organizer membership атомарны. |
| M7 | CSRF и logout неоднозначны | **Fixed** | Описан bootstrap `GET /auth/csrf`, cookie/header binding, Origin проверка, cookie scope и logout без обязательного access bearer. |
| M8 | WebSocket реализация не укладывается в 56 часов | **Fixed** | P0 переведён на REST chat/polling; WebSocket и ticket — P1. Указан перенос времени на интеграционную проверку без отказа от privacy проверок. |
| N1 | Дублирующий индекс email и ошибочный CHECK membership | **Fixed** | Канонический индекс `lower(email)` заменяет отдельный индекс email; membership uniqueness — UNIQUE, не CHECK. |
| N2 | Не определены NULL/UTC/reveal semantics | **Fixed** | Reveal серверный UTC, только при non-NULL `reveal_at` и `now >= reveal_at`; `revealed` derived state. |
| N3 | Статусы подарка и произвольный notification payload | **Fixed** | Gift timestamps монотонны; повтор не меняет первоначальное время. Payload ограничен allowlist без IDs/объектов matching. |
| N4 | Нельзя сверить требования с исходным ТЗ | **Partially Fixed** | Ограничение явно отражено в документах, но само ТЗ недоступно. Матрицу требований можно завершить только после получения исходника. |

## 2. Повторная проверка security

- **Организатор и чужие assignments — Fixed:** единственный pre-reveal assignment endpoint scoped на текущего giver; роль organizer не добавляет доступ. Нет list/export/filter endpoint.
- **Чужой Wishlist — Fixed:** общий маршрут возвращает свой список. Wishlist получателя доступен только текущему назначенному giver после draw через allowlist DTO.
- **Чужой чат / IDOR — Fixed на уровне контракта:** каждый REST и ticket path проверяет участие в конкретной паре, не только membership группы; sender берётся из access principal.
- **Refresh — Fixed на уровне архитектуры:** хеш, expiry, rotation, logout, CSRF и reuse revocation определены. В приложении ещё потребуются реализационные privacy/security tests.
- **WebSocket — Fixed для целевой архитектуры, P1 для MVP:** ticket содержит user/conversation/expiry/jti, consume одноразовый и повторно авторизует пользователя; ticket не находится в URL. В `DATABASE.md` описана таблица `ws_tickets`, включаемая вместе с P1 WS.
- **Progress — Fixed:** только групповые счётчики, никаких фильтров пользователя/малых подгрупп/индивидуальных отметок.
- **Утечка через reveal — Fixed как явная продуктовая семантика:** полный reveal активным участникам только после даты; до даты нет assignment массива. Это остаётся требованием, которое следует подтвердить по отсутствующему исходному ТЗ.
- **Повторный draw — Fixed на уровне архитектуры:** lock группы, UNIQUE draw на группу и атомарная транзакция; конкурентный сценарий присутствует в плане приёмки.

## 3. Повторная проверка базы данных

- **FK:** композиция draw/group/participant/assignment/conversation теперь закреплена составными FK; стороны assignment обязаны входить в snapshot. Sender messages требует service authorization как сторона пары.
- **Unique constraints:** один draw на группу; один giver и один receiver в одном draw; один conversation на assignment; один organizer на группу; уникальная membership пара. Повторные назначения/чаты исключены.
- **Indexes:** ключевые lookup покрываются уникальными индексами; дубли по email и assignment исключены. Alembic migrations должны не создавать второй индекс того же префикса.
- **Cascade delete:** временные данные группы могут каскадить только при удалении до draw; исторические draw/user links защищены RESTRICT; user физически не удаляется.
- **Transactions:** зафиксированы границы refresh, join, draw, status и message операций. Для WS ticket P1 задан атомарный consume.
- **Race conditions:** invitation use limit, refresh reuse/rotation, ticket consume, membership/exclusion vs draw и двойной draw имеют lock/unique/atomic semantics.
- **Остаточный риск:** реальные SQLAlchemy модели/Alembic DDL пока не существуют, поэтому валидность составных constraints и частичного индекса не проверялась миграцией. Это ожидаемый этап реализации, не конфликт документов.

## 4. Повторная проверка алгоритма

- Самоназначение запрещено CHECK и postcondition.
- Уникальность giver и receiver на draw не допускает повторов; snapshot и проверка точного множества до commit обеспечивают полноту обеих сторон.
- Directed exclusions применяются к assignment edges; любой результат проверяется по snapshot, self и exclusions.
- Доказанное исчерпание выдаёт `422 DRAW_NOT_POSSIBLE`; достижение search budget — `503 DRAW_SEARCH_LIMIT`, не ложное утверждение о невозможности.
- Для MVP задан размер группы 3–50 участников и ограниченный поиск.
- В `DEVELOPMENT_PLAN.md` теперь обязательны exhaustive/property критерии для малых графов, невозможных наборов, budget timeout, равенства множеств, rollback и конкурентного запуска. **Тесты не запускались/не создавались**, поскольку выполнена документационная ремедиация, а реализация ещё не начата.

## 5. Согласованность документов и реализуемость

- Стек и Modular Monolith сохранены. Зависимости модулей направлены через публичные use cases; циклические зависимости не описаны.
- DB сущности для новых API/security механизмов согласованы: `refresh_sessions` обязательна для P0 refresh; `draw_participants` обязательна для draw integrity; `ws_tickets` и WebSocket остаются P1 и не требуются REST-only P0.
- API privacy, security правила, DB integrity и критерии плана теперь используют одну модель доступа и транзакций.
- Старые формулировки в документах считаются уточнёнными новыми разделами «после аудита», которые явно имеют приоритет при неоднозначности. В API WS маршрут отдельно исправлен: ticket не передаётся query-параметром.
- 56 часов остаются плотными. REST chat вместо WebSocket даёт выполнимый узкий MVP для 3–6 аккаунтов и высвобождает время на миграции/интеграцию. Оценка всё ещё зависит от размера команды и не включает неопределённые требования исходного ТЗ.

## 6. Оставшиеся действия до реализации

1. Сверить минимальный состав, 50 участника, смысл reveal и обязательность refresh с оригинальным ТЗ, когда оно будет доступно.
2. При создании приложения перенести составные FK, индексы и политики удаления в миграции и проверить их на PostgreSQL.
3. Выполнить unit/API/privacy проверки, перечисленные в `DEVELOPMENT_PLAN.md`; документальное описание не заменяет тесты.
4. До включения WS реализовать таблицу одноразовых tickets и проверить reconnect, повторное использование и доставку только сторонам пары.

## Вердикт

**READY AFTER FIXES**

Технические противоречия и подтверждённые архитектурные пробелы исправлены в документах. Перед фиксацией окончательного MVP scope требуется сверка с отсутствующим исходным ТЗ; миграционная и тестовая проверка остаётся этапом реализации, которую здесь не начинали.
