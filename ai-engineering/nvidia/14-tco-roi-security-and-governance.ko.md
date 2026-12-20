# NVIDIA AI TCO·ROI·보안·거버넌스

[English version](14-tco-roi-security-and-governance.md) · [목차](README.ko.md)

## 비용 구조
기준선 대비 실현 편익을 평가하고 GPU 속도를 현금 절감으로 동일시하지 않습니다. Hosted API, 클라우드 GPU 시간제, 온프레미스의 GPU·네트워크·스토리지·전력/냉각·라이선스·인력·이전·평가·장애·종료 비용을 비교합니다. AI Enterprise는 공식 라이선스 문서에서 GPU 단위와 구독/소비/영구 사용권 및 지원 조건을 설명하므로 CPU 인스턴스와 모델 개별 조건까지 실제 계약을 확인합니다.

| 가상 사례 (백만원) | 초기비 | 연 운영비 | 연 실현 편익 |
|---|---:|---:|---:|
| Hosted API | 20 | 55 | 75 |
| Private GPU 기준 | 100 | 30 | 90 |
| Private GPU 하락 | 100 | 30 | 45 |

세금·인플레이션·초기 Ramp-up·잔존가치를 제외한 가정이며 공급업체 견적이 아닙니다. Private 기준 3년 TCO=190, 편익=270, ROI=42.11%; 5년 TCO=250, 편익=450, ROI=80%; 연 순편익 60, 회수 1.67년. Hosted API 5년 TCO=295, 편익 375, ROI=27.12%. 하락 시 5년 ROI=-10%, 회수 6.67년. 품질과 위험을 동등한 기준으로 평가하고 구매 권유로 해석하지 않습니다.

연 GPU 비용=시간당 단가×실제 청구 시간×GPU 수. 유휴 상태라도 청구되면 사용률을 임의 곱하지 않습니다. 자체 운영은 감가상각 및 실제 전력 kW×운영시간×시설계수(PUE 해당 시)×요금을 계산합니다. 백만 출력 토큰 비용=배부된 추론비/성공 출력 토큰×100만으로 입력·실패·품질·지연도 공개합니다. 업무 여력과 실제 인건비 절감을 이중 계산하지 않습니다.

## 보안 검수
| 위험 | 통제 | 합격 |
|---|---|---|
| 비신뢰 모델/이미지 | 승인 Registry, 서명/Digest, SBOM, 사용권 | 변조 이미지 차단 |
| 프롬프트 인젝션 | 검색 데이터와 명령 구분, Tool 정책 | 악성 문서의 Tool 실행 차단 |
| 타 사용자 유출 | IAM, 검색 ACL, Namespace | 타 Tenant 조회 거부 |
| API Key 유출 | Vault, 단기 키, 로그 마스킹 | 회전 및 폐기 |
| 자원 남용 | 예산·쿼터·단계/토큰 상한 | 제한 초과 거부 |
| 금전 거래 | 독립 사람 승인·멱등성 | 자기결재/재전송 거부 |
| GPU Runner 악용 | 신뢰 코드·격리·Fork 시크릿 차단 | 외부 PR 접근 불가 |
| 장애 | 모델/설정/Index 복원, 백업·Rollback | RTO/RPO 훈련 |

최소권한·TLS·Private Ingress·보존정책·로그 마스킹·이미지 검사·패치 및 드라이버 지원을 유지합니다. GPU 파티션만으로 Tenant 보안이 완성되지 않습니다. 모델 사용권, 학습 데이터 권리, 데이터 위치·개인정보를 검토합니다. 한국 개인정보보호법 및 국외 이전·규제·직원 데이터 요건은 전문가와 확인하며 기술 기능이 인증을 의미하지 않습니다.

## 의존성·릴리스 거버넌스
GPU Architecture, Driver/CUDA, OS/Python, Framework, Image Digest, Model Revision, License, Dataset Hash, Helm Chart 호환 Manifest를 관리합니다. Lockfile·SBOM·CVE 스캔, 지원 브랜치를 사용하고 운영에서 latest 태그는 사용하지 않습니다. 업그레이드는 Staging에서 품질·성능·회귀 테스트 후 호환되는 모델/런타임/Index/정책을 함께 롤백합니다. ADR·담당·지원 종료·갱신 일자를 기록합니다. NeMo Agent Toolkit은 [이전 지침](08-agentic-ai-and-rag.ko.md)을 확인합니다.

## 측정
GPU 점유율/VRAM·큐·TTFT·TPS·p95/p99·오류·답변 근거·오탐·클라우드 비용·업무 소요시간. 사용 서비스별 비용배부, 계획/실제 예산, 업무 여력/실제 절감 구분 및 분기별 검토. 아래 Python은 재현 가능한 단순 할인 현금흐름 모델입니다.

## 공통 실습 코드 및 다이어그램

실습은 자체 작성한 교육용 템플릿입니다. 운영 적용 전 정확한 버전·의존성·라이선스·하드웨어·보안을 확인하십시오.

~~~python
def economics(initial, annual_cost, annual_benefit, years=5, discount=0.08):
    if min(initial, annual_cost, annual_benefit) < 0 or years < 1 or discount <= -1:
        raise ValueError("Invalid assumptions")
    tco = initial + years * annual_cost
    net = annual_benefit - annual_cost
    benefit = years * annual_benefit
    return {"tco": tco, "benefit": benefit,
            "roi_percent": 100 * (benefit-tco)/tco if tco else None,
            "payback_years": initial/net if net > 0 else None,
            "npv": -initial + sum(net/(1+discount)**y for y in range(1,years+1))}

assert round(economics(100,30,90,3)["roi_percent"],2) == 42.11
assert economics(100,30,90)["roi_percent"] == 80.0
assert round(economics(20,55,75)["roi_percent"],2) == 27.12
assert economics(100,30,45)["roi_percent"] == -10
assert round(economics(100,30,45)["payback_years"],2) == 6.67
print(economics(100,30,90))
~~~
~~~mermaid
flowchart LR
  I[Initial setup] --> T[Lifecycle TCO]
  C[Cloud GPU and license] --> T
  O[Staff power and maintenance] --> T
  B[Verified business benefits] --> R[ROI and NPV]
  T --> R
  R --> Q[Quarterly benefit and risk review]
~~~

## 공식 참고 자료

- [NVIDIA AI Enterprise licensing](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/licensing/)
- [Enterprise support](https://docs.nvidia.com/ai-enterprise/planning-resource/support-guide/overview/)
- [NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/latest/home)
- [Korea Personal Information Protection Commission](https://www.pipc.go.kr/eng/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** GPU 유휴비용·민감 데이터 유출

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 비용 태그·데이터 분류·접근정책·감사 검토 |
| 개발/통합·운영 진단 | GPU 시간당 유효 작업·데이터 egress·권한 이벤트 분석 |
| 장애 시 완화·복구 | 미사용 자원 축소, 의심 접근 차단·증거 보존 |
| 종료 및 검수 | 단위 작업비·정책 준수·복구 시험 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
