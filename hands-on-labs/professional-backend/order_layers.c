#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
#include <string.h>
typedef struct { const char *tenant; const char *customer; int64_t minor; } Row;
typedef struct { size_t page,size; const char *q; } QueryDTO;
typedef struct { char customer[32]; int64_t minor; } ItemDTO;
typedef struct { ItemDTO items[16]; size_t count,total; } PageDTO;
typedef struct { const Row *rows; size_t count; } Repo;
static int service_impl(const Repo *repo,const char *tenant,QueryDTO q,PageDTO *out){
 if(!repo||!tenant||!q.q||!out||q.size<1||q.size>16||q.page>1000)return -1;
 ItemDTO groups[16]={0};size_t n=0;
 for(size_t i=0;i<repo->count;i++){
  const Row *r=&repo->rows[i];
  if(strcmp(r->tenant,tenant)!=0||strstr(r->customer,q.q)==NULL)continue;
  if(r->minor<0||strlen(r->customer)>=sizeof groups[0].customer)return -2;
  size_t j=0;while(j<n&&strcmp(groups[j].customer,r->customer)!=0)j++;
  if(j==n){if(n==16)return -3;snprintf(groups[n].customer,sizeof groups[n].customer,"%s",r->customer);n++;}
  if(groups[j].minor>INT64_MAX-r->minor)return -4;
  groups[j].minor+=r->minor;
 }
 for(size_t i=1;i<n;i++){ItemDTO x=groups[i];size_t j=i;while(j>0&&strcmp(groups[j-1].customer,x.customer)>0){groups[j]=groups[j-1];j--;}groups[j]=x;}
 *out=(PageDTO){0};out->total=n;
 size_t start=q.page*q.size;for(size_t i=start;i<n&&out->count<q.size;i++)out->items[out->count++]=groups[i];
 return 0;
}
static int controller(const Repo *repo,const char *principal,QueryDTO request,PageDTO *response){return service_impl(repo,principal,request,response);}
int main(void){
 const Row rows[]={{"a","Kim",100},{"a","Kim",200},{"b","Kim",999}};
 Repo repo={rows,sizeof rows/sizeof rows[0]};PageDTO page;
 if(controller(&repo,"a",(QueryDTO){0,10,"Kim"},&page)!=0||page.total!=1||page.items[0].minor!=300)return 1;
 puts("C order layers OK");return 0;
}
