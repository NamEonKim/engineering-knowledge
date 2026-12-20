import unittest
from itsm.workflow import connect, ingest, queue_deployment, is_dispatchable

class ITSMWorkflowTest(unittest.TestCase):
    def setUp(self):
        self.db=connect()
        self.addCleanup(self.db.close)

    def event(self,eid,rev=1,digest="sha256:demo-a",state="PENDING"):
        return dict(event_id=eid,change_id="CHG-demo",revision=rev,digest=digest,state=state)

    def test_duplicate_and_conflicting_event(self):
        e=self.event("event1")
        self.assertEqual(ingest(self.db,e),"accepted")
        self.assertEqual(ingest(self.db,e),"duplicate")
        with self.assertRaises(ValueError): ingest(self.db,self.event("event1",state="APPROVED"))
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM inbox").fetchone()[0],1)

    def test_approval_required_exact_artifact(self):
        ingest(self.db,self.event("request1"))
        self.assertEqual(queue_deployment(self.db,"CHG-demo",1,"sha256:demo-a"),"blocked")
        ingest(self.db,self.event("approve1",state="APPROVED"))
        self.assertEqual(queue_deployment(self.db,"CHG-demo",1,"sha256:wrong"),"blocked")
        self.assertEqual(queue_deployment(self.db,"CHG-demo",1,"sha256:demo-a"),"queued")
        self.assertEqual(queue_deployment(self.db,"CHG-demo",1,"sha256:demo-a"),"duplicate")
        self.assertTrue(is_dispatchable(self.db,"CHG-demo",1,"sha256:demo-a"))

    def test_new_revision_and_stale_event(self):
        ingest(self.db,self.event("approve1",state="APPROVED"))
        queue_deployment(self.db,"CHG-demo",1,"sha256:demo-a")
        ingest(self.db,self.event("request2",rev=2,digest="sha256:demo-b"))
        self.assertEqual(ingest(self.db,self.event("late1",state="APPROVED")),"stale")
        self.assertFalse(is_dispatchable(self.db,"CHG-demo",1,"sha256:demo-a"))
        self.assertEqual(queue_deployment(self.db,"CHG-demo",2,"sha256:demo-b"),"blocked")
        ingest(self.db,self.event("approve2",2,"sha256:demo-b","APPROVED"))
        self.assertEqual(queue_deployment(self.db,"CHG-demo",2,"sha256:demo-b"),"queued")

    def test_reject_and_schema_validation(self):
        ingest(self.db,self.event("reject1",state="REJECTED"))
        self.assertEqual(queue_deployment(self.db,"CHG-demo",1,"sha256:demo-a"),"blocked")
        with self.assertRaises(ValueError): ingest(self.db,self.event("approve1",state="APPROVED"))
        with self.assertRaises(ValueError): ingest(self.db,self.event("bad",rev=-1))
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM inbox").fetchone()[0],1)

if __name__=="__main__":
    unittest.main()
