# 02. 첫 서비스 구축 실습 — HTTP → DB → 테스트 → 컨테이너

[English](02-first-service-lab.md) · [시작하기](README.ko.md)

**목표:** 독립적인 실습 프로젝트에서 요청을 받아 DB에 기록하고 테스트·컨테이너화하는 기본 흐름을 익힙니다. 여기의 예시는 학습용이며 운영 투입 전 인증·인가, 정합성·오류 처리·보안 검토가 필요합니다.

## 전제조건 및 검증

Linux/macOS 터미널 또는 Windows PowerShell/WSL, Git, JDK 21, Maven 3.9 호환 환경, Docker Compose v2를 준비합니다. Spring Boot와 라이브러리의 실제 지원 매트릭스는 [공식 문서](https://docs.spring.io/spring-boot/system-requirements.html)를 확인합니다.

```bash
git --version
java -version
mvn -version
docker version
docker compose version
```

명령이 실패한다면 설치나 PATH, Docker 데몬/컨텍스트 및 그룹 권한을 확인합니다. Docker Socket에 무분별하게 접근권한을 주지 마십시오.

## 1. 외부 실습 저장소 만들기

Spring Initializr([start.spring.io](https://start.spring.io/))에서 JDK 21 호환 Spring Boot 안정 릴리스를 고르고 Maven/Java/Jar 프로젝트와 Spring Web, Validation, JDBC, PostgreSQL Driver, Actuator 의존성을 선택합니다. 패키지 예제는 `com.example.orders`; 다운로드한 ZIP을 별도의 `orders-lab` 폴더에 해제합니다.

```bash
cd orders-lab
./mvnw -B -ntp test
```

Windows에서는 `mvnw.cmd -B -ntp test`를 사용합니다. `./mvnw` 및 `.mvn/wrapper`는 생성된 프로젝트에 포함되어야 합니다.

## 2. DB 실행: 예제 전용 계정

`compose.yaml` (실습 전용):

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: orders
      POSTGRES_USER: orders_lab
      POSTGRES_PASSWORD: ${LAB_DB_PASSWORD:?Set LAB_DB_PASSWORD}
    ports:
      - "127.0.0.1:5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U orders_lab -d orders"]
      interval: 5s
      retries: 10
    volumes:
      - postgres_data:/var/lib/postgresql/data
volumes:
  postgres_data: {}
```

사용자가 로컬에서만 지정한 실습 비밀번호를 환경변수 `LAB_DB_PASSWORD`로 제공합니다. **공유·운영 비밀번호를 사용하거나 비밀번호를 Git에 커밋하지 마십시오.** PostgreSQL 이미지 버전별 데이터 디렉터리 규약과 패치 지원을 확인합니다. `docker compose up -d db` 후 `docker compose ps`로 건강 상태를 확인합니다.

## 3. 스키마·코드 구현 순서

1. `src/main/resources/db/migration/V1__create_orders.sql`에서 주문 ID, 상품코드, 수량, 생성 시간을 정의하고 `CHECK (quantity > 0)`, 유니크 요청 키를 고려합니다.
2. Flyway 의존성을 추가해 마이그레이션하고 로컬 실행 계정과 운영 마이그레이션 계정을 분리합니다. Spring JDBC 또는 JPA 중 하나를 선택하고, 트랜잭션 경계가 Repository가 아닌 유스케이스에서 보이도록 구현합니다.
3. `POST /orders` 요청 DTO를 검증하고 `201 Created`와 리소스 ID를 반환합니다. 잘못된 입력은 `400`, 충돌은 `409`로 처리하고 내부 스택트레이스를 응답에 포함하지 않습니다.
4. `application.yaml`은 `spring.datasource.url: ${DB_URL}`, `username: ${DB_USER}`, `password: ${DB_PASSWORD}`처럼 환경변수 참조로 작성합니다. 운영 비밀값은 승인된 secret manager에서 공급합니다.
5. 테스트: DTO validation, 서비스 거래 규칙, Postgres 통합 테스트(Testcontainers 권장), 동일 요청의 재전송·중복성·오류 응답 테스트를 추가합니다.

## 4. 실행과 기대 결과

```bash
# Linux/macOS: 계정·비밀번호는 로컬에서만 설정
export LAB_DB_PASSWORD='a-unique-local-lab-secret'
export DB_URL='jdbc:postgresql://localhost:5432/orders'
export DB_USER='orders_lab'
export DB_PASSWORD="$LAB_DB_PASSWORD"
docker compose up -d db
./mvnw -B -ntp verify
./mvnw spring-boot:run
```

이 명령은 **위 3단계의 구현과 Flyway/드라이버 의존성 등록을 완료한 후** 동작합니다. 운영 시스템용 명령이 아니며 실제 실행을 검증했다고 주장하지 않습니다. 구현한 응답 계약에 맞춰 `curl -i http://localhost:8080/actuator/health`와 `curl -i -X POST http://localhost:8080/orders -H 'Content-Type: application/json' -d '{"productCode":"P001","quantity":1}'`로 확인합니다. /actuator/health 노출 범위는 구성에 따라 달라질 수 있습니다.

## 5. 실패 사례 점검

- 5432 포트 충돌: `docker compose ps`, `docker compose logs db`; 로컬 포트 바인딩 조정.
- DB 연결 거부: 호스트/포트, 컨테이너 health, 네트워크, JDBC URL 확인.
- 마이그레이션 실패: 버전 충돌·체크섬·권한 확인. 이미 적용된 마이그레이션 파일을 임의로 수정하지 않음.
- 요청 중복: 유니크 키와 멱등성 기록을 사용해 같은 요청이 한 번만 처리되도록 검증.
- 종속성 취약점: 잠금·SBOM·재빌드·패치 절차 마련.

## 6. 완료 기준

Git 커밋, 깨끗한 빌드, 성공/실패 테스트 결과, DB의 실제 저장 결과, 트레이스/로그 상관관계, 로컬 장애 재현, 설계 ADR을 제출합니다. 실습 DB 정리는 데이터 삭제를 의미하므로 중요 데이터가 없다면 `docker compose down`으로 중지하고, `down -v`는 **실습 데이터를 영구 삭제해도 되는 경우에만** 실행합니다.

다음: [아키텍처 리뷰](03-architecture-review.ko.md), [CI/CD 전체](../cloud-devops/ci-cd/11-zero-to-production.ko.md), [운영 및 관제](../operations/README.ko.md).


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 포트 충돌·SQLite 파일 권한

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Python 버전·임시 DB 디렉터리 쓰기 권한·포트 확인 |
| 개발/통합·운영 진단 | 서버 stderr·HTTP status·sqlite error 메시지 확인 |
| 장애 시 완화·복구 | 새 임시 포트/DB로 실습 다시 실행, 운영 데이터 사용 금지 |
| 종료 및 검수 | health·주문 생성·멱등 재시도 테스트 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
