# ERP 경제성: TCO, ROI 및 비용 절감

[English version](09-erp-cost-optimization-and-roi.md)

[목차](README.ko.md) · [도입](08-erp-implementation-strategy.ko.md) · [사례](12-enterprise-case-studies.ko.md)

## 비용과 편익 범위

TCO에 라이선스·구축·개발·통합·마이그레이션·교육·내부 인력·호스팅·운영·보안·업그레이드·종료 비용을 포함합니다. 실제 견적은 사용량·환경·계약 조건을 동일한 기준으로 비교합니다. 편익은 재입력 제거, 오류 및 재작업, 재고 보유 비용, 긴급 배송, 외부 서비스료와 대사 노력 감소입니다. 생산성 시간은 실제 인건비/시간외 비용이 줄지 않으면 현금 절감과 구분합니다. 운전자본 회수는 반복 이익이 아닙니다.

## 가상 사례: 150명 유통기업 (단위 백만원)

초기 투자 100, 연 운영비 20, 연 실현 편익 60 가정. 단순 모형에서 세금, 인플레이션, 잔존가치 및 초기 학습 기간은 제외합니다.

| 연도 | 편익 | 운영비 | 초기비 | 순편익 | 누적 |
|---|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 100 | -100 | -100 |
| 1 | 60 | 20 | 0 | 40 | -60 |
| 2 | 60 | 20 | 0 | 40 | -20 |
| 3 | 60 | 20 | 0 | 40 | 20 |
| 4 | 60 | 20 | 0 | 40 | 60 |
| 5 | 60 | 20 | 0 | 40 | 100 |

- 3년 TCO 160, ROI 12.5%.
- 5년 TCO 200, ROI 50%.
- 단순 회수기간 100/(60−20)=2.5년.
- 8% 할인율 가정 5년 NPV 약 59.71백만원.

| 시나리오 | 연 편익 | 연 순편익 | 5년 TCO | 5년 ROI | 회수기간 |
|---|---:|---:|---:|---:|---:|
| 하락 | 35 | 15 | 200 | -12.5% | 6.67년 |
| 기준 | 60 | 40 | 200 | 50% | 2.5년 |
| 상승 | 85 | 65 | 200 | 112.5% | 1.54년 |

## 편익의 정량화

월 100시간×시간당 3만원×12=연 3600만원 업무 여력, 오류 100건×10만원=1000만원, 평균재고 1억원 감소×보유비용률 15%=1500만원, 기존 소프트웨어 해지 1200만원. 합계 7300만원 잠재 효과 중 기준 모형은 연 6000만원만 실현된다는 가정입니다. 비용과 편익 중복 집계를 피하고 책임자와 검증 근거를 지정합니다.

표준 기능 활용과 중복 앱 종료, 사용자 라이선스 최적화, 회귀 테스트 자동화, 검증된 배포를 통해 비용을 관리하되 보안 승인 및 감사 통제를 비용 때문에 제거하지 않습니다. 실제 의사결정에는 연차별 편익 상승, 이전 중복비용, 갱신비, 환율, 세금, 할인율 및 도입하지 않았을 경우의 기준선을 포함합니다.

## Python 계산 예제

아래 코드는 동일 가정의 TCO/ROI/NPV를 재현합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

```python
def evaluate(initial, yearly_cost, yearly_benefit, years=5, rate=0.08):
    if initial < 0 or yearly_cost < 0 or yearly_benefit < 0:
        raise ValueError("Cost and benefit assumptions must be nonnegative")
    if years < 1 or rate <= -1:
        raise ValueError("Invalid horizon or discount rate")
    tco = initial + years * yearly_cost
    net = yearly_benefit - yearly_cost
    return {
        "tco": tco,
        "roi_pct": 100 * (years * yearly_benefit - tco) / tco if tco else None,
        "payback_years": initial / net if net > 0 else None,
        "npv": -initial + sum(net / (1 + rate)**y for y in range(1, years + 1)),
    }

assert round(evaluate(100, 20, 60)["roi_pct"], 2) == 50.0
assert round(evaluate(100, 20, 60, 3)["roi_pct"], 2) == 12.5
assert round(evaluate(100, 20, 60)["npv"], 2) == 59.71
```

## 공식 참고 자료

- [Odoo pricing and plan information](https://www.odoo.com/pricing)
- [SAP Cloud ERP product information](https://www.sap.com/products/erp/s4hana.html)
- [SAP Activate business case and methodology](https://learning.sap.com/courses/discovering-sap-activate-agile-project-delivery/discovering-sap-activate_b99eb8ed-8a51-4975-9a29-6d3596d33bd3)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 커스텀 유지비·라이선스 초과

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 계약 범위·사용자 수·custom inventory·기준 비용 확보 |
| 개발/통합·운영 진단 | 실제 사용률·업그레이드 테스트 시간·지원 비용 분석 |
| 장애 시 완화·복구 | 미사용 기능·계정 정리와 표준 기능 전환 계획 |
| 종료 및 검수 | 계약 준수·업무 성능·실측 절감 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
