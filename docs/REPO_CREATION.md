# 새 레포지토리 생성 가이드

현재 브랜치를 새로운 독립적인 레포지토리로 만드는 방법입니다.

## 추천 레포지토리 이름

프로젝트의 특성을 고려한 이름 제안:

1. **`modern-todo-app`** ⭐ (추천)
   - 현대적인 Todo 앱임을 강조
   - 멀티 플랫폼 지원

2. **`todo-app-fullstack`**
   - 풀스택 앱임을 명시

3. **`todo-app-multi-platform`**
   - 멀티 플랫폼 지원 강조

4. **`trendy-todo-app`**
   - 트렌디한 디자인 강조

5. **`todo-app-complete`**
   - 완전한 기능 세트 강조

## 방법 1: 자동 스크립트 사용 (권장)

### 전제 조건
- GitHub CLI 설치 (`gh`)
- GitHub에 로그인

### 실행

```bash
# 스크립트에 실행 권한 부여
chmod +x scripts/create-new-repo.sh

# 기본 이름으로 실행 (modern-todo-app)
./scripts/create-new-repo.sh

# 또는 커스텀 이름 지정
./scripts/create-new-repo.sh my-todo-app
```

### GitHub CLI 설치

**macOS:**
```bash
brew install gh
gh auth login
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt install gh
gh auth login

# 또는 공식 설치 스크립트
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh
```

**Windows:**
- https://cli.github.com/ 에서 다운로드

## 방법 2: 수동 생성

### 1단계: GitHub에서 레포지토리 생성

1. https://github.com/new 접속
2. 레포지토리 이름 입력 (예: `modern-todo-app`)
3. 설명 입력:
   ```
   ✨ Modern Todo App - 웹, 모바일(React Native), iOS 네이티브를 지원하는 풀스택 Todo 관리 앱
   ```
4. Public 또는 Private 선택
5. **README, .gitignore, 라이선스 추가하지 않기** (이미 있음)
6. "Create repository" 클릭

### 2단계: 현재 브랜치를 새 레포로 푸시

```bash
# 현재 브랜치 확인
git branch --show-current

# 새 원격 레포지토리 추가
git remote add new-origin https://github.com/itstimi-XD/[레포지토리-이름].git

# 현재 브랜치 푸시
git push -u new-origin [현재-브랜치-이름]

# 예시:
# git remote add new-origin https://github.com/itstimi-XD/modern-todo-app.git
# git push -u new-origin cursor/continuous-trendy-app-improvement-b465
```

### 3단계: 브랜치 이름 변경 (선택사항)

main 브랜치로 변경하려면:

```bash
# 브랜치 이름 변경
git branch -m main

# main 브랜치 푸시
git push -u new-origin main

# 기존 브랜치 삭제 (원격)
git push new-origin --delete [기존-브랜치-이름]
```

### 4단계: 기본 브랜치 설정

GitHub 웹사이트에서:
1. Settings > Branches
2. Default branch를 `main`으로 변경
3. 기존 브랜치 삭제 (선택사항)

## 방법 3: 완전히 새로운 레포로 시작

기존 히스토리를 제거하고 새로 시작하려면:

```bash
# 새 레포지토리 생성 (GitHub 웹사이트에서)

# 현재 디렉토리에서 .git 제거
rm -rf .git

# 새 Git 저장소 초기화
git init

# 모든 파일 추가
git add .

# 첫 커밋
git commit -m "Initial commit: Modern Todo App"

# 원격 레포지토리 추가
git remote add origin https://github.com/itstimi-XD/[레포지토리-이름].git

# main 브랜치로 푸시
git branch -M main
git push -u origin main
```

## 레포지토리 설정 확인

### README 업데이트

새 레포지토리 이름에 맞게 README.md의 프로젝트 이름을 업데이트하세요.

### 레포지토리 설명

GitHub 레포지토리 설정에서 다음 설명을 추가하세요:

```
✨ Modern Todo App - 웹, 모바일(React Native), iOS 네이티브를 지원하는 풀스택 Todo 관리 앱

기능:
- ✅ 웹, 모바일, iOS 네이티브 지원
- ✅ 오프라인 모드
- ✅ 푸시 알림
- ✅ 실시간 동기화
- ✅ 트렌디한 UI/UX

기술 스택:
- Backend: Spring Boot, Kotlin
- Frontend: React Native, Expo
- iOS: Swift, UIKit
- Database: MySQL
```

### Topics 추가

GitHub 레포지토리에서 다음 Topics를 추가하세요:
- `todo-app`
- `spring-boot`
- `kotlin`
- `react-native`
- `expo`
- `ios`
- `swift`
- `fullstack`
- `mobile-app`

## 기존 레포와의 연결 유지

기존 레포지토리와의 연결을 유지하면서 새 레포를 추가하려면:

```bash
# 기존 origin 유지
# 새 원격만 추가
git remote add new-origin https://github.com/itstimi-XD/[새-레포-이름].git

# 특정 브랜치만 새 레포로 푸시
git push new-origin [브랜치-이름]
```

## 문제 해결

### 권한 오류

```bash
# GitHub Personal Access Token 사용
git remote set-url new-origin https://[토큰]@github.com/itstimi-XD/[레포-이름].git
```

### 브랜치 충돌

```bash
# 강제 푸시 (주의!)
git push -u new-origin [브랜치-이름] --force
```

### 원격 레포지토리 확인

```bash
# 모든 원격 레포지토리 확인
git remote -v

# 특정 원격 삭제
git remote remove new-origin
```

## 다음 단계

1. ✅ 새 레포지토리 생성 완료
2. 📝 README 업데이트
3. 🏷️ Topics 추가
4. 📋 Issues 템플릿 생성 (선택사항)
5. 🔄 GitHub Actions 활성화 확인
6. 📦 Releases 생성 (선택사항)

## 참고

- [GitHub 레포지토리 생성 가이드](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)
- [GitHub CLI 문서](https://cli.github.com/manual/)
