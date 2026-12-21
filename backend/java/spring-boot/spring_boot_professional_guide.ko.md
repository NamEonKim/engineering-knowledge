# Spring Boot Professional Guide

> Spring Boot 애플리케이션의 구조화, 빌드, 보안, 배포, 운영을 위한 실무 참고서입니다. 예제에는 자리표시자와 예시 전용 예약 도메인만 사용합니다. 실제 배포에서는 조직이 승인한 값으로 바꾸세요.

## 1. 저장소와 모듈 구조 선택

독립적인 소유권, 배포, 확장 또는 장애 격리가 필요한 경우가 아니라면 모듈형 모놀리스로 시작합니다. 거대한 기술 계층별 패키지 대신 비즈니스 기능을 중심으로 코드를 구성합니다.

```text
orders-service/
├── build.gradle.kts                 # 또는 pom.xml; 산출물마다 빌드 시스템 하나 사용
├── gradlew / gradlew.bat             # 저장소에 포함하는 Gradle Wrapper
├── src/
│   ├── main/
│   │   ├── java/com/example/orders/
│   │   │   ├── OrdersApplication.java
│   │   │   ├── order/                # 도메인, 애플리케이션, 웹, 영속성
│   │   │   ├── customer/
│   │   │   └── shared/               # 작고 안정적인 기능 간 계약만
│   │   └── resources/
│   │       ├── application.yaml
│   │       ├── static/               # 공개용 버전 관리 웹 자산만
│   │       ├── templates/            # 서버 렌더링 템플릿(사용할 때)
│   │       └── db/migration/         # 검토된 전진형 스키마 마이그레이션
│   └── test/java/com/example/orders/
└── README.md
```

`@SpringBootApplication` 클래스는 컴포넌트 스캔이 의도한 애플리케이션을 포함하도록 루트 패키지에 둡니다. 각 기능 안에서는 명확성이 좋아지는 범위에서 HTTP/API, 유스케이스, 도메인 규칙, 영속성을 분리합니다. 모든 코드가 의존하는 만능 `common` 패키지는 만들지 않습니다.

작은 제품에는 배포 가능한 서비스별 저장소가 단순합니다. 빌드/릴리스 도구를 공유하는 팀에서는 모노레포도 가능하지만, 각 서비스에는 명확한 담당자, 빌드 대상, 의존성 경계, 배포 정의, 독립적인 릴리스 이력이 필요합니다. 서비스 간 편의를 위해 변경 가능한 도메인 엔티티나 DB 스키마를 공유하지 않습니다.

## 2. Java 파일, 리소스, 산출물

- 운영 Java 코드는 `src/main/java`, 테스트는 `src/test/java`, 패키지는 조직이 소유한 역도메인 네임스페이스 아래에 둡니다.
- 애플리케이션 설정과 classpath 리소스는 `src/main/resources`에 둡니다. Spring MVC는 `/static`, `/public` 등 표준 위치의 classpath 리소스를 제공합니다. 정확한 동작은 사용 중인 Spring Boot 버전 문서에서 확인합니다.
- `static/`에는 의도적으로 공개할 비민감 파일만 둡니다. 업로드 파일, 비공개 보고서, 인증서, 키, 환경 설정 파일은 두지 않습니다.
- DB 스키마 변경은 검토된 마이그레이션(Flyway 또는 Liquibase 등)으로 저장하고 통제된 배포 단계에서 적용합니다. 운영에서 ORM 자동 스키마 갱신을 사용하지 않습니다.
- 불변 JAR 또는 컨테이너 이미지를 하나 빌드해 테스트, 스테이징, 운영에 같은 digest로 승격합니다. 환경별 설정은 산출물 밖에 둡니다.

## 3. Gradle, Maven, Nexus Repository

Spring Boot 의존성 플랫폼/BOM을 이용해 호환되는 Spring 구성요소 버전을 맞춥니다. Gradle Wrapper 또는 Maven Wrapper를 커밋하고 지원되는 JDK/빌드 도구 조합을 선택하며 플러그인 버전을 고정하고 의존성 갱신을 검토합니다. 릴리스에 부동 버전(`latest`, `1.+`)이나 snapshot을 쓰지 않습니다. CI에서 의존성 목록/SBOM을 생성하고 검사합니다.

현재 Spring Boot 시스템 요구사항 페이지에는 지원되는 Java, Maven, Gradle 범위가 나옵니다. 아래 예제는 해당 페이지의 Spring Boot 4.2.0 릴리스 기준을 사용합니다. 업그레이드를 무조건 권하는 것이 아니라 예시일 뿐입니다. Boot 3.x와 이전 릴리스는 기준 버전, 산출물 이름, 지원 기간이 다를 수 있습니다.

### Gradle Kotlin DSL

```kotlin
// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
plugins {
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    java
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    id("org.springframework.boot") version "4.2.0"
// DOC: 현재 class/function/expression scope 종료.
}

// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
dependencies {
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    implementation(platform("org.springframework.boot:spring-boot-dependencies:4.2.0"))
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    testImplementation("org.springframework.boot:spring-boot-starter-test")
// DOC: 현재 class/function/expression scope 종료.
}

// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
dependencyLocking {
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    lockAllConfigurations()
// DOC: 현재 class/function/expression scope 종료.
}
```

여러 모듈의 버전과 별칭을 `gradle/libs.versions.toml` 버전 카탈로그로 관리합니다. 카탈로그는 요청 버전을 한곳에 모으지만 최종 선택된 의존성 그래프를 그 자체로 강제하지 않습니다. dependency constraint/platform을 적용하고 해석된 버전을 lockfile로 고정합니다. 의존성 변경과 함께 lockfile을 검토·갱신합니다. Windows에서는 `gradlew.bat clean test bootJar`, Unix 계열에서는 `./gradlew clean test bootJar`로 확인할 수 있습니다.

### Maven

```xml
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.2.0</version>
  <relativePath/>
</parent>
<properties>
  <java.version>21</java.version>
</properties>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>
</dependencies>
```

Boot parent는 의존성과 플러그인 버전을 관리합니다. 상속할 수 없다면 일치하는 `spring-boot-dependencies` BOM을 `dependencyManagement`에 가져오고 Boot Maven 플러그인을 설정합니다. Maven Wrapper는 Windows에서 `mvnw.cmd clean verify`, Unix 계열에서 `./mvnw clean verify`로 실행합니다. `dependencyManagement`는 의존성을 선언할 때 적용할 버전을 관리할 뿐, 의존성을 자동 추가하지 않습니다.

### Nexus Repository 운영 패턴

조직 내부 Nexus Repository Manager(또는 승인된 동등 제품)를 다음 패턴으로 운영합니다.

1. 승인된 upstream 저장소를 대상으로 캐시와 정책을 적용하는 **proxy 저장소**
2. 조직 빌드 산출물을 보관하는 **hosted 저장소**와 필요 시 별도 snapshot 채널
3. 개발자와 CI의 의존성 다운로드 진입점을 하나로 모으는 **group 저장소**
4. 읽기 전용 소비자 계정과 산출물 게시 계정을 분리하고 게시 권한을 CI/릴리스 자동화로 제한
5. 불변 릴리스 좌표, 보존/정리 규칙, 감사 로그, TLS, 저장소 관리자 백업 및 복구 리허설

Maven Central에 직접 연결하지 말고 조직의 group endpoint를 사용합니다. 예를 들어 Gradle `settings.gradle.kts`에서 승인된 저장소 하나만 사용하도록 강제할 수 있습니다.

```kotlin
// DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
dependencyResolutionManagement {
    // DOC: 빌드 시 명시 Gradle dependency/plugin/repository 규칙 설정.
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
    repositories {
        // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
        maven {
            // DOC: 표시된 명시/추론 타입 변수 선언·대입, scope와 수명은 해당 block.
            url = uri("https://nexus.example.invalid/repository/maven-group/")
        // DOC: 현재 class/function/expression scope 종료.
        }
    // DOC: 현재 class/function/expression scope 종료.
    }
// DOC: 현재 class/function/expression scope 종료.
}
```

Maven은 사용자/전역 `settings.xml`에서 모든 저장소를 같은 group으로 mirror할 수 있습니다(빌드에 필요한 플러그인도 group이 proxy하는지 확인).

```xml
<mirrors>
  <mirror>
    <id>nexus-group</id>
    <mirrorOf>*</mirrorOf>
    <url>https://nexus.example.invalid/repository/maven-group/</url>
  </mirror>
</mirrors>
```

게시에는 별도의 hosted release endpoint를 사용합니다. 의존성 group에 산출물을 게시하거나 개발자 빌드가 릴리스 산출물을 덮어쓰게 하지 않습니다.

Nexus 비밀번호나 토큰을 `build.gradle`, `pom.xml`, 커밋되는 `settings.xml`, 저장소 URL, 로그에 넣지 않습니다. CI secret store를 통해 수명이 짧거나 교체되는 자격증명을 주입합니다. 로컬 게시에는 저장소 밖의 사용자 소유 설정 파일과 제한된 파일 권한을 사용합니다. Maven mirror와 server ID는 사용자/전역 설정에, Gradle 인증은 승인된 secret provider를 통해 설정합니다. artifact 서명/체크섬 검증을 끄거나 관리되는 group을 우회하는 임의의 공개 저장소를 허용하지 않습니다.

## 4. YAML 프로필, 설정 우선순위, 비밀값

비밀이 아닌 기본값은 `application.yaml`에 둡니다. `application-dev.yaml`, `application-test.yaml`, `application-prod.yaml`은 실제로 필요한 동작 차이에만 사용합니다. JAR 안에 환경을 고정하지 말고 실행 환경에서 프로필을 활성화합니다. 관련 설정은 타입이 있는 `@ConfigurationProperties`로 바인딩하고 필수 값은 시작 시 검증합니다.

Spring Boot 설정 우선순위는 버전에 따라 달라질 수 있습니다. 현재 레퍼런스에서는 명령행 옵션, `SPRING_APPLICATION_JSON`, Java 시스템 속성, 환경 변수, 외부 설정 데이터 등이 패키지 기본값을 덮어쓸 수 있으며 프로필별/외부 파일에도 별도의 적용 순서가 있습니다. 배포하는 Boot 버전의 정확한 우선순위를 확인하고 YAML이 항상 최종값이라고 가정하지 않습니다.

커밋 가능한 설정 예:

```yaml
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  jpa:
    open-in-view: false
```

운영에서는 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`를 workload identity를 인식하는 secret manager나 오케스트레이터 secret mount에서 제공합니다. Spring Boot는 configuration tree를 지원합니다. 키 이름이 프로퍼티 이름인 파일을 마운트하고 `SPRING_CONFIG_IMPORT=configtree:/run/secrets/`로 가져올 수 있습니다. 필수 비밀값이 없으면 운영 애플리케이션이 시작되지 않도록 설정하고 운영 기본 비밀번호를 두지 않습니다. 명령행 인자, 컨테이너 이미지 계층, 크래시 덤프, CI 로그, 티켓, `SPRING_APPLICATION_JSON`에 비밀값을 넣지 않습니다.

**자격증명을 YAML, 소스 관리, DB 테이블 또는 되돌릴 수 있는 인코딩에 저장하지 않습니다.** DB에 저장해도 되는 것은 실제 비밀값이 아니라 secret manager 참조와 소유권 메타데이터입니다. 사용자 비밀번호는 평문이나 애플리케이션이 일상적으로 복호화할 수 있는 암호문이 아니라 전용 salted password hash로 저장합니다.

### DB 계정과 권한

- 애플리케이션/환경별 런타임 계정을 만듭니다. 필요한 스키마/테이블 작업만 허용하고 애플리케이션이 DB 소유자, superuser, 마이그레이션 관리자 계정으로 실행되지 않게 합니다.
- 배포 자동화에서 별도의 단기 마이그레이션 계정을 사용합니다. 네트워크 접근을 제한하고 가능하면 마이그레이션 후 권한을 회수/비활성화합니다.
- workload identity 또는 단기/dynamic 자격증명을 우선합니다. 고정 자격증명은 겹치는 유효 기간과 테스트를 포함한 절차로 교체하고, 접근을 감사하며 노출 의심 즉시 교체합니다.
- 지원되는 경우 DB 연결에 TLS를 쓰고 서버 신원을 검증하며, 애플리케이션 subnet/security group에서만 접근하도록 네트워크를 제한합니다.
- 사용자가 DB 계정을 필요로 하더라도 범용 비밀번호 보관소를 애플리케이션 테이블에 구현하지 않습니다. Identity Provider와 위임된 DB identity를 사용합니다. 비밀정보가 꼭 필요한 사용 사례라면 감사 가능한 최소 권한의 전용 secret manager에 저장합니다.

## 5. FQDN, DNS, DB 엔드포인트

공개 서비스와 사설 서비스/DB 엔드포인트에는 하드코딩 IP 대신 안정적인 FQDN(정규화된 도메인 이름)을 사용합니다. 예: `orders.dev.example.invalid`, `orders.test.example.invalid`, `orders.prod.example.invalid`, `orders-db.prod.internal.example.invalid`. `.invalid`는 예시를 위한 예약 도메인이므로 실제 배포에는 조직 소유 도메인을 사용합니다.

- 개발, 테스트, 운영 DNS zone과 레코드를 분리합니다. 비공개 DB에는 사설 DNS를 쓰고 주소를 공용 DNS에 게시하지 않습니다.
- 개별 DB 노드나 pod 주소가 아니라 안정적인 서비스/클러스터 endpoint를 설정합니다. 연결·쿼리·풀 timeout을 설정하고 DNS 캐시/장애 조치 동작을 고려합니다.
- TLS 인증서의 Subject Alternative Name(SAN)을 실제 클라이언트가 사용하는 호스트명에 맞춥니다. 클라이언트는 인증서 체인과 호스트명을 확인해야 하며 DNS 변경을 이유로 검증을 끄지 않습니다.
- 레코드 담당자, TTL/변경 절차, split-horizon 동작, 장애 연락처를 문서화합니다. 사용자명/비밀번호를 DNS 이름이나 JDBC URL에 넣지 않습니다.

예시(엔드포인트만, 자격증명 없음):

```text
jdbc:postgresql://orders-db.prod.internal.example.invalid:5432/orders?sslmode=verify-full
```

PostgreSQL `verify-full`은 인증서 체인과 요청 호스트명을 모두 검사합니다. 배포할 JDBC 드라이버와 DB 인증서 설정에서 지원 여부를 확인하세요.

## 6. MSA 경계와 계약

독립적인 전달, 소유권, 확장 또는 장애 격리가 필요한 bounded context가 있을 때 모듈형 모놀리스에서 서비스를 분리합니다. 서비스별 팀 담당자, 저장소/빌드 경계, API/event 계약, 데이터 소유권, SLO, on-call runbook, 독립 배포 산출물을 정합니다.

- 서비스는 자신의 스키마와 데이터 쓰기를 소유합니다. 다른 서비스는 API 호출이나 event 소비로 접근합니다. 공유 테이블 쓰기와 서비스 간 ORM 관계는 피합니다.
- HTTP 및 event 계약을 계획적으로 버전 관리합니다. 호환 가능한 추가 변경, 호환성 테스트, 필요 시 consumer-driven 계약 검증, 폐기 유예 기간을 적용합니다.
- 즉시 응답이 필요한 경우 동기 호출, 결합을 줄이는 workflow에는 이벤트/큐를 사용합니다. deadline, 지터가 있는 제한 재시도, 멱등성, 역압, dead-letter/replay 통제를 둡니다.
- 분산 트랜잭션을 기본값으로 삼지 않습니다. 서비스 경계의 workflow는 로컬 트랜잭션과 outbox/inbox 또는 saga를 검토하고 보정/재조정 동작을 정의합니다.
- 공유 라이브러리는 작고 하위 호환되게 유지합니다. 서비스 내부 도메인 모델을 서비스 간 계약으로 공유하지 않습니다.

## 7. MyBatis와 JPA 비교

| 선택 | MyBatis | JPA / Spring Data JPA |
|---|---|---|
| 주요 추상화 | 명시적 SQL 문과 결과 매핑 | 엔티티 영속성 컨텍스트와 repository/query 추상화 |
| 적합한 경우 | SQL 중심, 직접 튜닝한 쿼리, 레거시 스키마, 정확한 매핑 | 도메인 모델의 생명주기/관계, 일반 CRUD/query 패턴 |
| 주요 비용 | SQL과 매핑 유지보수 증가 | 숨겨진 SQL, 영속성 컨텍스트, fetch 계획, ORM 학습 비용 |
| 주의점 | 동적 SQL, 파라미터 안전성, result map 정확성, 중복 쿼리 로직 | N+1, 지연 로딩, flush/트랜잭션 경계, 생성 SQL과 스키마 차이 |

유행보다 쿼리 복잡도, 팀 전문성, 성능 근거, 데이터 모델을 기준으로 선택합니다. 어느 쪽도 부정확한 SQL이나 데이터 노출을 자동으로 방지하지 않습니다. 운영 DB 엔진/버전으로 테스트하고 버전 관리되는 마이그레이션을 사용합니다.

MyBatis mapper 예:

```xml
<select id="findById" resultType="com.example.orders.order.OrderRow">
  SELECT id, status, created_at
  FROM orders
  WHERE id = #{id}
</select>
```

`#{id}`는 prepared statement 파라미터로 바인딩됩니다. 신뢰할 수 없는 값에 MyBatis `${...}` 문자열 삽입을 사용하지 않습니다. 동적 identifier나 order-by 선택지는 고정 allowlist로 매핑합니다.

JPA 예:

```java
// DOC: 클래스/interface 정의, 내부 메서드·필드는 해당 타입 소속.
public interface OrderRepository extends JpaRepository<Order, UUID> {
    // DOC: 주변 선언·메서드 안에서 표현식 평가, 입력/반환 계약 유지.
    Optional<Order> findByExternalReference(String externalReference);
// DOC: 현재 class/function/expression scope 종료.
}
```

엔티티 관계를 의도적으로 정의하고, 읽기 API에는 필요 시 DTO/projection을 반환하며, 생성 SQL을 검사합니다. 페이지네이션과 쿼리 한도를 설정하고 N+1 및 트랜잭션 경계 오류를 잡는 테스트를 추가합니다. 엔티티를 우연히 공개 API로 노출하지 않습니다.

## 8. 웹 서버, WAS, DB 토폴로지

일반적인 요청 흐름:

```text
브라우저 / API 클라이언트
  -> 공용 DNS
  -> WAF / 로드 밸런서 / reverse proxy (웹 경계, TLS 정책)
  -> Spring Boot 애플리케이션 인스턴스 (내장 servlet container / WAS)
  -> 사설 DB endpoint (DB 서버/관리형 DB)
```

웹 경계는 인입 트래픽, TLS 정책, 요청 한도, 라우팅, 때로는 정적 자산을 처리합니다. Spring Boot는 servlet container를 포함하는 경우가 많으므로 “WAS”는 내장 서버를 가진 애플리케이션 프로세스이며 별도 전통적 애플리케이션 서버는 필수가 아닙니다. DB는 사설 네트워크 규칙 뒤에 두고 승인된 애플리케이션/마이그레이션 경로만 접근하게 합니다. DB 포트를 공용 인터넷에 노출하지 않습니다.

개발, 테스트, 스테이징, 운영 계정과 네트워크를 분리합니다. 로컬 개발은 폐기 가능한 컨테이너 DB와 로컬 전용 TLS 인증서를 사용할 수 있습니다. CI 테스트는 격리 DB/임시 환경과 합성 데이터를 사용합니다. 스테이징 토폴로지와 정책은 운영과 비슷하게 유지하되 운영 비밀값이나 불필요한 실제 개인정보는 사용하지 않습니다.

## 9. TLS 인증서와 키 생명주기

“SSL”은 흔히 쓰는 표현이며 실제로는 현대 TLS를 구성합니다. SSLv2/v3와 TLS 1.0/1.1을 비활성화하고 TLS 1.3을 우선하며 문서화된 호환성 요구가 있는 경우에만 TLS 1.2를 허용합니다. 유지보수되는 proxy, load balancer, JVM 또는 서버 설정에 암호 정책을 적용하고 변경 후 확인합니다.

- **개발:** 개발자 장치/테스트 환경에서만 신뢰하는 로컬 개발 CA/자체 서명 인증서를 사용합니다. 운영 키를 복사하지 않습니다.
- **테스트/스테이징:** 별도의 비운영 인증서를 사용해 갱신, 호스트명 검증, 배포 동작을 테스트합니다.
- **운영:** 승인된 CA와 가능한 경우 자동 발급/갱신을 사용합니다. 개인키는 JAR, YAML, 저장소, 이미지가 아니라 secret manager, HSM, 보호된 mount에 둡니다. 접근을 제한/감사하고 만료를 모니터링하며 교체/폐기 절차를 연습합니다.
- 관리형 edge에서 TLS를 종료하는 방식을 우선합니다. 종료 이후 트래픽이 신뢰할 수 없는 네트워크를 지나면 애플리케이션까지 다시 암호화합니다. 상호 TLS는 양쪽에 인증서 기반 클라이언트 신원이 필요하고 수명주기를 운영할 준비가 된 경우에만 씁니다.
- 호스트명과 인증서 검증을 유지합니다. trust-all manager, 모든 호스트명을 받아들이는 verifier, 만료 인증서, 운영 `curl -k` 우회책은 금지합니다.

Spring Boot 4.2는 이름 있는 SSL bundle을 지원합니다. 키/인증서를 산출물 외부에 mount하고 파일을 커밋하지 않습니다.

```yaml
spring:
  ssl:
    bundle:
      pem:
        server:
          keystore:
            certificate: "file:/run/tls/tls.crt"
            private-key: "file:/run/tls/tls.key"
server:
  ssl:
    bundle: "server"
```

TLS 종료 위치를 애플리케이션과 edge 양쪽에서 임의로 설정하지 않습니다. Boot 버전, proxy 동작, 인증서 SAN, health check 경로를 함께 검증합니다.

## 10. 안전한 배포·운영 runbook

1. **빌드:** 변경사항을 검토하고 단위/통합/계약 테스트, 의존성/비밀값 검사, 라이선스/SBOM 정책, 스키마 마이그레이션 검증을 수행합니다. 신뢰할 수 있는 CI runner에서 한 번 빌드합니다.
2. **게시:** 통제된 registry/repository에 불변 서명 산출물/이미지를 게시합니다. 소스 revision, digest, 의존성 목록, provenance를 기록합니다.
3. **준비:** 환경별 secret 참조, 네트워크 정책, TLS, 자원 제한, readiness/liveness 검사, 대시보드, 알림이 적용된 테스트/스테이징에 배포합니다. 마이그레이션과 롤백 경로를 검증합니다.
4. **승격:** 같은 산출물 digest를 운영에 사용합니다. 민감한 변경은 승인받고 명시적인 상태/오류율 기준에 따라 canary 또는 rolling/blue-green 배포를 합니다.
5. **관측:** 요청률, 오류율, p95/p99 지연, 포화도, JVM/GC, thread/connection pool 대기, DB 상태/복제/잠금, DNS 오류, 인증서 만료, 하위 의존성을 모니터링합니다. 로그에서 token, 비밀번호, 개인정보, SQL 파라미터를 제거합니다.
6. **백업·복구:** 백업을 암호화하고 별도 백업 자격증명을 사용하며 운영 자격증명과 분리된 사본을 보관합니다. RPO/RTO를 정하고 격리 환경에 정기 복원합니다. 복원 테스트를 하지 않은 백업은 검증된 복구 계획이 아닙니다.
7. **안전한 롤백:** 구/신 애플리케이션 버전과 호환되게 expand/migrate/contract 방식으로 스키마를 변경합니다. 안전하다면 애플리케이션 산출물을 롤백하고, 되돌릴 수 없는 데이터 변경은 DB downgrade를 당연시하지 말고 검토된 전진 복구를 합니다. 롤백 후 상태를 확인합니다.
8. **대응·개선:** 사고 담당자, 접근/감사 기록, 자격증명·인증서 폐기 경로, 커뮤니케이션 계획, 비난 없는 사후 조치 목록을 준비합니다. 운영 접근은 이름이 지정되고 기한과 승인을 갖춘 identity로 제한합니다.

## 참고 자료

- [Spring Boot 시스템 요구사항](https://docs.spring.io/spring-boot/system-requirements.html), [외부 설정](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- Spring Boot [빌드 시스템·의존성 관리·starter](https://docs.spring.io/spring-boot/reference/using/build-systems.html)
- Spring Boot [정적 콘텐츠](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.spring-mvc.static-content), [SSL bundle](https://docs.spring.io/spring-boot/reference/features/ssl.html)
- Gradle [의존성 잠금](https://docs.gradle.org/current/userguide/dependency_locking.html), [버전 카탈로그](https://docs.gradle.org/current/userguide/version_catalogs.html); Maven [의존성 메커니즘](https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html), [설정](https://maven.apache.org/settings.html)
- [Sonatype Nexus Repository 제품 정보](https://www.sonatype.com/products/sonatype-nexus-repository)
- OWASP [비밀정보 관리 치트시트](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html), [TLS 치트시트](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html)
- MyBatis [SQL 매핑 XML](https://mybatis.org/mybatis-3/sqlmap-xml.html); Spring Data [JPA 레퍼런스](https://docs.spring.io/spring-data/jpa/reference/jpa.html)
- IETF [RFC 9525: TLS 서비스 신원](https://www.rfc-editor.org/rfc/rfc9525.html); pgJDBC [연결 및 SSL 파라미터](https://jdbc.postgresql.org/documentation/use/#ssl)

Spring Boot, Java, Gradle/Maven, JDBC 드라이버, DB 엔진, Nexus Repository를 선택하거나 업그레이드하기 전에 공식 지원 매트릭스와 마이그레이션 안내를 다시 확인하세요.

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** Bean 생성 실패·DB 연결 풀 고갈

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | JDK·Spring Boot BOM·profile·DB migration 검토 |
| 개발/통합·운영 진단 | startup root cause 및 pool active/pending, SQL trace 확인 |
| 장애 시 완화·복구 | 의존성 정합화, 이전 아티팩트·호환 schema로 복귀 |
| 종료 및 검수 | 통합 테스트·readiness·pool 회복·사업 트랜잭션 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## 추가 실무 심화 가이드

- [MyBatis/JPA 복잡한 SQL 구현](../../../database/06-mybatis-jpa-complex-sql.ko.md)

## Spring Boot Professional Guide

Spring Boot 애플리케이션의 구조, 배포, 보안, 일상 운영을 다룹니다.

 - [English](spring_boot_professional_guide.md)
- [English guide index](spring_boot_professional_guide.md)

### 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 지원되지 않는 Java·Boot 조합

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 공식 시스템 요구사항과 BOM·JDK 버전 확인 |
| 개발/통합·운영 진단 | ./mvnw -version, ./mvnw -B verify, 시작 오류 확인 |
| 장애 시 완화·복구 | 호환 JDK/BOM으로 복귀한 뒤 단계별 업그레이드 |
| 종료 및 검수 | 새 환경 build·health·DB integration 검증 |

### 추가 실무 심화 가이드
