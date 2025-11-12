# Todo App - iOS Native

네이티브 Swift로 작성된 iOS Todo 앱입니다.

## 요구사항

- Xcode 14.0 이상
- iOS 15.0 이상
- Swift 5.0 이상

## 설정

1. **Xcode에서 프로젝트 열기**
   ```bash
   cd ios-app/TodoApp
   open TodoApp.xcodeproj
   ```

2. **API 서버 주소 설정**
   `TodoListViewController.swift` 파일에서 `apiBaseUrl`을 실제 서버 주소로 변경:
   ```swift
   private let apiBaseUrl = "http://YOUR_IP:8080/api/todos"
   ```

3. **번들 ID 설정**
   Xcode에서 프로젝트 설정 > General > Bundle Identifier를 고유한 값으로 변경

4. **빌드 및 실행**
   - 시뮬레이터 또는 실제 기기 선택
   - Cmd + R로 빌드 및 실행

## 기능

- ✅ 할 일 추가/수정/삭제
- ✅ 완료 상태 토글
- ✅ 필터링 (전체/진행중/완료)
- ✅ 통계 표시
- ✅ 다크 테마 UI
- ✅ 푸시 알림 지원
- ✅ 네이티브 iOS 경험

## 네트워크 설정

실제 기기에서 테스트할 경우:
1. Mac과 iPhone이 같은 Wi-Fi 네트워크에 연결되어 있어야 합니다
2. Mac의 로컬 IP 주소를 사용하세요 (시스템 설정 > 네트워크에서 확인)
3. iOS 시뮬레이터는 `localhost`를 사용할 수 있습니다

## 알림 설정

앱이 푸시 알림을 받으려면:
1. Info.plist에 알림 권한 설명이 포함되어 있습니다
2. 앱 실행 시 자동으로 알림 권한을 요청합니다
3. 설정 > 알림에서 앱 알림을 활성화할 수 있습니다
