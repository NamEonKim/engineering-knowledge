# AJAX, Fetch, XMLHttpRequest, Axios

[English](01-ajax-http-client.md)

## 시작과 연결 구조
AJAX는 브라우저 비동기 HTTP 기법이지 프로토콜이 아니다. DOM 이벤트 → 입력 검증 → HTTP 클라이언트 → API 게이트웨이 → Controller → Service → DB → DTO → 화면. DB 인증정보를 브라우저에 노출하지 않는다. HTTP 상태·JSON·Promise·동일 출처 선수 학습.

| API | 시그니처 | 사용 이유 |
|---|---|---|
| Fetch | fetch(input, init): Promise<Response> | 내장; response.ok 검사, JSON/blob/stream 1회 읽기 |
| XHR | open(method,url); send(body); upload.onprogress | 레거시 업로드 진행률, abort() |
| Axios | axios.get(url,config); post(url,data,config) | 인터셉터·타임아웃·변환 |
| jQuery | $.ajax(settings): jqXHR | JSP/플러그인 기존 시스템 |

npm install axios, lockfile 커밋. 간단한 요청은 내장 Fetch. 전역 인터셉터 재귀 방지, teardown 시 제거. FormData multipart boundary 수동 지정 금지. 쿼리 인코딩 URLSearchParams, 204 본문 없음. Axios response.data와 Fetch response.json() 구별.

## 운영 API 계약
GET 조회, POST 생성, PUT 교체, PATCH 일부 수정, DELETE 삭제. 동시 편집 If-Match/version 사용; POST 멱등키는 서버 영속화 필요. 429/503 등 일시 실패는 읽기·멱등 작업만 jitter/Retry-After 적용 재시도; 무조건 변경 요청 재시도 금지. 시간 제한·취소, 이전 검색이 최신 결과 덮지 않도록. 쿠키 인증 CSRF 및 credentials 정책, 토큰 인증 번들 비밀정보 금지. CORS 서버에서 출처 허용, OPTIONS preflight는 인증과 다름. 교차 출처 파일명은 Content-Disposition 노출 설정 필요.

## 장애 대응
DevTools Network에서 method·headers·payload·status·response·timing·initiator 확인. 401 세션, 403 권한/CSRF, 409 충돌, 413 크기 초과, 422 검증, 429 제한, 502/504 upstream. trace ID로 게이트웨이/앱 로그 대조하고 인증정보 마스킹. CORS/네트워크 실패는 HTTP 상태 없을 수 있음. 타임아웃·빠른 검색·업로드 취소·중복 저장·낡은 결과 테스트. 복구 시 정상 배포로 롤백하되 서버 작업 상태 보존 및 재검증.


## 구현 예제

```javascript
import axios from "axios";
const api = axios.create({baseURL:"/api", timeout:10000});
let active;
export async function search(q) {
  active?.abort();
  const current = new AbortController();
  active = current;
  try {
    const {data} = await api.get("/orders",{params:{q},signal:current.signal});
    if (active === current) return data; // render only newest query
  } catch (error) {
    if (!axios.isCancel(error)) throw error;
  }
}
export async function nativeGet() {
  const r = await fetch("/api/orders",{signal:AbortSignal.timeout(10000)});
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
export function upload(file, onProgress) {
  const xhr = new XMLHttpRequest();
  xhr.open("POST","/api/documents");
  xhr.upload.onprogress = e => {
    if(e.lengthComputable) onProgress(e.loaded/e.total);
  };
  const form = new FormData();
  form.append("file",file);
  xhr.onload = () => console.log(xhr.status); // check status and parse response
  xhr.onerror = () => console.error("network failure");
  xhr.send(form);
  return () => xhr.abort();
}
```


## 공식 자료

- https://axios-http.com/docs/intro
- https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest


## 계층별 구현 규칙과 자료구조 선택

브라우저 폴더: src/app/router.ts, src/features/orders/{components,pages,model}, src/shared/api/screenApi.ts, src/shared/styles/grid.css, src/auth/session.ts. Vite /api proxy 127.0.0.1:8765, Angular proxy 동일. public은 공개 정적 파일만; DB 비밀번호·API 키·VITE_ env 비밀 금지, sourcemap 비밀 금지. 인증/인가는 서버, route guard UX만; 쿠키 쓰기는 CSRF 토큰, 장기 bearer localStorage 지양. 실습 고정 tenant 합성 데이터.

| 구문 / 자료구조 | 적용 이유 및 주의점 |
|---|---|
| axios.create(config) | baseURL 상대경로 prefix, timeout ms, 기본 headers, cross-origin 쿠키 필요시 withCredentials. |
| api.get<T>(url, config) | params 쿼리 객체, signal 취소, responseType json/blob, data payload. |
| api.post<T>(url, data, config) | data 본문 JSON/FormData, config 세 번째 인자, multipart boundary 수동 금지. |
| axios.isAxiosError(error) / isCancel | 네트워크/CORS response 없을 수 있음; 취소가 서버 mutation 롤백 보장 아님. |
| fetch(input,init) | RequestInit method/headers/body/credentials/signal; HTTP 4xx도 resolve, ok 확인. |
| $.ajax(settings) | url, type/method, data, dataType, contentType, processData, timeout, headers, success/error/complete; jqXHR.abort. |
| FormData.append(name,file,filename) | 파일 part, filename 선택; 브라우저 boundary 지정. |
| responseType: blob / URL.createObjectURL(blob) | 제한 파일 바이트, 첨부 이름, object URL 해제; 대량은 인가 링크. |

공식 문서: https://axios-http.com/docs/req_config · https://api.jquery.com/JQuery.ajax/ · https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
