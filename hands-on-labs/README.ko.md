# 실행 가능한 주문 서비스 실습

[English](README.md) · [아키텍처](../architecture/README.ko.md)

Python 3.11 이상 표준 라이브러리만 사용한다. HTTP → 주문 유스케이스 → SQLite 재고 변경·주문·아웃박스 원자 커밋을 실습한다. 초기 재고 5개, SKU P001. 실제 DB 연결 풀·인증·TLS·이벤트 발행기는 범위 밖이다. 로컬 127.0.0.1에서만 동작하며 운영 서버로 사용하지 않는다.

## 실행
```bash
python -m unittest discover -s hands-on-labs -p 'test_*.py' -v
python hands-on-labs/orders.py --db orders-lab.sqlite --port 8080
# separate terminal (PowerShell: curl.exe)
curl http://127.0.0.1:8080/health
curl -i -X POST http://127.0.0.1:8080/orders -H 'Content-Type: application/json' -H 'Idempotency-Key: demo-1' -d '{"sku":"P001","qty":2}'
```

새 DB에서 201과 주문 ID, 동일 요청 반복 시 200 및 동일 ID, 수량을 변경해 같은 키를 사용하면 409가 기대된다. Ctrl+C로 서버 종료. 실습 DB를 다시 사용할 경우 기존 데이터가 유지된다. 테스트 파일은 임시 DB만 사용한다.

## 심화
BEGIN IMMEDIATE가 SQLite writer를 직렬화한다. 조건부 UPDATE와 고유 키는 재고/중복 불변식을 유지한다. 아웃박스 row는 주문과 원자적으로 커밋되지만 실제 브로커 발행·재생·소비자 중복 제거는 추가 과제다. PostgreSQL 전환 시 격리·락·풀·실행 계획을 다시 시험하고 운영 플랫폼에서 보안 및 장애 복원을 검증한다.

코드 파일: `hands-on-labs/orders.py`, `hands-on-labs/test_orders.py`.

## Vector DB 검색 실습

[제품별 쿼리와 실행법](../ai-engineering/vector-databases/vector_database_professional_guide.ko.md)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** 실습이 머신 상태에 의존

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | 격리 환경·고정 의존성·임시 파일 사용 |
| 개발/통합·운영 진단 | unittest 상세 출력과 최초 traceback 확인 |
| 장애 시 완화·복구 | 임시 환경 초기화, 실제 운영 자원 사용 금지 |
| 종료 및 검수 | 두 번 실행해 동일 결과·자원 정리 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)


## 추가 실무 심화 가이드

- [복잡한 업무 SQL 및 MERGE 실습](../database/03-advanced-sql-business.ko.md)
- [JOIN 종류·실행 계획·성능 최적화](../database/database_professional_guide.ko.md)
- [DB별 날짜·요일·계산·집계 함수](../database/05-sql-dialect-functions.ko.md)
- [MyBatis/JPA 복잡한 SQL 구현](../database/06-mybatis-jpa-complex-sql.ko.md)
- [Linux·Unix·PowerShell·CMD 명령어](../os-engineering/01-command-reference.ko.md)
- [Shell·PowerShell·CMD 배치 프로그램](../os-engineering/02-shell-batch.ko.md)
- [Vim 편집기와 단축키](../os-engineering/03-vim.ko.md)
- [Node.js 백엔드 엔지니어링](../backend/nodejs/nodejs_professional_guide.ko.md)

## 실행 가능한 SQL·Bash·Node.js 실습

```bash
python -m pip install -r requirements-sql-lab.txt
python -m unittest discover -s hands-on-labs -p 'test_*.py' -v
python hands-on-labs/sql_merge_lab.py
python hands-on-labs/sql_benchmark.py
node --test hands-on-labs/node/server.test.mjs
```


## 기업 협업 및 문서 관리

- [Jira, Confluence, Microsoft 365, ServiceNow, 문서 관리·도입](../enterprise-systems/collaboration/README.ko.md)


실습: `python -m unittest discover -s hands-on-labs -p "test_itsm_workflow.py" -v` (저장소 루트; 합성 데이터, 실제 ServiceNow 아님).


## 언어·업무 화면 DB 실습

저장소 루트에서 실행. SQLite 합성 데이터/작은 BLOB이며 실제 스캔 및 SaaS/HTTP 배포가 아니다. C#/Dart 예제는 SDK 설치 후 별도 실행. TypeScript Node 실행은 타입 검사 아님.

```sh
python -m unittest discover -s hands-on-labs -p 'test_screen_store.py' -v
cd hands-on-labs/languages
cc -std=c17 -Wall -Wextra -Werror c.c -o /tmp/lang-c && /tmp/lang-c
c++ -std=c++20 -Wall -Wextra -Werror cpp.cpp -o /tmp/lang-cpp && /tmp/lang-cpp
java Orders.java
python orders.py
node orders.mjs
node orders.ts
go run main.go
```


## 백엔드 계층별 전문 개발 실습

실행 위치: hands-on-labs/professional-backend. C/C++/Java/Python/Go/C#/Node.js 동일한 고객 집계 및 인증 tenant 분리 실습. 실제 인증 서버가 아닌 합성 데이터.

```bash
cc -std=c17 -Wall -Wextra -Werror order_layers.c -o /tmp/c_order && /tmp/c_order
c++ -std=c++20 -Wall -Wextra -Werror order_layers.cpp -o /tmp/cpp_order && /tmp/cpp_order
java OrderLayers.java
python order_layers.py
node order-layers.mjs
go run order_layers.go
dotnet new console -o /tmp/professional-dotnet
cp LayerProgram.cs /tmp/professional-dotnet/Program.cs
dotnet run --project /tmp/professional-dotnet
```
