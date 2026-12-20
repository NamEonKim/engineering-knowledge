# DevSecOps·폐쇄망·운영 관리

[English](10-devsecops-airgap-and-operations.md) · [목차](README.ko.md)

## 보안 경계 및 증적
| 경계 | 통제 | 증적 |
|---|---|---|
| SCM | main 보호·리뷰·필수 검사 | PR·검사 결과 |
| CI | 워커 격리·플러그인/액션 버전 고정·포크 비밀정보 차단 | 실행 이력·워커 ID |
| 공급망 | SBOM·검사·서명·출처 증명 | 다이제스트 연결 증명 |
| CD | 환경별 인증·독립 승인 | 릴리스 ID·승인자 |
| 런타임 | RBAC·네트워크·non-root·Admission | 정책·감사 |
| 복구 | 불변 이미지 이력·백업·복원 훈련 | 복구 보고서 |

SLSA는 공급망 보증을 설명하며 SBOM은 구성 요소 목록, provenance는 빌드 기원/과정, 서명은 무결성·신원 검증에 사용된다. 어느 하나도 취약점 부재를 증명하지 않는다. 승인된 서명 ID·다이제스트/출처 검증·위험 기반 취약점 차단·기간 제한 보완 통제를 적용한다. 의존성·소스·이미지 검사, 비밀정보 출력 금지, 자격증명 회전/폐기, 지원되는 단기 연합 ID, 운영/개발 인증정보 분리를 적용한다.

## 국내 기업 및 폐쇄망 운영
외부 GitHub 연동·DMZ 이벤트 중계·내부 릴리스 인프라를 분리하는 예시이며 회사의 허용 통신 및 보안 정책을 먼저 검토한다. 완전 폐쇄망은 내부 Git 서비스/미러, 승인된 오프라인 전송 번들, Maven/npm/PyPI/OCI 미러를 구성한다. 산출물·서명된 출처·SBOM·검사·승인 증적을 인가된 반입 게이트웨이로 옮기고 양측에서 다이제스트·서명을 검증한다. 외부망 없는 빌드를 시험하고 허용된 베이스 이미지·플러그인·업데이트를 관리한다. 숨겨진 터널이나 비관리 외부 에이전트를 사용하지 않는다. ERP/급여 테스트는 합성 데이터와 개인정보 제거 로그를 사용하고 기업 보존 정책을 적용한다. 법률/규제 적합성은 기업별 검토가 필요하다.

```mermaid
flowchart LR
  G[Approved source Git] --> C[External CI zone]
  C --> V[Scan and sign]
  V --> X[Approved transfer gateway]
  X --> R[Internal immutable registry]
  R --> K[Internal Kubernetes or VM]
  A[Internal change approval] --> CD[Internal CD controller]
  CD --> K
  K --> M[Internal observability]
```

## 대시보드 및 운영 런북
Jenkins 빌드·큐 시간·실패율, 레지스트리 사용량, Kubernetes 롤아웃·가용성·CPU/메모리·오류율·지연, 배포 감사·DORA 지표를 수집한다. Prometheus/Grafana 지표, 중앙 로그, 가능한 경우 OpenTelemetry를 활용한다. 지표 라벨에 개인 식별 정보를 사용하지 않는다. 서비스 책임자와 SLO를 정의하고 대응 가능한 알림에 런북·책임자를 연결한다.

사고 시 승격 중단→다이제스트 및 영향 범위 확인→이벤트/로그 확인→배포 전후 지표 비교→DB 안전성을 고려한 롤백 또는 전진 수정→서비스 복구→타임라인 및 조치 기록 순서로 대응한다. Git, Jenkins 설정과 키, 레지스트리, 클러스터 매니페스트 복구를 훈련하고 DB는 별도 복구한다. 업무 영향별 RPO/RTO를 설정한다. 로그 보존 기간·비밀정보/개인정보 제거·접근 감사를 적용한다.

## 검수 체크리스트
- [ ] 실패 PR은 게시·배포 불가.
- [ ] 스테이징/운영 동일 승인 다이제스트 사용.
- [ ] 웹훅 재전송 시 중복 릴리스 방지.
- [ ] 무효 및 권한 없는 승인 거부.
- [ ] 운영 롤백과 DB 복구 훈련.
- [ ] 구성요소 장애에도 배포·보안·운영 증적 보존.

## Official references / 공식 출처
- [Kubernetes security checklist](https://kubernetes.io/docs/concepts/security/security-checklist/)
- [SLSA specification](https://slsa.dev/spec/v1.2/)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [Prometheus overview](https://prometheus.io/docs/introduction/overview/)
- [Jenkins credential security](https://www.jenkins.io/doc/book/security/credentials/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 폐쇄망 dependency 다운로드 실패

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | mirror·CA·SBOM·반입 승인·오프라인 설치 전제 검증 |
| 개발/통합·운영 진단 | 빌드의 DNS/TLS 오류·mirror checksum·누락 artifact 확인 |
| 장애 시 완화·복구 | 승인된 bundle 반입, 보안 검증 우회 금지 |
| 종료 및 검수 | 네트워크 분리된 runner에서 완전 빌드·서명 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
