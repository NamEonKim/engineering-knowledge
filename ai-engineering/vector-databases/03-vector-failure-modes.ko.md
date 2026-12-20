# Vector DB 도입 장애·성능 검수·복구

[English](03-vector-failure-modes.md) · [Vector DB 비교 및 쿼리](02-vector-db-practical.ko.md)

## 도입 설계

RDBMS 원장은 유지하고 검색용 파생 데이터를 별도 인덱스에 구축하는 경우가 많다. 검색 서비스가 비정상이어도 주문/결제 같은 원장 거래를 중단시키지 않는 경계를 설계한다. 검색 결과에 원장 권한·삭제 상태를 다시 적용하는 것이 필요한 경우도 있다. 벡터 저장소를 원장으로 사용한다면 해당 제품의 transaction, consistency, backup, deletion 보장을 별도 검증한다.

용량 가정 예: 100만 개 × 768차원 × float32 4바이트 = 3.072 GB(약 2.86 GiB) 원시 벡터만의 크기다. HNSW 그래프·payload·복제·WAL·snapshot·빌드 중 공간은 별도 측정한다. float32 예시를 실제 청구 비용으로 간주하지 않는다.

| 공통 실패 | 진단 | 대응/검증 |
|---|---|---|
| 차원·dtype 불일치 | 모델 revision·collection schema·입력 길이 확인 | 입력 검증, 다른 모델은 새 collection; 두 인덱스 혼합 금지 |
| cosine/inner-product/L2 착오 | 동일 소량 벡터를 exact 검색, score 정렬 방향 확인 | metric 통일, 정규화 계약, golden query 테스트 |
| 누락·삭제 지연 | source ID, event watermark, vector ID 대사 | 멱등 upsert, tombstone, checkpoint replay, 삭제 후 검색 0건 |
| ANN recall 하락 | 같은 필터·데이터로 exact top-k 비교 | 탐색 파라미터 별 검수; p95/p99·recall·메모리 균형 |
| ACL 필터 누락 | 동일 벡터를 다른 tenant에 넣고 negative test | 서버 측 filter 강제, 검색 후 권한 재확인, 실패 시 deny |
| 인덱스 장애·재구축 | build progress, disk/VRAM, compaction 및 queue | 별도 인덱스 구축 후 전환; 이전 index 보존과 rollback |
| API 429/5xx | quota·concurrency·timeout·provider health 확인 | bounded retry+jitter, circuit breaker, 검색 degraded mode |
| 백업/복구 실패 | snapshot age·복원 대상·원장 watermark 확인 | 지원 복원 경로로 별도 환경 복원, replay와 ACL 검증 |

## 제품별 운영 차이

| 제품 | 특이사항 및 장애 | 확인과 조치 |
|---|---|---|
| PostgreSQL/pgvector | extension 미설치, 느린 filtered ANN, lock/WAL 증가 | `SELECT extversion FROM pg_extension WHERE extname = 'vector';`, `EXPLAIN`으로 query/index 확인; 필요한 filter index와 query plan 실험, DB 복원 계획 |
| Qdrant | collection dimension 오류, payload index 누락, shard/replica 상태 | `GET /collections/{collection}`와 운영 metrics, exact query 대조; payload index 및 승인된 별도 collection 재색인 |
| Milvus | collection load 미완료·index 구축/메모리 부족 | SDK collection/index 상태 및 load progress, query node 지표; 필수 collection load·용량 계획·복원 시험 |
| Weaviate | schema/vectorizer 설정 충돌·class/collection 변경 | collection 설정·vectorizer model·리소스 상태; versioned collection 생성 후 평가 |
| Pinecone | namespace/filter 실수·quota·429·eventual visibility | index 설정, namespace·dimension·응답 코드, fetch/read-after-write 기준 확인; backoff와 재색인 전략 |
| Chroma | local persistent path·프로세스 동시 접근·metadata filter | DB 경로/권한·지원 deployment mode·count 확인; 지원 persistence/backup 방식으로 복원, 공유 파일 직접 수정 금지 |
| Elasticsearch | dense_vector mapping/차원·shard/refresh·heap | `GET /INDEX/_mapping`, `GET /_cluster/health`, search profile(테스트 환경); 새 index+alias 전환, snapshot 검증 |
| OpenSearch | k-NN mapping/engine·native memory breaker·segment 구축 | mapping·cluster health·k-NN metrics; 지원 engine과 dimension 확인, 새 index 구축 후 alias 전환 |

명령은 승인된 테스트 환경에서 읽기 전용 계정으로 사용한다. 제품별 endpoint와 설정은 배포 버전에서 검증하고, 여기서는 Qdrant 로컬 SDK 외 서버 실습을 실행하지 않았다.

## 벤치마크 계약

고정 dataset/model/query/filter와 random seed를 남긴다. exact 결과 집합 E와 ANN 결과 A의 recall@k는 |E ∩ A| / |E| (E가 비어있으면 N/A). tie 처리는 사전 정의하며, k 미만 결과는 실제 E 크기로 나눈다. warm/cold cache, concurrency, filtering selectivity, ingestion 동시 여부와 CPU/RAM/disk를 별도 기록한다. p95/p99는 반복 조회 분포에서 측정하며 단일 query 시간을 p95라 부르지 않는다. 보안 negative test 실패는 성능 점수와 무관하게 출시 중단 조건이다.

## 실행 증거

```bash
python -m pip install -r requirements-vector-lab.txt
python hands-on-labs/vector_query.py
python hands-on-labs/vector_failure_lab.py
```

로컬 Qdrant SDK의 차원 오류 거부, tenant isolation, 삭제 및 재시작 persistence, exact 검색과 기대 결과를 검사한다. 로컬 모드는 분산 shard·복제·ANN 성능·서버 보안을 입증하지 않는다.

공식 참고: [pgvector](https://github.com/pgvector/pgvector), [Qdrant](https://qdrant.tech/documentation/), [Milvus](https://milvus.io/docs), [Weaviate](https://docs.weaviate.io/), [Pinecone](https://docs.pinecone.io/), [Chroma](https://docs.trychroma.com/), [Elasticsearch](https://www.elastic.co/guide/index.html), [OpenSearch](https://docs.opensearch.org/).
