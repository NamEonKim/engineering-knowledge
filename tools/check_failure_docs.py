"""Verify explicit coverage of the append-only failure-mode supplement."""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
paths = (root / "tools/failure-docs-manifest.txt").read_text().splitlines()
assert len(paths) == len(set(paths)) and paths, "Manifest empty or duplicate"
for name in paths:
    path = root / name
    assert path.exists(), name
    body = path.read_text()
    if name.endswith(".ko.md"):
        expected = ["## 설치·개발·도입·운영 특이사항 및 장애 대응",
                    "| 설치/도입 전 |", "| 개발/통합·운영 진단 |",
                    "| 장애 시 완화·복구 |", "| 종료 및 검수 |"]
    else:
        expected = ["## Installation, development, adoption and operational failure modes",
                    "| Pre-installation/adoption |", "| Development/integration and diagnosis |",
                    "| Mitigation and recovery |", "| Exit and acceptance |"]
    assert all(s in body for s in expected), name
print(f"Failure-mode supplement verified for {len(paths)} documents (structure, not execution evidence)")
