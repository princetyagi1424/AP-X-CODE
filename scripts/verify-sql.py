import json
import re
import sqlite3
import subprocess
from decimal import Decimal, InvalidOperation
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK = json.loads((ROOT / "data/sql-problems.json").read_text(encoding="utf-8"))
SHARED = json.loads((ROOT / "data/problems.json").read_text(encoding="utf-8"))
STUDY = json.loads((ROOT / "data/solutions.json").read_text(encoding="utf-8"))
EXECUTOR_SOURCE = (ROOT / "api/execute.js").read_text(encoding="utf-8")
RUNNER_PREFIX = "const SQL_RUNNER_SCRIPT = "
RUNNER_START = EXECUTOR_SOURCE.find(RUNNER_PREFIX)
assert RUNNER_START >= 0, "Native SQL runner source is missing from api/execute.js"
RUNNER_QUOTE_START = RUNNER_START + len(RUNNER_PREFIX)
RUNNER_END = RUNNER_QUOTE_START
RUNNER_ESCAPED = False
while RUNNER_END < len(EXECUTOR_SOURCE):
    current_char = EXECUTOR_SOURCE[RUNNER_END]
    if RUNNER_ESCAPED:
        RUNNER_ESCAPED = False
    elif current_char == "\\":
        RUNNER_ESCAPED = True
    elif current_char == '"' and EXECUTOR_SOURCE[RUNNER_END + 1:RUNNER_END + 2] == ";":
        break
    RUNNER_END += 1
assert RUNNER_END < len(EXECUTOR_SOURCE), "Native SQL runner source string is unterminated"
RUNNER_LITERAL = EXECUTOR_SOURCE[RUNNER_QUOTE_START:RUNNER_END + 1]
NATIVE_SQL_RUNNER = json.loads(RUNNER_LITERAL)

EXPECTED = [
    "Recyclable and Low Fat Products",
    "Find Customer Referee",
    "Big Countries",
    "Article Views I",
    "Invalid Tweets",
    "Replace Employee ID With The Unique Identifier",
    "Product Sales Analysis I",
    "Customer Who Visited but Did Not Make Any Transactions",
    "Rising Temperature",
    "Average Time of Process per Machine",
    "Employee Bonus",
    "Students and Examinations",
    "Managers with at Least 5 Direct Reports",
    "Confirmation Rate",
    "Not Boring Movies",
    "Average Selling Price",
    "Project Employees I",
    "Percentage of Users Attended a Contest",
    "Queries Quality and Percentage",
    "Monthly Transactions I",
    "Immediate Food Delivery II",
    "Game Play Analysis IV",
    "Number of Unique Subjects Taught by Each Teacher",
    "User Activity for the Past 30 Days I",
    "Product Sales Analysis III",
    "Classes With at Least 5 Students",
    "Find Followers Count",
    "Biggest Single Number",
    "Customers Who Bought All Products",
    "The Number of Employees Which Report to Each Employee",
    "Primary Department for Each Employee",
    "Triangle Judgement",
    "Consecutive Numbers",
    "Product Price at a Given Date",
    "Last Person to Fit in the Bus",
    "Count Salary Categories",
    "Employees Whose Manager Left the Company",
    "Exchange Seats",
    "Movie Rating",
    "Restaurant Growth",
    "Friend Requests II: Who Has the Most Friends",
    "Investments in 2016",
    "Department Top Three Salaries",
    "Fix Names in a Table",
    "Patients With a Condition",
    "Delete Duplicate Emails",
    "Second Highest Salary",
    "Group Sold Products By The Date",
    "List the Products Ordered in a Period",
    "Find Users With Valid E-Mails",
]
DIFFICULTIES = [
    "Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Medium","Medium",
    "Easy","Easy","Easy","Easy","Easy","Medium","Medium","Medium","Easy","Easy","Medium","Easy","Easy","Easy","Medium",
    "Easy","Easy","Easy","Medium","Medium","Medium","Medium","Easy","Medium","Medium","Medium","Medium","Medium","Hard",
    "Easy","Easy","Easy","Medium","Easy","Easy","Easy",
]
SECTIONS = [
    ("Select", 5),
    ("Basic Joins", 9),
    ("Basic Aggregate Functions", 8),
    ("Sorting and Grouping", 7),
    ("Advanced Select and Joins", 7),
    ("Subqueries", 7),
    ("Advanced String Functions / Regex / Clause", 7),
]
assert BANK.get("version") == 3, "SQL bank version must be 3"
assert [p["title"] for p in BANK["problems"]] == EXPECTED, "SQL 50 title list or ordering differs from the requested official plan"
assert [p["difficulty"] for p in BANK["problems"]] == DIFFICULTIES, "SQL 50 difficulty labels do not match the supplied list"
assert len(BANK["problems"]) == 50 and len({p["id"] for p in BANK["problems"]}) == 50
assert len(BANK["plan"]["learningPath"]) == 6, "SQL guided course must contain six progressive learning stages"
LEARNING_IDS = [qid for stage in BANK["plan"]["learningPath"] for qid in stage["questionIds"]]
assert len(LEARNING_IDS) == 50 and len(set(LEARNING_IDS)) == 50 and set(LEARNING_IDS) == {p["id"] for p in BANK["problems"]}, "Learning path must include all 50 SQL questions exactly once"
assert [p["learningOrder"] for p in sorted(BANK["problems"], key=lambda item: item["learningOrder"])] == list(range(1, 51)), "SQL learning order must be continuous from 1 to 50"
for stage in BANK["plan"]["learningPath"]:
    assert stage.get("description") and stage.get("level") and stage["questionIds"], "Every SQL learning stage needs a level, description and questions"
for problem in BANK["problems"]:
    assert problem.get("learningStage") and problem.get("concept") and problem.get("prerequisite") and problem.get("queryPattern"), f'Q{problem["id"]} is missing learning metadata'
    assert len(problem.get("learningSteps", [])) == 3 and problem.get("commonMistakes"), f'Q{problem["id"]} needs step-by-step guidance and common mistakes'
assert BANK["plan"].get("queryWritingGuide") and len(BANK["plan"]["queryWritingGuide"].get("clauseOrder", [])) >= 7, "Beginner SQL query-writing guide is required"
assert len(BANK["plan"]["sections"]) == 7
assert [(s["name"], sum(p["section"] == s["name"] for p in BANK["problems"])) for s in BANK["plan"]["sections"]] == SECTIONS
assert len(SHARED["problems"]) == 91, "Shared catalogue must contain 41 DSA + exactly 50 SQL questions"
assert len(STUDY["solutions"]) == 91, "Shared hint and solution bank must contain 91 entries"

def cell_text(value):
    if value is None:
        return "null"
    if isinstance(value, float):
        return format(value, ".12g")
    return str(value)

def parse_expected(text):
    if text.strip().lower() in ("", "empty"):
        return []
    return [[part.strip() for part in line.split("|")] for line in text.splitlines() if line.strip()]

def cells_equal(a, b):
    if str(a).lower() == "null" and str(b).lower() == "null":
        return True
    try:
        return abs(Decimal(str(a)) - Decimal(str(b))) <= Decimal("0.00001")
    except (InvalidOperation, ValueError):
        return str(a) == str(b)

def rows_equal(actual, expected, ignore_order=False):
    if len(actual) != len(expected):
        return False
    if not ignore_order:
        return all(len(a) == len(e) and all(cells_equal(x, y) for x, y in zip(a, e)) for a, e in zip(actual, expected))
    remaining = list(expected)
    for row in actual:
        match = next((i for i, candidate in enumerate(remaining)
                      if len(row) == len(candidate) and all(cells_equal(x, y) for x, y in zip(row, candidate))), None)
        if match is None:
            return False
        remaining.pop(match)
    return not remaining

def run_problem(problem):
    assert 42 <= problem["id"] <= 91
    assert len(problem.get("examples", [])) == 1, f'Q{problem["id"]} must have exactly one testcase'
    assert problem.get("hint") and problem.get("explanation") and problem.get("tags")
    assert problem.get("dialect") == "SQLite 3" and problem.get("schema")
    assert problem["id"] in [q["id"] for q in SHARED["problems"]]
    shared = next(q for q in SHARED["problems"] if q["id"] == problem["id"])
    assert shared["title"] == problem["title"] and len(shared["samples"]) == 1
    assert shared.get("schema") == problem["schema"]
    sample = problem["examples"][0]
    connection = sqlite3.connect(":memory:")
    connection.create_function("REGEXP", 2, lambda pattern, value: 1 if value is not None and re.search(str(pattern), str(value)) else 0)
    try:
        connection.executescript(problem["schema"])
        connection.executescript(sample["input"])
        if problem.get("judgeMode") == "mutation":
            assert problem["id"] == 87, "Only Delete Duplicate Emails may use mutation mode"
            connection.execute(problem["solution"])
            cursor = connection.execute(problem["postQuery"])
            ignore_order = False
        else:
            assert problem["solution"].lstrip().upper().startswith(("SELECT", "WITH"))
            cursor = connection.execute(problem["solution"])
            ignore_order = not bool(re.search(r"\bORDER\s+BY\b", problem["solution"], re.I))
        assert cursor.description is not None, f'Q{problem["id"]} query returned no result set'
        actual = [[cell_text(v) for v in row] for row in cursor.fetchall()]
        expected = parse_expected(sample["output"])
        assert rows_equal(actual, expected, ignore_order=ignore_order), (
            f'Q{problem["id"]} {problem["title"]} failed its single sample testcase.\\n'
            f'Expected: {sample["output"]!r}\\nActual: {actual!r}\\nSQL: {problem["solution"]}'
        )
        native_payload = {
            "query": str(problem.get("starterCode", "")) + problem["solution"],
            "referenceSolution": problem["solution"],
            "cases": [{"input": problem["schema"] + "\n" + sample["input"]}],
            "judgeMode": problem.get("judgeMode", "select"),
            "postQuery": problem.get("postQuery", "SELECT 1;"),
        }
        native = subprocess.run(
            ["python3", "-I", "-c", NATIVE_SQL_RUNNER],
            input=json.dumps(native_payload),
            text=True,
            capture_output=True,
            timeout=8,
            check=False,
        )
        assert native.returncode == 0, (
            f'Q{problem["id"]} native SQL runner exited {native.returncode}: '
            f'{native.stderr or native.stdout[:1000]}'
        )
        native_result = json.loads(native.stdout)
        assert len(native_result.get("results", [])) == 1 and native_result["results"][0]["passed"] is True, (
            f'Q{problem["id"]} failed the actual API SQL runner: {json.dumps(native_result)[:1200]}'
        )
    finally:
        connection.close()

for index, problem in enumerate(BANK["problems"]):
    assert problem["id"] == 42 + index
    run_problem(problem)

assert all(len(q["samples"]) == 3 and q["testCaseCount"] == 10 and q["visibleTestCount"] == 3
           for q in SHARED["problems"][:41]), "Original DSA 3+7 tests must remain unchanged"
assert all(len(q["samples"]) == 1 and q["testCaseCount"] == 1 and q["visibleTestCount"] == 1
           for q in SHARED["problems"][41:]), "Each SQL question must have exactly one testcase"
print("SQL 50 validation passed: 50 exact questions, 7 sections, all 50 native SQL runner tests passed; original 41 DSA problems still retain 3+7 tests.")
