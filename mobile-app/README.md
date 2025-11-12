# Todo App - Mobile (React Native)

트렌디한 Todo 앱의 모바일 버전입니다.

## 설치 및 실행

### 1. 의존성 설치
```bash
cd mobile-app
npm install
```

### 2. API 서버 설정
`App.js` 파일에서 `API_BASE` 변수를 실제 서버 주소로 변경하세요:
```javascript
const API_BASE = 'http://YOUR_SERVER_IP:8080/api/todos';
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

## 기능

- ✅ 할 일 추가/수정/삭제
- ✅ 완료 상태 토글
- ✅ 필터링 (전체/진행중/완료)
- ✅ 통계 표시
- ✅ 다크 테마 UI
- ✅ Pull-to-refresh
- ✅ 문자 수 카운터

## 요구사항

- Node.js 16+
- Expo CLI
- iOS 시뮬레이터 또는 Android 에뮬레이터 (또는 실제 기기)
