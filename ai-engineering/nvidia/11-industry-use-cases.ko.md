# NVIDIA 산업별 실제 기업 도입 사례

[English version](11-industry-use-cases.md) · [목차](README.ko.md)

## 사례 해석
아래 기업은 NVIDIA가 공개한 실제 고객/파트너 사례이며 독립 감사 또는 직접 인터뷰 결과가 아닙니다. 활용 방향은 파악할 수 있지만 다른 기업에서도 같은 성과를 달성한다고 볼 수 없습니다. 지표 기준, 시점, 범위, 비용을 검증합니다.

| 업종 및 기업 | 공개 기술 | 도입 목적 | 검수 |
|---|---|---|---|
| 전자 제조 Foxconn | Omniverse, Isaac, PhysicsNeMo, cuOpt | 가상공장·로봇·냉각·AGV 분석 | 형상/열 모델 검증·설계기간 |
| 산업 엔지니어링 Siemens | Omniverse, Metropolis, Retriever, NIM | PLM·시각화·시뮬레이션·Copilot | CAD 정합성·버전·접근·검토기간 |
| 금융시장 Nasdaq | NeMo Retriever, NIM, AI Enterprise | 사내 생성형 AI 검색 | 검색 정확도·권한·지연 |
| 은행 RBC Capital Markets | Nemotron NIM, Retriever, 과거 Agent Toolkit | 내부 분석 보조 | 근거·금융정보 제한·사람 검토 |
| 통신 AT&T | NeMo, NIM, AI Enterprise, RAPIDS | 고객센터 에이전트 | 품질·이관·해결비용 |
| 제약 Bristol Myers Squibb | DGX, AI Enterprise, MONAI | 컴퓨팅 연구·의료 영상 | 재현성·검증·개인정보 |

모든 사업부가 모든 제품을 도입했다고 해석하지 않습니다. RBC 사례의 과거 NeMo Agent Toolkit은 신규 구축에 권장하지 않으며 [지원 종료 및 이전](08-agentic-ai-and-rag.ko.md)을 확인합니다. 연구 활용은 임상 승인과 다릅니다.

## 한국 기업 적용
- 반도체·전자: MES 검사 데이터, Metropolis/DeepStream 불량 분석, Omniverse 레이아웃. 불량 미검출·오검출·Downtime·추적을 측정하며 최종 품질 판정은 독립 통제합니다.
- 금융/보험: 승인 규정집 RAG, 검색 및 의사결정 보조. AI 단독으로 신용·고용·보험 결과를 결정하지 않습니다. 규정 버전·개인정보·권한을 시험합니다.
- 물류/유통: RAPIDS 수요 특성, 지원 cuOpt 경로 최적화; 차량 용량·시간 제약 및 배송비·정시율을 검증합니다.
- 공공: 승인된 사내/프라이빗 추론·데이터 등급·감사·이식·조달 요건 점검.
- 의료: 적절한 임상/규제 검토 이전에는 연구/행정 지원으로 범위를 제한하며 환자 데이터를 보호합니다.

## PoV
업무 책임자·대표 데이터·기준선·목표·안전 검수를 설정하고 트래픽 구성·계절 등 요인을 통제한 전후 또는 A/B 비교를 수행합니다. 전체 비용 및 불확실성을 반영하고 비용 대비 편익이 부족하거나 통제 실패 시 중단합니다.

## 공식 참고 자료

- [Foxconn](https://www.nvidia.com/en-us/case-studies/foxconn-develops-physical-ai-enabled-smart-factories-with-digital-twins/)
- [Siemens](https://www.nvidia.com/en-in/customer-stories/siemens-accelerates-product-development-and-innovation-with-industrial-ai/)
- [Nasdaq](https://www.nvidia.com/en-us/case-studies/nasdaq/)
- [RBC Capital Markets](https://www.nvidia.com/en-us/case-studies/rbc-capital-markets/)
- [AT&T](https://www.nvidia.com/en-gb/case-studies/att-drives-ai-agents-with-nemo/)
- [Industry customer stories (Bristol Myers Squibb included)](https://www.nvidia.com/en-us/lp/executive-insights/customer-stories/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** PoC의 성능이 실제 업무에서 재현 안 됨

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 대표 작업량·데이터 권리·현장 기준선 확보 |
| 개발/통합·운영 진단 | 업무별 오류 유형·처리량·수동 재작업·단위 비용 비교 |
| 장애 시 완화·복구 | 대상 범위 축소와 인간 승인 단계 유지 |
| 종료 및 검수 | 대조군 대비 개선 및 규제·안전 요구 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
