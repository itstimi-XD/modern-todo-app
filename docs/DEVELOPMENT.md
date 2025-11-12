# 개발 가이드 (Development Guide)

Todo App 개발을 위한 가이드입니다.

## 목차

1. [개발 환경 설정](#개발-환경-설정)
2. [프로젝트 구조](#프로젝트-구조)
3. [코딩 컨벤션](#코딩-컨벤션)
4. [개발 워크플로우](#개발-워크플로우)
5. [테스트](#테스트)
6. [디버깅](#디버깅)

---

## 개발 환경 설정

### 필수 요구사항

- **Java**: 17 이상
- **Kotlin**: 2.1.0
- **Node.js**: 16 이상 (모바일 앱 개발 시)
- **MySQL**: 8.0 이상
- **Docker**: 최신 버전 (선택사항)

### IDE 설정

#### IntelliJ IDEA

1. **플러그인 설치**
   - Kotlin
   - Spring Boot
   - Lombok (사용 시)

2. **코드 스타일**
   - File > Settings > Editor > Code Style > Kotlin
   - 프로젝트의 `.editorconfig` 사용

#### VS Code

1. **확장 프로그램 설치**
   - Kotlin Language
   - Spring Boot Extension Pack
   - Java Extension Pack

### 로컬 개발 환경 설정

1. **MySQL 실행**
   ```bash
   docker-compose up -d
   ```

2. **애플리케이션 실행**
   ```bash
   ./gradlew bootRun
   ```

3. **웹 브라우저 접속**
   ```
   http://localhost:8080
   ```

---

## 프로젝트 구조

```
.
├── src/
│   ├── main/
│   │   ├── kotlin/
│   │   │   └── usa/allies/be/server/
│   │   │       ├── config/          # 설정 클래스
│   │   │       ├── domain/          # 도메인별 패키지
│   │   │       │   └── todo/
│   │   │       │       ├── dto/     # 데이터 전송 객체
│   │   │       │       ├── exception/ # 예외 클래스
│   │   │       │       ├── Todo.kt
│   │   │       │       ├── TodoController.kt
│   │   │       │       ├── TodoService.kt
│   │   │       │       └── TodoRepository.kt
│   │   │       └── ServerApplication.kt
│   │   └── resources/
│   │       ├── application.yml      # 설정 파일
│   │       ├── static/              # 정적 파일
│   │       └── db/                 # 데이터베이스 스키마
│   └── test/                       # 테스트 코드
├── mobile-app/                     # React Native 앱
├── ios-app/                        # iOS 네이티브 앱
└── docs/                          # 문서
```

---

## 코딩 컨벤션

### Kotlin 코딩 스타일

1. **네이밍**
   - 클래스: PascalCase (`TodoService`)
   - 함수/변수: camelCase (`getAllTodos`)
   - 상수: UPPER_SNAKE_CASE (`MAX_CONTENT_LENGTH`)

2. **패키지 구조**
   - 도메인별 패키지 분리
   - 계층별 패키지 분리 (controller, service, repository)

3. **코드 스타일**
   - 들여쓰기: 4칸 (탭)
   - 최대 라인 길이: 120자
   - 함수는 한 가지 일만 수행

### 예제 코드

```kotlin
@Service
@Transactional(readOnly = true)
class TodoService(
    private val todoRepository: TodoRepository
) {
    private val logger = LoggerFactory.getLogger(javaClass)

    fun getAllTodos(): List<TodoResponse> {
        logger.debug("Fetching all todos")
        return todoRepository.findAllByOrderByCreatedAtDesc()
            .map { TodoResponse.from(it) }
    }
}
```

### JavaScript 코딩 스타일

1. **네이밍**
   - 변수/함수: camelCase (`loadTodos`)
   - 상수: UPPER_SNAKE_CASE (`API_BASE`)
   - 컴포넌트: PascalCase (`TodoItem`)

2. **코드 스타일**
   - 들여쓰기: 2칸
   - 세미콜론 사용
   - const/let 사용 (var 금지)

---

## 개발 워크플로우

### Git 브랜치 전략

```
main          # 프로덕션 브랜치
├── develop   # 개발 브랜치
    ├── feature/todo-filter    # 기능 브랜치
    ├── bugfix/fix-validation   # 버그 수정 브랜치
    └── hotfix/critical-bug     # 긴급 수정 브랜치
```

### 커밋 메시지 규칙

```
<type>(<scope>): <subject>

<body>

<footer>
```

**타입**:
- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서 수정
- `style`: 코드 스타일 변경
- `refactor`: 리팩토링
- `test`: 테스트 추가/수정
- `chore`: 빌드 설정 등

**예제**:
```
feat(todo): add filter functionality

Add filter by completion status (all, pending, completed)

Closes #123
```

### Pull Request 프로세스

1. **브랜치 생성**
   ```bash
   git checkout -b feature/new-feature
   ```

2. **변경사항 커밋**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

3. **Push 및 PR 생성**
   ```bash
   git push origin feature/new-feature
   ```

4. **코드 리뷰**
   - 최소 1명의 승인 필요
   - CI 통과 필수

5. **머지**
   - Squash and merge 권장

---

## 테스트

### 단위 테스트

**위치**: `src/test/kotlin/`

**예제**:
```kotlin
@SpringBootTest
@Transactional
class TodoServiceTest {
    
    @Autowired
    lateinit var todoService: TodoService
    
    @Test
    fun `should create todo successfully`() {
        val content = "Test todo"
        val todo = todoService.createTodo(content)
        
        assertThat(todo.content).isEqualTo(content)
        assertThat(todo.completed).isFalse()
    }
}
```

### 통합 테스트

**Testcontainers 사용**:
```kotlin
@SpringBootTest
@Testcontainers
class TodoControllerIntegrationTest {
    
    companion object {
        @Container
        val mysql = MySQLContainer<Nothing>("mysql:8.0")
            .apply {
                withDatabaseName("test")
                withUsername("test")
                withPassword("test")
            }
    }
}
```

### 테스트 실행

```bash
# 모든 테스트 실행
./gradlew test

# 특정 테스트 실행
./gradlew test --tests TodoServiceTest

# 커버리지 확인
./gradlew test jacocoTestReport
```

---

## 디버깅

### 로깅

**로깅 레벨 설정** (`application.yml`):
```yaml
logging:
  level:
    usa.allies.be.server: DEBUG
    org.springframework.web: DEBUG
```

**로깅 사용**:
```kotlin
private val logger = LoggerFactory.getLogger(javaClass)

logger.debug("Debug message")
logger.info("Info message")
logger.warn("Warning message")
logger.error("Error message", exception)
```

### 디버깅 팁

1. **브레이크포인트 설정**
   - IntelliJ IDEA에서 라인 번호 클릭

2. **변수 확인**
   - Variables 창에서 확인
   - Evaluate Expression 사용

3. **HTTP 요청 디버깅**
   - Postman 사용
   - 브라우저 개발자 도구 사용

---

## 성능 최적화

### 데이터베이스 쿼리 최적화

1. **인덱스 활용**
   ```kotlin
   @Entity
   @Table(name = "todos", indexes = [
       Index(name = "idx_created_at", columnList = "created_at")
   ])
   class Todo { ... }
   ```

2. **N+1 문제 방지**
   ```kotlin
   @Query("SELECT t FROM Todo t JOIN FETCH t.category")
   fun findAllWithCategory(): List<Todo>
   ```

### 캐싱

```kotlin
@Cacheable("todos")
fun getAllTodos(): List<TodoResponse> {
    // ...
}
```

---

## 문제 해결

### 일반적인 문제

1. **포트 충돌**
   ```bash
   # 포트 사용 확인
   lsof -i :8080
   
   # 프로세스 종료
   kill -9 PID
   ```

2. **데이터베이스 연결 실패**
   - MySQL 실행 확인
   - 연결 정보 확인
   - 방화벽 설정 확인

3. **의존성 문제**
   ```bash
   ./gradlew clean build --refresh-dependencies
   ```

---

## 추가 리소스

- [Kotlin 공식 문서](https://kotlinlang.org/docs/home.html)
- [Spring Boot 가이드](https://spring.io/guides)
- [Git 가이드](https://git-scm.com/doc)
