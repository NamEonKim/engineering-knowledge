const id = Number("42");
if (!Number.isSafeInteger(id)) throw new Error("invalid id");
const rows = [{id, amount:1250}];
const index = new Map(rows.map(row => [row.id,row]));
const total = rows.reduce((sum,row) => sum+row.amount,0);
if (index.has(id)) console.log(total);
