# ✨ Modern Todo App

간단하고 트렌디한 Todo 관리 앱입니다. **웹, 모바일(React Native), iOS 네이티브**를 모두 지원하는 풀스택 애플리케이션입니다.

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

### React Native 모바일 앱 실행

1. **모바일 앱 디렉토리로 이동**
   ```bash
   cd mobile-app
   npm install
   ```

2. **환경변수 설정**
   ```bash
   cp .env.example .env
   # .env 파일에서 API_BASE_URL 수정
   ```

3. **앱 실행**
   ```bash
   npm start
   # 또는
   npm run ios    # iOS
   npm run android # Android
   ```

### iOS 네이티브 앱 실행

1. **Xcode에서 프로젝트 열기**
   ```bash
   cd ios-app/TodoApp
   open TodoApp.xcodeproj
   ```

2. **API 서버 주소 설정**
   `TodoListViewController.swift`에서 `apiBaseUrl` 수정

3. **빌드 및 실행**
   Xcode에서 Cmd + R

## 📁 프로젝트 구조

```
.
├── src/
│   └── main/
│       ├── kotlin/          # 백엔드 코드
│       │   └── usa/allies/be/server/
│       │       └── domain/todo/
│       │           ├── Todo.kt
│       │           ├── TodoController.kt
│       │           ├── TodoService.kt
│       │           ├── PushNotificationService.kt
│       │           └── ...
│       └── resources/
│           ├── static/      # 웹 프론트엔드
│           └── db/          # 데이터베이스 스키마
├── mobile-app/              # React Native 모바일 앱
│   ├── App.js
│   ├── config/
│   │   └── env.js
│   └── services/
│       ├── apiService.js
│       ├── offlineStorage.js
│       └── notificationService.js
├── ios-app/                 # iOS 네이티브 앱
│   └── TodoApp/
│       └── TodoApp/
│           ├── AppDelegate.swift
│           ├── TodoListViewController.swift
│           └── ...
└── docker-compose.yml       # MySQL 컨테이너 설정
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

### React Native 모바일 앱
- ✅ 네이티브 앱 경험
- ✅ **오프라인 모드 지원** (AsyncStorage)
- ✅ **푸시 알림** (Expo Notifications)
- ✅ Pull-to-refresh
- ✅ 부드러운 애니메이션
- ✅ 다크 테마
- ✅ 통계 및 필터링
- ✅ iOS/Android 지원

### iOS 네이티브 앱
- ✅ 순수 Swift로 작성
- ✅ 네이티브 iOS UI
- ✅ 푸시 알림 지원
- ✅ 다크 테마
- ✅ 통계 및 필터링

## 🔧 기술 스택

### 백엔드
- Spring Boot 3.4.1
- Kotlin 2.1.0
- JPA/Hibernate
- MySQL 8.0
- Expo Push Notifications API

### 웹 프론트엔드
- Vanilla JavaScript
- CSS3 (Modern Design)
- HTML5

### React Native 모바일 앱
- React Native
- Expo
- React Native Paper
- AsyncStorage (오프라인)
- Expo Notifications (푸시 알림)
- NetInfo (네트워크 상태)

### iOS 네이티브 앱
- Swift 5.0+
- UIKit
- URLSession
- UserNotifications

## 📝 API 엔드포인트

### Todo API

#### GET /api/todos
할 일 목록 조회

#### POST /api/todos
새 할 일 생성
```json
{
  "content": "할 일 내용"
}
```

#### PUT /api/todos/{id}
할 일 수정
```json
{
  "content": "수정된 내용",
  "completed": true
}
```

#### DELETE /api/todos/{id}
할 일 삭제

### Push Notification API

#### POST /api/push/send
푸시 알림 전송
```json
{
  "token": "ExponentPushToken[...]",
  "title": "알림 제목",
  "body": "알림 내용",
  "data": {
    "type": "todo_created"
  }
}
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

## 🌟 주요 기능 상세

### 오프라인 모드 (React Native)
- 인터넷 연결 없이도 앱 사용 가능
- 로컬 저장소에 자동 저장
- 연결 복구 시 자동 동기화
- 오프라인 상태 배너 표시

### 푸시 알림
- 할 일 추가 시 알림
- 할 일 완료 시 축하 알림
- 백그라운드 알림 지원
- Expo Push Notification 사용

### 애니메이션
- 페이드 인/아웃
- 리스트 아이템 슬라이드
- 인터랙티브 피드백
- 부드러운 전환 효과

## 🐛 문제 해결

### 데이터베이스 연결 오류
- `docker-compose up -d`로 MySQL이 실행 중인지 확인
- `application.yml`의 데이터베이스 설정 확인

### 모바일 앱에서 API 연결 실패
- `.env` 파일의 `API_BASE_URL` 확인
- 같은 네트워크에 있는지 확인
- iOS 시뮬레이터: `localhost` 사용 가능
- Android 에뮬레이터: `10.0.2.2` 사용
- 실제 기기: 서버의 로컬 IP 주소 사용

### 푸시 알림이 작동하지 않음
- 실제 기기에서 테스트 (시뮬레이터 미지원)
- 알림 권한 확인
- Expo 프로젝트 ID 확인

### iOS 앱 빌드 오류
- Xcode 버전 확인 (14.0+)
- Bundle Identifier 고유성 확인
- Info.plist 설정 확인

## 📄 라이선스

MIT
