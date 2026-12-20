# AJAX, Fetch, XMLHttpRequest and Axios

[한국어](01-ajax-http-client.ko.md)

## Start and architecture
AJAX is asynchronous browser HTTP, not a protocol. DOM event → validate → HTTP client → API gateway → controller → service → database → DTO → render; never expose database credentials to browser. Learn HTTP status, JSON, promises and same origin.

| API | Signature | When |
|---|---|---|
| Fetch | fetch(input, init): Promise<Response> | Native; check response.ok; read JSON/blob/stream once |
| XHR | open(method,url); send(body); upload.onprogress | Legacy upload progress; abort() |
| Axios | axios.get(url,config); post(url,data,config) | Request/response interceptors, timeout, transforms |
| jQuery | $.ajax(settings): jqXHR | Existing JSP and plugin-based systems |

Install Axios with npm install axios; commit lockfile; use browser fetch for simple dependencies. Avoid global interceptor recursion; remove interceptors on teardown. For FormData do not manually set multipart boundary. Use URLSearchParams for query encoding, HTTP 204 has no body. Axios response.data differs from Fetch response.json().

## Production contract
GET reads, POST create, PUT replacement, PATCH partial update, DELETE removal. Use If-Match/version for simultaneous edits; POST idempotency keys require server persistence. Retry read-only and properly idempotent operations on transient 429/503 with jitter, respect Retry-After; never retry generic mutations blindly. Set request timeout and cancellation; stale search results must not overwrite later results. Cookie auth requires CSRF token and credentials policy; token auth must never embed secrets in bundles. CORS server config permits specific origin; OPTIONS preflight is distinct from authentication. Expose Content-Disposition for cross-origin file downloads if needed.

## Troubleshooting
Inspect DevTools Network: request method, headers, request payload, status, response, timing and initiator. 401 expired session, 403 authorization/CSRF, 409 conflict, 413 body too large, 422 invalid fields, 429 rate limit, 502/504 upstream. Compare trace ID with gateway/application logs; redact credentials. Network/CORS failures may lack HTTP status. Test timeout, rapid searches, aborted upload, duplicate mutation and stale data. Recovery: restore last healthy UI/API deployment, preserve server job status, revalidate before showing success.


## Implementation example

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


## Official resources

- https://axios-http.com/docs/intro
- https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest


## Layer responsibilities and collection choices

Browser folder separation: src/app/router.ts, src/features/orders/{components,pages,model}, src/shared/api/screenApi.ts, src/shared/styles/grid.css, src/auth/session.ts. Vite proxy /api to 127.0.0.1:8765; Angular proxy config same. Public assets only; no DB passwords/keys, no secret in VITE_ env, no secret in source maps. Auth and authorization server-side, route guards only UX; cookie session CSRF tokens on writes; avoid storing long-lived bearer token in localStorage. Demo uses fixed tenant and local data only.

| Syntax / collection | When and why |
|---|---|
| axios.create(config) | baseURL prefixes relative URL; timeout ms, headers defaults, withCredentials only cross-origin cookies as needed. |
| api.get<T>(url, config) | params object query string, signal cancellation, responseType json/blob, response.data payload. |
| api.post<T>(url, data, config) | data body JSON or FormData; config separate third arg; do not manually set multipart boundary. |
| axios.isAxiosError(error) / isCancel | Response can be missing on network/CORS; abort does not guarantee server mutation rollback. |
| fetch(input,init) | RequestInit method, headers, body, credentials, signal; HTTP 4xx resolves, check ok. |
| $.ajax(settings) | url,type/method,data,dataType,contentType,processData,timeout,headers,success/error/complete; jqXHR.abort. |
| FormData.append(name,file,filename) | One file part, file name optional; browser sets Content-Type boundary. |
| responseType: blob / URL.createObjectURL(blob) | Bounded file bytes, attachment file name, revoke object URL; for big files use authorized navigation. |

Official references: https://axios-http.com/docs/req_config · https://api.jquery.com/JQuery.ajax/ · https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
