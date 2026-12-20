"""Local, disposable negative tests; no external service or credentials."""
from tempfile import TemporaryDirectory
import unittest
from qdrant_client import QdrantClient, models

class VectorFailureTests(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.client = QdrantClient(path=self.tmp.name)
        self.addCleanup(lambda: self.client.close())
        self.client.create_collection("lab", vectors_config=models.VectorParams(size=3, distance=models.Distance.COSINE))
        self.client.upsert("lab", [
            models.PointStruct(id=1, vector=[1,0,0], payload={"tenant_id":"a"}),
            models.PointStruct(id=2, vector=[0,1,0], payload={"tenant_id":"a"}),
            models.PointStruct(id=3, vector=[1,0,0], payload={"tenant_id":"b"})])

    def scoped_ids(self, tenant):
        filt = models.Filter(must=[models.FieldCondition(key="tenant_id", match=models.MatchValue(value=tenant))])
        return [p.id for p in self.client.query_points("lab", query=[1,0,0], query_filter=filt,
            search_params=models.SearchParams(exact=True), limit=3).points]

    def test_dimension_rejection(self):
        with self.assertRaises(ValueError):
            self.client.query_points("lab", query=[1,0], limit=1)
        self.assertEqual(self.scoped_ids("a"),[1,2])

    def test_tenant_isolation(self):
        self.assertEqual(self.scoped_ids("a"),[1,2])
        self.assertEqual(self.scoped_ids("b"),[3])
        self.assertEqual(self.scoped_ids("unknown"),[])

    def test_delete_and_restart(self):
        self.client.delete("lab", points_selector=models.PointIdsList(points=[1]), wait=True)
        self.client.close()
        self.client = QdrantClient(path=self.tmp.name)
        self.assertEqual(self.scoped_ids("a"),[2])
        self.assertEqual(self.scoped_ids("b"),[3])

if __name__ == "__main__":
    unittest.main(verbosity=2)
