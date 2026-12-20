#include <algorithm>
#include <cstdint>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <vector>
struct Query{std::size_t page,size;std::string q;};
class Money{std::int64_t minor_;public:explicit Money(std::int64_t n):minor_(n){if(n<0)throw std::invalid_argument("amount");}std::int64_t minor()const{return minor_;}};
struct Row{std::string customer;Money amount;};
struct Item{std::string customer;std::int64_t minor;};
struct Page{std::vector<Item> items;std::size_t total;};
struct Repository{virtual ~Repository()=default;virtual std::vector<Row> rows(const std::string& tenant)const=0;};
struct Service{virtual ~Service()=default;virtual Page search(const std::string&,const Query&)const=0;};
class ServiceImpl final:public Service{
 const Repository& repo_;
public: explicit ServiceImpl(const Repository& r):repo_(r){}
 Page search(const std::string& tenant,const Query& q)const override{
  if(q.page>1000||q.size<1||q.size>100||q.q.size()>100)throw std::invalid_argument("query");
  std::unordered_map<std::string,std::int64_t> totals;
  for(const auto& row:repo_.rows(tenant)){
   if(row.customer.find(q.q)==std::string::npos)continue;
   auto& v=totals[row.customer];
   if(v>std::numeric_limits<std::int64_t>::max()-row.amount.minor())throw std::overflow_error("sum");
   v+=row.amount.minor();
  }
  std::vector<Item> out;out.reserve(totals.size());
  for(const auto& [k,v]:totals)out.push_back({k,v});
  std::sort(out.begin(),out.end(),[](const Item& a,const Item& b){return a.customer<b.customer;});
  auto start=std::min(out.size(),q.page*q.size),end=std::min(out.size(),start+q.size);
  return {std::vector<Item>(out.begin()+start,out.begin()+end),out.size()};
 }
};
struct Fixture final:Repository{std::vector<Row> rows(const std::string& t)const override{if(t!="a")return {};return {{"Kim",Money(100)},{"Kim",Money(200)}};}};
Page controller(const Service& s,const std::string& principal,Query q){return s.search(principal,q);}
int main(){Fixture repo;ServiceImpl s(repo);auto p=controller(s,"a",{0,10,"Kim"});if(p.total!=1||p.items.at(0).minor!=300)return 1;std::cout<<"C++ order layers OK\n";}
