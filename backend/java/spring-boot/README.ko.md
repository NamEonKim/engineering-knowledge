# Spring Boot 실무 가이드

Spring Boot 애플리케이션의 구조, 배포, 보안, 일상 운영을 다룹니다.

- [Spring Boot 프로젝트 구조·설정·운영](spring-boot-practical-guide.ko.md) · [English](spring-boot-practical-guide.md)
- [English guide index](README.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 지원되지 않는 Java·Boot 조합

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 공식 시스템 요구사항과 BOM·JDK 버전 확인 |
| 개발/통합·운영 진단 | ./mvnw -version, ./mvnw -B verify, 시작 오류 확인 |
| 장애 시 완화·복구 | 호환 JDK/BOM으로 복귀한 뒤 단계별 업그레이드 |
| 종료 및 검수 | 새 환경 build·health·DB integration 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 추가 실무 심화 가이드

- [MyBatis/JPA 복잡한 SQL 구현](../../../database/06-mybatis-jpa-complex-sql.ko.md)
