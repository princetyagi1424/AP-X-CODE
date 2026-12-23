import json
import sqlite3
from pathlib import Path

root = Path(__file__).resolve().parent.parent
bank = json.loads((root / "data/sql-problems.json").read_text(encoding="utf-8"))
assert bank.get("version") == 2
problems = bank.get("problems", [])
assert len(problems) == 50
assert len(bank.get("plan", {}).get("sections", [])) == 7

def render(rows):
    if not rows:
        return "Empty"
    return "\n".join("|".join("NULL" if value is None else str(value) for value in row) for row in rows)

seen = set()
checks = 0
for problem in problems:
    qid = problem["id"]
    assert 42 <= qid <= 91 and qid not in seen, f"Invalid/duplicate SQL id: {qid}"
    seen.add(qid)
    assert problem["section"] in {section["name"] for section in bank["plan"]["sections"]}
    assert len(problem.get("examples", [])) == 3
    assert problem.get("hint") and problem.get("explanation") and problem.get("tags")
    assert problem.get("dialect") == "SQLite 3"
    query = problem["solution"].strip()
    assert query.upper().startswith(("SELECT", "WITH")), f"Non-read-only solution: {qid}"
    for index, example in enumerate(problem["examples"], 1):
        connection = sqlite3.connect(":memory:")
        try:
            connection.executescript(problem["schema"])
            connection.executescript(example["input"])
            actual = render(connection.execute(query).fetchall())
            expected = example["output"]
            assert actual == expected, (
                f"SQL Q{qid} visible case {index} mismatch\n"
                f"Expected: {expected!r}\nActual: {actual!r}\nSolution: {query}"
            )
            checks += 1
        finally:
            connection.close()

assert len(seen) == 50
assert checks == 150
print(f"SQL 50 validation passed: {len(seen)} questions, {checks} executable visible cases, 7 sections.")
