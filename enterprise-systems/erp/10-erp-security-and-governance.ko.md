# ERP 보안, 내부통제 및 거버넌스

[English version](10-erp-security-and-governance.md)

[목차](README.ko.md) · [아키텍처](07-erp-system-architecture.ko.md) · [통합](11-erp-integration-and-automation.ko.md)

ERP에는 금전·재고·개인정보가 존재하므로 기밀성·무결성·가용성·부정 방지·감사 추적이 중요합니다.

| 영역 | Odoo | SAP |
|---|---|---|
| 인증 | 지원 SSO/IdP | 기업 IAM 및 지원 SSO |
| 역할 | User Group | Business Role/PFCG(환경별) |
| 객체 | Model ACL | Authorization Object/Business Catalog |
| 행·법인 | Record Rule/Company Scope | 조직 권한 및 CDS DCL |
| 워크플로 | 서버 상태·권한 검증 | Flexible Workflow 및 업무 권한 |
| API | 제한된 연동 계정 | Communication User/Arrangement 또는 기술 역할 |

Odoo ACL은 가산적이며 Record Rule은 글로벌/그룹별 조합이 다릅니다. SAP 화면이나 Catalog 접근만으로 백엔드 및 CDS 접근이 허용된 것은 아닙니다. 버튼 숨김 외에 직접 API 호출도 검증합니다.

## 업무 분리(SoD)

구매 요청자, 구매 승인자, AP 입력자, 지급 실행자, 감사자를 구분합니다. 공급업체 은행계좌 변경과 대금 지급은 독립 역할이어야 하며 중요한 거래 정보 수정 시 재승인합니다. 소기업의 인력 제한은 대표 독립 검토, 은행 이중 승인, 일별 대사 같은 보완 통제로 관리합니다.

| 위협 | 통제 | 테스트 |
|---|---|---|
| 공급업체 계좌 위조 | 독립 확인·이중 승인 | 동일 사용자의 계좌변경/지급 시도 |
| 타 법인 노출 | 법인 권한 | 회사 A 사용자의 B 조회 |
| API 키 유출 | Vault·범위 제한·회전 | 키 폐기 후 사용 |
| 급여 노출 | HR 권한과 내보내기 제한 | 창고 사용자의 급여 조회 |
| 중복 지급 | Idempotency·지급배치 고유성 | 동일 요청 재전송 |
| 랜섬웨어/장애 | 격리 백업·복구 훈련 | 복원 및 대사 |
| 무단 배포 | 리뷰·전송·Rollback | 운영 변경 이력 확인 |

## 개인정보와 감사

데이터 인벤토리, 보존 정책과 삭제 절차를 갖추고 개발 시스템에서는 가명 또는 가상 데이터를 사용합니다. 한국 개인정보보호위원회 및 현행 적용 법령을 확인하고 적법한 처리·국외 이전·위탁 판단은 전문가와 검토합니다. 기술 기능이 법적 인증을 대체하지 않습니다.

감사 이벤트에는 사용자, 시각, 역할, 법인, 거래 ID, 필요한 변경 전후 값, 사유, 상관관계 ID를 남깁니다. 접근과 변경을 제한하며 주민번호·비밀번호·원본 급여명세서·은행 자격증명을 불필요하게 로그에 남기지 않습니다.

분기별 권한 검토, 퇴직 즉시 회수, 비상 권한 감독, 릴리스별 SoD 회귀 테스트, 정기 침투 테스트, 변경 전 검증 및 백업 복구 훈련, 계약상 보안·하도급·침해 통지·반출 조건을 관리합니다. AI는 별도 제어 경계에서 운영합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```mermaid
flowchart LR
  R[Requester] --> A[Independent approver]
  A --> F[Finance validation]
  F --> T[Treasury payment release]
  T --> B[Bank]
  B --> C[Reconciliation]
  C --> L[Audit evidence]
```

## 공식 참고 자료

- [Odoo security reference](https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html)
- [SAP ABAP Cloud FAQ](https://pages.api.community.sap.com/topics/abap/abap-cloud-faq)
- [SAP Help Portal](https://help.sap.com/)
- [Korea Personal Information Protection Commission](https://www.pipc.go.kr/eng/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 업무 권한 충돌·감사 누락

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | SoD 역할 매트릭스·긴급 권한·보존 정책 검토 |
| 개발/통합·운영 진단 | 권한 변경·민감 거래 감사·접근 리뷰 확인 |
| 장애 시 완화·복구 | 과도 권한 회수·승인된 임시 break-glass 및 사후 리뷰 |
| 종료 및 검수 | 금지 조합 negative test 및 기록 완전성 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
