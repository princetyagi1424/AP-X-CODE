const fs = require("node:fs");
const path = require("node:path");
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const app = read("app.js");
const html = read("index.html");
const css = read("styles.css");
const problems = JSON.parse(read("data/problems.json")).problems;
const solutions = JSON.parse(read("data/solutions.json")).solutions;
const sqlBank = JSON.parse(read("data/sql-problems.json"));
const sqlEdge = read("supabase/functions/sql-judge/index.ts");
const dsaEdge = read("supabase/functions/judge/index.ts");
const executor = read("api/execute.js");
const sqlSmoke = read("scripts/smoke-sql-edge.js");
const migration = read("supabase/migrations/20261223195000_sql50_official_bank_v3_progress.sql");
const schema = read("supabase/schema.sql");
const leaderboardMigration = read("supabase/migrations/20261227055037_leaderboard_all_91_questions.sql");

const titles = [
"Recyclable and Low Fat Products","Find Customer Referee","Big Countries","Article Views I","Invalid Tweets",
"Replace Employee ID With The Unique Identifier","Product Sales Analysis I","Customer Who Visited but Did Not Make Any Transactions","Rising Temperature","Average Time of Process per Machine","Employee Bonus","Students and Examinations","Managers with at Least 5 Direct Reports","Confirmation Rate",
"Not Boring Movies","Average Selling Price","Project Employees I","Percentage of Users Attended a Contest","Queries Quality and Percentage","Monthly Transactions I","Immediate Food Delivery II","Game Play Analysis IV",
"Number of Unique Subjects Taught by Each Teacher","User Activity for the Past 30 Days I","Product Sales Analysis III","Classes With at Least 5 Students","Find Followers Count","Biggest Single Number","Customers Who Bought All Products",
"The Number of Employees Which Report to Each Employee","Primary Department for Each Employee","Triangle Judgement","Consecutive Numbers","Product Price at a Given Date","Last Person to Fit in the Bus","Count Salary Categories",
"Employees Whose Manager Left the Company","Exchange Seats","Movie Rating","Restaurant Growth","Friend Requests II: Who Has the Most Friends","Investments in 2016","Department Top Three Salaries",
"Fix Names in a Table","Patients With a Condition","Delete Duplicate Emails","Second Highest Salary","Group Sold Products By The Date","List the Products Ordered in a Period","Find Users With Valid E-Mails"
];
const sections = ["Select","Basic Joins","Basic Aggregate Functions","Sorting and Grouping","Advanced Select and Joins","Subqueries","Advanced String Functions / Regex / Clause"];
const counts = [5,9,8,7,7,7,7];
const difficulties = [
"Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Easy","Medium","Medium",
"Easy","Easy","Easy","Easy","Easy","Medium","Medium","Medium","Easy","Easy","Medium","Easy","Easy","Easy","Medium",
"Easy","Easy","Easy","Medium","Medium","Medium","Medium","Easy","Medium","Medium","Medium","Medium","Medium","Hard",
"Easy","Easy","Easy","Medium","Easy","Easy","Easy"
];
const patternBank = JSON.parse(read("data/patterns.json")).patterns;
const starterBank = JSON.parse(read("data/question-starters.json")).questions;
assert(patternBank.length >= 20, "Pattern catalogue must include DSA and SQL learning paths.");
const patternIds = new Set(patternBank.map(pattern => pattern.id));
assert(problems.every(problem => Array.isArray(problem.patterns) && problem.patterns.length > 0 && problem.patterns.every(id => patternIds.has(id))), "Every problem must have at least one valid pattern tag.");
assert(patternBank.every(pattern => pattern.questionIds.every(id => problems.find(problem => problem.id === id)?.patterns.includes(pattern.id))), "Pattern-to-question mappings must be bidirectional.");
assert(Array.from({length:41},(_,i)=>String(i+1)).every(id => ["java","python","c"].every(language => typeof starterBank[id]?.[language] === "string" && starterBank[id][language].trim().length > 0)), "All 41 DSA problems need Java, Python, and C input-aware starter templates.");
assert(app.includes("SOLUTION LOCKED") && app.includes("hasAttemptedQuestion(current.id)"), "Full solutions must remain locked until the first attempt.");
assert(app.includes("recordQuestionAttempt(requestQuestionId)") && app.includes("GUEST_ATTEMPTS_KEY"), "Question attempts must be persisted locally for guests.");
assert(html.includes('id="guestModeBanner"') && html.includes("Sign in to save progress and appear on leaderboard"), "Guest mode banner and sign-in message are required.");
assert(html.includes('id="progressEmptyState"') && html.includes('id="leaderboardView"'), "Progress and leaderboard empty states must have dedicated containers.");
assert(html.includes('data-view="patterns"') && html.includes('id="patternsView"'), "Patterns must be available as a dedicated learning section.");
assert(app.includes("AbortController") && app.includes("cancelJudgeBtn") && executor.includes("onResponseClose") && dsaEdge.includes("req.signal") && sqlEdge.includes("req.signal"), "Judge cancellation must propagate from the client to both runners.");
assert(app.includes("data-recommend-question") && app.includes("consistencyScore") && app.includes("attemptDays"), "Progress must include a daily focus list and locally tracked consistency.");
assert(app.includes("data-dry-run-step") && app.includes('class="dry-run-step '), "Problem pages must support interactive dry-run step highlighting.");
assert(problems.length === 91, "Shared problem bank must contain exactly 91 problems.");
assert(solutions.length === 91, "Shared study bank must contain exactly 91 entries.");
assert(problems.slice(0,41).every((q,i)=>q.id===i+1&&q.samples?.length===3), "The original 41 DSA questions or 3+7 case shape changed.");
assert(problems.slice(41).every((q,i)=>q.id===i+42&&q.samples?.length===1&&q.testCaseCount===1&&q.visibleTestCount===1), "Every SQL question must have exactly one testcase.");
assert(problems.slice(41).every(q=>typeof q.schema==="string"&&q.schema.length>0), "Shared SQL problems must include their SQLite schemas.");
assert(solutions.every((s,i)=>s.id===i+1&&s.hint&&s.approach&&s.complexity), "Shared hint bank is incomplete.");
assert(solutions.slice(0,41).every(s=>["java","python","c"].every(k=>typeof s.solutions?.[k]==="string"&&s.solutions[k].trim())), "An original DSA solution is missing.");
assert(solutions.slice(41).every(s=>typeof s.solutions?.sql==="string"&&s.solutions.sql.trim()), "A SQL solution is missing.");

assert(sqlBank.version === 3, "SQL bank version must be 3.");
assert(sqlBank.problems.length === 50, "SQL catalogue must contain exactly 50 questions.");
assert(JSON.stringify(sqlBank.problems.map(p=>p.title)) === JSON.stringify(titles), "SQL catalogue titles/order do not exactly match the supplied list.");
assert(JSON.stringify(sqlBank.problems.map(p=>p.difficulty)) === JSON.stringify(difficulties), "SQL catalogue difficulties do not exactly match the supplied list.");
assert(JSON.stringify(sqlBank.plan.sections.map(s=>s.name)) === JSON.stringify(sections), "SQL 50 must use the seven supplied sections in order.");
let position=0;
for(let i=0;i<sections.length;i++){
 const group=sqlBank.problems.slice(position,position+counts[i]);
 assert(group.length===counts[i]&&group.every(p=>p.section===sections[i]), "Incorrect SQL section boundary/count: "+sections[i]);
 position+=counts[i];
}
for(let i=0;i<50;i++){
 const p=sqlBank.problems[i], shared=problems[i+41], study=solutions[i+41];
 assert(p.id===i+42&&shared.title===p.title&&shared.schema===p.schema, "SQL problem bank not synchronized at id "+p.id);
 assert(p.examples?.length===1&&shared.samples?.length===1, "SQL testcase count must be 1 at id "+p.id);
 assert(p.statement&&p.hint&&p.explanation&&p.solution&&p.dialect==="SQLite 3", "SQL metadata incomplete at id "+p.id);
 assert(study.solutions.sql===p.solution&&study.hint, "SQL solution/hint mismatch at id "+p.id);
 if(p.judgeMode==="mutation")assert(p.id===87&&/^DELETE\s+FROM/i.test(p.solution)&&/^SELECT/i.test(p.postQuery),"Only Q46 may use safe mutation verification.");
 else assert(/^\s*(SELECT|WITH)\b/i.test(p.solution),"Read-only SQL reference query missing at id "+p.id);
}

const edgeBankMatch=sqlEdge.match(/const BANK: any = ([\s\S]*?);\nconst BANK_BY_ID/);
assert(edgeBankMatch,"Embedded SQL judge bank is missing.");
const edgeBank=JSON.parse(edgeBankMatch[1]);
assert(edgeBank.problems.length===50&&edgeBank.problems.map(p=>p.title).join("|")===titles.join("|"),"Embedded SQL judge bank is not the exact 50.");
assert(!sqlEdge.includes("sql_hidden_judge_cases")&&!sqlEdge.includes("hiddenRows.length !== 7"),"SQL judge must not load hidden testcases.");
assert(sqlEdge.includes("results.length === 1 && passed === 1"),"SQL Submit must require the single testcase only.");
assert(sqlEdge.includes("total: 1,")&&sqlEdge.includes("total_tests: 1,"),"SQL judge response/history must report exactly one testcase.");
assert(sqlEdge.includes("sql50_problem_progress_v3"),"SQL badge progress must use the clean official-bank version table.");
assert(sqlEdge.includes("problem.judgeMode || \"select\""),"SQL mutation problem metadata must reach the native judge.");
assert(/ap-x-code.*pages/.test(sqlEdge)&&sqlEdge.includes("localhost"),"SQL CORS must allow the supported first-party Cloudflare Pages origin.");

const runnerMatch=executor.match(/const SQL_RUNNER_SCRIPT = ("(?:\\.|[^"\\])*");/);
assert(runnerMatch,"SQL native runner script is missing.");
const runner=JSON.parse(runnerMatch[1]);
assert(runner.includes("len(cases) != 1"),"Native SQL runner must accept exactly one testcase.");
assert(runner.includes("REGEXP")&&runner.includes("rows_equal"),"Native SQL runner must support REGEXP and numeric/NULL comparison.");
assert(runner.includes("This problem accepts only a DELETE FROM statement."),"SQL runner must safely support the one required DELETE exercise.");
assert(runner.includes('sqlite3.connect(":memory:", isolation_level=None)'),"SQL DELETE must run in autocommit mode without enabling explicit transaction statements.");
assert(executor.includes("judgeMode: body.judgeMode")&&executor.includes("postQuery: body.postQuery"),"SQL mutation judge metadata is not passed into the isolated runner.");
assert(executor.includes('referenceSolution: body.referenceSolution, judgeMode: body.judgeMode, postQuery: body.postQuery'),"SQL mutation metadata must be forwarded from the API handler into the sandbox.");
assert(executor.includes('timeout --signal=TERM --kill-after=2s 18s')&&executor.includes('input,\n    23000') , "SQL runner command must have a safe timeout margin so the outer Sandbox command does not kill it before it reports.");
assert(executor.includes('const expectedCount = isSql')&&executor.includes('action === "run" || action === "submit" ? 1 : 0'),"SQL API validation must require exactly one testcase while DSA remains 3+7.");
assert(executor.includes('if (language === "sql") return await handleSqlExecution'),"Native SQL execution route is missing.");

const dsaMatch=dsaEdge.match(/const visibleTestBank = JSON\.parse\(("(?:\\.|[^"\\])*")\) as Record<string, Pair\[]>;/);
assert(dsaMatch,"Original DSA public test bank is missing.");
const dsaCases=JSON.parse(JSON.parse(dsaMatch[1]));
assert(Object.keys(dsaCases).length===41&&Object.values(dsaCases).every(cases=>cases.length===3),"Original DSA sample testcases were altered.");
assert(dsaEdge.includes('from("sql50_problem_progress_v3")')&&dsaEdge.includes("sqlSolvedQuestionIds"),"Existing profile SQL badge integration was removed.");
assert(read("supabase/functions/judge/index.ts").includes('from("sql50_problem_progress_v3")'),"Private/public profile API must read the official SQL badge table.");
assert(migration.includes("sql50_problem_progress_v3")&&schema.includes("sql50_problem_progress_v3"),"Official SQL progress migration/schema is missing.");

assert(app.includes("Starter example: first read n, then read n array elements.")&&app.includes("Change this input section to match the problem's Input format."),"Default Java/Python/C starter templates must demonstrate n + array input and output.");
assert(app.includes("legacyDefaultTemplates[language]&&saved===legacyDefaultTemplates[language]"),"Untouched legacy default drafts must migrate to the improved starter template.");
assert(app.includes("editorLanguage=nextLanguage;")&&app.includes("restoreCurrentDraft();")&&app.includes("getQuestionEditorModel(id,language)"),"Language changes must restore the correct per-question, per-language editor model.");
assert(app.includes("const judgeUrl=isSql?SQL_JUDGE_URL:JUDGE_URL")&&app.includes("fetch(judgeUrl"),"Shared Run/Submit controls are not routed to the SQL judge.");
assert(app.includes("const judgeRequestOptions=async()=>")&&app.includes("networkError instanceof TypeError")&&app.includes("No verdict was recorded"),"Run must retry one transient network failure while Submit must never be retried.");
assert(app.includes("requiredCases=isSql?1:submit?10:3"),"Shared workspace case-count split is not 1 SQL / 3+7 DSA.");
assert(app.includes("data.problems.length!==91")&&app.includes("data.solutions.length!==91"),"Shared app bank validation is out of date.");
assert(app.includes("isSqlQuestionId")&&app.includes('language==="sql"'),"SQL editor language mapping is missing.");
assert(app.includes('isSqlQuestion?"1 sample":"3 visible examples"')&&app.includes("no hidden cases"),"SQL workspace must display exactly one testcase and no hidden cases.");
assert(!app.includes("assets/sql.html")&&!html.includes("assets/sql.html")&&!css.includes("sql-study-page"),"Standalone SQL page UI must remain removed.");
assert(html.includes('id="homeTotalProblems"')&&html.includes('id="homeTopicCount"')&&html.includes('id="homeAllTopicCount"')&&html.includes("91 curated problems, Java, Python, C and SQL practice"),"Homepage catalogue totals/languages need to match the unified platform.");
assert(html.includes('id="difficultyFilter"')&&html.includes('id="sortFilter"')&&html.includes('id="activeFilterChips"')&&html.includes('id="expandAllTopics"')&&html.includes('id="collapseAllTopics"'),"Problem library must expose difficulty, sorting, active filter and topic controls.");
assert(app.includes("function resetProblemFilters()")&&app.includes("questionNumber,q.title")&&app.includes("difficultyRank"),"Problem library search, filter reset and sorting logic are required.");
for(const section of sections)assert(html.includes("<option>"+section+"</option>"),"SQL category filter is missing: "+section);
assert(sqlSmoke.includes("examples.length !== 1")&&sqlSmoke.includes("total !== 1")&&sqlSmoke.includes("results.length !== 1"),"SQL Edge smoke test does not enforce the single testcase.");
assert(!fs.existsSync(path.join(root,"assets","sql.html")),"Standalone SQL page should not exist.");


assert(html.includes('data-view="studyplan"')&&html.includes('id="sql50PlanContent"'),"Study Plan navigation and SQL 50 content container are missing.");
assert(html.includes('id="studyplanView"')&&html.includes('id="sql50PlanContent"'),"SQL 50 Study Plan view is missing.");
assert(app.includes("function renderSql50StudyPlan()")&&app.includes("data-sql-question-id"),"SQL 50 section list is not rendered from question data.");
assert(app.includes("sql50-plan-tile")&&app.includes("sql50PlanOpened")&&app.includes("backToStudyPlans")&&app.includes("sql-study-topic")&&app.includes("data-sql-question-id"),"SQL 50 must show a study-plan tile, question groups, and a return-to-plans flow.");
assert(css.includes(".sql50-plan-tile")&&css.includes(".sql-plan-back-sections")&&css.includes("font-size:17px"),"SQL 50 study-plan tile and question list must have responsive styling and readable typography.");
assert(html.includes('rel="preconnect" href="https://nzxmpzswpffceptefyjz.supabase.co"'),"Judge API preconnect hint is missing.");
assert(app.includes('questionId>91'),"Shared workspace routes must accept all 91 question IDs, including SQL 50.");
assert(app.includes('fromView==="studyplan"')&&app.includes('"#study-plan"'),"Opening a SQL question from its Study Plan must preserve the Study Plan return route.");
assert(app.includes('if(view==="studyplan")renderSql50StudyPlan()')&&app.includes('backToStudyPlans'),"Study Plan routing and return-to-plan navigation are missing.");
assert(app.includes('$("#openSql50Plan")')&&app.includes('$("#openSql50Featured")'),"SQL 50 plan tiles must open the shared question list.");
assert(app.includes('root.querySelectorAll("[data-sql-question-id]")'),"SQL 50 question rows must open the shared coding workspace.");
assert(css.includes(".sql50-plan-tile")&&css.includes(".sql-plan-banner-art"),"Study Plan cards and SQL 50 hero must have dedicated styling.");

assert(problems.every((problem,index)=>problem.id===index+1), "Unified problem IDs must remain continuous from 1 to 91.");
assert(problems.every((problem,index)=>solutions[index]?.id===problem.id&&solutions[index]?.title===problem.title), "Every solution/hint record must match the same problem ID and exact title.");
assert(problems.every(problem=>problem.title?.trim()&&problem.statement?.trim()&&problem.inputFormat?.trim()&&problem.outputFormat?.trim()&&problem.descriptionSections?.length>0&&problem.samples?.length>0), "Every problem needs a title, statement, input/output format, description and sample.");
assert(problems.every(problem=>problem.samples.every(sample=>String(sample.input??"").trim()&&String(sample.output??"").trim())), "A problem contains an empty sample input or output.");
assert(problems.every(problem=>problem.exampleInput===problem.samples[0].input&&problem.exampleOutput===problem.samples[0].output), "Example input/output metadata must match the first visible sample.");
assert(problems.every(problem=>problem.descriptionSections.every(section=>section.heading?.trim()&&((section.paragraphs?.length||0)+(section.points?.length||0)>0))), "Every description section must have a heading and readable content.");
assert(problems.slice(0,41).every(problem=>problem.samples.length===3&&problem.testCaseCount===10&&problem.visibleTestCount===3), "Each DSA question must retain 3 visible and 7 hidden cases.");
assert(sqlBank.problems.every((problem,index)=>{
 const shared=problems[index+41],study=solutions[index+41];
 return shared.id===problem.id&&shared.title===problem.title&&shared.statement===problem.statement&&shared.schema===problem.schema&&shared.samples[0].input===problem.examples[0].input&&shared.samples[0].output===problem.examples[0].output&&study.title===problem.title&&study.solutions.sql===problem.solution;
}), "SQL statement, schema, sample I/O, title and reference solution must match across all three banks.");
assert(app.includes("item.title!==problemBank[index]?.title"), "Runtime must reject a solution record whose title does not match its problem ID.");
assert(problems.slice(41).every(problem=>problem.inputFormat.includes("SQLite 3 database")&&problem.inputFormat.includes("preloaded")&&problem.outputFormat.includes("columns requested")&&(problem.id!==87||problem.outputFormat.includes("DELETE exercise"))), "Every SQL problem must explain preloaded database input and the expected result; the DELETE exercise needs its own output instructions.");
assert(app.includes("What do you need to do?")&&app.includes("Understand the input and output")&&app.includes("Input and expected output examples")&&app.includes("Print only the required answer"), "Every question must show a clear task guide, readable input/output instructions, and examples.");
assert(css.includes(".problem-guide")&&css.includes(".problem-guide-steps")&&css.includes(".problem-format-guide")&&css.includes(".sample-explanation")&&css.includes("@media(max-width:680px)"), "Problem explanation and input/output layout must be readable and responsive.");
assert(app.includes("function parseSqlInsertRows(input)")&&app.includes("function sqlTableMarkup(input,kind)")&&app.includes("sql-input-table-block")&&app.includes("sql-example-table"), "SQL example inputs and expected outputs must use HTML tables, not raw INSERT SQL text.");
assert(problems.slice(41).every(problem=>/INSERT\s+INTO\s+[A-Za-z_][A-Za-z0-9_]*\s*\([^)]+\)\s*VALUES/i.test(problem.samples[0].input)), "Every SQL sample input must use a supported table-row INSERT format.");
assert(app.includes("matchAll(/INSERT\\s+INTO")&&app.includes("sqlTableMarkup(sample.input,\"input\")")&&app.includes("sqlTableMarkup(sample.output,\"output\")"), "SQL table rendering must support all input tables and tabular expected output.");
assert(css.includes(".sql-example-table")&&css.includes(".sql-example-table-wrap")&&css.includes(".sql-sample-io"), "SQL input/output tables need responsive table styling.");
assert(app.includes("solutionButton.disabled=locked")&&app.includes("solutionButton.setAttribute(\"aria-disabled\",String(locked))")&&app.includes('if(kind==="solution"&&(!current||!hasAttemptedQuestion(current.id)))return;')&&app.includes("Input data · table")&&app.includes("Expected output · table"), "Solutions must be disabled and guarded until the first attempt, and SQL examples must label input data and expected output clearly.");

assert(leaderboardMigration.includes("from public.sql50_problem_progress_v3")&&leaderboardMigration.includes("from public.submissions")&&leaderboardMigration.includes("coalesce(dsa_count, 0) + coalesce(sql_count, 0)"), "Leaderboard aggregation must count unique accepted DSA and SQL 50 questions together.");
assert(leaderboardMigration.includes("Backfill every existing account")&&leaderboardMigration.includes("on conflict (user_id) do update"), "Existing users' SQL 50 progress must be backfilled into leaderboard totals.");
assert(sqlEdge.includes('admin.rpc("refresh_leaderboard_user", { p_user_id: userId })'), "An accepted SQL 50 solution must refresh the combined leaderboard score.");
assert(schema.includes("from public.sql50_problem_progress_v3")&&schema.includes("coalesce(dsa_count,0)+coalesce(sql_count,0)"), "The canonical Supabase schema must preserve combined DSA and SQL leaderboard scoring.");

assert(!html.includes('id="soundToggle"')&&!app.includes("VERDICT_SOUND_URLS")&&!app.includes("playVerdictSound")&&!app.includes("warmVerdictAudio"),"Run/Submit sound effects and the mute toggle must be removed.");
assert(html.includes('id="submissionDetailTab"')&&html.includes('id="submissionDetailPanel"')&&html.includes('<span>Editorial</span>'),"The workspace must provide Description, live Submission, Editorial and Solution tabs.");
assert(app.includes("function renderSubmissionDetail(state,result,code,language,questionId)")&&app.includes("Preparing runtime environment")&&app.includes("Runtime by testcase"),"Submit must render pending and completed submission details from judge results.");
assert(app.includes('id="submissionNote"')&&app.includes("submission-tag-option")&&app.includes("data-related-question"),"Submission details must include local notes, related tags and related challenges.");
assert(app.includes("const input=sample&&typeof sample.input===")&&app.includes('<label>Expected output</label>')&&app.includes('<label>Your output</label>'),"Testcase results must show the original input, expected output and actual output.");
assert(css.includes(".submission-detail-panel")&&css.includes(".submission-pending-box")&&css.includes(".submission-runtime-chart")&&css.includes(".submission-notes"),"Submission detail view needs pending, metrics, runtime chart and notes styling.");
console.log("AP X CODE checks passed: 41 original DSA + exactly 50 SQL questions, one SQL testcase, shared workspace, secure SQLite judge and versioned SQL badge progress.");

assert(app.includes("SQL from Zero to Advanced")&&app.includes("RECOMMENDED LEARNING ORDER")&&app.includes("sql-question-learning-card"),"SQL study plan must teach a beginner-first learning path and per-question concepts.");
assert(app.includes("learningOrder")&&app.includes("queryPattern")&&app.includes("Common mistakes to avoid"),"Every SQL problem must expose its learning order, query pattern and common mistakes.");
