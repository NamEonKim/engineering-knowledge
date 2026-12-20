# jQuery 프론트엔드 Professional — 레거시 업무 화면

[English](jquery-frontend-professional.md)

조직 지원 버전 설치(npm install jquery 또는 무결성 검증 사내 배포본), 브라우저/플러그인 호환 이후 업그레이드. jQuery는 DOM 직접 조작, SPA는 자신이 DOM 관리하므로 별도 mount 격리. HTML/CSS·form·JS·HTTP·JSP/Spring MVC 선수 학습.

| 작업 | 시그니처 및 동작 |
|---|---|
| 선택 | $(selector, context) jQuery 컬렉션, .length 개수 |
| 읽기/쓰기 | .val() / .val(value); .text(str); .attr(name,value); .prop(name,bool) |
| 클래스 | .addClass(name), .toggleClass(name), .removeClass(name) |
| DOM | .append(element), .empty(), .remove(); .html(신뢰 불가)는 XSS 위험 |
| 이벤트 | .on(event,selector,handler), .off(namespace); 안정적 부모에 위임 |
| 폼 | .serialize() 성공 필드 URL 인코딩, 파일/미체크 제외 |
| AJAX | $.ajax({url,method,data,contentType,dataType,timeout}) jqXHR 반환 |
| 콜백 | .done(fn), .fail(fn), .always(fn), .abort() |
| 반복 | $.each(collection,(i,v)=>...), .each(function(){...}) |

## JSP 화면 연결
서버 렌더링 데이터는 스크립트 안전 처리 또는 JSON API. CSRF 서버 meta 헤더, 요청 중 저장 비활성화, 이벤트 namespace. Controller DTO 검증, Service 트랜잭션, MyBatis/JPA 바인딩. API 데이터를 HTML 연결 금지. 업로드 FormData와 processData:false/contentType:false; 대용량 다운로드 인증 링크/서명 URL, JSON base64 금지. DHTMLX·DataTables·Select2·jQuery UI는 DOM 교체 전 destroy.

## 운영·전환 장애 대응
DevTools 중복 핸들러·플러그인 초기화·버전 불일치 검사, slim 빌드는 AJAX 없음. 자신의 .off(".orders")만 제거. timeout/parsererror/abort 구별. API 클라이언트 분리 → 개별 root 컴포넌트 → SPA 라우터 전환; 두 프레임워크가 동일 노드 조작 금지. 반복 이동 후 포커스·키보드·스크린리더·메모리 테스트.


## 구현 예제

```javascript
let pending;
const $table = $("#orders");
$("#search").off(".orders").on("click.orders", function () {
  pending?.abort();
  pending = $.ajax({url:"/api/orders",method:"GET",data:{q:$("#q").val()},
    dataType:"json",timeout:10000})
    .done(data => {
      const $body = $table.find("tbody").empty();
      data.items.forEach(row => {
        $("<tr>").append($("<td>").text(row.id))
          .append($("<td>").text(row.name)).appendTo($body);
      });
    }).fail((xhr,status) => {
      if(status !== "abort") $("#error").text("Request failed: "+xhr.status);
    });
});
$table.on("click.orders","button.delete",function(){
  const id = $(this).data("id");
  // Execute authorized DELETE API after confirmation; refresh on success.
});
function destroy() { pending?.abort(); $("#search").off(".orders"); $table.off(".orders"); }
```


## 공식 자료

- https://api.jquery.com/
- https://api.jquery.com/JQuery.ajax/
- https://api.jquery.com/on/
