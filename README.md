# IssueTracker

Bugzilla 스타일의 간단한 이슈 트래커 예제입니다. 프론트엔드는 React + Ant Design, 백엔드는 Spring Boot 로 구성되었습니다.

## 구조
- `backend/`: Spring Boot REST API (이슈 생성/조회/수정/삭제, 상태 조회)
- `frontend/`: Vite 기반 React UI (이슈 등록 폼, 목록/수정/삭제 인터페이스)

## 실행 방법
### 백엔드
```bash
cd backend
./mvnw spring-boot:run   # 로컬 Maven Wrapper가 없다면 `mvn spring-boot:run`
```

### 프론트엔드
```bash
cd frontend
npm install
npm run dev
```

프론트엔드 개발 서버는 기본적으로 `5173` 포트에서 실행되며, `/api` 요청은 `http://localhost:8080` 백엔드로 프록시됩니다.
