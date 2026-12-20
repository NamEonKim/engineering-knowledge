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
