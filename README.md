# ✨ Todo App

간단하고 트렌디한 Todo 관리 앱입니다. 웹과 모바일을 모두 지원합니다.

## 🚀 빠른 시작

### 백엔드 실행

1. **데이터베이스 시작**
   ```bash
   docker-compose up -d
   ```

2. **애플리케이션 실행**
   ```bash
   ./gradlew bootRun
   ```

3. **웹 브라우저에서 접속**
   ```
   http://localhost:8080
   ```

### 모바일 앱 실행

1. **모바일 앱 디렉토리로 이동**
   ```bash
   cd mobile-app
   npm install
   ```

2. **API 서버 주소 설정**
   `mobile-app/App.js` 파일에서 `API_BASE`를 실제 서버 주소로 변경:
   ```javascript
   const API_BASE = 'http://YOUR_IP:8080/api/todos';
   ```

3. **앱 실행**
   ```bash
   npm start
   # 또는
   npm run ios    # iOS
   npm run android # Android
   ```

## 📁 프로젝트 구조

```
.
├── src/
│   └── main/
│       ├── kotlin/          # 백엔드 코드
│       │   └── usa/allies/be/server/
│       │       └── domain/todo/
│       └── resources/
│           ├── static/      # 웹 프론트엔드
│           └── db/          # 데이터베이스 스키마
│               ├── schema.sql
│               └── migration/
├── mobile-app/              # React Native 모바일 앱
└── docker-compose.yml       # MySQL 컨테이너 설정
```

## 🗄️ 데이터베이스 스키마

데이터베이스 스키마는 `src/main/resources/db/schema.sql`에 정의되어 있습니다.

### 테이블 구조

```sql
CREATE TABLE todos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    content VARCHAR(500) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    INDEX idx_created_at (created_at DESC),
    INDEX idx_completed (completed)
);
```

## 🎨 기능

### 웹 버전
- ✅ 다크 테마 UI
- ✅ 실시간 통계
- ✅ 필터링 (전체/진행중/완료)
- ✅ 키보드 단축키 (Ctrl+K)
- ✅ 문자 수 카운터
- ✅ 애니메이션 효과
- ✅ 반응형 디자인

### 모바일 버전
- ✅ 네이티브 앱 경험
- ✅ Pull-to-refresh
- ✅ 다크 테마
- ✅ 통계 및 필터링
- ✅ iOS/Android 지원

## 🔧 기술 스택

### 백엔드
- Spring Boot 3.4.1
- Kotlin 2.1.0
- JPA/Hibernate
- MySQL 8.0

### 웹 프론트엔드
- Vanilla JavaScript
- CSS3 (Modern Design)
- HTML5

### 모바일 앱
- React Native
- Expo
- React Native Paper

## 📝 API 엔드포인트

### GET /api/todos
할 일 목록 조회

### POST /api/todos
새 할 일 생성
```json
{
  "content": "할 일 내용"
}
```

### PUT /api/todos/{id}
할 일 수정
```json
{
  "content": "수정된 내용",
  "completed": true
}
```

### DELETE /api/todos/{id}
할 일 삭제

## 🐛 문제 해결

### 데이터베이스 연결 오류
- `docker-compose up -d`로 MySQL이 실행 중인지 확인
- `application.yml`의 데이터베이스 설정 확인

### 모바일 앱에서 API 연결 실패
- `App.js`의 `API_BASE`가 올바른 서버 주소인지 확인
- 같은 네트워크에 있는지 확인 (에뮬레이터는 `localhost`, 실제 기기는 서버 IP 필요)

## 📄 라이선스

MIT
