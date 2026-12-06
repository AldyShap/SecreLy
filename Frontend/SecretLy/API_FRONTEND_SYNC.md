# Frontend / Backend API sync

Фактический источник маршрутов и полей — FastAPI роутеры в `Backend/app/modules/*/router.py` и схемы в `Backend/app/db/schemas.py`. Все перечисленные API paths имеют префикс `/api/v1`.

## Соединение и сессия

- В локальной разработке Vite слушает `http://localhost:5173` и проксирует `/api/*` на `http://127.0.0.1:8000`. Браузер работает с API как с тем же origin: refresh/CSRF cookies проходят с `SameSite=Lax/Strict`, а `Origin: http://localhost:5173` доходит до backend для существующей Origin-проверки.
- Клиент задаётся `VITE_API_URL`, по умолчанию `/api/v1`; legacy `VITE_API_BASE_URL` также распознаётся. Можно указать корень API (`http://127.0.0.1:8000`) или полный префикс (`/api/v1`, `/api/v1` не будет продублирован). Для production используйте same-site reverse proxy и относительный URL либо корректный HTTPS API origin и cookie deployment settings.
- Login/register принимают JSON, сохраняют access JWT только в памяти страницы и получают refresh/CSRF cookies от Backend. Refresh выполняет `GET /auth/csrf`, затем `POST /auth/refresh` с `X-CSRF-Token`; ротационные cookies сохраняет браузер. Одновременные refresh объединяются, один 401 повторяется только один раз.
- Закрытые запросы передают `Authorization: Bearer <access_token>`. После перезагрузки вкладки `GET /auth/csrf` + `POST /auth/refresh` восстанавливают access JWT.
- REAL UI подключает auth сессии и доменные экраны к единому API-клиенту. В режиме `real` demo-страницы не рендерятся. После обновления вкладки access token восстанавливается через CSRF bootstrap и refresh cookie.

## Реальные маршруты и клиентские методы

| Метод | Endpoint | Тело/ответ (ключевые поля) | Клиент |
|---|---|---|---|
| POST | `/auth/register` | `{email,password,display_name}` → `user,access_token,token_type,expires_in` | `signUp` |
| POST | `/auth/login` | `{email,password}` → тот же `AuthResponse` | `signIn` |
| GET | `/auth/me` | Bearer → `{id,display_name,avatar_url}` | `getCurrentUser` |
| GET | `/auth/csrf` | cookies → `{csrf_token}` | внутренний refresh/logout flow |
| POST | `/auth/refresh` | cookies + CSRF header → новый `AuthResponse` и rotated cookies | внутренний refresh flow |
| POST | `/auth/logout` | cookies + CSRF header → `204` | `signOut` |
| GET/POST | `/groups` | `{items:[group]}` / `{name,description,exchange_at,reveal_at}` → group | `api.listGroups`, `api.createGroup` |
| GET/PATCH | `/groups/{id}` | group / частичный group JSON | `api.getGroup`, `api.updateGroup` |
| GET | `/groups/{id}/members` | `{items:[{user_id,display_name,joined_at}]}` | `api.listMembers` |
| POST | `/groups/{id}/invite` | `{expires_at,max_uses}` → `{token,expires_at,max_uses}` | `api.createInvite` |
| POST | `/groups/{id}/join` | `{token}` → group | `api.joinGroup` |
| GET/POST | `/groups/{id}/wishlist` | `{items:[item]}` / item fields `kind,title,description,url,category,priority,size` | `api.getWishlist`, `api.addWishlistItem` |
| PATCH/DELETE | `/wishlist/{id}` | partial item / `204` | `api.updateWishlistItem`, `api.deleteWishlistItem` |
| GET/PUT | `/groups/{id}/exclusions` | `{receiver_user_ids:[uuid]}` | `api.getExclusions`, `api.setExclusions` |
| POST | `/groups/{id}/draw` | run draw → `{status,drawn_at}` | `api.runDraw` |
| GET | `/groups/{id}/draw/status` | `{status,drawn_at}` | `api.getDrawStatus` |
| GET | `/groups/{id}/draw/my-assignment` | `{group_id,receiver,wishlist}` | `api.getMyAssignment` |
| GET | `/conversations` | `{items:[{id,group_id}]}` | `api.listConversations` |
| GET/POST | `/conversations/{id}/messages` | GET query `limit` (1–100), optional `before` UUID; POST `{body}` | `api.getMessages`, `api.sendMessage` |
| GET | `/groups/{id}/gift/status` | `{status,received_status}`: свой подарок и подарок для текущего пользователя | `api.getGiftStatus` |
| POST | `/groups/{id}/gift/purchased`, `/gift/received` | no body → `{status}` | `api.markGiftPurchased`, `api.markGiftReceived` |
| GET | `/groups/{id}/progress` | owner-only `{member_count,purchased_count,received_count}` | `api.getGroupProgress` |
| GET | `/health`, `/health/ready` | `{status}` | `api.health` (`/health` API version) |

Ошибки backend имеют форму `{error:{code,message,details}}`; API-клиент преобразует их в `ApiError` и показывает локализованное сообщение. Отдельно распознаются HTTP 400/401/403/422/500, malformed response и сетевой сбой без HTTP-ответа. Для последнего браузер не может надёжно различить CORS-блокировку и недоступный сервер; в безопасный диагностический лог попадают только путь и тип ошибки. Поле `details` может быть пустым, поэтому клиент не зависит от конкретных полей в нём.

## Покрытие пользовательских сценариев

Режим `real` использует API для списка групп, создания и изменения группы, вступления по приглашению, состава группы, личного wishlist (создание/изменение/удаление), исключений, запуска жеребьёвки, собственного назначения и разрешённого wishlist получателя, анонимной переписки с REST polling, покупки/получения подарка и owner-only агрегированного прогресса. Чужой wishlist не ищется по `memberId`; он показывается только внутри разрешённого назначения.

## Функции без backend-контракта

Backend не предоставляет уведомления, изменение/удаление аккаунта, отмену группы, настройки языка, восстановление пароля, endpoint автоматического reveal или уведомления. В real режиме для этих функций показана причина недоступности; demo-модели не подставляются. PostgreSQL integration tests требуют локальный `SECRETLY_TEST_DATABASE_URL`; без него API tests создают отдельную временную SQLite БД.
