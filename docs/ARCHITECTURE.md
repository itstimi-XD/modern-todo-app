# 아키텍처 문서 (Architecture Documentation)

Todo App의 전체 아키텍처와 설계 원칙을 설명합니다.

## 목차

1. [시스템 개요](#시스템-개요)
2. [아키텍처 다이어그램](#아키텍처-다이어그램)
3. [백엔드 아키텍처](#백엔드-아키텍처)
4. [프론트엔드 아키텍처](#프론트엔드-아키텍처)
5. [데이터베이스 설계](#데이터베이스-설계)
6. [보안 아키텍처](#보안-아키텍처)
7. [배포 아키텍처](#배포-아키텍처)

---

## 시스템 개요

Todo App은 할 일 관리를 위한 풀스택 애플리케이션입니다.

### 주요 특징

- **멀티 플랫폼**: 웹, 모바일(React Native), iOS 네이티브 지원
- **오프라인 지원**: 모바일 앱에서 오프라인 모드 지원
- **실시간 알림**: 푸시 알림 기능
- **RESTful API**: 표준 REST API 제공

### 기술 스택

| 계층 | 기술 |
|------|------|
| 백엔드 | Spring Boot 3.4.1, Kotlin 2.1.0 |
| 데이터베이스 | MySQL 8.0 |
| 웹 프론트엔드 | HTML5, CSS3, Vanilla JavaScript |
| 모바일 앱 | React Native, Expo |
| iOS 네이티브 | Swift 5.0+, UIKit |

---

## 아키텍처 다이어그램

### 전체 시스템 아키텍처

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        RN[React Native App]
        IOS[iOS Native App]
    end
    
    subgraph "API Gateway"
        API[REST API<br/>Spring Boot]
    end
    
    subgraph "Business Layer"
        SERVICE[Todo Service]
        NOTIFICATION[Push Notification Service]
    end
    
    subgraph "Data Layer"
        REPO[Todo Repository]
        DB[(MySQL Database)]
    end
    
    subgraph "External Services"
        EXPO[Expo Push API]
    end
    
    WEB --> API
    RN --> API
    IOS --> API
    
    API --> SERVICE
    API --> NOTIFICATION
    
    SERVICE --> REPO
    REPO --> DB
    
    NOTIFICATION --> EXPO
```

### 데이터 흐름

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Service
    participant Repository
    participant Database
    
    Client->>API: HTTP Request
    API->>Service: Business Logic
    Service->>Repository: Data Access
    Repository->>Database: SQL Query
    Database-->>Repository: Result Set
    Repository-->>Service: Entity
    Service-->>API: DTO
    API-->>Client: JSON Response
```

---

## 백엔드 아키텍처

### 계층 구조

```
┌─────────────────────────────────────┐
│         Controller Layer             │
│  (REST API, Request/Response)        │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Service Layer                │
│  (Business Logic, Transactions)      │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Repository Layer            │
│  (Data Access, JPA)                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Database Layer               │
│  (MySQL)                             │
└─────────────────────────────────────┘
```

### 주요 컴포넌트

#### 1. Controller Layer

**책임**:
- HTTP 요청/응답 처리
- 요청 검증
- 예외 처리

**구현**:
- `TodoController`: Todo CRUD 엔드포인트
- `PushNotificationController`: 푸시 알림 엔드포인트
- `HealthController`: 헬스체크 엔드포인트

#### 2. Service Layer

**책임**:
- 비즈니스 로직 구현
- 트랜잭션 관리
- 도메인 규칙 적용

**구현**:
- `TodoService`: Todo 비즈니스 로직
- `PushNotificationService`: 푸시 알림 전송

#### 3. Repository Layer

**책임**:
- 데이터 접근 추상화
- JPA 쿼리 실행

**구현**:
- `TodoRepository`: Todo 데이터 접근

### 설계 원칙

1. **단일 책임 원칙 (SRP)**: 각 클래스는 하나의 책임만 가짐
2. **의존성 역전 원칙 (DIP)**: 인터페이스에 의존
3. **계층 분리**: Controller → Service → Repository
4. **DTO 패턴**: 엔티티와 DTO 분리

---

## 프론트엔드 아키텍처

### 웹 프론트엔드

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│  (HTML, CSS, UI Components)         │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Application Layer           │
│  (JavaScript, State Management)     │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         API Layer                   │
│  (Fetch API, HTTP Client)           │
└─────────────────────────────────────┘
```

### React Native 모바일 앱

```
┌─────────────────────────────────────┐
│         UI Components               │
│  (React Native Paper, Custom)      │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         State Management            │
│  (React Hooks, Local State)         │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Service Layer               │
│  (API Service, Offline Storage)    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Storage Layer               │
│  (AsyncStorage, Network)            │
└─────────────────────────────────────┘
```

### 주요 기능 모듈

1. **API Service**: 서버 통신
2. **Offline Storage**: 로컬 데이터 저장
3. **Notification Service**: 푸시 알림 관리
4. **Network Monitor**: 네트워크 상태 감지

---

## 데이터베이스 설계

### ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    TODOS {
        bigint id PK
        varchar content
        boolean completed
        datetime created_at
        datetime updated_at
    }
```

### 테이블 스키마

#### todos 테이블

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 할 일 ID |
| content | VARCHAR(500) | NOT NULL | 할 일 내용 |
| completed | BOOLEAN | NOT NULL, DEFAULT FALSE | 완료 여부 |
| created_at | DATETIME(6) | NOT NULL | 생성 시간 |
| updated_at | DATETIME(6) | NOT NULL | 수정 시간 |

### 인덱스

- `idx_created_at`: `created_at DESC` - 최신순 조회 최적화
- `idx_completed`: `completed` - 완료 여부 필터링 최적화

### 데이터 무결성

- **NOT NULL 제약**: 필수 필드 보장
- **길이 제한**: content 최대 500자
- **기본값**: completed 기본값 FALSE

---

## 보안 아키텍처

### 보안 계층

```
┌─────────────────────────────────────┐
│         Network Layer               │
│  (HTTPS, TLS/SSL)                   │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Application Layer           │
│  (CORS, Input Validation)          │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│         Data Layer                  │
│  (SQL Injection Prevention)         │
└─────────────────────────────────────┘
```

### 보안 조치

1. **입력 검증**
   - @Valid 어노테이션
   - 길이 제한
   - 특수 문자 필터링

2. **SQL Injection 방지**
   - JPA 사용 (파라미터화된 쿼리)
   - PreparedStatement 사용

3. **CORS 설정**
   - 허용된 Origin만 접근
   - Credentials 제어

4. **에러 처리**
   - 민감 정보 노출 방지
   - 일반적인 에러 메시지

---

## 배포 아키텍처

### 프로덕션 환경

```mermaid
graph TB
    subgraph "CDN"
        CDN[CloudFront/Cloudflare]
    end
    
    subgraph "Load Balancer"
        LB[Application Load Balancer]
    end
    
    subgraph "Application Servers"
        APP1[Backend Server 1]
        APP2[Backend Server 2]
    end
    
    subgraph "Database"
        DB[(MySQL Primary)]
        REPLICA[(MySQL Replica)]
    end
    
    subgraph "Cache"
        REDIS[(Redis)]
    end
    
    CDN --> LB
    LB --> APP1
    LB --> APP2
    APP1 --> DB
    APP2 --> DB
    APP1 --> REDIS
    APP2 --> REDIS
    DB --> REPLICA
```

### 확장성 고려사항

1. **수평 확장**: 여러 애플리케이션 서버
2. **데이터베이스 복제**: 읽기 전용 복제본
3. **캐싱**: Redis를 통한 캐시 계층
4. **CDN**: 정적 파일 배포

---

## 성능 최적화

### 백엔드 최적화

1. **데이터베이스**
   - 인덱스 최적화
   - 쿼리 최적화
   - Connection Pooling

2. **애플리케이션**
   - 트랜잭션 최적화
   - 지연 로딩 (LAZY)
   - 배치 처리

### 프론트엔드 최적화

1. **웹**
   - 정적 파일 캐싱
   - 이미지 최적화
   - 코드 분할

2. **모바일**
   - 오프라인 캐싱
   - 이미지 지연 로딩
   - 리스트 가상화

---

## 모니터링 및 로깅

### 로깅 전략

1. **로그 레벨**
   - ERROR: 심각한 오류
   - WARN: 경고
   - INFO: 일반 정보
   - DEBUG: 디버깅 정보

2. **로그 수집**
   - 파일 로그
   - 중앙 집중식 로그 수집 (ELK Stack)

### 모니터링

1. **애플리케이션 모니터링**
   - Spring Boot Actuator
   - 메트릭 수집

2. **인프라 모니터링**
   - CPU, Memory 사용량
   - 네트워크 트래픽
   - 데이터베이스 성능

---

## 향후 개선 사항

1. **인증/인가**
   - JWT 기반 인증
   - OAuth 2.0 지원

2. **캐싱**
   - Redis 캐싱
   - 응답 캐싱

3. **메시징**
   - 비동기 메시지 큐
   - 이벤트 기반 아키텍처

4. **마이크로서비스**
   - 서비스 분리
   - API Gateway

---

## 참고 자료

- [Spring Boot 공식 문서](https://spring.io/projects/spring-boot)
- [React Native 문서](https://reactnative.dev/)
- [RESTful API 설계 가이드](https://restfulapi.net/)
