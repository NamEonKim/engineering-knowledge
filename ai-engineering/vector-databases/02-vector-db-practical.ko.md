# Vector DB 실무: RDBMS 비교·쿼리·검색 정확도·운영

[English](02-vector-db-practical.md) · [기존 제품 비교 가이드](vector-database-guide.ko.md) · [RAG](../rag/rag-architecture-and-evaluation.ko.md)

## 왜 필요한가? RDBMS와 차이

일반 RDBMS는 행·열, 기본/외래키, JOIN, 조건 검색과 ACID 트랜잭션에 강하다. 예를 들어 '백업 파일' 문자열 조건은 '데이터 복구 절차'처럼 표현이 다른 문서를 놓칠 수 있다. 임베딩 모델은 문맥을 수치 벡터로 변환하고 벡터 검색은 의미가 가까운 후보를 찾는다. RAG는 후보를 원문·권한과 검증하고 LLM에 전달한다. Vector DB는 원본 정합성이나 사실성을 보장하지 않으며 금융 거래의 원장을 대체하지 않는다.

| 구분 | RDBMS | Vector DB |
|---|---|---|
| 데이터 | 행·열, 정형 계약 | 벡터 + payload |
| 쿼리 | WHERE / JOIN / GROUP BY | top-k / nearest neighbor / filter |
| 정확성 | 제약·거래·정확한 조건 | 거리·recall·최신성 |
| 인덱스 | B-tree / hash | HNSW / IVF / exact |
| 선택 | 주문·재고·원장 | 의미 검색·RAG·추천 |

두 기술은 배타적이지 않다. PostgreSQL+pgvector는 정형 데이터와 벡터를 SQL로 함께 다룬다. 독립 확장·업무 격리·검색 특화 기능이 측정으로 필요할 때 전용 DB를 검토한다.

## 준비·설치 및 사용 순서
Python 3.11+ 가상 환경에서 Qdrant 로컬 실습은 아래 코드와 고정 버전 SDK를 사용한다. PostgreSQL 예제는 별도 설치된 pgvector 확장 포함 실습 DB와 확장 생성 권한이 필요하다. 각 제품의 GUI·CLI 및 배포 최신 절차는 아래 공식 문서에서 지원 버전을 선택한다. 서버형 제품은 승인된 로컬/스테이징 인스턴스에서 TLS·인증·네트워크·스토리지부터 검증한다.

```bash
python -m pip install qdrant-client==1.15.1
python hands-on-labs/vector_query.py
```

## PostgreSQL / pgvector — SQL
```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS vector_lab (
  id bigint PRIMARY KEY, tenant_id text NOT NULL,
  body text NOT NULL, embedding vector(3) NOT NULL
);
INSERT INTO vector_lab VALUES
  (1,'a','database backup','[1,0,0]'),
  (2,'a','frontend rendering','[0,1,0]'),
  (3,'b','restricted backup','[1,0,0]')
ON CONFLICT (id) DO UPDATE SET body=EXCLUDED.body, embedding=EXCLUDED.embedding
WHERE vector_lab.tenant_id=EXCLUDED.tenant_id;
-- In production derive tenant from authenticated identity and bind parameters.
SELECT id, body, 1-(embedding <=> '[1,0,0]'::vector) AS cosine_similarity
FROM vector_lab WHERE tenant_id='a'
ORDER BY embedding <=> '[1,0,0]'::vector LIMIT 2;
CREATE INDEX IF NOT EXISTS vector_lab_hnsw ON vector_lab USING hnsw (embedding vector_cosine_ops);
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM vector_lab WHERE tenant_id='a'
ORDER BY embedding <=> '[1,0,0]'::vector LIMIT 2;
-- scoped delete of synthetic data only:
DELETE FROM vector_lab WHERE tenant_id='a' AND id=2;
```
<=>는 cosine distance로 가까울수록 작다. 결과는 tenant a의 ID 1, 2이며 b는 제외된다. 작은 데이터에서는 플래너가 순차 스캔을 선택할 수 있다. 실제 앱은 사용자 입력을 바인딩하고 DB/서버에서 테넌트 권한을 강제한다.

## Qdrant — Python SDK
```python
from qdrant_client import QdrantClient, models
client = QdrantClient(":memory:")
client.create_collection("lab", vectors_config=models.VectorParams(size=3, distance=models.Distance.COSINE))
client.upsert("lab", [
    models.PointStruct(id=1, vector=[1,0,0], payload={"tenant_id":"a","body":"database backup"}),
    models.PointStruct(id=2, vector=[0,1,0], payload={"tenant_id":"a","body":"frontend rendering"}),
    models.PointStruct(id=3, vector=[1,0,0], payload={"tenant_id":"b","body":"restricted backup"})])
acl = models.Filter(must=[models.FieldCondition(key="tenant_id", match=models.MatchValue(value="a"))])
hits = client.query_points("lab", query=[1,0,0], query_filter=acl, limit=2).points
assert [p.id for p in hits] == [1,2]
client.close()
```
기존 가이드의 임의 문자열 ID(doc-42#chunk-0)는 정수 또는 UUID로 변환한다. 3차원 벡터는 실습용 합성 데이터이며 실제 의미 모델이 아니다. 컬렉션 재생성 대신 버전 컬렉션을 사용하고 서버 환경에는 인증과 ACL을 적용한다.

## 다른 제품의 검색 쿼리
다음은 제품별 SDK/스키마 연결을 완료한 뒤 사용하는 참조 예제이며 Qdrant 외 제품은 실행 검증하지 않았다.

### Chroma
Python 내장 클라이언트; 명시적 임베딩으로 컬렉션 생성·메타데이터 필터 검색.
```python
import chromadb
c = chromadb.EphemeralClient().get_or_create_collection("lab")
c.upsert(ids=["1","2"], embeddings=[[1,0,0],[0,1,0]], metadatas=[{"tenant_id":"a"},{"tenant_id":"a"}], documents=["backup","frontend"])
hits = c.query(query_embeddings=[[1,0,0]], where={"tenant_id":"a"}, n_results=2)
c.delete(ids=["2"], where={"tenant_id":"a"})
```
[공식 문서](https://docs.trychroma.com/)


### Weaviate
외부 벡터와 tenant_id 프로퍼티가 있는 기존 컬렉션, Python v4 API.
```python
from weaviate.classes.query import Filter, MetadataQuery
col = client.collections.use("Lab")
hits = col.query.near_vector(near_vector=[1,0,0], filters=Filter.by_property("tenant_id").equal("a"), limit=2, return_metadata=MetadataQuery(distance=True))
```
[공식 문서](https://docs.weaviate.io/weaviate/search/similarity)


### Milvus
vector 필드·기본 ID·tenant_id 스칼라·COSINE 인덱스가 설정된 컬렉션.
```python
hits = client.search(collection_name="lab", data=[[1,0,0]], filter='tenant_id == "a"', limit=2, output_fields=["tenant_id"])
```
[공식 문서](https://milvus.io/docs/quickstart.md)


### Pinecone
3차원 cosine 인덱스, 인가된 namespace 및 메타데이터 필터.
```python
index.upsert(vectors=[{"id":"1","values":[1,0,0],"metadata":{"tenant_id":"a"}}], namespace="tenant-a")
hits = index.query(namespace="tenant-a", vector=[1,0,0], top_k=2, filter={"tenant_id":{"$eq":"a"}}, include_metadata=True)
index.delete(ids=["1"], namespace="tenant-a")
```
[공식 문서](https://docs.pinecone.io/)


### OpenSearch
k-NN 활성화 인덱스, knn_vector(3), keyword tenant와 필터 지원 엔진; Elasticsearch DSL과 다름.
```json
POST /lab/_search
{
  "size": 2,
  "query": {"knn":{"embedding":{"vector":[1,0,0],"k":2,"filter":{"term":{"tenant_id":"a"}}}}}
}
```
[공식 문서](https://docs.opensearch.org/latest/vector-search/)


### Elasticsearch
호환 버전 및 차원의 dense_vector 인덱스, top-level kNN 요청.
```json
POST /lab/_search
{
  "knn": {"field":"embedding","query_vector":[1,0,0],"k":2,"num_candidates":10,"filter":{"term":{"tenant_id":"a"}}}
}
```
[공식 문서](https://www.elastic.co/guide/en/elasticsearch/reference/current/knn-search.html)


## Staff / Principal 성능 및 데이터 운영
100만 벡터 × 1536차원 × float32(4바이트) = 약 6.144GB 원본 벡터 크기. 그래프·payload·복제·백업·메모리 오버헤드는 별도다. HNSW M, ef_construction, 검색 ef를 조정하면서 recall@k와 p95/p99, 인덱스 구축시간, 갱신률을 측정한다. IVF는 리스트 분할과 probe 수를 검토하며 선택은 제품 버전별로 검증한다. 필터가 강한 조건에서 recall이 달라질 수 있으므로 정확 검색과 비교한다. 동일 모델/차원/metric을 고정한 뒤 새 버전을 별도 인덱스로 백필하고 이중 읽기·품질 검증·전환·롤백을 설계한다.

운영 검수: 삭제 전파·테넌트 격리·재구축·복원 RPO/RTO·문서 출처와 버전·검색 품질·쿼리 비용을 측정한다. RAG의 정답 평가는 검색 recall과 응답 근거 평가를 분리한다.

- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant points](https://qdrant.tech/documentation/concepts/points/)
- [Qdrant local quickstart](https://qdrant.tech/documentation/quickstart/)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** ANN recall 하락·filtered search 지연

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 모델 ID·차원·distance·필터 인덱스 및 exact baseline 확인 |
| 개발/통합·운영 진단 | recall@k·p95/p99·메모리·tenant 필터별 결과 비교 |
| 장애 시 완화·복구 | 파라미터는 오프라인 검증 후 canary, 새 인덱스와 alias로 복구 |
| 종료 및 검수 | exact 기준 recall·ACL negative test·복원 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md) · [Vector DB 제품별 장애와 검수](03-vector-failure-modes.ko.md)
