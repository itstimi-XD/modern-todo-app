# API 문서 (API Documentation)

Todo App의 RESTful API 문서입니다.

## Base URL

```
http://localhost:8080/api
```

프로덕션 환경에서는 실제 도메인으로 변경됩니다.

## 인증

현재 버전에서는 인증이 필요하지 않습니다. 향후 버전에서 추가될 예정입니다.

## 공통 응답 형식

### 성공 응답

```json
{
  "id": 1,
  "content": "할 일 내용",
  "completed": false,
  "createdAt": "2024-01-01T00:00:00",
  "updatedAt": "2024-01-01T00:00:00"
}
```

### 에러 응답

```json
{
  "code": "ERROR_CODE",
  "message": "에러 메시지",
  "timestamp": "2024-01-01T00:00:00",
  "errors": {
    "field": "필드별 에러 메시지"
  }
}
```

## 엔드포인트

### 1. 할 일 목록 조회

**GET** `/todos`

모든 할 일을 생성일 기준 내림차순으로 조회합니다.

#### 요청

```http
GET /api/todos HTTP/1.1
Host: localhost:8080
```

#### 응답

**200 OK**

```json
[
  {
    "id": 1,
    "content": "할 일 1",
    "completed": false,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00"
  },
  {
    "id": 2,
    "content": "할 일 2",
    "completed": true,
    "createdAt": "2024-01-01T09:00:00",
    "updatedAt": "2024-01-01T09:30:00"
  }
]
```

---

### 2. 할 일 생성

**POST** `/todos`

새로운 할 일을 생성합니다.

#### 요청

```http
POST /api/todos HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "content": "새로운 할 일"
}
```

#### 요청 본문

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| content | String | Yes | 할 일 내용 (최대 500자) |

#### 응답

**201 Created**

```json
{
  "id": 3,
  "content": "새로운 할 일",
  "completed": false,
  "createdAt": "2024-01-01T11:00:00",
  "updatedAt": "2024-01-01T11:00:00"
}
```

#### 에러 응답

**400 Bad Request** - 검증 실패

```json
{
  "code": "VALIDATION_ERROR",
  "message": "할 일 내용은 필수입니다",
  "timestamp": "2024-01-01T11:00:00",
  "errors": {
    "content": "할 일 내용은 필수입니다"
  }
}
```

---

### 3. 할 일 수정

**PUT** `/todos/{id}`

기존 할 일을 수정합니다.

#### 요청

```http
PUT /api/todos/1 HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "content": "수정된 할 일",
  "completed": true
}
```

#### 경로 파라미터

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| id | Long | 할 일 ID |

#### 요청 본문

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| content | String | No | 할 일 내용 (최대 500자) |
| completed | Boolean | No | 완료 여부 |

#### 응답

**200 OK**

```json
{
  "id": 1,
  "content": "수정된 할 일",
  "completed": true,
  "createdAt": "2024-01-01T10:00:00",
  "updatedAt": "2024-01-01T11:30:00"
}
```

#### 에러 응답

**404 Not Found** - 할 일을 찾을 수 없음

```json
{
  "code": "NOT_FOUND",
  "message": "Todo not found with id: 999",
  "timestamp": "2024-01-01T11:30:00"
}
```

---

### 4. 할 일 삭제

**DELETE** `/todos/{id}`

할 일을 삭제합니다.

#### 요청

```http
DELETE /api/todos/1 HTTP/1.1
Host: localhost:8080
```

#### 경로 파라미터

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| id | Long | 할 일 ID |

#### 응답

**204 No Content**

응답 본문 없음

#### 에러 응답

**404 Not Found** - 할 일을 찾을 수 없음

```json
{
  "code": "NOT_FOUND",
  "message": "Todo not found with id: 999",
  "timestamp": "2024-01-01T11:30:00"
}
```

---

### 5. 헬스체크

**GET** `/health`

애플리케이션의 상태를 확인합니다.

#### 요청

```http
GET /api/health HTTP/1.1
Host: localhost:8080
```

#### 응답

**200 OK**

```json
{
  "status": "UP",
  "timestamp": "2024-01-01T12:00:00"
}
```

---

### 6. 푸시 알림 전송

**POST** `/push/send`

푸시 알림을 전송합니다.

#### 요청

```http
POST /api/push/send HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "token": "ExponentPushToken[...]",
  "title": "알림 제목",
  "body": "알림 내용",
  "data": {
    "type": "todo_created"
  }
}
```

#### 요청 본문

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| token | String | Yes | Expo Push Token |
| title | String | Yes | 알림 제목 |
| body | String | Yes | 알림 내용 |
| data | Object | No | 추가 데이터 |

#### 응답

**200 OK**

```json
{
  "status": "sent"
}
```

---

## 에러 코드

| 코드 | HTTP 상태 | 설명 |
|------|-----------|------|
| NOT_FOUND | 404 | 리소스를 찾을 수 없음 |
| BAD_REQUEST | 400 | 잘못된 요청 |
| VALIDATION_ERROR | 400 | 검증 실패 |
| INTERNAL_ERROR | 500 | 서버 내부 오류 |

---

## Rate Limiting

현재 버전에서는 Rate Limiting이 적용되지 않습니다. 프로덕션 환경에서는 다음을 권장합니다:

- IP 기반 Rate Limiting
- 사용자별 Rate Limiting
- 엔드포인트별 제한

---

## 예제 코드

### cURL

```bash
# 할 일 목록 조회
curl http://localhost:8080/api/todos

# 할 일 생성
curl -X POST http://localhost:8080/api/todos \
  -H "Content-Type: application/json" \
  -d '{"content": "새로운 할 일"}'

# 할 일 수정
curl -X PUT http://localhost:8080/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# 할 일 삭제
curl -X DELETE http://localhost:8080/api/todos/1
```

### JavaScript (Fetch API)

```javascript
// 할 일 목록 조회
const todos = await fetch('http://localhost:8080/api/todos')
  .then(res => res.json());

// 할 일 생성
const newTodo = await fetch('http://localhost:8080/api/todos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ content: '새로운 할 일' })
}).then(res => res.json());

// 할 일 수정
const updatedTodo = await fetch('http://localhost:8080/api/todos/1', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ completed: true })
}).then(res => res.json());

// 할 일 삭제
await fetch('http://localhost:8080/api/todos/1', {
  method: 'DELETE'
});
```

### Kotlin (Ktor Client)

```kotlin
val client = HttpClient(CIO)

// 할 일 목록 조회
val todos = client.get("http://localhost:8080/api/todos")
  .body<List<TodoResponse>>()

// 할 일 생성
val newTodo = client.post("http://localhost:8080/api/todos") {
  contentType(ContentType.Application.Json)
  setBody(TodoRequest("새로운 할 일"))
}.body<TodoResponse>()

// 할 일 수정
val updatedTodo = client.put("http://localhost:8080/api/todos/1") {
  contentType(ContentType.Application.Json)
  setBody(TodoUpdateRequest(completed = true))
}.body<TodoResponse>()

// 할 일 삭제
client.delete("http://localhost:8080/api/todos/1")
```

---

## 버전 관리

현재 API 버전: **v1**

API 버전 관리는 URL 경로에 포함되지 않습니다. 향후 버전 변경 시 `/api/v2/` 형식으로 관리할 수 있습니다.

---

## 변경 이력

### v1.0.0 (2024-01-01)
- 초기 API 릴리스
- CRUD 기능 구현
- 푸시 알림 API 추가
- 헬스체크 엔드포인트 추가
