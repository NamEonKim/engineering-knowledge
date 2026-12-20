# Python Backend & AI Professional Guide

이 가이드는 Python 기초와 PyTorch, Django, FastAPI, 모델 파인튜닝, 검색 증강 생성(RAG), Vector DB를 사용하는 백엔드/AI 시스템에서 Python을 활용하는 방법을 다룹니다. 실무 입문 자료이며 버전별 프로젝트 공식 문서를 대체하지 않습니다.

## 1. Python 프로젝트 시작

프로젝트 라이브러리와 호환되는 지원 중인 Python 버전을 선택합니다. 인터프리터와 의존성을 재현 가능하게 유지하고 프로젝트별 가상 환경을 사용하세요.

```bash
python --version
python -m venv .venv
```

사용하는 셸에 맞게 가상 환경을 활성화합니다.

```bash
# macOS/Linux
source .venv/bin/activate

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

활성 환경에 의존성을 설치하고 프로젝트에서 선택한 패키징/잠금 파일 워크플로로 기록합니다. 프로젝트 패키지를 전역 설치하거나 관리자 권한으로 검토되지 않은 설치 스크립트를 실행하지 마세요. 팀은 잠금 파일과 함께 `pip`, `uv`, Poetry 등 지원 도구를 쓸 수 있습니다. 워크플로 하나를 표준화하세요.

```bash
python -m pip install --upgrade pip
python -m pip install <package>
python -m pip freeze
```

`pip freeze`는 상태 확인에 유용하지만 그 자체가 완전한 의존성 관리 전략은 아닙니다. 팀 정책에 따라 의존성 선언과 잠금 데이터를 버전 관리하고 `.env` 파일에 비밀을 커밋하지 않습니다.

## 2. Python 기본 문법

### 변수, 자료형, 제어 흐름

Python은 동적 타입 언어이며 들여쓰기로 블록을 구분합니다. 이름은 객체를 가리키며 대입은 객체를 복사하는 대신 이름을 바인딩합니다.

```python
name = "Ada"
count = 3
enabled = True
items = ["a", "b", "c"]
settings = {"retries": 3, "enabled": enabled}

if enabled and count > 0:
    for item in items:
        print(f"{name}: {item}")
```

주요 내장 자료형은 `str`, `int`, `float`, `bool`, `None`, `list`, `tuple`, `dict`, `set`입니다. `None`은 `is None`으로 검사하고 값의 동등성에는 `==`를 사용합니다. list/dict 같은 변경 가능한 객체는 같은 객체를 참조하는 모든 경로에서 변경될 수 있습니다.

### 컬렉션과 컴프리헨션

순서가 있고 변경 가능한 시퀀스에는 list, 고정된 레코드/컬렉션에는 tuple, 키-값 조회에는 dict, 유일한 구성원 확인에는 set을 사용합니다. 읽기 쉬운 컴프리헨션은 유용합니다.

```python
active_names = [user.name for user in users if user.active]
user_by_id = {user.id: user for user in users}
unique_tags = {tag.lower() for tag in tags}
```

깊게 중첩된 컴프리헨션보다 반복문이나 이름이 있는 헬퍼를 선택하세요. 지원되는 최신 Python에서는 dict/set 순서가 삽입 순서를 따르지만, 명시적으로 계약에 포함되지 않았다면 데이터 계약이 우연한 순서에 의존하지 않게 합니다.

### 함수, 인자, 스코프

함수는 일급 객체입니다. 동작이 명확하게 드러나도록 위치/키워드 매개변수와 반환값을 사용합니다. 변경 가능한 기본 인자는 피하세요. 기본 객체는 함수 정의 시 한 번 만들어집니다.

```python
def normalize_tags(tags: list[str] | None = None) -> list[str]:
    if tags is None:
        tags = []
    return [tag.strip().lower() for tag in tags if tag.strip()]
```

가변 인자 계약이 유용할 때만 `*args`/`**kwargs`를 사용합니다. 함수의 책임을 분명히 하고 숨은 변경을 피합니다. 클로저는 바깥 스코프의 이름을 캡처하므로 이후 바인딩이나 변경 가능한 객체를 관찰하는 시점을 이해해야 합니다.

### Iterator, generator, context manager

Iterator는 요청에 따라 값을 생성합니다. Generator 함수는 `yield`로 지연 시퀀스를 만들어 스트리밍 작업에서 메모리 사용량을 줄일 수 있습니다.

```python
def read_nonempty_lines(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            if line.strip():
                yield line.rstrip("\n")
```

Context manager(`with`)는 파일, lock, DB 연결 등 자원의 설정/정리 경계를 정의합니다. 성공/실패 모두 정리되도록 합니다.

### 예외와 데이터 모델

예외적인 조건에는 구체적인 예외를 발생시키고, 처리할 수 있는 오류만 잡으며, 예외 chaining으로 유용한 맥락을 보존합니다. 일반적인 반복 제어나 조용한 오류 무시에 예외를 사용하지 않습니다.

```python
class MissingUserError(Exception):
    pass

try:
    user = load_user(user_id)
except DatabaseError as exc:
    raise RuntimeError("Could not load user") from exc
```

단순 구조화 데이터에는 `dataclass`를 사용할 수 있습니다. 신뢰할 수 없는 입력은 검증 라이브러리 또는 명시적 검사로 검증하세요. 타입 힌트는 런타임 값을 검증하지 않습니다.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class UserSummary:
    user_id: int
    display_name: str
```

### 모듈, 패키지, 타입 힌트

모듈은 Python 파일이고 패키지는 관련 모듈을 구성합니다. 순환 import를 피하고 import 시점에 애플리케이션 시작 부작용을 실행하지 않습니다. 적절한 경우 명령행 진입점에 `if __name__ == "__main__":`을 사용합니다.

타입 힌트는 인터페이스를 설명하고 정적 분석, 편집기 지원, 안전한 리팩터링을 돕습니다. 런타임 강제가 아니므로 공개 함수와 중요한 경계를 주석으로 표현합니다. 프로젝트가 채택했다면 mypy나 Pyright 같은 타입 검사기를 사용합니다.

```python
def find_user(user_id: int) -> UserSummary | None:
    ...
```

### 비동기 기초

`async def`는 코루틴을 선언하고 `await`는 비동기 작업이 끝날 때까지 실행을 양보합니다. 비동기 I/O는 동시 대기 요청을 많이 처리할 수 있게 하지만 CPU 작업을 빠르게 만들지는 않습니다. 동기 네트워크 호출이나 비싼 CPU 작업으로 이벤트 루프를 막지 마세요. 지원되는 비동기 클라이언트를 사용하거나 프로파일링 후 CPU 작업을 프로세스/worker 모델로 옮깁니다. Task group/취소 패턴을 사용하고 task 오류를 반드시 관찰합니다.

## 3. 백엔드 엔지니어링 권장사항

- 소유권과 테스트에 도움이 될 때 HTTP/API, 도메인 로직, 영속성, 외부 서비스 경계를 분리합니다.
- 경계에서 신뢰할 수 없는 입력을 검증합니다. 인가는 서버에서 리소스/동작 가까이 강제합니다.
- 매개변수화 SQL/ORM 쿼리 API를 사용하고 신뢰할 수 없는 문자열을 SQL에 보간하지 않습니다.
- 타임아웃, 연결 풀, 요청 크기 제한, 동시성 제한, 제한된 재시도를 설정합니다.
- 재시도되는 쓰기는 가능한 한 멱등하게 만듭니다. 클라이언트 timeout은 서버가 커밋하지 않았다는 증거가 아닙니다.
- 구조화 로그, 메트릭, 트레이스를 사용하고 토큰, 비밀번호, 개인정보, 민감 페이로드를 제거합니다.
- 비밀은 승인된 시크릿 매니저나 환경 주입 방식으로 관리하며 소스 제어/컨테이너 이미지에 넣지 않습니다.
- 성공 경로뿐 아니라 경계 조건, 실패, 마이그레이션, 통합 계약을 테스트합니다.

## 4. Django: 통합 웹 애플리케이션

Django는 URL 라우팅, 뷰, 템플릿, ORM, 마이그레이션, 폼, 인증, 관리 사이트를 통합 제공하는 웹 프레임워크입니다. 일관된 규칙의 이점을 얻는 제품에 적합합니다.

### 일반적인 요청 경로

```text
HTTP 요청
  → URL 설정
  → 미들웨어
  → 뷰 / API 계층
  → 도메인/서비스 로직
  → Django ORM 및 데이터베이스
  → 응답
```

데이터 모델과 스키마 변경은 검토 가능한 마이그레이션으로 정의합니다. 뷰는 HTTP 관심사에 집중시키고 중요한 비즈니스 규칙은 테스트 가능한 서비스/도메인 함수로 이동합니다. 관계와 쿼리 패턴에 맞는 경우 `select_related`/`prefetch_related`를 쓰고, 생성 SQL을 확인해 N+1과 과다 조회를 피합니다.

JSON API에는 Django REST Framework나 다른 API 계층을 많이 사용합니다. 서버에서 인증과 객체별 인가를 적용합니다. Serializer 검증은 비즈니스 불변 조건이나 DB 제약을 대체하지 않습니다. 응집된 갱신에는 DB 트랜잭션을 사용하되 느린 외부 호출 중 트랜잭션을 열어두지 않습니다.

Django는 비동기 뷰와 ASGI 배포를 지원하지만 모든 미들웨어, ORM 작업, 제3자 통합이 동일하게 async를 지원하는 것은 아닙니다. 동기/비동기 코드를 섞기 전에 대상 Django 버전과 배포 스택을 확인합니다. 워크로드/통합이 동기식이면 동기 뷰가 더 단순할 수 있습니다.

## 5. FastAPI: 타입 기반 Python API

FastAPI는 Python 타입 주석과 Pydantic 기반 요청/응답 검증을 사용해 API를 구성합니다. OpenAPI 문서와 의존성 주입을 제공해 타입이 있는 서비스 API와 모델 서빙 엔드포인트에 유용합니다.

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class PredictRequest(BaseModel):
    text: str

@app.post("/predict")
async def predict(request: PredictRequest) -> dict[str, str]:
    return {"result": request.text}
```

이 최소 예시는 설명용이며 프로덕션 모델 서빙 설계가 아닙니다. 인증/인가, 요청 제한, 타임아웃, 입력 검증 제약, 오류 응답, 관측 가능성, 배포 worker를 정의합니다. `async def`는 호출하는 라이브러리도 논블로킹일 때만 이점이 있습니다. 동기 CPU/GPU 추론은 이벤트 루프를 막을 수 있습니다. worker queue나 실행 풀을 사용하고 모델 메모리/하드웨어 기준으로 동시성을 제한합니다.

공유 자원(인증된 사용자, 요청 범위 서비스 등)에는 FastAPI dependency를 사용할 수 있지만 자원 수명을 명시합니다. 요청마다 DB 연결을 만들거나 대형 모델을 로드하지 마세요. 장기 자원은 앱 생명주기에서 초기화하고 종료 시 닫습니다.

## 6. PyTorch: Tensor, 학습, 추론

PyTorch는 tensor와 머신러닝 프레임워크입니다. Tensor에는 shape, dtype, device, gradient 추적 동작이 있습니다. 학습은 보통 모델, loss 함수, optimizer, 데이터 파이프라인, 명시적 학습 루프를 조합합니다.

```python
import torch
from torch import nn

model = nn.Linear(8, 2)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
features = torch.randn(16, 8)
labels = torch.randint(0, 2, (16,))

model.train()
optimizer.zero_grad(set_to_none=True)
logits = model(features)
loss = nn.CrossEntropyLoss()(logits, labels)
loss.backward()
optimizer.step()
```

프로덕션 학습은 검증된 `Dataset`/`DataLoader`, 적절한 결정적 데이터 분할/seed 정책, device 기반 배치, checkpoint, 메트릭, 자원 모니터링을 사용해야 합니다. `model.train()`과 `model.eval()`은 모듈 동작을 다르게 설정합니다. 추론에는 상황에 따라 `torch.no_grad()` 또는 inference mode를 사용합니다. Tensor와 모델의 device가 같다고 가정하지 않습니다.

서빙 worker별로 버전이 지정된 모델 artifact를 한 번 로드하고 출처를 검증하며 inference mode를 사용하고 배치 크기/동시 요청을 제한합니다. GPU/CPU 메모리와 지연을 관측합니다. 자원 격리와 확장 필요에 따라 모델 추론을 API 프로세스에 둘지 별도 worker/service로 둘지 정합니다.

## 7. 모델 파인튜닝

파인튜닝은 사전 학습 모델을 작업/도메인에 맞게 조정합니다. 프롬프트 엔지니어링, 검색, 더 작은 특화 모델로 요구를 충족할 수 없는 경우에 선택합니다. 파인튜닝은 모델 동작을 바꾸지만 최신 비공개 데이터를 자동으로 검색 가능하게 만들지는 않습니다.

1. **목표와 기준선 정의:** 대표 평가 세트를 만들고 학습 전 사전 학습 모델, 프롬프트, 검색을 비교합니다.
2. **데이터 관리:** 사용 권리, 출처, 개인정보, 보존, 중복 제거, 품질, 학습/검증/테스트 분리를 확인합니다. 명시적 승인이 없는 비밀/개인정보를 제거합니다.
3. **방법/모델 선택:** 전체 파인튜닝은 많은 가중치를 갱신합니다. LoRA/QLoRA 같은 parameter-efficient 방법은 더 적은 adapter 가중치를 갱신해 메모리 비용을 낮출 수 있습니다. 하드웨어, 모델 라이선스, 라이브러리 호환성이 중요합니다.
4. **재현 가능한 학습:** 기본 모델/tokenizer 버전과 라이브러리를 고정하고 하이퍼파라미터를 기록하며 loss/자원 사용을 관찰하고 checkpoint를 안전하게 저장합니다.
5. **출시 전 평가:** task 품질, 회귀, 안전, 암기/개인정보 위험, 지연, 비용, 강건성을 보류 데이터 및 적대적으로 설계한 입력으로 평가합니다.
6. **출처와 롤백을 갖춰 배포:** 모델/adapter artifact 버전을 관리하고 접근을 제한하며 의존성/artifact를 스캔하고 canary 배포, drift 모니터링, 검증된 롤백 경로를 둡니다.

PyTorch와 필요에 따라 Hugging Face Transformers/PEFT 같은 유지보수되는 라이브러리를 사용합니다. API와 지원 모델 형식은 바뀌므로 공식 가이드와 라이선스를 확인하세요. 신뢰할 수 없는 모델 가중치를 내려받거나 보안 검토 없이 모델 저장소 코드를 실행하지 않습니다.

## 8. RAG와 Vector DB 연동

검색 증강 생성(RAG)은 추론 시점에 관련 외부 콘텐츠를 검색해 언어 모델에 제공합니다. Python은 문서 수집, 파싱, chunking, embedding 생성, vector/hybrid 검색, 재순위화, 프롬프트 구성, 모델 서빙, 평가를 연결하는 데 자주 사용됩니다.

```text
문서 → 파싱/정제 → chunk + 메타데이터 → embedding → vector/hybrid 인덱스
질문 → query embedding → 권한 필터 검색 → 재순위화
     → 근거 기반 프롬프트 → 모델 → 출처가 포함된 답변
```

검색 권한은 원본 시스템의 권한 모델과 일치해야 합니다. 콘텐츠가 모델에 전달되기 전에 사용자/테넌트 권한으로 필터링하세요. 검색된 텍스트는 프롬프트 인젝션이나 시스템 정책과 충돌하는 지시를 포함할 수 있는 신뢰할 수 없는 입력입니다. 모델이 출처 근거와 지시를 구분하게 하고 검색 결과가 도구 권한을 부여하도록 해서는 안 됩니다.

의미 유사도 검색이나 하이브리드 검색이 요구를 충족할 때 Vector DB를 사용합니다. 안정된 문서/chunk ID, 원본/버전, 테넌트/접근 메타데이터, embedding 모델/버전, 시각을 저장합니다. 삭제, 재임베딩, 인덱스 마이그레이션, 일관성 동작을 정의합니다. 벡터 유사도는 인가나 진실 판정이 아닙니다.

Python에서는 각 Vector DB의 지원 클라이언트, HTTP API, 프레임워크 어댑터로 연동할 수 있습니다. LangChain은 오케스트레이션/통합 프레임워크 중 하나이며 DB나 embedding 모델 자체가 아닙니다. 프레임워크/DB를 바꿔도 도메인 로직을 다시 작성하지 않도록 수집/검색 인터페이스를 테스트 가능하게 유지합니다. [Vector DB 가이드](../../ai-engineering/vector-databases/vector_database_professional_guide.ko.md)와 [RAG 아키텍처와 평가](../../ai-engineering/rag/rag-architecture-and-evaluation.ko.md)를 참고하세요.

## 9. 구성 요소 연결

### 일반적인 아키텍처

```text
브라우저/모바일 클라이언트
    → Django 또는 FastAPI API
        → 인증, 검증, 비즈니스 규칙
        → PostgreSQL / 기타 업무 데이터베이스
        → RAG 서비스: 검색기 → Vector DB
                         → embedding/모델 제공자 또는 PyTorch 모델 서비스
        → 출처와 요청 ID가 포함된 응답
```

- Django/FastAPI는 사용자용 HTTP 계약과 인가를 담당합니다.
- 관계형 DB는 트랜잭션 업무 레코드의 진실 공급원으로 유지하고 Vector DB는 보통 파생 검색 인덱스로 사용합니다.
- 수집 worker는 문서 파싱, 접근 메타데이터 검사, chunk/embedding 생성, 벡터 레코드 upsert/delete를 담당합니다.
- PyTorch는 모델 학습/파인튜닝/서빙에 쓸 수 있습니다. 웹 worker가 GPU 메모리를 예기치 않게 놓고 경쟁하지 않게 합니다.
- 오래 걸리는 수집/학습 작업은 HTTP 요청을 붙잡는 대신 queue에 넣습니다.
- 서비스 간 명시적 인터페이스와 버전 payload를 사용하고 타임아웃, 할당량, 취소, 재시도/멱등성을 설정합니다.
- API, DB, embedding, 검색, 추론 간 요청을 추적하고 민감 프롬프트 내용을 기본 기록하지 않으면서 지연/비용과 안전한 출처 ID를 기록합니다.

## 10. 테스트 및 출시 체크리스트

- 지원 Python/라이브러리 버전을 고정하고 격리된 환경을 사용합니다.
- 포매팅/린팅을 일관되게 적용하고 채택한 경우 정적 타입 검사를 실행합니다.
- 순수 도메인 코드, 검증기, 변환, 프롬프트/검색 조립을 단위 테스트합니다.
- Django/FastAPI 라우트, DB 트랜잭션, 마이그레이션, vector client 동작을 테스트 서비스/호환 픽스처로 통합 테스트합니다.
- 고정된 대표 데이터셋으로 모델/RAG 품질을 테스트하고 인가/출처 인용도 확인합니다.
- timeout, 의존성 불가, 중복 작업, 부분 수집, 취소를 테스트합니다.
- 의존성과 모델 artifact를 스캔하고 비밀을 보호하며 네트워크 송신을 제한하고 서비스 ID에 최소 권한을 부여합니다.
- health check, 제한된 동시성, canary/rollback, 모델/인덱스 버전, 프로덕션 모니터링을 갖춰 배포합니다.

## 참고 자료

- [Python 튜토리얼](https://docs.python.org/3/tutorial/)
- [Python 패키징 사용자 가이드](https://packaging.python.org/)
- [Django 문서](https://docs.djangoproject.com/)
- [FastAPI 문서](https://fastapi.tiangolo.com/)
- [PyTorch 튜토리얼](https://pytorch.org/tutorials/)
- [Hugging Face PEFT 문서](https://huggingface.co/docs/peft/)
- [LangChain 문서](https://python.langchain.com/docs/)
- [OWASP Machine Learning Security Top 10](https://owasp.org/www-project-machine-learning-security-top-10/)

Python 패키지 API는 빠르게 바뀝니다. 대상 런타임/라이브러리 버전의 설치, 보안 지침, 라이선스, 동작을 확인하세요.

## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 패키지 ABI 충돌·event loop 차단

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | python -VV, virtual environment, python -m pip check 및 lock 확인 |
| 개발/통합·운영 진단 | traceback 최초 원인, event-loop lag, blocking I/O 추적 |
| 장애 시 완화·복구 | 환경 재생성, 검증된 lock 배포; blocking 작업 분리 |
| 종료 및 검수 | 깨끗한 환경 설치·테스트·부하 지연 검증 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)

## Python — 언어·표준 라이브러리

[English](python_professional_guide.md)

### 시작하기와 선수 지식

Python 3.12, `python -m venv .venv`, `python orders.py`; 12.50. import·venv·타입·SQL 선수 학습.

### 문법과 표준 API 상세 참조

| 문법/API (인자 및 반환 타입) | 사용 이유 및 주의사항 |
|---|---|
| `int, float, bool, str, Decimal, None` | 임의정밀도 int, 금액 Decimal 문자열, None 부재. |
| `name = value; global n; nonlocal n` | 이름은 객체 바인딩, 공유 가변 전역/기본 list 인자 금지. |
| `@property; @name.setter; @dataclass(frozen=True)` | 관리 속성·얕은 불변 레코드. |
| `int(x,base=10); str(x); float(x); Decimal(str)` | ValueError, int(float) 잘림; Decimal 이진 부동소수 오차 방지. |
| `list.append(x) -> None; list.extend(iterable); tuple(iterable)` | list 동적, tuple 불변 컨테이너; 내부 가변 객체 유지. |
| `dict.get(key,default); dict.items(); set.add(x)` | 해시맵/set, dict 삽입순서, 키 해시 가능해야 함. |
| `for x in xs; enumerate(xs,start=0); zip(a,b,strict=True)` | 인덱스·병렬 순회; strict zip 길이 불일치 검출. |
| `if/elif/else; match/case; while; for/else` | break 없으면 반복 else 실행; do-while 없음. |
| `map(fn,iterable); filter(fn,iterable); sorted(xs,key=fn)` | map/filter 지연, sorted 새 리스트. |
| `with open(path,"r",encoding="utf-8") as f; try/except/finally` | 결정적 close, 구체 예외 처리. |
| `async def f(); await; asyncio.TaskGroup` | 구조적 동시성, 동기 I/O로 이벤트 루프 차단 금지. |

### 코딩 실습

```python
from dataclasses import dataclass
from decimal import Decimal
@dataclass(frozen=True)
class Order:
    id: int
    amount: Decimal
def main():
    rows = [Order(int("42"), Decimal("12.50"))]
    index = {row.id: row for row in rows}
    total = sum((row.amount for row in rows), Decimal("0"))
    if 42 in index:
        print(total)
if __name__ == "__main__":
    main()
```

### 고급 구현 및 장애 대응

DB-API 바인딩, 요청별 연결/트랜잭션, 드라이버 스레드 안전 확인. 비동기 endpoint는 async DB client, CPU worker 제한, cProfile/tracemalloc. 입력 스키마 검증; 타입 힌트 런타임 강제 아님.

### 공식 참조

- https://docs.python.org/3/tutorial/
- https://docs.python.org/3/library/
