# Схема PostgreSQL

## Реализованная схема Backend MVP

Миграция `20261205_01` добавляет таблицы доменного MVP; `20261205_02` добавляет снимок участников `draw_participants` и составные FK назначений на этот снимок. Миграция `20261205_02` следует после `20261205_01` и заполняет снимки уже проведённых жеребьёвок из существующих пар. UUID используются для PK/FK. Invite token хранится в виде SHA-256 hash; исходный token показывается только при создании.

В реализации роли называются `owner`/`member`, статус группы — `open`/`drawn`, wishlist хранит `title`, `description`, `url`, `category`, `priority`, `size` и kind `want`/`avoid`. Assignment имеет уникальность giver/receiver внутри draw, запрет self-assignment и составные FK на группу, draw, членства и snapshot обеих сторон. Draw уникален для группы. Membership блокируется при join/draw, wishlist и exclusions запрещены к изменению после draw. Таблицы notifications пока нет.

Все времена — `timestamptz` в UTC. PK — UUID, если не указано иное. В таблицах с изменяемым содержимым есть `created_at`; `updated_at` ведётся при изменении. Удаление пользователя должно быть контролируемым use case, а не каскадом, способным уничтожить состоявшийся розыгрыш.

## ER-диаграмма

```mermaid
erDiagram
  USERS ||--o{ GROUP_MEMBERS : joins
  GROUPS ||--o{ GROUP_MEMBERS : contains
  GROUPS ||--o{ INVITATIONS : offers
  GROUPS ||--o{ DRAWS : has
  DRAWS ||--|{ DRAW_PARTICIPANTS : snapshots
  GROUP_MEMBERS ||--o{ DRAW_PARTICIPANTS : included
  DRAW_PARTICIPANTS ||--o{ ASSIGNMENTS : assigned
  DRAWS ||--|{ DRAW_PARTICIPANTS : snapshots
  GROUP_MEMBERS ||--o{ DRAW_PARTICIPANTS : included
  DRAW_PARTICIPANTS ||--o{ ASSIGNMENTS : assigned
  USERS ||--o{ WISHLIST_ITEMS : owns
  GROUPS ||--o{ WISHLIST_ITEMS : scopes
  GROUPS ||--o{ EXCLUSIONS : defines
  DRAWS ||--|{ ASSIGNMENTS : fixes
  USERS ||--o{ ASSIGNMENTS : giver_or_receiver
  DRAWS ||--|{ CONVERSATIONS : creates
  CONVERSATIONS ||--o{ MESSAGES : contains
  USERS ||--o{ MESSAGES : sends
  ASSIGNMENTS ||--o| GIFT_STATUSES : tracks
  USERS ||--o{ NOTIFICATIONS : receives
  GROUPS ||--o{ NOTIFICATIONS : scopes
```

## Таблицы и ограничения

| Таблица | Поля (PK **жирным**; `?` nullable) | Ограничения и индексы |
|---|---|---|
| `users` | **id**, email, password_hash, display_name, avatar_url?, is_active, created_at, updated_at | unique `lower(email)`; индекс email; password hash никогда не выдаётся API |
| `groups` | **id**, name, description?, organizer_id FK users, exchange_at?, reveal_at?, status, created_at, updated_at | индекс organizer_id/status; CHECK `reveal_at IS NULL OR exchange_at IS NULL OR reveal_at >= exchange_at`; даты валидируются доменом |
| `group_members` | **id**, group_id FK groups, user_id FK users, role (`organizer`/`member`), joined_at, is_active | unique(group_id,user_id); индексы user_id, group_id+is_active; CHECK один membership на пользователя в группе |
| `invitations` | **id**, group_id FK groups, token_hash, code?, created_by FK users, expires_at?, max_uses?, use_count, created_at | unique token_hash; unique code если задан; индекс group_id; хранить хеш, не исходный токен |
| `wishlist_items` | **id**, group_id FK groups, user_id FK users, kind (`want`/`avoid`), name, description?, url?, created_at, updated_at | FK composite `(group_id,user_id)` → group_members(group_id,user_id); индекс group_id+user_id; ограничить длины и URL |
| `exclusions` | **id**, group_id FK groups, giver_user_id FK users, receiver_user_id FK users, created_at | FK для обоих концов на group_members; unique(group_id,giver_user_id,receiver_user_id); CHECK giver != receiver; индекс group_id+giver_user_id |
| `draws` | **id**, group_id FK groups, created_by FK users, status, algorithm_version, created_at | unique(group_id); индекс group_id; транзакционная защита от повторного розыгрыша |
| `draw_participants` | **draw_id**, **user_id**, group_id, created_at | PK(draw_id,user_id); UNIQUE(draw_id,group_id,user_id); составные FK на draw и membership; исторический snapshot |
| `assignments` | **id**, draw_id FK draws, group_id FK groups, giver_user_id FK users, receiver_user_id FK users, created_at | unique(draw_id,giver_user_id), unique(draw_id,receiver_user_id), CHECK giver != receiver; composite FK членства для обеих сторон; индексы giver и receiver; уникальность draw в MVP обеспечивает один draw/group |
| `conversations` | **id**, draw_id FK draws, assignment_id FK assignments, created_at | unique(assignment_id); индекс draw_id; пара извлекается только после проверки участника |
| `messages` | **id**, conversation_id FK conversations, sender_user_id FK users, body, created_at | индекс conversation_id+created_at; body ограничен по размеру; FK membership/assignment проверяет service |
| `gift_statuses` | **id**, assignment_id FK assignments, purchased_at?, received_at?, updated_at | unique(assignment_id); отметки идемпотентны; actor и права проверяются service. Для аудита действий можно добавить actor_id P1 |
| `notifications` | **id**, user_id FK users, group_id FK groups?, type, payload JSONB, read_at?, created_at | индекс user_id+created_at; payload содержит только допустимые данные, никогда всю жеребьёвку |

Требуется UNIQUE(group_id,user_id) на `group_members` как целевая пара для composite FK (либо отдельный unique constraint). Аналогично `assignments` при необходимости добавляет UNIQUE(draw_id,id), чтобы FK разговора был составным с draw_id и нельзя было связать разговор с assignment другого draw.

## Целостность и транзакции

- Участник и организатор — одна запись `group_members`; создатель автоматически становится участником с ролью organizer.
- Каждый draw имеет ровно одну assignment на участника в момент запуска: точное количество гарантирует сервис, а ограничения UNIQUE исключают дубли по giver/receiver. Обычный SQL CHECK не может гарантировать равенство количества активных участников; при фиксации операция проверяет это в заблокированной транзакции.
- Все участники розыгрыша копируются в assignments. После жеребьёвки нельзя менять membership или исключения, иначе исторические результаты станут неоднозначными.
- `DELETE user` деактивирует учётную запись, а display_name можно заменить псевдонимом. Исторические FK не каскадно удаляются. Политика анонимизации до запуска должна быть реализована как отдельный сценарий.
- При draw: `SELECT groups ... FOR UPDATE`, сверка числа участников и статуса, алгоритм, вставка draw и всего набора дочерних строк, перевод группы в `drawn`, commit. Уникальность `draws.group_id` — последняя линия защиты.

## Индексы для MVP

Индексы внешних ключей для активных запросов: memberships по `(user_id,is_active)`, items по `(group_id,user_id)`, assignments по `(draw_id,giver_user_id)` и `(draw_id,receiver_user_id)`, messages по `(conversation_id,created_at)`, notifications по `(user_id,created_at DESC)`. Избыточные индексы добавлять после наблюдения за планами запросов.

## Обязательные уточнения целостности (канонические ограничения)

Этот раздел уточняет таблицы выше. Все перечисленные ограничения обязательны в миграциях, не факультативны.

### Refresh-сессии

Добавить `refresh_sessions`: **id UUID**, `user_id FK users`, `token_hash`, `created_at`, `expires_at`, `rotated_at?`, `revoked_at?`, `revoke_reason?`, `last_used_at?`. `token_hash` — хеш высокоэнтропийного случайного секрета; исходный токен в БД не хранится. Уникальный индекс на `token_hash`; индекс `(user_id, revoked_at, expires_at)`. Cookie содержит `session_id.secret`; секрет сравнивается по хешу. Сессия хранит только хеш текущего секрета. Срок действия конечен; истёкшая или отозванная запись непригодна для refresh.

Для включённого WebSocket (P1) добавить `ws_tickets`: **jti UUID**, `conversation_id FK conversations`, `user_id FK users`, `expires_at`, `consumed_at?`; UNIQUE `jti`, индекс `(expires_at)` для очистки. Ticket подписан ключом сервера, а строка допускает только один атомарный consume (`UPDATE ... WHERE consumed_at IS NULL AND expires_at > now RETURNING ...`). Проверяется соответствие пользователя стороне assignment повторно. Таблицу не требуется реализовывать для REST-only MVP, пока WS endpoint выключен.

Refresh в одной транзакции блокирует строку сессии, проверяет пользователя, срок, отзыв и хеш, заменяет хеш новым случайным секретом и устанавливает `rotated_at/last_used_at`. Если известный `session_id` предъявлен со старым/неверным секретом, сессия отзывается с причиной reuse; транзакция коммитит отзыв и ответ — `401`. Сбой до commit не меняет токен. Logout отзывает одну текущую сессию; смена пароля, деактивация и удаление аккаунта отзывают все сессии пользователя. Периодическая очистка истёкших строк может быть отдельной P1 задачей; до очистки они остаются недействительными по проверке `expires_at`.

### Снимок участников и draw

Добавить `draw_participants`: **draw_id**, `group_id`, `user_id`, `created_at`; PK/UNIQUE `(draw_id,user_id)`, UNIQUE `(draw_id,group_id,user_id)`. Составной FK `(draw_id,group_id)` → `draws(id,group_id)` и `(group_id,user_id)` → `group_members(group_id,user_id)`. `draws` обязана иметь `UNIQUE(id,group_id)`. Вставка snapshot фиксирует ровно активные membership на момент draw.

`assignments` обязана иметь `UNIQUE(id,draw_id,group_id)`, `UNIQUE(draw_id,giver_user_id)` и `UNIQUE(draw_id,receiver_user_id)`. Составные FK `(draw_id,group_id,giver_user_id)` и `(draw_id,group_id,receiver_user_id)` ссылаются на `(draw_id,group_id,user_id)` снимка `draw_participants`. `draws` имеет `UNIQUE(group_id)` для MVP. На assignment сохраняется `CHECK(giver_user_id <> receiver_user_id)`.

`conversations` имеет `UNIQUE(assignment_id)` и `UNIQUE(draw_id,assignment_id)`. Составной FK `(draw_id,assignment_id)` → `assignments(draw_id,id)` (для этого требуется `UNIQUE(draw_id,id)`) гарантирует совпадение draw и assignment. Ссылка не может указывать на чужую группу/draw. Уникальности исключают больше одного назначения на дарителя/получателя в draw и больше одного чата на assignment.

`group_members` сохраняет `UNIQUE(group_id,user_id)` и отдельный частичный уникальный индекс `UNIQUE(group_id) WHERE role='organizer'`. Одна транзакция создания группы создаёт группу и membership organizer. До draw разрешено менять/деактивировать membership только через use case, блокирующий строку группы. После draw join и изменение членств запрещены; исторические участники сохраняются. Исключения меняются с той же блокировкой группы и запрещены после draw.

### FK и политика удаления

- `groups.organizer_id`, membership, invitations, exclusions, wishlist и все исторические ссылки на users используют `ON DELETE RESTRICT`; аккаунт не удаляется физически, а деактивируется и анонимизируется use case-ом.
- Удаление группы разрешено API только до draw. `invitations`, `wishlist_items`, `exclusions`, membership и иные pre-draw дочерние записи могут удаляться `ON DELETE CASCADE` вместе с группой; FK `draws.group_id` — `RESTRICT`, поэтому после draw группа физически не удаляется.
- `draws` к `assignments`, `draw_participants`, `conversations` не каскадно удаляются; используются `RESTRICT` для сохранения истории. `conversations` → `messages` и `assignments` → `gift_statuses` могут каскадно удаляться только в рамках административной очистки, но обычные API их не удаляют. Предпочтительно `RESTRICT` и для них.
- Все FK явно индексируются, если индексный префикс ещё не покрывает используемые запросы. Unique индексы `(draw_id,giver_user_id)` и `(draw_id,receiver_user_id)` одновременно являются индексами для этих lookup; дублирующие индексы не создавать. Уникальный индекс `lower(email)` заменяет отдельный индекс email.
- `messages.sender_user_id` остаётся FK на users; сервис обязателен проверять sender как одну из сторон conversation assignment. DB constraints на значения `type/status/kind` и неотрицательные `use_count/max_uses` фиксируются CHECK/enum.
- `notifications.payload` — ограниченный JSONB allowlist: тип уведомления и безопасная ссылка на доступную адресату группу/conversation; запрещены giver/receiver IDs, assignment IDs и полный объект matching. `gift_statuses` монотонны: отметка устанавливает timestamp один раз, повтор не меняет исходное время.

### Транзакции и гонки

- **Create/join group:** транзакция создаёт группу и organizer membership либо добавляет membership. Join блокирует группу и invitation (`FOR UPDATE`) в фиксированном порядке group → invitation; проверяет статус, срок, отзыв и лимит, затем создаёт membership и увеличивает `use_count` до commit. Повтор уже вступившего пользователя идемпотентен и повторно лимит не расходует.
- **Draw:** транзакция блокирует строку group. Пока lock удерживается, проверяет status/организатора/минимум участников, читает активный snapshot и exclusions, выполняет ограниченный поиск, создаёт draw, участников, assignments, conversations, обновляет статус и commit. Любая ошибка/таймаут до записи результата откатывает всё. Ограничения UNIQUE — последняя линия защиты от конкурентного повторного draw. Изменения membership/exclusions также сначала блокируют group.
- **Refresh:** блокировка строки session и замена token hash в одной транзакции; на reuse — отзыв в той же зафиксированной транзакции.
- **Gift status/message:** проверка стороны assignment, запись и обновление агрегируемых дат выполняются одной транзакцией. Статусы монотонны: повторная отметка не меняет первоначальное время. Для message запись и выборка адресатов выполняются в транзакции; отправка по WS — после успешного commit.
- Алгоритм ограничивает число участников и узлов/время; исчерпание поиска возвращает невозможность только при полном переборе, достижение лимита — временную ошибку и rollback.

Для MVP физическое удаление аккаунта запрещено; деактивация сохраняет FK. При обычном удалении группы до draw применяется описанный каскад. Реальные частичные индексы и составные FK должны быть представлены в Alembic migrations и согласованы с моделями SQLAlchemy.
