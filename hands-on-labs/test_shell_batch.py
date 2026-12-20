import subprocess, tempfile, unittest
from pathlib import Path

SCRIPT=Path(__file__).parent/"shell/log-summary.sh"

class ShellBatch(unittest.TestCase):
    def test_success_replay_bad_input_and_lock(self):
        with tempfile.TemporaryDirectory() as directory:
            d=Path(directory); src=d/"input log.txt"; out=d/"summary file.txt"
            src.write_text("2026-01-01T00:00:00Z INFO order\n2026-01-01T00:00:01Z ERROR order\n2026-01-01T00:00:02Z ERROR order\n")
            def run(): return subprocess.run(["bash",str(SCRIPT),str(src),str(out)],capture_output=True,text=True)
            for _ in range(2):
                self.assertEqual(run().returncode,0)
                self.assertEqual(out.read_text(),"ERROR order 2\nINFO order 1\n")
            src.write_text("invalid record\n")
            self.assertNotEqual(run().returncode,0)
            self.assertEqual(out.read_text(),"ERROR order 2\nINFO order 1\n")
            self.assertFalse(Path(str(out)+".lock").exists())
            lock=Path(str(out)+".lock"); lock.mkdir()
            self.assertEqual(run().returncode,75)
            self.assertTrue(lock.exists())
            self.assertEqual(out.read_text(),"ERROR order 2\nINFO order 1\n")
