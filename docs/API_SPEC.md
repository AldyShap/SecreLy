# API Specification v1

Базовый путь `/api/v1`. JSON в UTF-8. UUID в путях. Все ошибки имеют форму `{"error":{"code":"...","message":"...","details":{}}}`; details не содержат чужих идентификаторов назначения. Защищённые REST запросы: `Authorization: Bearer <access_token>`. Refresh — httpOnly, Secure, SameSite cookie и CSRF-защита. Членство и принадлежность ресурса проверяются сервером на каждом запросе.

## Общие модели

- `UserPublic`: `{id, display_name, avatar_url}`.
- `Group`: `{id,name,description,status,exchange_at,reveal_at,my_role,member_count}`. Никогда не включает assignments.
- `Assignment`: `{group_id,receiver:{id,display_name},wishlist:[...]}` — доступна только текущему дарителю после draw.
- `DrawStatus`: `{status,drawn_at}`; без деталей пар.
- `Progress`: `{member_count,purchased_count,received_count}`; агрегаты без имён, ID, корреляций или индивидуального статуса.
- Ошибки: `401 UNAUTHENTICATED`, `403 FORBIDDEN`, скрывающий существование объекта `404 NOT_FOUND`, `409 CONFLICT`/`DRAW_ALREADY_EXISTS`, `422 VALIDATION_ERROR`/`DRAW_NOT_POSSIBLE`, `429 RATE_LIMITED`.

## Auth и профиль

| Метод/путь | Тело → ответ | Доступ и ошибки |
|---|---|---|
| POST `/auth/register` | `{email,password,display_name}` → `201 {user,access_token,token_type,expires_in}` + refresh cookie | Публичный; `409 EMAIL_EXISTS`, `422` |
| POST `/auth/login` | `{email,password}` → `{user,access_token,token_type,expires_in}` + cookie | Публичный; единый `401 INVALID_CREDENTIALS` |
| POST `/auth/refresh` | cookie + CSRF → новый access и ротированный cookie | Сессия refresh; `401 SESSION_INVALID` |
| POST `/auth/logout` | пусто → `204`, очистка cookie | Вход; `401` |
| GET `/users/me` | → `UserPublic` | Вход |
| PATCH `/users/me` | `{display_name?,avatar_url?}` → `UserPublic` | Только собственный профиль; `422` |
| DELETE `/users/me` | → `202 {status:"deletion_scheduled"}` | Повторная аутентификация; деактивация/анонимизация с сохранением ссылочной целостности |

## Groups и приглашения

| Метод/путь | Тело → ответ | Доступ и ошибки |
|---|---|---|
| POST `/groups` | `{name,description?,exchange_at?,reveal_at?}` → `201 Group` | Вход; создатель становится organizer-member |
| GET `/groups` | → `{items:[Group]}` | Вход; только собственные группы |
| GET `/groups/{group_id}` | → `Group` | Только участник |
| PATCH `/groups/{group_id}` | изменяемые поля группы → `Group` | Только organizer; после draw даты/условия заморожены |
| DELETE `/groups/{group_id}` | → `204` | Только organizer, только до draw; после draw `409` |
| POST `/groups/{group_id}/join` | `{token}` или `{code}` → `Group` | Вход; токен годен и не исчерпан; идемпотентен для участника |
| POST `/groups/{group_id}/invite` | `{expires_at?,max_uses?}` → `201 {url,code?,expires_at}` | Organizer; секрет показывается один раз |
| GET `/groups/{group_id}/members` | → `{items:[{user_id,display_name,joined_at}]}` | Участник; не показывает результаты draw |

## Wishlist и исключения

| Метод/путь | Тело → ответ | Доступ и ошибки |
|---|---|---|
| GET `/groups/{group_id}/wishlist` | → `{items:[WishlistItem]}` | По умолчанию только собственный wishlist; query `user_id` не принимается |
| POST `/groups/{group_id}/wishlist` | `{kind:"want"|"avoid",name,description?,url?}` → `201 WishlistItem` | Только собственный wishlist; участник, draw ещё не проведён |
| PATCH `/wishlist/{item_id}` | поля item → `WishlistItem` | Только владелец и до draw; чужой ID даёт 404 |
| DELETE `/wishlist/{item_id}` | → `204` | Только владелец и до draw |
| GET `/groups/{group_id}/exclusions` | → собственные исключения | Только собственные правила |
| PUT `/groups/{group_id}/exclusions` | `{receiver_user_ids:[uuid]}` → `{count}` | Текущий участник, до draw; все цели — члены группы; организатор не управляет чужими правилами |

## Draw

| Метод/путь | Тело → ответ | Доступ и ошибки |
|---|---|---|
| POST `/groups/{group_id}/draw` | `{}` → `201 DrawStatus` | Только organizer; блокировка/транзакция; `409 DRAW_ALREADY_EXISTS`, `409 GROUP_NOT_READY`, `422 DRAW_NOT_POSSIBLE` |
| GET `/groups/{group_id}/draw/status` | → `DrawStatus` | Член; статус без assignments |
| GET `/groups/{group_id}/draw/my-assignment` | → собственный `Assignment` | Член, draw завершён; авторизация по `giver_user_id=current_user`; иначе 404 |

`POST draw` создаёт одинаковый публичный ответ независимо от organizer и других участников. Не существует endpoint списка assignments, поиска по giver/receiver или экспорта полной таблицы.

## Чат, подарки, прогресс, раскрытие

| Метод/путь | Тело → ответ | Доступ и ошибки |
|---|---|---|
| GET `/conversations` | → `{items:[{id,group_id}]}` | Только собственные диалоги; identity другой стороны не раскрывается |
| GET `/conversations/{id}/messages?before=&limit=` | → `{items:[{id,body,sender:"me"|"secret_santa",created_at}],next_cursor}` | Только стороны; max limit 100 |
| POST `/conversations/{id}/messages` | `{body}` → `{id,body,sender:"me",created_at}` | Только участник пары; REST polling, body 1–4000 символов |
| POST `/groups/{group_id}/gift/purchased` | `{}` → `{status:"purchased"}` | Только даритель; идемпотентно |
| POST `/groups/{group_id}/gift/received` | `{}` → `{status:"received"}` | Только получатель; идемпотентно |
| GET `/groups/{group_id}/gift/status` | → `{status,received_status}` | `status` — состояние подарка от текущего дарителя; `received_status` — состояние подарка, который предназначен текущему пользователю. Ответ не раскрывает участников другой пары |
| GET `/groups/{group_id}/progress` | → `Progress` | Только owner; счётчики без статуса отдельных участников |

Wishlist допускает `kind` (`want` или `avoid`), `title`, `description`, `url`, `category`, `priority` (1–5) и `size`. Исключения читаются и изменяются через `GET` и `PUT /groups/{group_id}/exclusions`; тело PUT — `{receiver_user_ids:[uuid]}`. Вступление — `POST /groups/{group_id}/join` с `{token}`. Приглашение возвращает секретный token один раз; в БД хранится только его SHA-256 hash.

Чат использует REST polling. Сервер сохраняет сообщение и отдаёт историю только двум сторонам соответствующей пары; WebSocket и ticket endpoints не реализованы.

## Общие правила

- Пагинация курсорная для сообщений; списки групп и желаний могут использовать простую ограниченную пагинацию.
- Валидация: длина имени группы 1–100, display_name 1–80, сообщения до 4000 символов, wishlist name до 160; URL только http/https.
- Запросы к group endpoints сначала подтверждают членство. Ошибки не сообщают, существует ли чужая группа.
- CORS только разрешённый origin. TLS обязателен для публичного deployment. Версионирование в пути.

## Обязательные правила после аудита

Этот раздел уточняет модели и endpoints выше и имеет приоритет при неоднозначности.

### Refresh и logout

- Refresh cookie: `HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth`; production cookie не имеет широкого Domain. Access JWT короткоживущий и хранится только в памяти SPA.
- CSRF для `/auth/refresh` и `/auth/logout`: клиент передаёт CSRF token в отдельном заголовке; сервер проверяет его вместе с точным allowlisted `Origin` (и `Referer` как дополнительную проверку). CORS разрешает credentials только доверенному origin. POST register/login выдаёт cookie, но CSRF требуется начиная с последующих cookie-auth запросов.
- CSRF bootstrap: `GET /auth/csrf` выдаёт непредсказуемый CSRF token для текущей сессии и устанавливает отдельную cookie `SameSite=Strict` (не HttpOnly, только CSRF token). Клиент копирует значение в `X-CSRF-Token`; сервер сверяет cookie/header и привязку к refresh-сессии. Token обновляется при login/refresh; logout очищает обе cookie.
- `/auth/refresh` атомарно ротирует refresh secret в строке `refresh_sessions`. Повторно предъявленный старый секрет для известного session id отзывает сессию и возвращает `401 SESSION_INVALID`; повторное использование не возвращает старый токен. Ответы не раскрывают существование сессии.
- `/auth/logout` доступен по refresh cookie + CSRF, bearer access необязателен; отзывает только текущую сессию и очищает cookie с теми же атрибутами. Повторный logout идемпотентен и отвечает `204`. Деактивация аккаунта отзывает все сессии.

### Assignment и wishlist DTO

- Единственный endpoint назначения до раскрытия — `GET /groups/{group_id}/draw/my-assignment`. Он фильтрует по текущему `giver_user_id`, членству, group и завершённому draw. Параметры `giver_id`, `receiver_id`, список/экспорт assignments отсутствуют. Organizer пользуется тем же правилом, что и участник.
- `Assignment` содержит только `group_id`, минимальный публичный DTO `receiver` и `wishlist`. Wishlist здесь ограничен собственным назначенным получателем и типами `want` и `avoid`; выдаются только `kind,name,description,url`. До draw, для другого участника или через общий wishlist endpoint эти данные недоступны. Общий `GET /groups/{group_id}/wishlist` возвращает только текущего пользователя.
- `GET /groups/{group_id}/draw/status`, group, members и все ошибки не включают пары. Organizer получает только общий статус. Никакой ORM-модели напрямую в response не сериализуют.

### Conversation и WebSocket

- `GET /conversations` возвращает только conversations, где текущий user является giver или receiver, с публичным DTO без identity второй стороны до reveal. Доступ к messages проверяется по участию в конкретном assignment, а не только по членству в группе.
- `POST /conversations/{id}/ticket` требует access bearer и авторизацию стороны assignment. Ticket подписан серверным ключом, содержит conversation id, user id, срок (не более 60 секунд) и случайный `jti`; сервер хранит только использованные `jti` в краткоживущей таблице/записи с UNIQUE. Выдача и consume ограничены одной активной сессией; ticket одноразовый, передаётся в первой WS-команде после WSS upgrade, не в URL/query/logs. При consume сервер повторно проверяет участника/активный draw/conversation. Использованный, истёкший или чужой ticket отклоняется до подписки.
- WS принимает только сообщения текущего пользователя и проверяет лимит размера/частоты. Сервер сохраняет сообщение до отправки только двум сторонам; третьим пользователям и групповым комнатам event не транслируется. При reconnect требуется новый ticket. На MVP запускается один API worker; при нескольких worker realtime отключается в пользу REST polling до появления общей доставки.

### Gift, progress и reveal

- Gift endpoints авторизуют соответственно giver и receiver внутри группы и assignment; отметки идемпотентны, монотонны. В ответах нет данных другой стороны сверх разрешённого Assignment.
- `Progress` — только агрегаты и не возвращает индивидуальные статусы, UUID, имена, группы-корреляции или выборки по участнику. Ответ не содержит агрегаты с малым размером подгруппы; фильтры участника отсутствуют.
- Reveal остаётся требуемой функцией концепции: сервер разрешает полный список пар всем активным членам группы только если draw завершён и `reveal_at IS NOT NULL AND now_utc >= reveal_at`. До этого endpoint отвечает `{revealed:false}` без массива/идентификаторов; NULL означает, что автоматическое раскрытие не наступает. Это намеренное снятие анонимности после даты, а не доступ организатора до даты.

### Группа, инвайты и удаление

- Минимальный размер draw — 3 активных участника (включая организатора). Создание группы и перевод из внутреннего `draft` в `open` выполняются одной транзакцией, поэтому клиент видит только `open`. Успешный draw переводит в `drawn`; `revealed` — derived state при наступлении даты. Переходы и даты после draw нельзя редактировать. Отдельный workflow отклонения/выхода не входит в MVP; участник может быть деактивирован до draw только через `DELETE /groups/{group_id}/members/{user_id}`, с проверкой, что он не единственный organizer. После draw операция запрещена.
- `DELETE /groups/{group_id}/members/{user_id}` → `204`: organizer может удалить участника только до draw и не может удалить единственного organizer; участник может удалить только себя до draw. Ошибка авторизации скрывает наличие чужой группы/участника.
- MVP ограничивает группу 50 участниками; превышение возвращает `409 GROUP_SIZE_LIMIT`. Поиск ограничен узлами/временем, поэтому `503 DRAW_SEARCH_LIMIT` не трактуется как невозможный draw.
- Join invitation атомарен с проверкой use limit и сроком. Удаление группы возможно только до draw и каскадит временные данные; после draw всегда `409 GROUP_HAS_DRAW`. Удаление пользователя — деактивация/анонимизация, физическое удаление запрещено.
- Для draw ошибки различают исчерпанный допустимый поиск `422 DRAW_NOT_POSSIBLE` и достигнутый budget `503 DRAW_SEARCH_LIMIT`; ни одна ошибка не включает matching или recipient IDs.
