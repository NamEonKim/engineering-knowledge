from dataclasses import dataclass
from typing import Protocol
import sqlite3
@dataclass(frozen=True)
class Query:
    page: int
    size: int
    q: str
@dataclass(frozen=True)
class Money:
    minor: int
    def __post_init__(self):
        if type(self.minor) is not int or self.minor<0: raise ValueError("amount")
class Repository(Protocol):
    def rows(self,tenant:str)->list[tuple[str,int]]: ...
class SqlRepository:
    def __init__(self,conn:sqlite3.Connection): self.conn=conn
    def rows(self,tenant:str)->list[tuple[str,int]]:
        return self.conn.execute("SELECT customer,amount_minor FROM orders WHERE tenant=?", (tenant,)).fetchall()
@dataclass(frozen=True)
class Item:
    customer:str
    amount_minor:int
class ServiceImpl:
    def __init__(self,repo:Repository): self.repo=repo
    def search(self,tenant:str,query:Query)->dict:
        if type(query.page) is not int or type(query.size) is not int or not 0<=query.page<=1000 or not 1<=query.size<=100: raise ValueError("page")
        if not isinstance(query.q,str) or len(query.q)>100: raise ValueError("search")
        totals:dict[str,int]={}
        for customer,amount in self.repo.rows(tenant):
            if query.q.strip().casefold() not in customer.casefold(): continue
            totals[customer]=totals.get(customer,0)+Money(amount).minor
        ordered=[Item(k,v) for k,v in sorted(totals.items())]
        start=query.page*query.size
        return {"items":[{"customer":x.customer,"amountMinor":x.amount_minor} for x in ordered[start:start+query.size]],"total":len(ordered)}
def controller(service:ServiceImpl,principal_tenant:str,page:int,size:int,q:str):
    return service.search(principal_tenant,Query(page,size,q))
def main():
    conn=sqlite3.connect(":memory:")
    try:
        conn.execute("CREATE TABLE orders(tenant TEXT,customer TEXT,amount_minor INTEGER)")
        conn.executemany("INSERT INTO orders VALUES(?,?,?)",[("a","Kim",100),("a","Kim",200),("b","Kim",999)])
        result=controller(ServiceImpl(SqlRepository(conn)),"a",0,10,"kim")
        assert result=={"items":[{"customer":"Kim","amountMinor":300}],"total":1},result
        print("Python order layers OK")
    finally: conn.close()
if __name__=="__main__": main()
