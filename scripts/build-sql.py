# Builds data/sql-problems.json and supabase/sql-hidden-cases.sql (3 visible + 7 hidden per problem)
import sqlite3, json, random, os, secrets

# Preserve hand-authored SQL 50 learning metadata when rebuilding test data.
try:
    _old_bank = json.load(open("data/sql-problems.json", encoding="utf-8"))
    _sql_plan = _old_bank.get("plan")
    _sql_meta = {item["id"]: {key: item[key] for key in ("section", "tags", "hint", "explanation", "starterCode", "dialect") if key in item}
                 for item in _old_bank.get("problems", [])}
except (OSError, ValueError, KeyError):
    _sql_plan, _sql_meta = None, {}
E_ = "Employees(id, name, dept, salary, manager_id)"
O_ = "Customers(id, name); Orders(id, customer_id, amount)"
SCHEMA = {E_: "CREATE TABLE Employees(id INTEGER PRIMARY KEY,name TEXT,dept TEXT,salary INTEGER,manager_id INTEGER);",
          O_: "CREATE TABLE Customers(id INTEGER PRIMARY KEY,name TEXT);CREATE TABLE Orders(id INTEGER PRIMARY KEY,customer_id INTEGER,amount INTEGER);"}
NAMES = "Asha Ravi Meena Kabir Zoya Arjun Neha Imran Tara Vikram".split()
def data(schema, seed):
    r = random.Random(seed)
    n = r.randint(6, 8)
    names = r.sample(NAMES, n)
    out = []
    if schema == E_:
        salary_pool = [30000, 40000, 50000, 50000, 60000, 70000, 85000, 95000]
        for i, name in enumerate(names, 1):
            dept = ("HR", "IT", "Sales")[(i - 1) % 3]
            salary = r.choice(salary_pool)
            manager = "NULL" if i <= 2 else str(r.randint(1, 2))
            out.append(f"INSERT INTO Employees VALUES({i},'{name}','{dept}',{salary},{manager});")
    else:
        out += [f"INSERT INTO Customers VALUES({i},'{name}');" for i, name in enumerate(names, 1)]
        order_count = r.randint(7, 10)
        amount_pool = [100, 300, 500, 500, 1000, 1500, 2000]
        for order_id in range(1, order_count + 1):
            # Two first orders are from the same buyer, while the final customer
            # deliberately has no orders so LEFT JOIN / anti-join tasks get coverage.
            customer_id = 1 if order_id <= 2 else r.randint(1, n - 1)
            amount = r.choice(amount_pool)
            out.append(f"INSERT INTO Orders VALUES({order_id},{customer_id},{amount});")
    return "\n".join(out)

P = [
("High Earners","Easy",E_,"Return name and salary of employees earning more than 60000, highest salary first, then name.","SELECT name,salary FROM Employees WHERE salary>60000 ORDER BY salary DESC,name"),
("Department Headcount","Easy",E_,"Return each dept with its number of employees, ordered by dept.","SELECT dept,COUNT(*) FROM Employees GROUP BY dept ORDER BY dept"),
("Second Highest Salary","Medium",E_,"Return the second highest distinct salary, or NULL if there is none.","SELECT (SELECT DISTINCT salary FROM Employees ORDER BY salary DESC LIMIT 1 OFFSET 1)"),
("Paid More Than Manager","Easy",E_,"Return names of employees who earn more than their manager, ordered by name.","SELECT e.name FROM Employees e JOIN Employees m ON e.manager_id=m.id WHERE e.salary>m.salary ORDER BY e.name"),
("Top Earner per Department","Medium",E_,"Return dept, name and salary of the highest paid employee(s) in each dept, ordered by dept, name.","SELECT dept,name,salary FROM Employees e WHERE salary=(SELECT MAX(salary) FROM Employees x WHERE x.dept=e.dept) ORDER BY dept,name"),
("Customers Without Orders","Easy",O_,"Return names of customers who never placed an order, ordered by name.","SELECT name FROM Customers WHERE id NOT IN (SELECT customer_id FROM Orders) ORDER BY name"),
("Total Spend","Easy",O_,"Return every customer's name and total order amount (0 if none), ordered by total descending, then name.","SELECT c.name,COALESCE(SUM(o.amount),0) t FROM Customers c LEFT JOIN Orders o ON o.customer_id=c.id GROUP BY c.id ORDER BY t DESC,c.name"),
("Repeat Buyers","Easy",O_,"Return name and order count of customers with at least 2 orders, ordered by name.","SELECT c.name,COUNT(*) FROM Customers c JOIN Orders o ON o.customer_id=c.id GROUP BY c.id HAVING COUNT(*)>=2 ORDER BY c.name"),
("Above Average Orders","Medium",O_,"Return id and amount of orders above the average order amount, ordered by id.","SELECT id,amount FROM Orders WHERE amount>(SELECT AVG(amount) FROM Orders) ORDER BY id"),
("Spend Rank","Medium",O_,"For customers with orders, return dense rank by total spend (highest is 1), name and total; order by rank, name.","SELECT DENSE_RANK() OVER (ORDER BY SUM(o.amount) DESC) r,c.name,SUM(o.amount) FROM Customers c JOIN Orders o ON o.customer_id=c.id GROUP BY c.id ORDER BY r,c.name"),
]
for line in open("scripts/sql-more.txt"):
    t,d,sc,st,q = line.rstrip("\n").split("|",4)
    P.append((t,{"E":"Easy","M":"Medium","H":"Hard"}[d],{"E":E_,"O":O_}[sc],"Return "+st+". Print Empty if there are no rows.",q))
# Hidden data is salted with a secret so the public repo cannot reproduce it
SALT = os.environ.get("SQL_SEED") or secrets.token_hex(16)
probs, hidden, sql_hidden = [], [], []
for k,(title,diff,s,stmt,q) in enumerate(P):
    qid, cases = 42+k, []
    for c in range(10):
        stdin = data(s, qid*100+c if c<3 else f"{SALT}-{qid}-{c}"); db = sqlite3.connect(":memory:"); db.executescript(SCHEMA[s]+stdin)
        out = "\n".join("|".join("NULL" if v is None else str(v) for v in row) for row in db.execute(q)) or "Empty"
        cases.append((stdin, out))
    probs.append(dict(id=qid,title=title,topic="SQL",difficulty=diff,statement=stmt,tables=s,schema=SCHEMA[s],solution=q+";",
        examples=[dict(input=i,output=o) for i,o in cases[:3]]))
    hidden += [f"({qid},{n},$t${i}$t$,$t${o}$t$)" for n,(i,o) in enumerate(cases[3:],4)]
    sql_hidden += [f"({qid},{n},$seed$" + i + "$seed$)" for n,(i,o) in enumerate(cases[3:],4)]
    if len({o for _,o in cases})<2: print("WEAK",qid,title)
for problem in probs:
    problem.update(_sql_meta.get(problem["id"], {}))
json.dump(dict(version=2, plan=_sql_plan, problems=probs),
          open("data/sql-problems.json","w",encoding="utf-8"),indent=1,ensure_ascii=False)
# Hidden cases are secret: written outside the public repo
open("/tmp/sql-hidden-cases.sql","w").write("insert into hidden_judge_cases(question_id,case_number,stdin,expected_output) values\n"+",\n".join(hidden)+";\n")
open("/tmp/sql-hidden-judge-cases.sql","w").write("insert into public.sql_hidden_judge_cases(question_id,case_number,setup_sql) values\n"+",\n".join(sql_hidden)+" on conflict(question_id,case_number) do update set setup_sql=excluded.setup_sql;\n")
print(len(probs),"problems",len(hidden),"hidden cases")
