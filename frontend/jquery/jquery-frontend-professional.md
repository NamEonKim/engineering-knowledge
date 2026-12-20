# jQuery frontend professional — legacy applications

[한국어](jquery-frontend-professional.ko.md)

Install a version supported by the organization (npm install jquery, or approved local artifact with integrity checks); check browser/plugin compatibility before upgrading. jQuery manipulates DOM directly; modern SPA frameworks own their DOM, so isolate plugin mounts. Start with HTML/CSS, forms, JS, HTTP and JSP/Spring MVC.

| Operation | Signature and behavior |
|---|---|
| Select | $(selector, context) returns jQuery collection; .length counts |
| Read/write | .val() / .val(value); .text(str); .attr(name,value); .prop(name,bool) |
| Class | .addClass(name), .toggleClass(name), .removeClass(name) |
| DOM | .append(element), .empty(), .remove(); .html(untrusted) is XSS risk |
| Events | .on(event,selector,handler), .off(namespace); delegate to stable parent |
| Forms | .serialize() URL-encodes successful fields, not files or unchecked checkboxes |
| AJAX | $.ajax({url,method,data,contentType,dataType,timeout}) returns jqXHR |
| Callbacks | .done(fn), .fail(fn), .always(fn), .abort() |
| Iteration | $.each(collection,(i,v)=>...), .each(function(){...}) |

## Integrating a JSP screen
Use server-rendered script-safe data or JSON API, CSRF header from server meta tag, disabled submit during pending request, stable event namespaces. Controllers map DTOs and validate, services transaction, MyBatis/JPA bind parameters. Do not concatenate HTML from API. For upload use FormData and processData:false/contentType:false; for large download use authenticated link or signed URL, not base64 in JSON. DHTMLX, DataTables, Select2, jQuery UI widgets must destroy instances before replacing DOM.

## Production and migration
DevTools check duplicate handlers, plugin initialization timing, version mismatch, jQuery slim builds omit AJAX. Use .off(".orders") for own handlers only. Handle timeout, parsererror, abort independently. Migrate by extracting API client, then components on separate roots, then SPA router; no two frameworks mutate same node. Test focus, keyboard, screen reader and memory after repeated navigation.


## Implementation example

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


## Official resources

- https://api.jquery.com/
- https://api.jquery.com/JQuery.ajax/
- https://api.jquery.com/on/
