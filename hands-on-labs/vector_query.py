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
print('PASS: scoped query returned IDs 1, 2; tenant b excluded')
