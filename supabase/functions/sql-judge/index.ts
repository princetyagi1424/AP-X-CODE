import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const FIREBASE_ISSUER = "https://securetoken.google.com/ap-x-code";
const FIREBASE_AUDIENCE = "ap-x-code";
const FIREBASE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const EXECUTOR_URL = "https://ap-x-code.vercel.app/api/execute";
const BANK: any = {"version":3,"plan":{"title":"SQL 50","subtitle":"Crack SQL Interview in 50 Qs","dialect":"SQLite 3","sections":[{"name":"Select","description":"Filtering, NULL handling, DISTINCT and basic projections."},{"name":"Basic Joins","description":"INNER/LEFT joins, self joins and relationships across tables."},{"name":"Basic Aggregate Functions","description":"COUNT, SUM, AVG, conditional aggregates and percentages."},{"name":"Sorting and Grouping","description":"GROUP BY, HAVING, ordering, uniqueness and first occurrence."},{"name":"Advanced Select and Joins","description":"Window functions, CASE expressions and multi-table analysis."},{"name":"Subqueries","description":"Correlated queries, ranking, set conditions and nested aggregations."},{"name":"Advanced String Functions / Regex / Clause","description":"String cleanup, pattern matching, deletion and grouped text output."}]},"problems":[{"id":42,"title":"Recyclable and Low Fat Products","topic":"Select","difficulty":"Easy","statement":"Select the product identifiers for items that satisfy both the low-fat and recyclable flags.","tables":"Products(product_id, low_fats, recyclable)","schema":"CREATE TABLE Products (product_id INTEGER, low_fats TEXT, recyclable TEXT);","solution":"SELECT product_id FROM Products WHERE low_fats = 'Y' AND recyclable = 'Y';","examples":[{"input":"INSERT INTO Products (product_id, low_fats, recyclable) VALUES\n(0, 'Y', 'N'),\n(1, 'Y', 'Y'),\n(2, 'N', 'Y'),\n(3, 'Y', 'Y'),\n(4, 'N', 'N');","output":"1\n3"}],"section":"Select","tags":["WHERE with AND"],"hint":"Use a WHERE clause with two conditions joined by AND. Both flags must have the required value.","explanation":"Only rows with both flags set to Y are included.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":43,"title":"Find Customer Referee","topic":"Select","difficulty":"Easy","statement":"Return customers whose referee is not customer 2, including customers with no referee recorded.","tables":"Customer(id, name, referee_id)","schema":"CREATE TABLE Customer (id INTEGER, name TEXT, referee_id INTEGER);","solution":"SELECT name FROM Customer WHERE referee_id IS NULL OR referee_id <> 2;","examples":[{"input":"INSERT INTO Customer (id, name, referee_id) VALUES\n(1, 'Will', NULL),\n(2, 'Jane', NULL),\n(3, 'Alex', 2),\n(4, 'Bill', NULL),\n(5, 'Zack', 1),\n(6, 'Mark', 2);","output":"Will\nJane\nBill\nZack"}],"section":"Select","tags":["NULL-safe filtering"],"hint":"SQL NULL is not equal to an ordinary value. Combine the not-equal condition with an explicit IS NULL check.","explanation":"Rows with referee 2 and rows with another non-NULL referee are excluded; NULL referee values remain.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":44,"title":"Big Countries","topic":"Select","difficulty":"Easy","statement":"List countries that qualify as large by either land area or population.","tables":"World(name, continent, area, population, gdp)","schema":"CREATE TABLE World (name TEXT, continent TEXT, area INTEGER, population INTEGER, gdp INTEGER);","solution":"SELECT name, population, area FROM World WHERE area >= 3000000 OR population >= 25000000;","examples":[{"input":"INSERT INTO World (name, continent, area, population, gdp) VALUES\n('Afghanistan', 'Asia', 652230, 25500100, 20343000000),\n('Albania', 'Europe', 28748, 2831741, 12960000000),\n('Algeria', 'Africa', 2381741, 37100000, 188681000000),\n('Andorra', 'Europe', 468, 78115, 3712000000),\n('Angola', 'Africa', 1246700, 20609294, 100990000000);","output":"Afghanistan|25500100|652230\nAlgeria|37100000|2381741"}],"section":"Select","tags":["OR threshold filter"],"hint":"Use OR between the two qualifying thresholds; a country needs to meet either threshold.","explanation":"A row is included if either its area or its population reaches the stated threshold.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":45,"title":"Article Views I","topic":"Select","difficulty":"Easy","statement":"Find authors who have viewed at least one of their own articles; return each author once.","tables":"Views(article_id, author_id, viewer_id, view_date)","schema":"CREATE TABLE Views (article_id INTEGER, author_id INTEGER, viewer_id INTEGER, view_date TEXT);","solution":"SELECT DISTINCT author_id AS id FROM Views WHERE author_id = viewer_id ORDER BY id;","examples":[{"input":"INSERT INTO Views (article_id, author_id, viewer_id, view_date) VALUES\n(1, 3, 5, '2019-08-01'),\n(1, 3, 6, '2019-08-02'),\n(2, 7, 7, '2019-08-01'),\n(2, 7, 6, '2019-08-02'),\n(4, 7, 1, '2019-07-22'),\n(3, 4, 4, '2019-07-21'),\n(3, 4, 4, '2019-07-21');","output":"4\n7"}],"section":"Select","tags":["Self-view filter and DISTINCT"],"hint":"Filter rows where author_id equals viewer_id, then use DISTINCT to avoid repeating the same author.","explanation":"DISTINCT prevents an author who viewed several of their articles from appearing more than once.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":46,"title":"Invalid Tweets","topic":"Select","difficulty":"Easy","statement":"Find tweet identifiers where the content length exceeds the allowed limit of 15 characters.","tables":"Tweets(tweet_id, content)","schema":"CREATE TABLE Tweets (tweet_id INTEGER, content TEXT);","solution":"SELECT tweet_id FROM Tweets WHERE LENGTH(content) > 15;","examples":[{"input":"INSERT INTO Tweets (tweet_id, content) VALUES\n(1, 'Vote for Biden'),\n(2, 'Let us make America great again!');","output":"2"}],"section":"Select","tags":["String length filter"],"hint":"SQLite's LENGTH function returns the number of characters. Filter only values greater than 15.","explanation":"Only tweet content longer than 15 characters is returned.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":47,"title":"Replace Employee ID With The Unique Identifier","topic":"Basic Joins","difficulty":"Easy","statement":"Return each employee's unique identifier when one exists, together with the employee name. Keep employees without a matching identifier.","tables":"Employees(id, name); EmployeeUNI(id, unique_id)","schema":"CREATE TABLE Employees (id INTEGER, name TEXT);\nCREATE TABLE EmployeeUNI (id INTEGER, unique_id INTEGER);","solution":"SELECT u.unique_id, e.name FROM Employees e LEFT JOIN EmployeeUNI u ON e.id = u.id;","examples":[{"input":"INSERT INTO Employees (id, name) VALUES\n(1, 'Alice'),\n(7, 'Bob'),\n(11, 'Meir'),\n(90, 'Winston'),\n(3, 'Jonathan');\nINSERT INTO EmployeeUNI (id, unique_id) VALUES\n(3, 1),\n(11, 2),\n(90, 3);","output":"null|Alice\nnull|Bob\n2|Meir\n3|Winston\n1|Jonathan"}],"section":"Basic Joins","tags":["LEFT JOIN"],"hint":"Use a LEFT JOIN from Employees to EmployeeUNI so unmatched employees remain in the output.","explanation":"Employees without an EmployeeUNI row remain, with a NULL unique_id.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":48,"title":"Product Sales Analysis I","topic":"Basic Joins","difficulty":"Easy","statement":"Return the product name, sale year and sale price for every sale record.","tables":"Sales(sale_id, product_id, year, quantity, price); Product(product_id, product_name)","schema":"CREATE TABLE Sales (sale_id INTEGER, product_id INTEGER, year INTEGER, quantity INTEGER, price INTEGER);\nCREATE TABLE Product (product_id INTEGER, product_name TEXT);","solution":"SELECT p.product_name, s.year, s.price FROM Sales s JOIN Product p ON p.product_id = s.product_id;","examples":[{"input":"INSERT INTO Sales (sale_id, product_id, year, quantity, price) VALUES\n(1, 100, 2008, 10, 5000),\n(2, 100, 2009, 12, 5000),\n(7, 200, 2011, 15, 9000);\nINSERT INTO Product (product_id, product_name) VALUES\n(100, 'Nokia'),\n(200, 'Apple'),\n(300, 'Samsung');","output":"Nokia|2008|5000\nNokia|2009|5000\nApple|2011|9000"}],"section":"Basic Joins","tags":["Primary-key join"],"hint":"Join Sales to Product on product_id, then select the three requested columns.","explanation":"The product table supplies the readable product name for each sale.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":49,"title":"Customer Who Visited but Did Not Make Any Transactions","topic":"Basic Joins","difficulty":"Easy","statement":"Count visits per customer where no transaction was associated with that visit.","tables":"Visits(visit_id, customer_id); Transactions(transaction_id, visit_id, amount)","schema":"CREATE TABLE Visits (visit_id INTEGER, customer_id INTEGER);\nCREATE TABLE Transactions (transaction_id INTEGER, visit_id INTEGER, amount INTEGER);","solution":"SELECT v.customer_id, COUNT(*) AS count_no_trans FROM Visits v LEFT JOIN Transactions t ON t.visit_id = v.visit_id WHERE t.transaction_id IS NULL GROUP BY v.customer_id;","examples":[{"input":"INSERT INTO Visits (visit_id, customer_id) VALUES\n(1, 1),\n(2, 2),\n(3, 1),\n(4, 3);\nINSERT INTO Transactions (transaction_id, visit_id, amount) VALUES\n(1, 2, 300),\n(2, 4, 200);","output":"1|2"}],"section":"Basic Joins","tags":["LEFT anti-join and aggregation"],"hint":"LEFT JOIN transactions to visits and keep only unmatched transaction rows. Group those visits by customer.","explanation":"Only visits without a matching transaction contribute to the count.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":50,"title":"Rising Temperature","topic":"Basic Joins","difficulty":"Easy","statement":"Return weather record IDs whose temperature is higher than the previous calendar day's temperature.","tables":"Weather(id, recordDate, temperature)","schema":"CREATE TABLE Weather (id INTEGER, recordDate TEXT, temperature INTEGER);","solution":"SELECT w.id FROM Weather w JOIN Weather p ON DATE(w.recordDate) = DATE(p.recordDate, '+1 day') WHERE w.temperature > p.temperature;","examples":[{"input":"INSERT INTO Weather (id, recordDate, temperature) VALUES\n(1, '2015-01-01', 10),\n(2, '2015-01-02', 25),\n(3, '2015-01-03', 20),\n(4, '2015-01-04', 30);","output":"2\n4"}],"section":"Basic Joins","tags":["Date self-join"],"hint":"Join each weather row to the row one calendar day earlier, then compare the two temperatures.","explanation":"The join compares consecutive calendar dates, not simply adjacent IDs.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":51,"title":"Average Time of Process per Machine","topic":"Basic Joins","difficulty":"Easy","statement":"Calculate each machine's average processing duration by pairing each process start with its end.","tables":"Activity(machine_id, process_id, activity_type, timestamp)","schema":"CREATE TABLE Activity (machine_id INTEGER, process_id INTEGER, activity_type TEXT, timestamp REAL);","solution":"SELECT a.machine_id, ROUND(AVG(b.timestamp - a.timestamp), 3) AS processing_time FROM Activity a JOIN Activity b ON a.machine_id=b.machine_id AND a.process_id=b.process_id WHERE a.activity_type='start' AND b.activity_type='end' GROUP BY a.machine_id;","examples":[{"input":"INSERT INTO Activity (machine_id, process_id, activity_type, timestamp) VALUES\n(0, 0, 'start', 0.712),\n(0, 0, 'end', 1.520),\n(0, 1, 'start', 3.140),\n(0, 1, 'end', 4.120),\n(1, 0, 'start', 0.550),\n(1, 0, 'end', 1.550),\n(1, 1, 'start', 0.430),\n(1, 1, 'end', 1.420),\n(2, 0, 'start', 4.100),\n(2, 0, 'end', 4.512),\n(2, 1, 'start', 2.500),\n(2, 1, 'end', 5.000);","output":"0|0.894\n1|0.995\n2|1.456"}],"section":"Basic Joins","tags":["Start/end self-join and AVG"],"hint":"Join start and end records by machine and process. Subtract start time from end time, then average per machine.","explanation":"Each start/end pair contributes its elapsed time to that machine's average.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":52,"title":"Employee Bonus","topic":"Basic Joins","difficulty":"Easy","statement":"Return employee names and bonus values for employees whose bonus is below 1000 or is missing.","tables":"Employee(empId, name, supervisor, salary); Bonus(empId, bonus)","schema":"CREATE TABLE Employee (empId INTEGER, name TEXT, supervisor INTEGER, salary INTEGER);\nCREATE TABLE Bonus (empId INTEGER, bonus INTEGER);","solution":"SELECT e.name, b.bonus FROM Employee e LEFT JOIN Bonus b ON e.empId=b.empId WHERE b.bonus < 1000 OR b.bonus IS NULL;","examples":[{"input":"INSERT INTO Employee (empId, name, supervisor, salary) VALUES\n(3, 'Brad', NULL, 4000),\n(1, 'John', 3, 1000),\n(2, 'Dan', 3, 2000),\n(4, 'Thomas', 3, 4000);\nINSERT INTO Bonus (empId, bonus) VALUES\n(2, 500),\n(4, 2000);","output":"Brad|null\nJohn|null\nDan|500"}],"section":"Basic Joins","tags":["LEFT JOIN with NULL filter"],"hint":"Use LEFT JOIN to preserve employees without a bonus, then filter bonus values below 1000 or NULL.","explanation":"Employees with no bonus are included because a missing bonus is treated separately from a numeric bonus.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":53,"title":"Students and Examinations","topic":"Basic Joins","difficulty":"Easy","statement":"Produce every student-subject pair and count how many times that student attended the subject exam.","tables":"Students(student_id, student_name); Subjects(subject_name); Examinations(student_id, subject_name)","schema":"CREATE TABLE Students (student_id INTEGER, student_name TEXT);\nCREATE TABLE Subjects (subject_name TEXT);\nCREATE TABLE Examinations (student_id INTEGER, subject_name TEXT);","solution":"SELECT s.student_id, s.student_name, sub.subject_name, COUNT(ex.subject_name) AS attended_exams FROM Students s CROSS JOIN Subjects sub LEFT JOIN Examinations ex ON ex.student_id=s.student_id AND ex.subject_name=sub.subject_name GROUP BY s.student_id,s.student_name,sub.subject_name ORDER BY s.student_id,sub.subject_name;","examples":[{"input":"INSERT INTO Students (student_id, student_name) VALUES\n(1, 'Alice'),\n(2, 'Bob'),\n(13, 'John'),\n(6, 'Alex');\nINSERT INTO Subjects (subject_name) VALUES\n('Math'),\n('Physics'),\n('Programming');\nINSERT INTO Examinations (student_id, subject_name) VALUES\n(1, 'Math'),\n(1, 'Physics'),\n(1, 'Programming'),\n(2, 'Programming'),\n(1, 'Physics'),\n(1, 'Math'),\n(13, 'Math'),\n(13, 'Programming'),\n(13, 'Physics'),\n(2, 'Math'),\n(1, 'Math');","output":"1|Alice|Math|3\n1|Alice|Physics|2\n1|Alice|Programming|1\n2|Bob|Math|1\n2|Bob|Physics|0\n2|Bob|Programming|1\n6|Alex|Math|0\n6|Alex|Physics|0\n6|Alex|Programming|0\n13|John|Math|1\n13|John|Physics|1\n13|John|Programming|1"}],"section":"Basic Joins","tags":["CROSS JOIN and LEFT JOIN aggregation"],"hint":"Create all student-subject combinations first, LEFT JOIN exam attendance, and count the matching exam rows.","explanation":"The cross join creates every required combination; attendance count is zero when no exam row exists.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":54,"title":"Managers with at Least 5 Direct Reports","topic":"Basic Joins","difficulty":"Medium","statement":"Return managers who have at least five direct reports.","tables":"Employee(id, name, department, managerId)","schema":"CREATE TABLE Employee (id INTEGER, name TEXT, department TEXT, managerId INTEGER);","solution":"SELECT m.name FROM Employee m JOIN Employee e ON e.managerId=m.id GROUP BY m.id,m.name HAVING COUNT(*) >= 5;","examples":[{"input":"INSERT INTO Employee (id, name, department, managerId) VALUES\n(101, 'John', 'A', NULL),\n(102, 'Dan', 'A', 101),\n(103, 'James', 'A', 101),\n(104, 'Amy', 'A', 101),\n(105, 'Anne', 'A', 101),\n(106, 'Ron', 'B', 101);","output":"John"}],"section":"Basic Joins","tags":["Manager self-join and HAVING"],"hint":"Use a self-join to relate each employee to their manager. GROUP BY the manager and filter with HAVING COUNT(*) >= 5.","explanation":"Counting employee rows per manager identifies managers with at least five direct reports.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":55,"title":"Confirmation Rate","topic":"Basic Joins","difficulty":"Medium","statement":"Calculate each signed-up user's confirmation rate using their confirmation actions; users with no actions have rate zero.","tables":"Signups(user_id, time_stamp); Confirmations(user_id, time_stamp, action)","schema":"CREATE TABLE Signups (user_id INTEGER, time_stamp TEXT);\nCREATE TABLE Confirmations (user_id INTEGER, time_stamp TEXT, action TEXT);","solution":"SELECT s.user_id, ROUND(AVG(CASE WHEN c.action='confirmed' THEN 1.0 ELSE 0.0 END), 2) AS confirmation_rate FROM Signups s LEFT JOIN Confirmations c ON c.user_id=s.user_id GROUP BY s.user_id;","examples":[{"input":"INSERT INTO Signups (user_id, time_stamp) VALUES\n(3, '2020-03-21 10:16:13'),\n(7, '2020-01-04 13:57:59'),\n(2, '2020-07-29 23:09:44'),\n(6, '2020-12-09 10:39:37');\nINSERT INTO Confirmations (user_id, time_stamp, action) VALUES\n(3, '2021-01-06 03:30:46', 'timeout'),\n(3, '2021-07-14 14:00:00', 'timeout'),\n(7, '2021-06-12 11:57:29', 'confirmed'),\n(7, '2021-06-13 12:58:28', 'confirmed'),\n(7, '2021-06-14 13:59:27', 'confirmed'),\n(2, '2021-01-22 00:00:00', 'confirmed'),\n(2, '2021-02-28 23:59:59', 'timeout');","output":"6|0.00\n3|0.00\n7|1.00\n2|0.50"}],"section":"Basic Joins","tags":["Conditional AVG"],"hint":"LEFT JOIN confirmations to signups and average a CASE expression that is 1 for confirmed and 0 otherwise.","explanation":"AVG of the conditional expression gives the fraction of confirmed actions.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":56,"title":"Not Boring Movies","topic":"Basic Aggregate Functions","difficulty":"Easy","statement":"Return odd-numbered cinema records whose description is not boring, sorted by rating from highest to lowest.","tables":"Cinema(id, movie, description, rating)","schema":"CREATE TABLE Cinema (id INTEGER, movie TEXT, description TEXT, rating REAL);","solution":"SELECT * FROM Cinema WHERE id % 2 = 1 AND description <> 'boring' ORDER BY rating DESC;","examples":[{"input":"INSERT INTO Cinema (id, movie, description, rating) VALUES\n(1, 'War', 'great 3D', 8.9),\n(2, 'Science', 'fiction', 8.5),\n(3, 'irish', 'boring', 6.2),\n(4, 'Ice song', 'Fantacy', 8.6),\n(5, 'House card', 'Interesting', 9.1);","output":"5|House card|Interesting|9.1\n1|War|great 3D|8.9"}],"section":"Basic Aggregate Functions","tags":["Filter and sort"],"hint":"Filter odd IDs and descriptions that are not boring, then sort by rating descending.","explanation":"The ID parity and description conditions are applied before descending rating order.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":57,"title":"Average Selling Price","topic":"Basic Aggregate Functions","difficulty":"Easy","statement":"Calculate the unit-weighted average selling price for every product, rounded to two decimal places.","tables":"Prices(product_id, start_date, end_date, price); UnitsSold(product_id, purchase_date, units)","schema":"CREATE TABLE Prices (product_id INTEGER, start_date TEXT, end_date TEXT, price INTEGER);\nCREATE TABLE UnitsSold (product_id INTEGER, purchase_date TEXT, units INTEGER);","solution":"SELECT p.product_id, ROUND(COALESCE(SUM(p.price*u.units)*1.0/NULLIF(SUM(u.units),0),0),2) AS average_price FROM Prices p LEFT JOIN UnitsSold u ON u.product_id=p.product_id AND u.purchase_date BETWEEN p.start_date AND p.end_date GROUP BY p.product_id;","examples":[{"input":"INSERT INTO Prices (product_id, start_date, end_date, price) VALUES\n(1, '2019-02-17', '2019-02-28', 5),\n(1, '2019-03-01', '2019-03-22', 20),\n(2, '2019-02-01', '2019-02-20', 15),\n(2, '2019-02-21', '2019-03-31', 30);\nINSERT INTO UnitsSold (product_id, purchase_date, units) VALUES\n(1, '2019-02-25', 100),\n(1, '2019-03-01', 15),\n(2, '2019-02-10', 200),\n(2, '2019-03-22', 30);","output":"1|6.96\n2|16.96"}],"section":"Basic Aggregate Functions","tags":["Weighted average"],"hint":"Join price ranges to units sold using both product ID and purchase-date range. Divide total revenue by total units.","explanation":"Revenue is sum(price × units), while the denominator is the total number of units.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":58,"title":"Project Employees I","topic":"Basic Aggregate Functions","difficulty":"Easy","statement":"Return the average employee experience for each project, rounded to two decimal places.","tables":"Project(project_id, employee_id); Employee(employee_id, name, experience_years)","schema":"CREATE TABLE Project (project_id INTEGER, employee_id INTEGER);\nCREATE TABLE Employee (employee_id INTEGER, name TEXT, experience_years INTEGER);","solution":"SELECT p.project_id, ROUND(AVG(e.experience_years),2) AS average_years FROM Project p JOIN Employee e ON e.employee_id=p.employee_id GROUP BY p.project_id;","examples":[{"input":"INSERT INTO Project (project_id, employee_id) VALUES\n(1, 1),\n(1, 2),\n(1, 3),\n(2, 1),\n(2, 4);\nINSERT INTO Employee (employee_id, name, experience_years) VALUES\n(1, 'Khaled', 3),\n(2, 'Ali', 2),\n(3, 'John', 1),\n(4, 'Doe', 2);","output":"1|2.00\n2|2.50"}],"section":"Basic Aggregate Functions","tags":["Group average"],"hint":"Join Project to Employee, group by project, and apply AVG to experience_years.","explanation":"Each project gets one average across its participating employees.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":59,"title":"Percentage of Users Attended a Contest","topic":"Basic Aggregate Functions","difficulty":"Easy","statement":"Calculate each contest's percentage of all registered users and sort by percentage descending, then contest ID.","tables":"Users(user_id, user_name); Register(contest_id, user_id)","schema":"CREATE TABLE Users (user_id INTEGER, user_name TEXT);\nCREATE TABLE Register (contest_id INTEGER, user_id INTEGER);","solution":"SELECT r.contest_id, ROUND(COUNT(DISTINCT r.user_id)*100.0/(SELECT COUNT(*) FROM Users),2) AS percentage FROM Register r GROUP BY r.contest_id ORDER BY percentage DESC,r.contest_id ASC;","examples":[{"input":"INSERT INTO Users (user_id, user_name) VALUES\n(6, 'Alice'),\n(2, 'Bob'),\n(7, 'Alex');\nINSERT INTO Register (contest_id, user_id) VALUES\n(215, 6),\n(209, 2),\n(208, 2),\n(210, 6),\n(208, 6),\n(209, 7),\n(209, 6),\n(215, 7),\n(208, 7),\n(210, 2),\n(207, 2),\n(210, 7);","output":"208|100.0\n209|100.0\n210|100.0\n215|66.67\n207|33.33"}],"section":"Basic Aggregate Functions","tags":["Percentage with scalar denominator"],"hint":"Divide each contest's distinct registrants by the overall number of users. Multiply by 100 and round.","explanation":"The percentage denominator is the total number of platform users.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":60,"title":"Queries Quality and Percentage","topic":"Basic Aggregate Functions","difficulty":"Easy","statement":"For each query name, calculate average rating divided by position and the percentage of ratings below 3; round both values to two decimals.","tables":"Queries(query_name, result, position, rating)","schema":"CREATE TABLE Queries (query_name TEXT, result TEXT, position INTEGER, rating INTEGER);","solution":"SELECT query_name, ROUND(AVG(1.0*rating/position),2) AS quality, ROUND(100.0*SUM(CASE WHEN rating<3 THEN 1 ELSE 0 END)/COUNT(*),2) AS poor_query_percentage FROM Queries WHERE query_name IS NOT NULL GROUP BY query_name;","examples":[{"input":"INSERT INTO Queries (query_name, result, position, rating) VALUES\n('Dog', 'Golden Retriever', 1, 5),\n('Dog', 'German Shepherd', 2, 5),\n('Dog', 'Mule', 200, 1),\n('Cat', 'Shirazi', 5, 2),\n('Cat', 'Siamese', 3, 3),\n('Cat', 'Sphynx', 7, 4);","output":"Dog|2.50|33.33\nCat|0.66|33.33"}],"section":"Basic Aggregate Functions","tags":["Conditional aggregates"],"hint":"Calculate AVG(rating / position) and a conditional poor-rating percentage per query_name.","explanation":"The query excludes NULL query names and reports both requested metrics per query.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":61,"title":"Monthly Transactions I","topic":"Basic Aggregate Functions","difficulty":"Medium","statement":"Group transactions by month and country, returning total transactions, approved transactions, total amount and approved amount.","tables":"Transactions(id, country, state, amount, trans_date)","schema":"CREATE TABLE Transactions (id INTEGER, country TEXT, state TEXT, amount INTEGER, trans_date TEXT);","solution":"SELECT strftime('%Y-%m',trans_date) AS month,country,COUNT(*) AS trans_count,SUM(CASE WHEN state='approved' THEN 1 ELSE 0 END) AS approved_count,SUM(amount) AS trans_total_amount,SUM(CASE WHEN state='approved' THEN amount ELSE 0 END) AS approved_total_amount FROM Transactions GROUP BY month,country;","examples":[{"input":"INSERT INTO Transactions (id, country, state, amount, trans_date) VALUES\n(121, 'US', 'approved', 1000, '2018-12-18'),\n(122, 'US', 'declined', 2000, '2018-12-19'),\n(123, 'US', 'approved', 2000, '2019-01-01'),\n(124, 'DE', 'approved', 2000, '2019-01-07');","output":"2018-12|US|2|1|3000|1000\n2019-01|US|1|1|2000|2000\n2019-01|DE|1|1|2000|2000"}],"section":"Basic Aggregate Functions","tags":["Date grouping and conditional SUM"],"hint":"Format the transaction date as YYYY-MM, group by month and country, then use conditional SUM for approved rows and amounts.","explanation":"Each country/month combination receives counts and sums for all and approved transactions.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":62,"title":"Immediate Food Delivery II","topic":"Basic Aggregate Functions","difficulty":"Medium","statement":"Calculate the percentage of each customer's first order that was scheduled for the preferred delivery date.","tables":"Delivery(delivery_id, customer_id, order_date, customer_pref_delivery_date)","schema":"CREATE TABLE Delivery (delivery_id INTEGER, customer_id INTEGER, order_date TEXT, customer_pref_delivery_date TEXT);","solution":"WITH RankedDelivery AS (SELECT d.*,ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY order_date,delivery_id) AS rn FROM Delivery d) SELECT ROUND(AVG(CASE WHEN order_date=customer_pref_delivery_date THEN 1.0 ELSE 0.0 END)*100,2) AS immediate_percentage FROM RankedDelivery WHERE rn=1;","examples":[{"input":"INSERT INTO Delivery (delivery_id, customer_id, order_date, customer_pref_delivery_date) VALUES\n(1, 1, '2019-08-01', '2019-08-02'),\n(2, 2, '2019-08-02', '2019-08-02'),\n(3, 1, '2019-08-11', '2019-08-12'),\n(4, 3, '2019-08-24', '2019-08-24'),\n(5, 3, '2019-08-21', '2019-08-22'),\n(6, 2, '2019-08-11', '2019-08-13'),\n(7, 4, '2019-08-09', '2019-08-09');","output":"50.00"}],"section":"Basic Aggregate Functions","tags":["ROW_NUMBER first-order filter"],"hint":"Rank each customer's orders by order_date and evaluate only row number 1. Compare the two date columns.","explanation":"Only each customer's first order contributes to the immediate-delivery percentage.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":63,"title":"Game Play Analysis IV","topic":"Basic Aggregate Functions","difficulty":"Medium","statement":"Find the fraction of players who logged in again on the day immediately after their first login.","tables":"Activity(player_id, device_id, event_date, games_played)","schema":"CREATE TABLE Activity (player_id INTEGER, device_id INTEGER, event_date TEXT, games_played INTEGER);","solution":"SELECT ROUND(COUNT(DISTINCT a.player_id)*1.0/(SELECT COUNT(DISTINCT player_id) FROM Activity),2) AS fraction FROM Activity a WHERE EXISTS (SELECT 1 FROM Activity f WHERE f.player_id=a.player_id AND f.event_date=DATE((SELECT MIN(x.event_date) FROM Activity x WHERE x.player_id=a.player_id),'+1 day'));","examples":[{"input":"INSERT INTO Activity (player_id, device_id, event_date, games_played) VALUES\n(1, 2, '2016-03-01', 5),\n(1, 2, '2016-03-02', 6),\n(2, 3, '2017-06-25', 1),\n(3, 1, '2016-03-02', 0),\n(3, 4, '2018-07-03', 5);","output":"0.33"}],"section":"Basic Aggregate Functions","tags":["First-date subquery and EXISTS"],"hint":"Find each player's minimum event_date and check whether another activity exists exactly one day later.","explanation":"A player contributes once if a login exists on the date immediately after their first login.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":64,"title":"Number of Unique Subjects Taught by Each Teacher","topic":"Sorting and Grouping","difficulty":"Easy","statement":"Count the distinct subjects taught by each teacher.","tables":"Teacher(teacher_id, subject_id, dept_id)","schema":"CREATE TABLE Teacher (teacher_id INTEGER, subject_id INTEGER, dept_id INTEGER);","solution":"SELECT teacher_id,COUNT(DISTINCT subject_id) AS cnt FROM Teacher GROUP BY teacher_id;","examples":[{"input":"INSERT INTO Teacher (teacher_id, subject_id, dept_id) VALUES\n(1, 2, 3),\n(1, 2, 4),\n(1, 3, 3),\n(2, 1, 1),\n(2, 2, 1),\n(2, 3, 1),\n(2, 4, 1);","output":"1|2\n2|4"}],"section":"Sorting and Grouping","tags":["COUNT DISTINCT"],"hint":"Use COUNT(DISTINCT subject_id) grouped by teacher_id.","explanation":"COUNT DISTINCT avoids counting a teacher's repeated subject more than once.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":65,"title":"User Activity for the Past 30 Days I","topic":"Sorting and Grouping","difficulty":"Easy","statement":"Count distinct active users for each activity date in the 30-day window ending 2019-07-27.","tables":"Activity(user_id, session_id, activity_date, activity_type)","schema":"CREATE TABLE Activity (user_id INTEGER, session_id INTEGER, activity_date TEXT, activity_type TEXT);","solution":"SELECT activity_date AS day,COUNT(DISTINCT user_id) AS active_users FROM Activity WHERE activity_date BETWEEN '2019-06-28' AND '2019-07-27' GROUP BY activity_date ORDER BY day;","examples":[{"input":"INSERT INTO Activity (user_id, session_id, activity_date, activity_type) VALUES\n(1, 1, '2019-07-20', 'open_session'),\n(1, 1, '2019-07-20', 'scroll_down'),\n(1, 1, '2019-07-20', 'end_session'),\n(2, 4, '2019-07-20', 'open_session'),\n(2, 4, '2019-07-21', 'send_message'),\n(2, 4, '2019-07-21', 'end_session'),\n(3, 2, '2019-07-21', 'open_session'),\n(3, 2, '2019-07-21', 'send_message'),\n(3, 2, '2019-07-21', 'end_session'),\n(4, 3, '2019-06-25', 'open_session'),\n(4, 3, '2019-06-25', 'end_session');","output":"2019-07-20|2\n2019-07-21|2"}],"section":"Sorting and Grouping","tags":["Date-window aggregation"],"hint":"Filter dates between 2019-06-28 and 2019-07-27 inclusive. Count distinct users per date.","explanation":"Rows outside the requested 30-day date range are excluded.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":66,"title":"Product Sales Analysis III","topic":"Sorting and Grouping","difficulty":"Medium","statement":"Return each product's earliest sale year with the quantity and price from that first year.","tables":"Sales(sale_id, product_id, year, quantity, price); Product(product_id, product_name)","schema":"CREATE TABLE Sales (sale_id INTEGER, product_id INTEGER, year INTEGER, quantity INTEGER, price INTEGER);\nCREATE TABLE Product (product_id INTEGER, product_name TEXT);","solution":"SELECT s.product_id,s.year AS first_year,s.quantity,s.price FROM Sales s JOIN (SELECT product_id,MIN(year) AS first_year FROM Sales GROUP BY product_id) f ON f.product_id=s.product_id AND f.first_year=s.year;","examples":[{"input":"INSERT INTO Sales (sale_id, product_id, year, quantity, price) VALUES\n(1, 100, 2008, 10, 5000),\n(2, 100, 2009, 12, 5000),\n(7, 200, 2011, 15, 9000);\nINSERT INTO Product (product_id, product_name) VALUES\n(100, 'Nokia'),\n(200, 'Apple'),\n(300, 'Samsung');","output":"100|2008|10|5000\n200|2011|15|9000"}],"section":"Sorting and Grouping","tags":["MIN year and join-back"],"hint":"Find MIN(year) for each product, then join back to Sales to retrieve the quantity and price of that year.","explanation":"Joining back on the minimum year retrieves all first-year sale fields.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":67,"title":"Classes With at Least 5 Students","topic":"Sorting and Grouping","difficulty":"Easy","statement":"Return classes that have at least five enrolled students.","tables":"Courses(student, class)","schema":"CREATE TABLE Courses (student TEXT, class TEXT);","solution":"SELECT class FROM Courses GROUP BY class HAVING COUNT(DISTINCT student) >= 5;","examples":[{"input":"INSERT INTO Courses (student, class) VALUES\n('A', 'Math'),\n('B', 'English'),\n('C', 'Math'),\n('D', 'Biology'),\n('E', 'Math'),\n('F', 'Computer'),\n('G', 'Math'),\n('H', 'Math'),\n('I', 'Math');","output":"Math"}],"section":"Sorting and Grouping","tags":["GROUP BY with HAVING"],"hint":"Group by class and use HAVING to keep groups with at least five distinct students.","explanation":"HAVING filters completed class groups by their enrolment size.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":68,"title":"Find Followers Count","topic":"Sorting and Grouping","difficulty":"Easy","statement":"Return each user ID with the number of followers, sorted by user ID.","tables":"Followers(user_id, follower_id)","schema":"CREATE TABLE Followers (user_id INTEGER, follower_id INTEGER);","solution":"SELECT user_id,COUNT(*) AS followers_count FROM Followers GROUP BY user_id ORDER BY user_id;","examples":[{"input":"INSERT INTO Followers (user_id, follower_id) VALUES\n(0, 1),\n(1, 0),\n(2, 0),\n(2, 1);","output":"0|1\n1|1\n2|2"}],"section":"Sorting and Grouping","tags":["Grouped follower count"],"hint":"Group Followers by user_id and count follower_id for each group.","explanation":"Grouping by user_id creates one follower count per account.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":69,"title":"Biggest Single Number","topic":"Sorting and Grouping","difficulty":"Easy","statement":"Return the largest number that appears exactly once; return NULL when no number is unique.","tables":"MyNumbers(num)","schema":"CREATE TABLE MyNumbers (num INTEGER);","solution":"SELECT MAX(num) AS num FROM (SELECT num FROM MyNumbers GROUP BY num HAVING COUNT(*)=1);","examples":[{"input":"INSERT INTO MyNumbers (num) VALUES\n(8),\n(8),\n(3),\n(3),\n(1),\n(4),\n(5),\n(6);","output":"6"}],"section":"Sorting and Grouping","tags":["HAVING frequency one"],"hint":"Group by num and keep values with COUNT(*) = 1. Take MAX from those remaining values.","explanation":"The scalar MAX returns NULL automatically when no number appears exactly once.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":70,"title":"Customers Who Bought All Products","topic":"Sorting and Grouping","difficulty":"Medium","statement":"Return customers who have purchased every product listed in the Product table.","tables":"Customer(customer_id, product_key); Product(product_key)","schema":"CREATE TABLE Customer (customer_id INTEGER, product_key INTEGER);\nCREATE TABLE Product (product_key INTEGER);","solution":"SELECT customer_id FROM Customer GROUP BY customer_id HAVING COUNT(DISTINCT product_key)=(SELECT COUNT(*) FROM Product);","examples":[{"input":"INSERT INTO Customer (customer_id, product_key) VALUES\n(1, 5),\n(2, 6),\n(3, 5),\n(3, 6),\n(1, 6);\nINSERT INTO Product (product_key) VALUES\n(5),\n(6);","output":"1\n3"}],"section":"Sorting and Grouping","tags":["Relational division"],"hint":"Compare each customer's distinct product count with the total number of products.","explanation":"Matching the customer's distinct purchase count to the catalogue size identifies complete buyers.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":71,"title":"The Number of Employees Which Report to Each Employee","topic":"Advanced Select and Joins","difficulty":"Easy","statement":"For each employee who has reports, return their report count and the rounded average age of those reports.","tables":"Employees(employee_id, name, reports_to, age)","schema":"CREATE TABLE Employees (employee_id INTEGER, name TEXT, reports_to INTEGER, age INTEGER);","solution":"SELECT m.employee_id,m.name,COUNT(e.employee_id) AS reports_count,ROUND(AVG(e.age)) AS average_age FROM Employees m JOIN Employees e ON e.reports_to=m.employee_id GROUP BY m.employee_id,m.name ORDER BY m.employee_id;","examples":[{"input":"INSERT INTO Employees (employee_id, name, reports_to, age) VALUES\n(9, 'Hercy', NULL, 43),\n(6, 'Alice', 9, 41),\n(4, 'Bob', 9, 36),\n(2, 'Winston', NULL, 37);","output":"9|Hercy|2|39"}],"section":"Advanced Select and Joins","tags":["Manager self-join aggregation"],"hint":"Self-join Employees where a report's reports_to matches the manager's employee_id, then aggregate by manager.","explanation":"Every result row represents a manager and the count and rounded average of their direct reports.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":72,"title":"Primary Department for Each Employee","topic":"Advanced Select and Joins","difficulty":"Easy","statement":"Return each employee's primary department. If an employee has only one department row, that department is their primary one.","tables":"Employee(employee_id, department_id, primary_flag)","schema":"CREATE TABLE Employee (employee_id INTEGER, department_id INTEGER, primary_flag TEXT);","solution":"SELECT employee_id,department_id FROM Employee WHERE primary_flag='Y' OR employee_id IN (SELECT employee_id FROM Employee GROUP BY employee_id HAVING COUNT(*)=1) ORDER BY employee_id;","examples":[{"input":"INSERT INTO Employee (employee_id, department_id, primary_flag) VALUES\n(1, 1, 'N'),\n(2, 1, 'Y'),\n(2, 2, 'N'),\n(3, 3, 'N'),\n(4, 2, 'N'),\n(4, 3, 'Y'),\n(4, 4, 'N');","output":"1|1\n2|1\n3|3\n4|3"}],"section":"Advanced Select and Joins","tags":["Primary marker plus singleton employees"],"hint":"Keep rows with primary_flag = 'Y'. Also include employees whose employee_id occurs only once.","explanation":"Primary departments are explicitly flagged; single-department employees need no flag.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":73,"title":"Triangle Judgement","topic":"Advanced Select and Joins","difficulty":"Easy","statement":"For every row, classify whether the three side lengths can form a valid triangle.","tables":"Triangle(x, y, z)","schema":"CREATE TABLE Triangle (x INTEGER, y INTEGER, z INTEGER);","solution":"SELECT x,y,z,CASE WHEN x+y>z AND x+z>y AND y+z>x THEN 'Yes' ELSE 'No' END AS triangle FROM Triangle;","examples":[{"input":"INSERT INTO Triangle (x, y, z) VALUES\n(13, 15, 30),\n(10, 20, 15);","output":"13|15|30|No\n10|20|15|Yes"}],"section":"Advanced Select and Joins","tags":["CASE and triangle inequalities"],"hint":"A triangle is valid only when the sum of every pair of sides is strictly greater than the third side.","explanation":"A valid triangle requires all three strict pairwise sum inequalities.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":74,"title":"Consecutive Numbers","topic":"Advanced Select and Joins","difficulty":"Medium","statement":"Return values that occur at least three times consecutively in the ordered log.","tables":"Logs(id, num)","schema":"CREATE TABLE Logs (id INTEGER, num TEXT);","solution":"SELECT DISTINCT num AS ConsecutiveNums FROM (SELECT num,LAG(num,1) OVER(ORDER BY id) AS prev1,LAG(num,2) OVER(ORDER BY id) AS prev2 FROM Logs) WHERE num=prev1 AND num=prev2;","examples":[{"input":"INSERT INTO Logs (id, num) VALUES\n(1, '1'),\n(2, '1'),\n(3, '1'),\n(4, '2'),\n(5, '1'),\n(6, '2'),\n(7, '2');","output":"1"}],"section":"Advanced Select and Joins","tags":["LAG window function"],"hint":"Use LAG over the ordered IDs to compare the current number with the previous two numbers.","explanation":"Both earlier values must match the current value, so a run of at least three is detected.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":75,"title":"Product Price at a Given Date","topic":"Advanced Select and Joins","difficulty":"Medium","statement":"Return every product's price on 2019-08-16, using 10 when no price change existed on or before that date.","tables":"Products(product_id, new_price, change_date)","schema":"CREATE TABLE Products (product_id INTEGER, new_price INTEGER, change_date TEXT);","solution":"SELECT ids.product_id,COALESCE((SELECT p.new_price FROM Products p WHERE p.product_id=ids.product_id AND p.change_date<='2019-08-16' ORDER BY p.change_date DESC LIMIT 1),10) AS price FROM (SELECT DISTINCT product_id FROM Products) ids ORDER BY ids.product_id;","examples":[{"input":"INSERT INTO Products (product_id, new_price, change_date) VALUES\n(1, 20, '2019-08-14'),\n(2, 50, '2019-08-15'),\n(1, 30, '2019-08-16'),\n(3, 40, '2019-08-17');","output":"1|30\n2|50\n3|10"}],"section":"Advanced Select and Joins","tags":["Correlated latest-row lookup"],"hint":"For each product, select the most recent change_date not later than 2019-08-16. Use 10 when no row qualifies.","explanation":"The correlated lookup selects the latest eligible price; a missing prior change uses the default.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":76,"title":"Last Person to Fit in the Bus","topic":"Advanced Select and Joins","difficulty":"Medium","statement":"Return the name of the last person who can board in turn order without taking the bus weight above 1000.","tables":"Queue(person_id, person_name, weight, turn)","schema":"CREATE TABLE Queue (person_id INTEGER, person_name TEXT, weight INTEGER, turn INTEGER);","solution":"SELECT person_name FROM (SELECT person_name,turn,SUM(weight) OVER(ORDER BY turn) AS total_weight FROM Queue) q WHERE total_weight<=1000 ORDER BY turn DESC LIMIT 1;","examples":[{"input":"INSERT INTO Queue (person_id, person_name, weight, turn) VALUES\n(5, 'Alice', 250, 1),\n(4, 'Bob', 175, 5),\n(3, 'Alex', 350, 2),\n(6, 'John Cena', 400, 3),\n(1, 'Winston', 500, 6),\n(2, 'Marie', 200, 4);","output":"John Cena"}],"section":"Advanced Select and Joins","tags":["Running SUM window"],"hint":"Calculate a running sum of weight ordered by turn. Keep rows at or below 1000 and select the greatest turn.","explanation":"The last qualifying row is the one with the greatest turn while cumulative weight remains within capacity.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":77,"title":"Count Salary Categories","topic":"Advanced Select and Joins","difficulty":"Medium","statement":"Return the number of accounts in each of the low, average and high income categories, including zero-count categories.","tables":"Accounts(account_id, income)","schema":"CREATE TABLE Accounts (account_id INTEGER, income INTEGER);","solution":"SELECT 'Low Salary' AS category,COUNT(*) AS accounts_count FROM Accounts WHERE income<20000 UNION ALL SELECT 'Average Salary',COUNT(*) FROM Accounts WHERE income BETWEEN 20000 AND 50000 UNION ALL SELECT 'High Salary',COUNT(*) FROM Accounts WHERE income>50000;","examples":[{"input":"INSERT INTO Accounts (account_id, income) VALUES\n(3, 108939),\n(2, 12747),\n(8, 87709),\n(6, 91796);","output":"Low Salary|1\nAverage Salary|0\nHigh Salary|3"}],"section":"Advanced Select and Joins","tags":["UNION ALL conditional counts"],"hint":"Use conditional COUNT queries for the three ranges and UNION ALL so even empty categories are returned.","explanation":"Each UNION branch returns a category even when its filtered count is zero.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":78,"title":"Employees Whose Manager Left the Company","topic":"Subqueries","difficulty":"Easy","statement":"Return employees whose manager record no longer exists, provided their salary is below 30000 and a manager ID is present.","tables":"Employees(employee_id, name, manager_id, salary)","schema":"CREATE TABLE Employees (employee_id INTEGER, name TEXT, manager_id INTEGER, salary INTEGER);","solution":"SELECT e.employee_id FROM Employees e LEFT JOIN Employees m ON m.employee_id=e.manager_id WHERE e.salary<30000 AND e.manager_id IS NOT NULL AND m.employee_id IS NULL ORDER BY e.employee_id;","examples":[{"input":"INSERT INTO Employees (employee_id, name, manager_id, salary) VALUES\n(3, 'Mila', 9, 60301),\n(12, 'Antonella', NULL, 31000),\n(13, 'Emery', NULL, 67084),\n(1, 'Kalel', 11, 21241),\n(9, 'Mikaela', NULL, 50937),\n(11, 'Joziah', 6, 28485);","output":"11"}],"section":"Subqueries","tags":["LEFT anti-join"],"hint":"LEFT JOIN an employee to their manager row. A missing manager match plus a non-NULL manager ID identifies a departed manager.","explanation":"An employee's manager ID is present but no corresponding employee row exists.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":79,"title":"Exchange Seats","topic":"Subqueries","difficulty":"Medium","statement":"Swap the students in each adjacent pair of seat IDs; leave the final student unchanged when the row count is odd.","tables":"Seat(id, student)","schema":"CREATE TABLE Seat (id INTEGER, student TEXT);","solution":"SELECT id,CASE WHEN id%2=1 THEN COALESCE(LEAD(student) OVER(ORDER BY id),student) ELSE LAG(student) OVER(ORDER BY id) END AS student FROM Seat ORDER BY id;","examples":[{"input":"INSERT INTO Seat (id, student) VALUES\n(1, 'Abbot'),\n(2, 'Doris'),\n(3, 'Emerson'),\n(4, 'Green'),\n(5, 'Jeames');","output":"1|Doris\n2|Abbot\n3|Green\n4|Emerson\n5|Jeames"}],"section":"Subqueries","tags":["LEAD/LAG window functions"],"hint":"Use LEAD and LAG over id order to exchange adjacent student names. Handle the final odd ID separately.","explanation":"Odd IDs take the next row's student; an even final row takes the previous row.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":80,"title":"Movie Rating","topic":"Subqueries","difficulty":"Medium","statement":"Return the highest-rated movie in February 2020 and the user with the most ratings, each with its requested name/title.","tables":"Movies(movie_id, title); Users(user_id, name); MovieRating(movie_id, user_id, rating, created_at)","schema":"CREATE TABLE Movies (movie_id INTEGER, title TEXT);\nCREATE TABLE Users (user_id INTEGER, name TEXT);\nCREATE TABLE MovieRating (movie_id INTEGER, user_id INTEGER, rating INTEGER, created_at TEXT);","solution":"SELECT name AS results FROM (SELECT u.name,COUNT(*) AS rating_count FROM Users u JOIN MovieRating r ON r.user_id=u.user_id GROUP BY u.user_id,u.name ORDER BY rating_count DESC,u.name LIMIT 1) UNION ALL SELECT title AS results FROM (SELECT m.title,AVG(r.rating) AS avg_rating FROM Movies m JOIN MovieRating r ON r.movie_id=m.movie_id WHERE r.created_at>='2020-02-01' AND r.created_at<'2020-03-01' GROUP BY m.movie_id,m.title ORDER BY avg_rating DESC,m.title LIMIT 1);","examples":[{"input":"INSERT INTO Movies (movie_id, title) VALUES\n(1, 'Avengers'),\n(2, 'Frozen 2'),\n(3, 'Joker');\nINSERT INTO Users (user_id, name) VALUES\n(1, 'Daniel'),\n(2, 'Monica'),\n(3, 'Maria'),\n(4, 'James');\nINSERT INTO MovieRating (movie_id, user_id, rating, created_at) VALUES\n(1, 1, 3, '2020-01-12'),\n(1, 2, 4, '2020-02-11'),\n(1, 3, 2, '2020-02-12'),\n(1, 4, 1, '2020-01-01'),\n(2, 1, 5, '2020-02-17'),\n(2, 2, 2, '2020-02-01'),\n(2, 3, 2, '2020-03-01'),\n(3, 1, 3, '2020-02-22'),\n(3, 2, 4, '2020-02-25');","output":"Daniel\nFrozen 2"}],"section":"Subqueries","tags":["Two ranked aggregations"],"hint":"Rank users by count of ratings and movies by average rating. Apply the February 2020 date window to movie ratings.","explanation":"The first result row ranks reviewers by count; the second ranks February movies by average rating.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":81,"title":"Restaurant Growth","topic":"Subqueries","difficulty":"Medium","statement":"For every eligible date, return the total amount over that date and the previous six days, plus the seven-day average.","tables":"Customer(customer_id, name, visited_on, amount)","schema":"CREATE TABLE Customer (customer_id INTEGER, name TEXT, visited_on TEXT, amount INTEGER);","solution":"WITH daily AS (SELECT visited_on,SUM(amount) AS amount FROM Customer GROUP BY visited_on) SELECT d1.visited_on,SUM(d2.amount) AS amount,ROUND(SUM(d2.amount)/7.0,2) AS average_amount FROM daily d1 JOIN daily d2 ON d2.visited_on BETWEEN DATE(d1.visited_on,'-6 day') AND d1.visited_on GROUP BY d1.visited_on HAVING COUNT(*)=7 ORDER BY d1.visited_on;","examples":[{"input":"INSERT INTO Customer (customer_id, name, visited_on, amount) VALUES\n(1, 'Jhon', '2019-01-01', 100),\n(2, 'Daniel', '2019-01-02', 110),\n(3, 'Jade', '2019-01-03', 120),\n(4, 'Khaled', '2019-01-04', 130),\n(5, 'Winston', '2019-01-05', 110),\n(6, 'Elvis', '2019-01-06', 140),\n(7, 'Anna', '2019-01-07', 150),\n(8, 'Maria', '2019-01-08', 80),\n(9, 'Jaze', '2019-01-09', 110),\n(1, 'Jhon', '2019-01-10', 130),\n(3, 'Jade', '2019-01-10', 150);","output":"2019-01-07|860|122.86\n2019-01-08|840|120\n2019-01-09|840|120\n2019-01-10|1000|142.86"}],"section":"Subqueries","tags":["Seven-day rolling aggregate"],"hint":"Aggregate sales by date first, then join each date to the six preceding calendar days and retain seven-day windows.","explanation":"The seven-day range is inclusive, and the query returns only windows containing all seven dates.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":82,"title":"Friend Requests II: Who Has the Most Friends","topic":"Subqueries","difficulty":"Medium","statement":"Return the user with the greatest total number of accepted friendship connections, counting sent and received requests.","tables":"RequestAccepted(requester_id, accepter_id, accept_date)","schema":"CREATE TABLE RequestAccepted (requester_id INTEGER, accepter_id INTEGER, accept_date TEXT);","solution":"SELECT user_id AS id,COUNT(*) AS num FROM (SELECT requester_id AS user_id FROM RequestAccepted UNION ALL SELECT accepter_id AS user_id FROM RequestAccepted) f GROUP BY user_id ORDER BY num DESC,id ASC LIMIT 1;","examples":[{"input":"INSERT INTO RequestAccepted (requester_id, accepter_id, accept_date) VALUES\n(1, 2, '2016/06/03'),\n(1, 3, '2016/06/08'),\n(2, 3, '2016/06/08'),\n(3, 4, '2016/06/09');","output":"3|3"}],"section":"Subqueries","tags":["UNION ALL then count"],"hint":"UNION ALL requester and accepter IDs into one list, then count each ID's appearances.","explanation":"Both sides of each accepted relationship count as one friend connection.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":83,"title":"Investments in 2016","topic":"Subqueries","difficulty":"Medium","statement":"Sum 2016 investment values for policyholders whose 2015 investment is shared by another policyholder and whose location is unique.","tables":"Insurance(pid, tiv_2015, tiv_2016, lat, lon)","schema":"CREATE TABLE Insurance (pid INTEGER, tiv_2015 REAL, tiv_2016 REAL, lat REAL, lon REAL);","solution":"SELECT ROUND(SUM(tiv_2016),2) AS tiv_2016 FROM Insurance WHERE tiv_2015 IN (SELECT tiv_2015 FROM Insurance GROUP BY tiv_2015 HAVING COUNT(*)>1) AND (lat,lon) IN (SELECT lat,lon FROM Insurance GROUP BY lat,lon HAVING COUNT(*)=1);","examples":[{"input":"INSERT INTO Insurance (pid, tiv_2015, tiv_2016, lat, lon) VALUES\n(1, 10, 5, 10, 10),\n(2, 20, 20, 20, 20),\n(3, 10, 30, 20, 20),\n(4, 10, 40, 40, 40);","output":"45.00"}],"section":"Subqueries","tags":["Grouped uniqueness subqueries"],"hint":"Keep TIV_2015 values that occur more than once, and locations (lat, lon) that occur exactly once.","explanation":"Only shared 2015 TIV values and unique latitude/longitude pairs qualify.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":84,"title":"Department Top Three Salaries","topic":"Subqueries","difficulty":"Hard","statement":"Return employees whose salary ranks in the top three distinct salaries within their department.","tables":"Employee(id, name, salary, departmentId); Department(id, name)","schema":"CREATE TABLE Employee (id INTEGER, name TEXT, salary INTEGER, departmentId INTEGER);\nCREATE TABLE Department (id INTEGER, name TEXT);","solution":"SELECT department,employee,salary FROM (SELECT d.name AS department,e.name AS employee,e.salary,DENSE_RANK() OVER(PARTITION BY e.departmentId ORDER BY e.salary DESC) AS salary_rank FROM Employee e JOIN Department d ON d.id=e.departmentId) ranked WHERE salary_rank<=3 ORDER BY department,salary DESC,employee;","examples":[{"input":"INSERT INTO Employee (id, name, salary, departmentId) VALUES\n(1, 'Joe', 85000, 1),\n(2, 'Henry', 80000, 2),\n(3, 'Sam', 60000, 2),\n(4, 'Max', 90000, 1),\n(5, 'Janet', 69000, 1),\n(6, 'Randy', 85000, 1),\n(7, 'Will', 70000, 1);\nINSERT INTO Department (id, name) VALUES\n(1, 'IT'),\n(2, 'Sales');","output":"IT|Max|90000\nIT|Joe|85000\nIT|Randy|85000\nIT|Will|70000\nSales|Henry|80000\nSales|Sam|60000"}],"section":"Subqueries","tags":["DENSE_RANK"],"hint":"Use DENSE_RANK partitioned by department and ordered by salary descending. Keep ranks 1 through 3.","explanation":"DENSE_RANK keeps all ties within the three highest distinct salary values.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":85,"title":"Fix Names in a Table","topic":"Advanced String Functions / Regex / Clause","difficulty":"Easy","statement":"Return user IDs and names with the first name letter capitalized and all remaining letters lowercase.","tables":"Users(user_id, name)","schema":"CREATE TABLE Users (user_id INTEGER, name TEXT);","solution":"SELECT user_id,UPPER(SUBSTR(name,1,1))||LOWER(SUBSTR(name,2)) AS name FROM Users ORDER BY user_id;","examples":[{"input":"INSERT INTO Users (user_id, name) VALUES\n(1, 'aLice'),\n(2, 'bOB');","output":"1|Alice\n2|Bob"}],"section":"Advanced String Functions / Regex / Clause","tags":["String case conversion"],"hint":"Combine UPPER on the first character with LOWER on the remainder of the name.","explanation":"SQLite string functions normalize the first letter separately from the remaining letters.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":86,"title":"Patients With a Condition","topic":"Advanced String Functions / Regex / Clause","difficulty":"Easy","statement":"Return patients with a condition code beginning with DIAB1 as a separate condition token.","tables":"Patients(patient_id, patient_name, conditions)","schema":"CREATE TABLE Patients (patient_id INTEGER, patient_name TEXT, conditions TEXT);","solution":"SELECT * FROM Patients WHERE conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%';","examples":[{"input":"INSERT INTO Patients (patient_id, patient_name, conditions) VALUES\n(1, 'Daniel', 'YFEV COUGH'),\n(2, 'Alice', ''),\n(3, 'Bob', 'DIAB100 MYOP'),\n(4, 'George', 'ACNE DIAB100'),\n(5, 'Alain', 'DIAB201'),\n(6, 'Daniel', 'SADIAB100');","output":"3|Bob|DIAB100 MYOP\n4|George|ACNE DIAB100"}],"section":"Advanced String Functions / Regex / Clause","tags":["Token-prefix matching"],"hint":"Match DIAB1 at the beginning of the conditions string or after a space so it is a complete token prefix.","explanation":"DIAB1 must start a token; matching only a middle substring would include invalid codes.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":87,"title":"Delete Duplicate Emails","topic":"Advanced String Functions / Regex / Clause","difficulty":"Easy","statement":"Delete duplicate email records while retaining the row with the smallest ID for each email.","tables":"Person(id, email)","schema":"CREATE TABLE Person (id INTEGER, email TEXT);","solution":"DELETE FROM Person WHERE id NOT IN (SELECT MIN(id) FROM Person GROUP BY email);","examples":[{"input":"INSERT INTO Person (id, email) VALUES\n(1, 'john@example.com'),\n(2, 'bob@example.com'),\n(3, 'john@example.com');","output":"1|john@example.com\n2|bob@example.com"}],"section":"Advanced String Functions / Regex / Clause","tags":["DELETE with minimum-ID retention"],"hint":"Delete every row whose ID is not the minimum ID for its email. The judge checks the remaining table contents.","explanation":"The minimum ID is preserved for every email; every duplicate row is deleted.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3","judgeMode":"mutation","postQuery":"SELECT id,email FROM Person ORDER BY id;"},{"id":88,"title":"Second Highest Salary","topic":"Advanced String Functions / Regex / Clause","difficulty":"Medium","statement":"Return the second-highest distinct employee salary, or NULL when a second distinct salary does not exist.","tables":"Employee(id, salary)","schema":"CREATE TABLE Employee (id INTEGER, salary INTEGER);","solution":"SELECT (SELECT DISTINCT salary FROM Employee ORDER BY salary DESC LIMIT 1 OFFSET 1) AS SecondHighestSalary;","examples":[{"input":"INSERT INTO Employee (id, salary) VALUES\n(1, 100),\n(2, 200),\n(3, 300);","output":"200"}],"section":"Advanced String Functions / Regex / Clause","tags":["DISTINCT plus OFFSET"],"hint":"Select distinct salaries in descending order and return the item at offset one in a scalar subquery.","explanation":"The scalar subquery yields a single NULL row when there is no second distinct salary.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":89,"title":"Group Sold Products By The Date","topic":"Advanced String Functions / Regex / Clause","difficulty":"Easy","statement":"For each selling date, return the distinct product count and a comma-separated alphabetically sorted product list.","tables":"Activities(sell_date, product)","schema":"CREATE TABLE Activities (sell_date TEXT, product TEXT);","solution":"SELECT a.sell_date,COUNT(DISTINCT a.product) AS num_sold,(SELECT GROUP_CONCAT(product,',') FROM (SELECT DISTINCT product FROM Activities b WHERE b.sell_date=a.sell_date ORDER BY product)) AS products FROM Activities a GROUP BY a.sell_date ORDER BY a.sell_date;","examples":[{"input":"INSERT INTO Activities (sell_date, product) VALUES\n('2020-05-30', 'Headphone'),\n('2020-06-01', 'Pencil'),\n('2020-06-02', 'Mask'),\n('2020-05-30', 'Basketball'),\n('2020-06-01', 'Bible'),\n('2020-06-02', 'Mask'),\n('2020-05-30', 'T-Shirt');","output":"2020-05-30|3|Basketball,Headphone,T-Shirt\n2020-06-01|2|Bible,Pencil\n2020-06-02|1|Mask"}],"section":"Advanced String Functions / Regex / Clause","tags":["Correlated GROUP_CONCAT"],"hint":"Use GROUP BY sell_date and count distinct products. Build the sorted text list from a correlated subquery.","explanation":"The correlated subquery constructs an alphabetically sorted, distinct product list for each date.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":90,"title":"List the Products Ordered in a Period","topic":"Advanced String Functions / Regex / Clause","difficulty":"Easy","statement":"Return product names with at least 100 units ordered during February 2020.","tables":"Products(product_id, product_name, product_category); Orders(product_id, order_date, unit)","schema":"CREATE TABLE Products (product_id INTEGER, product_name TEXT, product_category TEXT);\nCREATE TABLE Orders (product_id INTEGER, order_date TEXT, unit INTEGER);","solution":"SELECT p.product_name,SUM(o.unit) AS unit FROM Products p JOIN Orders o ON o.product_id=p.product_id WHERE o.order_date>='2020-02-01' AND o.order_date<'2020-03-01' GROUP BY p.product_id,p.product_name HAVING SUM(o.unit)>=100;","examples":[{"input":"INSERT INTO Products (product_id, product_name, product_category) VALUES\n(1, 'Leetcode Solutions', 'Book'),\n(2, 'Jewels of Stringology', 'Book'),\n(3, 'HP', 'Laptop'),\n(4, 'Lenovo', 'Laptop'),\n(5, 'Leetcode Kit', 'T-shirt');\nINSERT INTO Orders (product_id, order_date, unit) VALUES\n(1, '2020-02-05', 60),\n(1, '2020-02-10', 70),\n(2, '2020-01-18', 30),\n(2, '2020-02-11', 80),\n(3, '2020-02-17', 2),\n(3, '2020-02-24', 3),\n(4, '2020-03-01', 20),\n(4, '2020-03-04', 30),\n(4, '2020-03-04', 60),\n(5, '2020-02-25', 50),\n(5, '2020-02-27', 50),\n(5, '2020-03-01', 50);","output":"Leetcode Solutions|130\nLeetcode Kit|100"}],"section":"Advanced String Functions / Regex / Clause","tags":["Date filter and HAVING"],"hint":"Join Products to Orders, restrict order_date to February 2020, then group by product and keep totals of at least 100.","explanation":"Only products whose February total reaches 100 units are retained.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"},{"id":91,"title":"Find Users With Valid E-Mails","topic":"Advanced String Functions / Regex / Clause","difficulty":"Easy","statement":"Return users whose email prefix follows the permitted character rules and whose domain is exactly @leetcode.com.","tables":"Users(user_id, name, mail)","schema":"CREATE TABLE Users (user_id INTEGER, name TEXT, mail TEXT);","solution":"SELECT user_id,name,mail FROM Users WHERE mail REGEXP '^[A-Za-z][A-Za-z0-9_.-]*@leetcode[.]com = new Map(BANK.problems.map((problem: any) => [Number(problem.id), problem]));
const LIMITS = new Map<string, {start:number,count:number}>();

function json(req: Request, body: unknown, status = 200) {
  const origin = req.headers.get("origin") || "";
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin"
  });
  if (!origin || /^https:\/\/ap-x-code(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) || /^http:\/\/localhost(?::\d+)?$/i.test(origin)) {
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "authorization, content-type, apikey, x-client-info");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function adminClient() {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("SQL judge database is not configured.");
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function readJson(req: Request) {
  const text = await req.text();
  if (text.length > 180000) throw new Error("Request body is too large.");
  return JSON.parse(text || "{}");
}

async function verifyFirebase(req: Request) {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length > 8192) throw new Error("Sign in with Google before submitting.");
  const verified = await jwtVerify(token, FIREBASE_JWKS, { issuer: FIREBASE_ISSUER, audience: FIREBASE_AUDIENCE });
  const claims: any = verified.payload;
  const email = String(claims.email || "").trim().toLowerCase();
  if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
    throw new Error("A verified Google sign-in is required.");
  }
  return claims;
}

async function resolveUser(admin: any, claims: any) {
  const firebaseUid = String(claims.sub || "");
  const email = String(claims.email || "").toLowerCase();
  const displayName = String(claims.name || email.split("@")[0] || "Coder");
  const avatarUrl = String(claims.picture || "");
  const { data: linked, error: linkedError } = await admin.from("profiles").select("id").eq("firebase_uid", firebaseUid).maybeSingle();
  if (linkedError) throw new Error("Could not look up your AP X CODE profile.");
  if (linked?.id) return String(linked.id);

  let authUser: any = null;
  for (let page = 1; page <= 20 && !authUser; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Could not locate your AP X CODE account.");
    authUser = (data?.users || []).find((user: any) => String(user.email || "").toLowerCase() === email) || null;
    if ((data?.users || []).length < 1000) break;
  }
  if (!authUser) {
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { full_name: displayName, avatar_url: avatarUrl }
    });
    if (created.error || !created.data.user) {
      for (let page = 1; page <= 20 && !authUser; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) break;
        authUser = (data?.users || []).find((user: any) => String(user.email || "").toLowerCase() === email) || null;
        if ((data?.users || []).length < 1000) break;
      }
      if (!authUser) throw new Error("Could not create or recover your AP X CODE account.");
    } else {
      authUser = created.data.user;
    }
  }
  const { error: profileError } = await admin.from("profiles").upsert({
    id: authUser.id,
    display_name: displayName,
    avatar_url: avatarUrl,
    firebase_uid: firebaseUid
  }, { onConflict: "id" });
  if (profileError) throw new Error("Could not link your Google account to AP X CODE.");
  return String(authUser.id);
}

function checkRate(req: Request, action: string) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const key = action + ":" + ip;
  const now = Date.now();
  if (LIMITS.size > 5000) {
    for (const [oldKey, slot] of LIMITS) if (now - slot.start > 120000) LIMITS.delete(oldKey);
  }
  const slot = LIMITS.get(key) || { start: now, count: 0 };
  if (now - slot.start >= 60000) { slot.start = now; slot.count = 0; }
  slot.count++;
  LIMITS.set(key, slot);
  const cap = action === "submit" ? 4 : action === "run" ? 12 : 20;
  return slot.count <= cap;
}

async function executeSql(code: string, referenceSolution: string, cases: any[], action: string, authorization: string, req: Request, judgeMode: string, postQuery: string) {
  const response = await fetch(EXECUTOR_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(action === "submit" && authorization ? { "Authorization": authorization } : {}),
      "x-apx-client-ip": req.headers.get("cf-connecting-ip") || "sql-judge"
    },
    body: JSON.stringify({
      action,
      language: "sql",
      code,
      referenceSolution,
      judgeMode,
      postQuery,
      cases
    }),
    signal: AbortSignal.timeout(120000)
  });
  const payload: any = await response.json().catch(() => null);
  if (!response.ok || !payload || !Array.isArray(payload.results) || payload.results.length !== cases.length) {
    throw new Error(String(payload?.error || "AP X CODE SQL runner is temporarily unavailable."));
  }
  return payload.results;
}

async function getProgress(admin: any, userId: string) {
  const { data, error } = await admin.from("sql_problem_progress")
    .select("question_id,accepted_at")
    .eq("user_id", userId)
    .order("accepted_at", { ascending: true });
  if (error) throw new Error("Could not load SQL 50 progress.");
  const solvedIds = [...new Set((data || []).map((row: any) => Number(row.question_id)).filter((id: number) => id >= 42 && id <= 91))].sort((a, b) => a - b);
  return { solvedIds, sqlSolvedCount: solvedIds.length, totalQuestions: 50, hasSql50Badge: solvedIds.length === 50 };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json(req, { ok: true });
  const admin = adminClient();

  if (req.method === "GET") {
    const username = new URL(req.url).searchParams.get("publicProfile");
    if (!username) return json(req, { error: "A public profile username is required." }, 400);
    const { data: profile, error: profileError } = await admin.from("profiles")
      .select("id,username")
      .eq("username", username.trim().toLowerCase())
      .maybeSingle();
    if (profileError || !profile) return json(req, { error: "Developer profile not found." }, 404);
    const progress = await getProgress(admin, profile.id);
    return json(req, { username: profile.username, ...progress });
  }

  if (req.method !== "POST") return json(req, { error: "Method not allowed." }, 405);
  let body: any;
  try { body = await readJson(req); }
  catch (error) { return json(req, { error: error instanceof Error ? error.message : "Invalid request body." }, 400); }

  const action = String(body.action || "");
  if (!["run", "submit", "progress"].includes(action)) return json(req, { error: "Invalid SQL judge action." }, 400);
  if (!checkRate(req, action)) return json(req, { error: "SQL 50 request limit reached. Wait one minute and retry." }, 429);

  if (action === "progress") {
    try {
      const claims = await verifyFirebase(req);
      const userId = await resolveUser(admin, claims);
      return json(req, await getProgress(admin, userId));
    } catch (error) {
      return json(req, { error: error instanceof Error ? error.message : "Could not load SQL progress." }, 401);
    }
  }

  const questionId = Number(body.questionId);
  const problem: any = BANK_BY_ID.get(questionId);
  const code = body.code;
  if (!problem || typeof code !== "string" || !code.trim() || code.length > 20000) {
    return json(req, { error: "Invalid SQL question or query." }, 400);
  }

  let claims: any = null;
  let userId: string | null = null;
  if (action === "submit") {
    try {
      claims = await verifyFirebase(req);
      userId = await resolveUser(admin, claims);
    } catch (error) {
      return json(req, { error: error instanceof Error ? error.message : "Sign in before submitting." }, 401);
    }
  }

  let tests = problem.examples.map((example: any) => ({
    input: problem.schema + "\n" + example.input,
    expected: example.output
  }));
  let results: any[];
  try {
    results = await executeSql(code, problem.solution, tests, action, req.headers.get("Authorization") || "", req, problem.judgeMode || "select", problem.postQuery || "");
  } catch (error) {
    console.error("[sql-judge] execution failed", { questionId, action, reason: error instanceof Error ? error.message.slice(0, 300) : String(error) });
    return json(req, { error: "SQL runner unavailable. No verdict was saved; please retry." }, 503);
  }

  const passed = results.filter((result: any) => result.passed === true).length;
  const runtimeValues = results.map((result: any) => Number(result.runtimeMs)).filter(Number.isFinite);
  const runtimeMs = runtimeValues.length ? Math.round(Math.max(...runtimeValues)) : null;

  if (action === "run") {
    return json(req, {
      mode: "run",
      passed,
      total: 1,
      results: results.map((result: any, index: number) => ({
        case: index + 1,
        passed: result.passed === true,
        status: String(result.status || "Execution Error"),
        expected: result.expected || "",
        actual: result.actual || "",
        error: result.stderr || ""
      }))
    });
  }

  const accepted = results.length === 1 && passed === 1;
  const statusText = results.map((result: any) => String(result.status || "")).join(" | ");
  const verdict = accepted ? "Accepted"
    : /Time Limit Exceeded/i.test(statusText) ? "Time Limit Exceeded"
    : /Output Limit Exceeded/i.test(statusText) ? "Output Limit Exceeded"
    : /SQL Error/i.test(statusText) ? "SQL Error"
    : "Wrong Answer";

  const { data: history, error: historyError } = await admin.from("sql_submission_history").insert({
    user_id: userId,
    question_id: questionId,
    source_code: code,
    verdict,
    passed_tests: passed,
    total_tests: 1,
    runtime_ms: runtimeMs
  }).select("id").single();
  if (historyError || !history) {
    console.error("[sql-judge] history insert failed", historyError?.message);
    return json(req, { error: "The SQL judge finished, but the attempt could not be saved. Please retry." }, 500);
  }

  const wasSql50Unlocked = accepted ? (await getProgress(admin, userId!)).hasSql50Badge : false;
  if (accepted) {
    const { error: progressError } = await admin.from("sql_problem_progress").upsert({
      user_id: userId,
      question_id: questionId,
      accepted_at: new Date().toISOString(),
      submission_id: history.id
    }, { onConflict: "user_id,question_id" });
    if (progressError) {
      console.error("[sql-judge] progress save failed", progressError.message);
      return json(req, { error: "Your accepted query was saved, but SQL progress could not be updated. Refresh your progress." }, 500);
    }
  }

  const progress = await getProgress(admin, userId!);
  return json(req, {
    mode: "submit",
    accepted,
    verdict,
    passed,
    total: 1,
    visiblePassed: passed,
    hiddenPassed: 0,
    hiddenTotal: 0,
    runtimeMs,
    results: results.slice(0, 3).map((result: any, index: number) => ({
      case: index + 1,
      passed: result.passed === true,
      status: String(result.status || "Execution Error"),
      expected: result.expected || "",
      actual: result.actual || "",
      error: result.stderr || ""
    })),
    ...progress,
    badgeAwardedNow: accepted && !wasSql50Unlocked && progress.hasSql50Badge
  });
});;","examples":[{"input":"INSERT INTO Users (user_id, name, mail) VALUES\n(1, 'Winston', 'winston@leetcode.com'),\n(2, 'Jonathan', 'jonathanisgreat'),\n(3, 'Annabelle', 'bella-@leetcode.com'),\n(4, 'Sally', 'sally.come@leetcode.com'),\n(5, 'Marwan', 'quarz#2020@leetcode.com'),\n(6, 'David', 'david69@gmail.com'),\n(7, 'Shapiro', '.shapo@leetcode.com');","output":"1|Winston|winston@leetcode.com\n3|Annabelle|bella-@leetcode.com\n4|Sally|sally.come@leetcode.com"}],"section":"Advanced String Functions / Regex / Clause","tags":["REGEXP anchored validation"],"hint":"Use a regular expression anchored at both ends: a letter first, allowed prefix characters only, and the exact domain.","explanation":"The regular expression enforces the prefix start, allowed characters and exact email domain.","starterCode":"-- Write your SQL query below.\n","dialect":"SQLite 3"}]};
const BANK_BY_ID = new Map(BANK.problems.map((problem: any) => [Number(problem.id), problem]));
const LIMITS = new Map<string, {start:number,count:number}>();

function json(req: Request, body: unknown, status = 200) {
  const origin = req.headers.get("origin") || "";
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin"
  });
  if (!origin || /^https:\/\/ap-x-code(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) || /^http:\/\/localhost(?::\d+)?$/i.test(origin)) {
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "authorization, content-type, apikey, x-client-info");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function adminClient() {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("SQL judge database is not configured.");
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function readJson(req: Request) {
  const text = await req.text();
  if (text.length > 180000) throw new Error("Request body is too large.");
  return JSON.parse(text || "{}");
}

async function verifyFirebase(req: Request) {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length > 8192) throw new Error("Sign in with Google before submitting.");
  const verified = await jwtVerify(token, FIREBASE_JWKS, { issuer: FIREBASE_ISSUER, audience: FIREBASE_AUDIENCE });
  const claims: any = verified.payload;
  const email = String(claims.email || "").trim().toLowerCase();
  if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
    throw new Error("A verified Google sign-in is required.");
  }
  return claims;
}

async function resolveUser(admin: any, claims: any) {
  const firebaseUid = String(claims.sub || "");
  const email = String(claims.email || "").toLowerCase();
  const displayName = String(claims.name || email.split("@")[0] || "Coder");
  const avatarUrl = String(claims.picture || "");
  const { data: linked, error: linkedError } = await admin.from("profiles").select("id").eq("firebase_uid", firebaseUid).maybeSingle();
  if (linkedError) throw new Error("Could not look up your AP X CODE profile.");
  if (linked?.id) return String(linked.id);

  let authUser: any = null;
  for (let page = 1; page <= 20 && !authUser; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Could not locate your AP X CODE account.");
    authUser = (data?.users || []).find((user: any) => String(user.email || "").toLowerCase() === email) || null;
    if ((data?.users || []).length < 1000) break;
  }
  if (!authUser) {
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { full_name: displayName, avatar_url: avatarUrl }
    });
    if (created.error || !created.data.user) {
      for (let page = 1; page <= 20 && !authUser; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) break;
        authUser = (data?.users || []).find((user: any) => String(user.email || "").toLowerCase() === email) || null;
        if ((data?.users || []).length < 1000) break;
      }
      if (!authUser) throw new Error("Could not create or recover your AP X CODE account.");
    } else {
      authUser = created.data.user;
    }
  }
  const { error: profileError } = await admin.from("profiles").upsert({
    id: authUser.id,
    display_name: displayName,
    avatar_url: avatarUrl,
    firebase_uid: firebaseUid
  }, { onConflict: "id" });
  if (profileError) throw new Error("Could not link your Google account to AP X CODE.");
  return String(authUser.id);
}

function checkRate(req: Request, action: string) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const key = action + ":" + ip;
  const now = Date.now();
  if (LIMITS.size > 5000) {
    for (const [oldKey, slot] of LIMITS) if (now - slot.start > 120000) LIMITS.delete(oldKey);
  }
  const slot = LIMITS.get(key) || { start: now, count: 0 };
  if (now - slot.start >= 60000) { slot.start = now; slot.count = 0; }
  slot.count++;
  LIMITS.set(key, slot);
  const cap = action === "submit" ? 4 : action === "run" ? 12 : 20;
  return slot.count <= cap;
}

async function executeSql(code: string, referenceSolution: string, cases: any[], action: string, authorization: string, req: Request) {
  const response = await fetch(EXECUTOR_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(action === "submit" && authorization ? { "Authorization": authorization } : {}),
      "x-apx-client-ip": req.headers.get("cf-connecting-ip") || "sql-judge"
    },
    body: JSON.stringify({
      action,
      language: "sql",
      code,
      referenceSolution,
      cases
    }),
    signal: AbortSignal.timeout(120000)
  });
  const payload: any = await response.json().catch(() => null);
  if (!response.ok || !payload || !Array.isArray(payload.results) || payload.results.length !== cases.length) {
    throw new Error(String(payload?.error || "AP X CODE SQL runner is temporarily unavailable."));
  }
  return payload.results;
}

async function getProgress(admin: any, userId: string) {
  const { data, error } = await admin.from("sql_problem_progress")
    .select("question_id,accepted_at")
    .eq("user_id", userId)
    .order("accepted_at", { ascending: true });
  if (error) throw new Error("Could not load SQL 50 progress.");
  const solvedIds = [...new Set((data || []).map((row: any) => Number(row.question_id)))].sort((a, b) => a - b);
  return { solvedIds, sqlSolvedCount: solvedIds.length, totalQuestions: 50, hasSql50Badge: solvedIds.length === 50 };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json(req, { ok: true });
  const admin = adminClient();

  if (req.method === "GET") {
    const username = new URL(req.url).searchParams.get("publicProfile");
    if (!username) return json(req, { error: "A public profile username is required." }, 400);
    const { data: profile, error: profileError } = await admin.from("profiles")
      .select("id,username")
      .eq("username", username.trim().toLowerCase())
      .maybeSingle();
    if (profileError || !profile) return json(req, { error: "Developer profile not found." }, 404);
    const progress = await getProgress(admin, profile.id);
    return json(req, { username: profile.username, ...progress });
  }

  if (req.method !== "POST") return json(req, { error: "Method not allowed." }, 405);
  let body: any;
  try { body = await readJson(req); }
  catch (error) { return json(req, { error: error instanceof Error ? error.message : "Invalid request body." }, 400); }

  const action = String(body.action || "");
  if (!["run", "submit", "progress"].includes(action)) return json(req, { error: "Invalid SQL judge action." }, 400);
  if (!checkRate(req, action)) return json(req, { error: "SQL 50 request limit reached. Wait one minute and retry." }, 429);

  if (action === "progress") {
    try {
      const claims = await verifyFirebase(req);
      const userId = await resolveUser(admin, claims);
      return json(req, await getProgress(admin, userId));
    } catch (error) {
      return json(req, { error: error instanceof Error ? error.message : "Could not load SQL progress." }, 401);
    }
  }

  const questionId = Number(body.questionId);
  const problem: any = BANK_BY_ID.get(questionId);
  const code = body.code;
  if (!problem || typeof code !== "string" || !code.trim() || code.length > 20000) {
    return json(req, { error: "Invalid SQL question or query." }, 400);
  }

  let claims: any = null;
  let userId: string | null = null;
  if (action === "submit") {
    try {
      claims = await verifyFirebase(req);
      userId = await resolveUser(admin, claims);
    } catch (error) {
      return json(req, { error: error instanceof Error ? error.message : "Sign in before submitting." }, 401);
    }
  }

  let tests = problem.examples.map((example: any) => ({
    input: problem.schema + "\n" + example.input,
    expected: example.output
  }));
  if (action === "submit") {
    const { data: hiddenRows, error } = await admin.from("sql_hidden_judge_cases")
      .select("case_number,setup_sql")
      .eq("question_id", questionId)
      .order("case_number", { ascending: true });
    if (error || !Array.isArray(hiddenRows) || hiddenRows.length !== 7 ||
        hiddenRows.some((row: any, index: number) =>
          Number(row.case_number) !== index + 4 || typeof row.setup_sql !== "string" || !row.setup_sql.trim())) {
      console.error("[sql-judge] private test suite unavailable", { questionId, reason: error?.message || "Seven hidden cases missing." });
      return json(req, { error: "The private SQL test suite is temporarily unavailable. Your submission was not judged or saved." }, 503);
    }
    tests = tests.concat(hiddenRows.map((row: any) => ({ input: problem.schema + "\n" + row.setup_sql })));
  }

  let results: any[];
  try {
    results = await executeSql(code, problem.solution, tests, action, req.headers.get("Authorization") || "", req);
  } catch (error) {
    console.error("[sql-judge] execution failed", { questionId, action, reason: error instanceof Error ? error.message.slice(0, 300) : String(error) });
    return json(req, { error: "SQL runner unavailable. No verdict was saved; please retry." }, 503);
  }

  const passed = results.filter((result: any) => result.passed === true).length;
  const runtimeValues = results.map((result: any) => Number(result.runtimeMs)).filter(Number.isFinite);
  const runtimeMs = runtimeValues.length ? Math.round(Math.max(...runtimeValues)) : null;

  if (action === "run") {
    return json(req, {
      mode: "run",
      passed,
      total: 3,
      results: results.map((result: any, index: number) => ({
        case: index + 1,
        passed: result.passed === true,
        status: String(result.status || "Execution Error"),
        expected: result.expected || "",
        actual: result.actual || "",
        error: result.stderr || ""
      }))
    });
  }

  const accepted = results.length === 10 && passed === 10;
  const statusText = results.map((result: any) => String(result.status || "")).join(" | ");
  const verdict = accepted ? "Accepted"
    : /Time Limit Exceeded/i.test(statusText) ? "Time Limit Exceeded"
    : /Output Limit Exceeded/i.test(statusText) ? "Output Limit Exceeded"
    : /SQL Error/i.test(statusText) ? "SQL Error"
    : "Wrong Answer";

  const { data: history, error: historyError } = await admin.from("sql_submission_history").insert({
    user_id: userId,
    question_id: questionId,
    source_code: code,
    verdict,
    passed_tests: passed,
    total_tests: 10,
    runtime_ms: runtimeMs
  }).select("id").single();
  if (historyError || !history) {
    console.error("[sql-judge] history insert failed", historyError?.message);
    return json(req, { error: "The SQL judge finished, but the attempt could not be saved. Please retry." }, 500);
  }

  const wasSql50Unlocked = accepted ? (await getProgress(admin, userId!)).hasSql50Badge : false;
  if (accepted) {
    const { error: progressError } = await admin.from("sql_problem_progress").upsert({
      user_id: userId,
      question_id: questionId,
      accepted_at: new Date().toISOString(),
      submission_id: history.id
    }, { onConflict: "user_id,question_id" });
    if (progressError) {
      console.error("[sql-judge] progress save failed", progressError.message);
      return json(req, { error: "Your accepted query was saved, but SQL progress could not be updated. Refresh your progress." }, 500);
    }
  }

  const progress = await getProgress(admin, userId!);
  return json(req, {
    mode: "submit",
    accepted,
    verdict,
    passed,
    total: 10,
    visiblePassed: results.slice(0, 3).filter((item: any) => item.passed === true).length,
    hiddenPassed: results.slice(3).filter((item: any) => item.passed === true).length,
    hiddenTotal: 7,
    runtimeMs,
    results: results.slice(0, 3).map((result: any, index: number) => ({
      case: index + 1,
      passed: result.passed === true,
      status: String(result.status || "Execution Error"),
      expected: result.expected || "",
      actual: result.actual || "",
      error: result.stderr || ""
    })),
    hiddenSummary: "Seven private cases were evaluated. Individual inputs and outputs remain hidden.",
    ...progress,
    badgeAwardedNow: accepted && !wasSql50Unlocked && progress.hasSql50Badge
  });
});