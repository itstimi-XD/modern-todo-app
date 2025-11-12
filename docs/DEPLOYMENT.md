# 배포 가이드 (Deployment Guide)

이 문서는 Todo App의 각 플랫폼별 배포 방법을 설명합니다.

## 목차

1. [백엔드 배포](#백엔드-배포)
2. [웹 프론트엔드 배포](#웹-프론트엔드-배포)
3. [React Native 모바일 앱 배포](#react-native-모바일-앱-배포)
4. [iOS 네이티브 앱 배포](#ios-네이티브-앱-배포)

---

## 백엔드 배포

### 1. Docker를 사용한 배포 (권장)

#### Dockerfile 생성

```dockerfile
FROM openjdk:17-jdk-slim

WORKDIR /app

COPY build/libs/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

#### 배포 스크립트

```bash
#!/bin/bash
# deploy-backend.sh

# 빌드
./gradlew clean build -x test

# Docker 이미지 빌드
docker build -t todo-app-backend:latest .

# Docker Compose로 실행
docker-compose -f docker-compose.prod.yml up -d
```

#### docker-compose.prod.yml

```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
      - MYSQL_DATABASE=template
      - MYSQL_USER=${MYSQL_USER}
      - MYSQL_PASSWORD=${MYSQL_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    image: todo-app-backend:latest
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DATABASE_URL=jdbc:mysql://mysql:3306/template
      - DATABASE_USERNAME=${MYSQL_USER}
      - DATABASE_PASSWORD=${MYSQL_PASSWORD}
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - app-network
    restart: unless-stopped

volumes:
  mysql_data:

networks:
  app-network:
    driver: bridge
```

### 2. 클라우드 플랫폼 배포

#### AWS Elastic Beanstalk

1. **EB CLI 설치**
   ```bash
   pip install awsebcli
   ```

2. **EB 초기화**
   ```bash
   eb init -p java-17 todo-app-backend
   ```

3. **환경 변수 설정**
   ```bash
   eb setenv SPRING_PROFILES_ACTIVE=prod \
            DATABASE_URL=jdbc:mysql://... \
            DATABASE_USERNAME=... \
            DATABASE_PASSWORD=...
   ```

4. **배포**
   ```bash
   ./gradlew clean build
   eb deploy
   ```

#### Heroku

1. **Heroku CLI 설치 및 로그인**
   ```bash
   heroku login
   ```

2. **앱 생성**
   ```bash
   heroku create todo-app-backend
   ```

3. **환경 변수 설정**
   ```bash
   heroku config:set SPRING_PROFILES_ACTIVE=prod
   heroku config:set DATABASE_URL=jdbc:mysql://...
   ```

4. **배포**
   ```bash
   ./gradlew clean build
   heroku deploy:jar build/libs/*.jar
   ```

#### Google Cloud Run

1. **Docker 이미지 빌드**
   ```bash
   docker build -t gcr.io/PROJECT_ID/todo-backend .
   ```

2. **이미지 푸시**
   ```bash
   docker push gcr.io/PROJECT_ID/todo-backend
   ```

3. **Cloud Run에 배포**
   ```bash
   gcloud run deploy todo-backend \
     --image gcr.io/PROJECT_ID/todo-backend \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

### 3. 전통적인 서버 배포

#### 시스템 요구사항
- Java 17 이상
- MySQL 8.0 이상
- 최소 512MB RAM

#### 배포 단계

1. **빌드**
   ```bash
   ./gradlew clean build -x test
   ```

2. **JAR 파일 복사**
   ```bash
   scp build/libs/*.jar user@server:/opt/todo-app/
   ```

3. **서버에서 실행**
   ```bash
   # systemd 서비스 파일 생성
   sudo nano /etc/systemd/system/todo-app.service
   ```

   ```ini
   [Unit]
   Description=Todo App Backend
   After=network.target

   [Service]
   Type=simple
   User=todoapp
   WorkingDirectory=/opt/todo-app
   ExecStart=/usr/bin/java -jar -Dspring.profiles.active=prod app.jar
   Restart=always
   RestartSec=10

   [Install]
   WantedBy=multi-user.target
   ```

4. **서비스 시작**
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable todo-app
   sudo systemctl start todo-app
   ```

---

## 웹 프론트엔드 배포

### 1. 정적 호스팅 (권장)

#### Netlify

1. **Netlify CLI 설치**
   ```bash
   npm install -g netlify-cli
   ```

2. **배포 설정 파일 생성** (`netlify.toml`)
   ```toml
   [build]
     publish = "src/main/resources/static"
     command = "echo 'No build needed'"

   [[redirects]]
     from = "/api/*"
     to = "https://your-api-domain.com/api/:splat"
     status = 200
     force = true
   ```

3. **배포**
   ```bash
   netlify deploy --prod
   ```

#### Vercel

1. **Vercel CLI 설치**
   ```bash
   npm install -g vercel
   ```

2. **배포 설정** (`vercel.json`)
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "src/main/resources/static/**",
         "use": "@vercel/static"
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "https://your-api-domain.com/api/$1"
       },
       {
         "src": "/(.*)",
         "dest": "/$1"
       }
     ]
   }
   ```

3. **배포**
   ```bash
   vercel --prod
   ```

#### AWS S3 + CloudFront

1. **S3 버킷 생성**
   ```bash
   aws s3 mb s3://todo-app-web
   ```

2. **파일 업로드**
   ```bash
   aws s3 sync src/main/resources/static s3://todo-app-web --delete
   ```

3. **CloudFront 배포**
   - AWS Console에서 CloudFront 배포 생성
   - Origin을 S3 버킷으로 설정
   - API 경로는 별도 Origin으로 설정

### 2. Nginx를 사용한 배포

#### Nginx 설정

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    root /var/www/todo-app;
    index index.html;

    # 정적 파일
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 프록시
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 캐싱
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## React Native 모바일 앱 배포

### 1. Expo를 사용한 배포

#### Expo EAS Build 설정

1. **EAS CLI 설치**
   ```bash
   npm install -g eas-cli
   ```

2. **로그인**
   ```bash
   eas login
   ```

3. **프로젝트 설정**
   ```bash
   cd mobile-app
   eas build:configure
   ```

4. **빌드 설정** (`eas.json`)
   ```json
   {
     "build": {
       "production": {
         "android": {
           "buildType": "apk"
         },
         "ios": {
           "bundleIdentifier": "com.todoapp"
         }
       },
       "development": {
         "developmentClient": true,
         "distribution": "internal"
       }
     },
     "submit": {
       "production": {}
     }
   }
   ```

#### Android APK 빌드

```bash
eas build --platform android --profile production
```

#### iOS 빌드

```bash
eas build --platform ios --profile production
```

### 2. Google Play Store 배포

1. **Google Play Console 접속**
   - https://play.google.com/console

2. **앱 생성**
   - 새 앱 만들기
   - 앱 정보 입력

3. **APK 업로드**
   ```bash
   eas submit --platform android
   ```

4. **스토어 정보 입력**
   - 스크린샷
   - 설명
   - 아이콘 등

### 3. Apple App Store 배포

1. **App Store Connect 접속**
   - https://appstoreconnect.apple.com

2. **앱 생성**
   - 새 앱 만들기
   - Bundle ID 설정

3. **빌드 업로드**
   ```bash
   eas submit --platform ios
   ```

4. **앱 정보 입력**
   - 스크린샷
   - 설명
   - 가격 등

5. **심사 제출**

---

## iOS 네이티브 앱 배포

### 1. Xcode를 사용한 배포

#### Archive 생성

1. **Xcode에서 프로젝트 열기**
   ```bash
   open ios-app/TodoApp/TodoApp.xcodeproj
   ```

2. **Archive 생성**
   - Product > Archive
   - 또는 Cmd + B 후 Product > Archive

3. **Distribute App**
   - Archive 완료 후 "Distribute App" 클릭
   - App Store Connect 선택
   - 업로드

#### App Store Connect 설정

1. **앱 정보 입력**
   - 이름, 설명, 키워드
   - 스크린샷 (다양한 기기 크기)
   - 아이콘 (1024x1024)

2. **가격 및 판매 지역 설정**

3. **심사 정보 입력**
   - 연락처 정보
   - 개인정보 처리방침 URL

4. **심사 제출**

### 2. TestFlight 배포 (베타 테스트)

1. **Archive 생성** (위와 동일)

2. **TestFlight에 업로드**
   - Archive 후 "Distribute App"
   - TestFlight 선택

3. **베타 테스터 추가**
   - App Store Connect > TestFlight
   - 내부 테스터 또는 외부 테스터 추가

### 3. Ad Hoc 배포 (내부 배포)

1. **프로비저닝 프로파일 생성**
   - Apple Developer Portal에서
   - Ad Hoc 프로파일 생성
   - 기기 UDID 등록

2. **Xcode에서 서명**
   - 프로젝트 설정 > Signing & Capabilities
   - 프로비저닝 프로파일 선택

3. **Archive 및 Export**
   - Product > Archive
   - "Ad Hoc" 선택
   - IPA 파일 생성

---

## 환경 변수 설정

### 백엔드

```bash
# 프로덕션 환경 변수
export SPRING_PROFILES_ACTIVE=prod
export DATABASE_URL=jdbc:mysql://...
export DATABASE_USERNAME=...
export DATABASE_PASSWORD=...
export CORS_ALLOWED_ORIGINS=https://yourdomain.com
```

### 모바일 앱

`.env.production` 파일 생성:

```bash
API_BASE_URL=https://api.yourdomain.com/api/todos
ENABLE_OFFLINE_MODE=true
ENABLE_PUSH_NOTIFICATIONS=true
```

---

## 모니터링 및 로깅

### 로그 관리

1. **파일 로그 설정**
   ```yaml
   logging:
     file:
       name: logs/application.log
       max-size: 10MB
       max-history: 30
   ```

2. **로그 수집 도구**
   - ELK Stack (Elasticsearch, Logstash, Kibana)
   - CloudWatch (AWS)
   - Datadog
   - Sentry

### 모니터링

1. **애플리케이션 모니터링**
   - Spring Boot Actuator
   - Prometheus + Grafana
   - New Relic
   - Datadog APM

2. **헬스체크**
   ```bash
   curl https://api.yourdomain.com/api/health
   ```

---

## 보안 체크리스트

- [ ] HTTPS 사용 (SSL/TLS 인증서)
- [ ] 환경 변수로 민감 정보 관리
- [ ] CORS 설정 제한
- [ ] Rate Limiting 적용
- [ ] SQL Injection 방지 (JPA 사용)
- [ ] XSS 방지 (입력 검증)
- [ ] CSRF 보호
- [ ] 정기적인 보안 업데이트

---

## 문제 해결

### 백엔드 배포 문제

**문제**: 데이터베이스 연결 실패
```bash
# 연결 확인
mysql -h HOST -u USER -p

# 로그 확인
tail -f logs/application.log
```

**문제**: 포트 충돌
```bash
# 포트 사용 확인
lsof -i :8080

# 프로세스 종료
kill -9 PID
```

### 모바일 앱 배포 문제

**문제**: 빌드 실패
- Expo 프로젝트 ID 확인
- 의존성 버전 확인
- 환경 변수 확인

**문제**: 푸시 알림 작동 안 함
- 실제 기기에서 테스트
- 알림 권한 확인
- Expo 프로젝트 설정 확인

---

## 추가 리소스

- [Spring Boot 배포 가이드](https://spring.io/guides/gs/spring-boot-for-azure/)
- [Expo 배포 문서](https://docs.expo.dev/distribution/introduction/)
- [Apple App Store 가이드](https://developer.apple.com/app-store/)
- [Google Play 가이드](https://developer.android.com/distribute)
