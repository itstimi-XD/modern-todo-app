# Todo App - Mobile (React Native)

트렌디한 Todo 앱의 모바일 버전입니다. 오프라인 모드, 푸시 알림, 애니메이션을 지원합니다.

## 설치 및 실행

### 1. 의존성 설치
```bash
cd mobile-app
npm install
```

### 2. 환경변수 설정
`.env` 파일을 생성하거나 `.env.example`을 복사하여 수정:
```bash
cp .env.example .env
```

`.env` 파일 수정:
```
API_BASE_URL=http://YOUR_IP:8080/api/todos
ENABLE_OFFLINE_MODE=true
ENABLE_PUSH_NOTIFICATIONS=true
```

### 3. 실행
```bash
# iOS 시뮬레이터
npm run ios

# Android 에뮬레이터
npm run android

# 웹 브라우저
npm run web
```

## 주요 기능

### ✅ 오프라인 모드
- 인터넷 연결이 없어도 앱 사용 가능
- 로컬 저장소(AsyncStorage)에 데이터 저장
- 연결 복구 시 자동 동기화
- 오프라인 상태 표시 배너

### ✅ 푸시 알림
- 할 일 추가 시 알림
- 할 일 완료 시 축하 알림
- 백그라운드 알림 지원
- 알림 권한 자동 요청

### ✅ 애니메이션
- 부드러운 페이드 인/아웃
- 리스트 아이템 슬라이드 애니메이션
- 숫자 카운터 애니메이션
- 인터랙티브 피드백

### ✅ 기타 기능
- 할 일 추가/수정/삭제
- 완료 상태 토글
- 필터링 (전체/진행중/완료)
- 실시간 통계 표시
- 다크 테마 UI
- Pull-to-refresh
- 문자 수 카운터

## 프로젝트 구조

```
mobile-app/
├── App.js                 # 메인 앱 컴포넌트
├── config/
│   └── env.js            # 환경변수 설정
├── services/
│   ├── apiService.js     # API 통신 서비스
│   ├── offlineStorage.js # 오프라인 저장소
│   └── notificationService.js # 푸시 알림 서비스
├── .env                  # 환경변수 파일
└── package.json          # 의존성 관리
```

## 오프라인 모드 동작 방식

1. **데이터 저장**: 모든 할 일은 AsyncStorage에 자동 저장됩니다
2. **오프라인 작업**: 인터넷이 없어도 할 일을 추가/수정/삭제할 수 있습니다
3. **동기화 대기**: 오프라인에서 수행한 작업은 `pending_actions`에 저장됩니다
4. **자동 동기화**: 인터넷 연결이 복구되면 자동으로 서버와 동기화됩니다
5. **상태 표시**: 오프라인 상태일 때 상단에 배너가 표시됩니다

## 푸시 알림 설정

### Expo Push Notification 사용

1. **Expo 계정 생성** (https://expo.dev)
2. **프로젝트 ID 설정**
   `notificationService.js`에서 `projectId`를 실제 Expo 프로젝트 ID로 변경

3. **토큰 확인**
   앱 실행 시 콘솔에 푸시 토큰이 출력됩니다

### 백엔드 연동

백엔드의 `/api/push/send` 엔드포인트를 사용하여 알림을 보낼 수 있습니다:

```json
POST /api/push/send
{
  "token": "ExponentPushToken[...]",
  "title": "알림 제목",
  "body": "알림 내용",
  "data": {
    "type": "todo_created"
  }
}
```

## 네트워크 설정

### 개발 환경
- iOS 시뮬레이터: `localhost` 사용 가능
- Android 에뮬레이터: `10.0.2.2` 사용
- 실제 기기: Mac의 로컬 IP 주소 사용 필요

### IP 주소 확인
```bash
# macOS
ifconfig | grep "inet " | grep -v 127.0.0.1

# Linux
hostname -I
```

## 문제 해결

### 오프라인 모드가 작동하지 않음
- `.env` 파일에서 `ENABLE_OFFLINE_MODE=true` 확인
- AsyncStorage 권한 확인

### 푸시 알림이 작동하지 않음
- 실제 기기에서 테스트 (시뮬레이터는 푸시 알림 미지원)
- 알림 권한이 허용되었는지 확인
- Expo 프로젝트 ID가 올바른지 확인

### API 연결 실패
- `API_BASE_URL`이 올바른지 확인
- 서버가 실행 중인지 확인
- 방화벽 설정 확인

## 요구사항

- Node.js 16+
- Expo CLI
- iOS 시뮬레이터 또는 Android 에뮬레이터 (또는 실제 기기)
- 백엔드 서버 실행 중
