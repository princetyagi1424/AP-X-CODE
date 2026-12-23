const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const databaseSchema = fs.readFileSync(path.join(root, "supabase", "schema.sql"), "utf8");
/* SQL 50 integrity: exactly 50 original questions, seven sections,
   three visible examples, and complete learning material. */
const sqlBank = JSON.parse(fs.readFileSync(path.join(root, "data", "sql-problems.json"), "utf8"));
assert(sqlBank.version === 2, "SQL 50 data version is not current");
assert(Array.isArray(sqlBank.problems) && sqlBank.problems.length === 50, "SQL 50 must contain exactly 50 questions");
assert(Array.isArray(sqlBank.plan?.sections) && sqlBank.plan.sections.length === 7, "SQL 50 must contain seven study-plan sections");
const sqlIds = new Set();
for (const problem of sqlBank.problems) {
  assert(Number.isInteger(problem.id) && problem.id >= 42 && problem.id <= 91, "SQL question ID is outside 42–91");
  assert(!sqlIds.has(problem.id), "Duplicate SQL question ID: " + problem.id);
  sqlIds.add(problem.id);
  assert(problem.title && problem.statement && problem.schema && problem.tables && problem.solution, "SQL question content is incomplete: " + problem.id);
  assert(problem.section && sqlBank.plan.sections.some(section => section.name === problem.section), "SQL question has no valid plan section: " + problem.id);
  assert(Array.isArray(problem.examples) && problem.examples.length === 3, "SQL question must have exactly three public examples: " + problem.id);
  assert(problem.examples.every(example => typeof example.input === "string" && typeof example.output === "string"), "SQL public testcase is incomplete: " + problem.id);
  assert(problem.hint && problem.explanation && Array.isArray(problem.tags) && problem.tags.length, "SQL hint/explanation/tags missing: " + problem.id);
  assert(problem.dialect === "SQLite 3" && problem.starterCode, "SQL editor metadata missing: " + problem.id);
  assert(/^\s*(SELECT|WITH)\b/i.test(problem.solution), "SQL reference solution must be a read-only SELECT/CTE: " + problem.id);
}
assert(sqlIds.size === 50, "SQL question ID set is incomplete");
const sqlSectionCounts = new Map(sqlBank.plan.sections.map(section => [section.name, 0]));
for (const problem of sqlBank.problems) sqlSectionCounts.set(problem.section, (sqlSectionCounts.get(problem.section) || 0) + 1);
assert([...sqlSectionCounts.values()].every(count => count > 0), "A SQL study-plan section has no questions");

const questionIdMigration = fs.readFileSync(path.join(root, "supabase", "migrations", "20261214172759_allow_question_ids_35_to_41.sql"), "utf8");
const hiddenJudgeMigration = fs.readFileSync(path.join(root, "supabase", "migrations", "20261220135402_secure_hidden_judge_cases.sql"), "utf8");
const edge = fs.readFileSync(path.join(root, "supabase", "functions", "judge", "index.ts"), "utf8");
const executor = fs.readFileSync(path.join(root, "api", "execute.js"), "utf8");
const sqlPage = fs.readFileSync(path.join(root, "assets", "sql.html"), "utf8");
const sqlJudge = fs.readFileSync(path.join(root, "supabase", "functions", "sql-judge", "index.ts"), "utf8");
const sqlMigration = fs.readFileSync(path.join(root, "supabase", "migrations", "20261223180000_add_secure_sql_50_judge.sql"), "utf8");
const sqlExecutor = fs.readFileSync(path.join(root, "api", "execute.js"), "utf8");
const sqlFunctionBank = JSON.parse(fs.readFileSync(path.join(root, "supabase", "functions", "sql-judge", "sql-problems.json"), "utf8"));
const sqlInlineScripts = [...sqlPage.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1].trim()).filter(Boolean);
assert(sqlInlineScripts.length === 1, "SQL Study Plan must have one self-contained controller script");
for (const [index, source] of sqlInlineScripts.entries()) new vm.Script(source, { filename: "assets/sql.html inline " + index });
assert(sqlPage.includes("monaco.editor.create") && sqlPage.includes("language:\"sql\""), "SQL Study Plan must use the SQL syntax editor");

assert(sqlFunctionBank.problems.length === 50, "Deployed SQL judge bank must contain 50 questions");
assert(sqlJudge.includes("sql_hidden_judge_cases") && sqlJudge.includes("hiddenRows.length !== 7"), "SQL Submit must load exactly seven private test cases");
assert(sqlJudge.includes("results.length === 10 && passed === 10"), "SQL Accepted must require all ten test cases");
assert(sqlJudge.includes("sql_problem_progress") && sqlJudge.includes("sql_submission_history"), "SQL verified progress must be server-side");
assert(sqlJudge.includes("hasSql50Badge: solvedIds.length === 50"), "SQL 50 badge must unlock only at 50 verified solves");
assert(sqlExecutor.includes("const SQL_RUNNER_SCRIPT") && sqlExecutor.includes("SQLITE_DENY") && sqlExecutor.includes("SQLITE_ATTACH") && sqlExecutor.includes("SQLITE_PRAGMA"), "SQL runner must use read-only SQLite authorizer controls");
assert(sqlExecutor.includes('if (language === "sql") return await handleSqlExecution') && sqlExecutor.includes("referenceSolution"), "SQL native executor route is missing");
assert(sqlPage.includes("/functions/v1/sql-judge") && sqlPage.includes("Run · 3 cases") && sqlPage.includes("Submit · 10 cases"), "SQL Study Plan must use server-side 3+7 judge actions");
assert(sqlPage.includes("Description") && sqlPage.includes("Hint") && sqlPage.includes("Solution"), "SQL Study Plan tabs are missing");
assert(!sqlPage.includes("sql.js") && !sqlPage.includes("apxSqlSolved"), "SQL solved progress must not be trusted to browser-only localStorage");
assert(sqlMigration.includes("alter table public.sql_hidden_judge_cases enable row level security") && sqlMigration.includes("revoke all"), "SQL hidden judge storage must be private");
assert(databaseSchema.includes("create table if not exists public.sql_problem_progress") && databaseSchema.includes("sql_submission_history"), "Database schema snapshot is missing SQL 50 tables");
assert(edge.includes("sqlSolvedCount") && edge.includes("hasSql50Badge"), "Private and public profile APIs must include SQL 50 medal progress");
const starters = JSON.parse(fs.readFileSync(path.join(root, "data", "question-starters.json"), "utf8")).questions;
const bank = JSON.parse(fs.readFileSync(path.join(root, "data", "problems.json"), "utf8"));
const study = JSON.parse(fs.readFileSync(path.join(root, "data", "solutions.json"), "utf8"));
const problems = bank.problems;

if (!Array.isArray(problems) || problems.length !== 41) throw new Error("Expected exactly 41 problem specifications.");
for (const problem of problems) {
  if (typeof problem.statement !== "string" || problem.statement.length < 100 ||
      !Array.isArray(problem.descriptionSections) || problem.descriptionSections.length < 2 ||
      !Array.isArray(problem.constraints) || problem.constraints.length < 1 ||
      !Array.isArray(problem.samples) || problem.samples.length !== 3 ||
      problem.samples.some(sample => typeof sample.explanation !== "string" || sample.explanation.length < 30)) {
    throw new Error("Q" + problem.id + " has incomplete statement details, constraints or worked examples.");
  }
}
const q18 = problems.find(problem => problem.id === 18);
if (!q18?.statement?.includes("Ignore all non-parenthesis characters") || !q18.inputFormat?.includes("balanced expression")) {
  throw new Error("Q18 statement and input format must match expression-based parenthesis-depth testcases.");
}
if (!Array.isArray(study.solutions) || study.solutions.length !== 41) throw new Error("Expected hints and solutions for all 41 questions.");
for (const item of study.solutions) {
  if (typeof item.hint !== "string" || item.hint.length < 250 || !item.hint.includes("\n\n")) {
    throw new Error("Q" + item.id + " must have a detailed multi-step hint.");
  }
}
for (const item of study.solutions) {
  for (const language of ["java", "python", "c"]) {
    const source = item.solutions?.[language];
    if (typeof source !== "string" || source.trim().split(/\r?\n/).length < 3) {
      throw new Error("Q" + item.id + " " + language + " solution must be formatted across readable lines.");
    }
    if (Math.max(...source.split(/\r?\n/).map(line => line.length)) > 180) {
      throw new Error("Q" + item.id + " " + language + " solution contains an overlong line.");
    }
  }
}
const expectedQuestionIdConstraint = "question_id integer not null check (question_id between 1 and 41)";
if (databaseSchema.split(expectedQuestionIdConstraint).length - 1 !== 3 ||
    !questionIdMigration.includes("submissions_question_id_check") ||
    !questionIdMigration.includes("submission_history_question_id_check") ||
    (questionIdMigration.match(/between 1 and 41/g) || []).length !== 2) {
  throw new Error("Both submission tables and the hidden judge table must allow question IDs 1 through 41; the submission migration must cover both existing tables.");
}

const judgeMatch = edge.match(/const visibleTestBank = JSON\.parse\(("(?:\\.|[^"\\])*")\) as Record<string, Pair\[]>;/);
if (!judgeMatch) throw new Error("Judge test bank JSON could not be parsed.");
const visibleTestBank = JSON.parse(JSON.parse(judgeMatch[1]));
const groupMatch = app.match(/const groups=(\[[\s\S]*?\]);/);
if (!groupMatch) throw new Error("Question topic groups are missing.");
const topicGroups = JSON.parse(groupMatch[1]);
const knownTopics = new Set(topicGroups.map(group => group[0]));
const orderedProblemIds = topicGroups.flatMap(([topic, titles]) => titles.map(title => problems.find(problem => problem.topic === topic && problem.title === title)?.id));
if (orderedProblemIds.length !== problems.length || orderedProblemIds.some(id => !Number.isInteger(id)) || new Set(orderedProblemIds).size !== problems.length) throw new Error("Topic order must include every question exactly once for continuous display numbering.");
if (!app.includes("function rebuildQuestionDisplayNumbers()") || !app.includes("function displayQuestionNumber(questionId)") || !app.includes("displayQuestionNumber(q.id)") || !app.includes("displayQuestionNumber(id)") || !app.includes("displayQuestionNumber(next.id)")) throw new Error("Question catalogue and workspace must use the continuous 01–41 display sequence while preserving canonical IDs.");
if (problems.some(problem => !knownTopics.has(problem.topic))) throw new Error("A question topic is missing from the homepage filters.");
if (!app.includes("see all 41 questions.") || !app.includes('"Dynamic Programming":"◫"')) throw new Error("Empty-state question totals or Dynamic Programming topic icon are out of date.");
if (!app.includes("questions=problemBank.map(problem=>({id:problem.id,topic:problem.topic,title:problem.title,difficulty:problem.difficulty}))")) throw new Error("Homepage question IDs must come directly from the canonical problem bank.");
if (!app.includes("const pyqMorningQuestions=[35,36,37,38,39]") || !app.includes("const pyqEveningQuestions=[40,41,35,25,2]") || !app.includes("function renderPyqHub()")) throw new Error("Morning/evening PYQ shift mapping is incomplete.");
const progressViewStart = html.indexOf('<section id="progressView"');
const pyqViewStart = html.indexOf('<section id="pyqView"');
const submissionsViewStart = html.indexOf('<section id="submissionsView"');
const progressMarkup = progressViewStart >= 0 && pyqViewStart > progressViewStart ? html.slice(progressViewStart, pyqViewStart) : "";
const pyqMarkup = pyqViewStart >= 0 ? html.slice(pyqViewStart, submissionsViewStart > pyqViewStart ? submissionsViewStart : undefined) : "";
if (!html.includes('data-view="pyq"') || !progressMarkup || progressMarkup.includes('id="pyqHub"') || !pyqMarkup.includes('id="pyqHub"') || !app.includes('if(view==="pyq")renderPyqHub()') || !app.includes('["leaderboard","progress","pyq","profile"].includes(view)')) throw new Error("PYQ must be a separate top-level navigation page, outside My Progress.");
if (!app.includes('data-pyq-stage="dates"') || !app.includes('data-pyq-stage="shifts"') || !app.includes('data-pyq-stage="questions"')) throw new Error("PYQ navigation must follow date, shift, then question stages.");
for (const problem of problems) {
  const tests = visibleTestBank[String(problem.id)];
  if (!Array.isArray(tests) || tests.length !== 3) throw new Error("Question " + problem.id + " must expose exactly 3 visible judge cases.");
  const samples = problem.samples.map(sample => [sample.input, sample.output]);
  if (JSON.stringify(tests) !== JSON.stringify(samples)) throw new Error("Question " + problem.id + " visible samples do not match its public judge cases.");
}
if (!html.includes("<strong>41</strong>") || !html.includes("11 <i>collections</i>") || !html.includes("<option>Dynamic Programming</option>")) throw new Error("Homepage question/topic totals or Dynamic Programming filter are incorrect.");
if (!html.includes("41 curated questions<br>11 topic collections")) throw new Error("Sidebar totals must match the 41-question, 11-topic catalogue.");
const q37 = problems.find(problem => problem.id === 37);
if (!q37.statement.includes("n-1 distinct numbers") || !q37.statement.includes("0 through n-1")) throw new Error("Q37 statement and n-1 input shape do not match.");
const q36 = problems.find(problem => problem.id === 36);
if (!q36.inputFormat.includes("ASCII only")) throw new Error("Q36 must constrain characters to ASCII so all three language implementations agree.");
const q41 = problems.find(problem => problem.id === 41);
if (!q41.inputFormat.includes("n ≤ 100000") || !q41.inputFormat.includes("k ≤ n")) throw new Error("Q41 C array bounds and k range must be explicit.");
const q35C = study.solutions.find(item => item.id === 35).solutions.c;
if (!q35C.includes("free(deleted)") || !q35C.includes("Node *deleted = head")) throw new Error("Q35 C deletion must release removed nodes.");


const ids = new Set();
for (const [index, problem] of problems.entries()) {
  const id = index + 1;
  if (problem.id !== id || ids.has(problem.id)) throw new Error("Problem IDs must be unique and sequential.");
  ids.add(problem.id);
  if (!problem.title || !problem.topic || !app.includes(JSON.stringify(problem.title))) throw new Error("Problem title is missing from the UI catalogue: " + id);
  if (!Array.isArray(problem.samples) || problem.samples.length !== 3) throw new Error("Each question must have exactly 3 visible examples: " + id);
  if (problem.testCaseCount !== 10 || problem.visibleTestCount !== 3) throw new Error("Each question must declare 3 visible + 7 hidden tests: " + id);
  if (problem.samples.some(sample => typeof sample.input !== "string" || typeof sample.output !== "string")) throw new Error("Invalid sample input/output for question " + id);
  const material = study.solutions[index];
  if (material.id !== id || !material.hint || !material.approach || !material.complexity) throw new Error("Hint or explanation missing for question " + id);
  const java = material.solutions?.java;
  const python = material.solutions?.python;
  const c = material.solutions?.c;
  if (typeof java !== "string" || !java.includes("public class Main")) throw new Error("Complete Java solution missing for question " + id);
  if (typeof python !== "string" || !python.includes("print(")) throw new Error("Complete Python solution missing for question " + id);
  if (typeof c !== "string" || !c.includes("int main(void)")) throw new Error("Complete C solution missing for question " + id);
}
if (problems[7].samples[1].output !== "4") throw new Error("Q8 sample 2 must count four distinct length-3 windows.");
const q8 = problems.find(problem => problem.id === 8);
if (!q8.samples[1].explanation.includes("abc, bca, cab and abc") ||
    !q8.samples[2].explanation.includes("count is 4")) {
  throw new Error("Q8 worked examples must list the actual distinct length-3 windows.");
}
if (problems[16].samples[0].output !== "30") throw new Error("Q17 Baseball Game sample 1 must total 30.");
if (!app.includes('action:"profile"') || !app.includes("avatarDataUrl")) throw new Error("Profile editor integration is missing.");
if (!app.includes("solutionBankReady") || !app.includes('setStudyPanel("hint")') || !app.includes('setStudyPanel("solution")')) throw new Error("Hint/solution UI wiring is missing.");
if (!app.includes('quickSuggestions:false') || !app.includes('autoClosingBrackets:"languageDefined"') || !app.includes('autoClosingQuotes:"languageDefined"') || !app.includes('autoClosingDelete:"always"') || !app.includes('autoClosingOvertype:"always"') || !app.includes('autoIndent:"advanced"') || !app.includes('autoIndentOnPaste:true') || !app.includes('tabSize:4') || !app.includes('insertSpaces:true') || !app.includes('matchBrackets:"always"') || !app.includes('bracketPairColorization:{enabled:true}') || !app.includes('smoothScrolling:false') || !app.includes('cursorSmoothCaretAnimation:"off"')) throw new Error("Monaco editor must retain cursor stability and language-aware automatic indentation.");
if (!app.includes("let draftSaveTimer=null") || !app.includes("clearTimeout(draftSaveTimer)")) throw new Error("Debounced editor draft saving is missing.");
if (!app.includes("const editorModels=new Map()") || !app.includes("const editorViewStates=new Map()") || !app.includes("editor.setModel(nextModel)") || !app.includes("editor.restoreViewState(viewState)")) throw new Error("Per-question/per-language Monaco model and caret restoration is missing.");
if (!app.includes("function activeEditorContext()") || !app.includes("draftKey(context.id,context.language)") || !app.includes('window.addEventListener("pagehide",flushCurrentDraft)')) throw new Error("Editor draft persistence is not bound to the active model or page lifecycle.");
if (!html.includes('id="decreaseEditorFont"') || !html.includes('id="increaseEditorFont"') || !html.includes('id="editorFontSizeValue"')) throw new Error("Editor font-size controls are missing.");
if (!app.includes("DEFAULT_EDITOR_FONT_SIZE=17") || !app.includes("MIN_EDITOR_FONT_SIZE=16") || !app.includes("MAX_EDITOR_FONT_SIZE=24") || !app.includes("return DEFAULT_EDITOR_FONT_SIZE;") || !app.includes("targetEditor.updateOptions({fontSize:size,lineHeight:Math.round(size*1.55)})") || app.includes('localStorage.setItem("apx-editor-font-size"')) throw new Error("Editor font controls must default to 17px, enforce a 16px minimum, cap at 24px, and reset on a fresh page session.");
if (app.includes("setModelLanguage(editor.getModel()") || app.includes("const questionId=current.id,language=editorLanguage,code=editor.getValue()")) throw new Error("The editor still reuses one mutable model across languages or drafts.");
if (!app.includes("async function loadSubmissions") || !app.includes('action:"history"') || !app.includes('view==="submissions"')) throw new Error("Submission history client integration is missing.");
if (html.includes('data-view="submissions"') || !html.includes('id="submissionsView"') || !html.includes('id="submissionRows"') || !html.includes('id="problemSubmissionsLink"')) throw new Error("Question-only submissions view or its question tab is missing.");
if (!html.includes('id="homeRankMedal"') || !html.includes('id="homeRankScore"') || !html.includes('id="homeRankHint"')) throw new Error("Homepage leaderboard rank card is missing.");
if (!html.includes('<span>SCORE</span>') || html.includes('<span>SOLVED</span>')) throw new Error("Leaderboard must display score without solved-question counts.");
if (!app.includes('JSON.stringify({action:"leaderboard"})') || app.includes('select("user_id,display_name,solved_count")') || !app.includes("Boolean(user.isCurrent)")) throw new Error("Sanitized authenticated leaderboard UI integration is missing.");
if (!app.includes("function rankBadgeMarkup(rank)") || !app.includes('value===1?"gold":value===2?"silver":value===3?"bronze":"standard"') || !app.includes('leader-row-current')) throw new Error("Leaderboard podium medals/current-user styling is missing.");
if (!css.includes(".rank-gold{") || !css.includes(".rank-silver{") || !css.includes(".rank-bronze{")) throw new Error("Gold, silver and bronze podium badge styles are missing.");
if (!css.includes(".rank-gold{") || !css.includes(".rank-silver{") || !css.includes(".rank-bronze{")) throw new Error("Gold, silver and bronze podium badge styles are missing.");
const judgeSource = fs.readFileSync(path.join(root, "supabase", "functions", "judge", "index.ts"), "utf8");
if (!judgeSource.includes("async function getLeaderboardRankSummary") || !judgeSource.includes("rank: 1 +") || !judgeSource.includes('gt("solved_count", solvedCount)')) throw new Error("Authenticated server-side leaderboard rank calculation is missing.");
if (!judgeSource.includes('action === "leaderboard"') || !judgeSource.includes("isCurrent: Boolean(currentUserId") || !judgeSource.includes("ownPosition")) throw new Error("Sanitized leaderboard response or current-user position is missing.");
if (!css.includes(".leader-row-current{") || !css.includes("@media(max-width:680px)") || !css.includes("grid-template-columns:68px minmax(0,1fr) 96px")) throw new Error("Responsive current-user leaderboard layout is missing.");


const schema = fs.readFileSync(path.join(root, "supabase", "schema.sql"), "utf8");
if (!schema.includes("create table if not exists public.submission_history") || !schema.includes("source_code text not null") || !schema.includes("revoke all on table public.submission_history from public, anon, authenticated")) throw new Error("Private submission history schema or permissions are missing.");
if (!schema.includes("create table if not exists public.hidden_judge_cases") ||
    !schema.includes("case_number integer not null check (case_number between 4 and 10)") ||
    !schema.includes('revoke all on table public.hidden_judge_cases from public, anon, authenticated') ||
    !schema.includes('Hidden judge cases are server-only') ||
    !hiddenJudgeMigration.includes("hidden_judge_cases") ||
    !hiddenJudgeMigration.includes("using (false)") || !hiddenJudgeMigration.includes("with check (false)")) {
  throw new Error("Hidden test cases must live in a private RLS-protected Supabase table.");
}
if (!edge.includes("const visibleTestBank =") || edge.includes("const testBank = JSON.parse(") ||
    !edge.includes('.from("hidden_judge_cases")') ||
    !edge.includes('.order("case_number", { ascending: true })') ||
    !edge.includes("hiddenRows.length !== 7") ||
    !edge.includes("fullTestSuite = [") ||
    !edge.includes('action === "run" ? tests : fullTestSuite')) {
  throw new Error("Judge Submit must load its seven hidden cases from private Supabase storage; hidden data must not be embedded in source.");
}
if (!schema.includes('revoke all on table public.leaderboard_stats from public, anon, authenticated') || !schema.includes('Direct leaderboard stats access blocked') || !schema.includes('using (false) with check (false)')) throw new Error("Raw leaderboard statistics must remain private to the trusted Edge Function.");
if (!schema.includes('revoke all on table public.submissions from public, anon, authenticated') || !schema.includes('grant select, insert on table public.submissions to authenticated')) throw new Error("Submission table permissions are not least-privilege.");
if (!schema.includes('Direct profile access blocked') || !schema.includes('Direct submission history access blocked')) throw new Error("Private profile and source-code history tables require explicit deny policies.");
if (/\.from\(["'](?:profiles|submissions|submission_history|leaderboard_stats)["']\)/.test(app)) throw new Error("Private database tables must only be accessed through the trusted Edge Function.");
if (!judgeSource.includes("const MAX_REQUEST_BYTES = 160 * 1024;") || !judgeSource.includes("async function readJsonBody(") || !judgeSource.includes("await readJsonBody(req)") || !judgeSource.includes("Request body is too large.")) throw new Error("Judge request body size limit is missing.");
const nativeRunner = fs.readFileSync(path.join(root, "api", "execute.js"), "utf8");
if (!judgeSource.includes('const APX_EXECUTOR_URL = "https://ap-x-code.vercel.app/api/execute";') ||
    !judgeSource.includes("async function executeBatch(") ||
    !judgeSource.includes("executorAction") ||
    judgeSource.includes("ce.judge0.com") ||
    judgeSource.includes("tio.run") ||
    judgeSource.includes("JUDGE0_BASE") ||
    judgeSource.includes("TIO_RUN_URL") ||
    !app.includes("AbortSignal.timeout(submit?120000:60000)")) {
  throw new Error("All Run, Custom and Submit actions must use the AP X CODE-owned native runner, not external code-execution providers.");
}
if (!nativeRunner.includes('import("@vercel/sandbox")') ||
    !nativeRunner.includes('process.env.APX_RUNNER_SNAPSHOT_ID') ||
    !nativeRunner.includes('networkPolicy: "deny-all"') ||
    !nativeRunner.includes('sandbox.createUser("apxrunner")') ||
    !nativeRunner.includes('["--release", "21"') ||
    !nativeRunner.includes('"python3"') ||
    !nativeRunner.includes('"gcc"') ||
    !nativeRunner.includes("MAX_OUTPUT_BYTES") ||
    !nativeRunner.includes("COMMAND_TIMEOUT_MS") ||
    !nativeRunner.includes('verifyFirebaseToken(req)')) {
  throw new Error("Native runner must use an isolated, network-disabled microVM with Java, Python, GCC, bounded output/time and authenticated Submit.");
}
if (!fs.existsSync(path.join(root, "package.json")) ||
    !fs.readFileSync(path.join(root, "package.json"), "utf8").includes('"@vercel/sandbox": "5.4.1"') ||
    !fs.readFileSync(path.join(root, "package.json"), "utf8").includes('"jose": "5.9.6"')) {
  throw new Error("Pinned Vercel Sandbox and Firebase JWT verification dependencies are missing.");
}

if (/service_role|SUPABASE_SERVICE_ROLE_KEY/i.test(app)) throw new Error("A server-only Supabase secret appears in frontend JavaScript.");


const questionStarters = JSON.parse(fs.readFileSync(path.join(root, "data", "question-starters.json"), "utf8"));
const starterIds = ["9","10","11","12","13","29","30","31","32","33","35"];
for (const id of starterIds) {
  for (const language of ["java","python","c"]) {
    const source = questionStarters.questions?.[id]?.[language];
    if (typeof source !== "string" || /BASE_CASE_(?:START|END)|TODO: write your Base Case here/.test(source)) {
      throw new Error("Recursion and Linked List starters must be normal editable code: " + id + " / " + language);
    }
  }
}
if (!app.includes("const questionStarterTemplatesReady=fetch") || !app.includes("function getStarterCode(id,language)") || !app.includes("cleanLegacyStarterCode") || !app.includes("function handleEditorContentChange()")) {
  throw new Error("Normal question starter loading, legacy draft migration, or editable editor change handling is missing.");
}
if (app.includes("baseCaseEditableOffsets") || app.includes("Locked code cannot be edited") || app.includes("isBaseCaseEditor") || app.includes("restoreRejectedEditorEdit") || app.includes("baseCaseTemplatesReady") || html.includes('id="baseCaseHelp"') || css.includes(".base-case-help{") || css.includes(".locked-code-line{")) {
  throw new Error("The Base Case-only editor restriction must be fully removed.");
}
if (!app.includes('id="useStudySolution"') || !app.includes("Complete standalone program, including input reading and output.") || !app.includes("changes only the marked area")) {
  throw new Error("Complete-program and function-only solution loading must be available in the editor.");
}
if (!app.includes("function buildFunctionSolutionCode(") || !app.includes("function focusFunctionBodyArea()") || !app.includes('current?.topic==="Linked List"')) {
  throw new Error("Linked-list solutions must load only inside the marked learner code area.");
}
for (const id of ["29","30","31","32","33","35"]) {
  const material = study.solutions.find(item => item.id === Number(id));
  for (const language of ["java","python","c"]) {
    if (typeof material?.functionSolutions?.[language] !== "string" || !material.functionSolutions[language].trim()) {
      throw new Error("Linked-list function solution missing: Q" + id + " / " + language);
    }
  }
}

if (!app.includes('autoClosingBrackets:"languageDefined"') || !app.includes('autoClosingQuotes:"languageDefined"') || !app.includes('autoSurround:"languageDefined"') || !app.includes('autoIndent:"advanced"') || !app.includes('trimAutoWhitespace:false')) throw new Error("Monaco must keep standard bracket pairing and normal language-aware Enter indentation without changing whitespace recovery.");
if (app.includes("restoreRejectedEditorEdit") || app.includes("restoredSelections") || app.includes("ap-x-code-base-case-guard")) {
  throw new Error("Legacy locked-editor rollback code must not remain.");
}

if (!app.includes("function updateJudgeActionAvailability()") || !app.includes("editorQuestionLoading") || !app.includes('editor.updateOptions({readOnly:true})') || !app.includes('editor.updateOptions({readOnly:false})') || !app.includes('if(current&&!editorQuestionLoading)restoreCurrentDraft()') || !app.includes('$("#customInput").disabled=true') || !app.includes('$("#languageSelect").disabled=true') || !app.includes('if(editorQuestionLoading){$("#editorStatus").textContent="Question is still loading. Try again in a moment.";return;}')) throw new Error("Question transitions must lock the stale editor and block judge runs until all question templates are ready.");
if (!app.includes('editor.addCommand(window.monaco.KeyMod.CtrlCmd|window.monaco.KeyCode.Enter,()=>runCode(false))') || app.includes('event.key==="Enter"&&!editorHasFocus')) throw new Error("Ctrl/Cmd+Enter must be registered as an editor-scoped run command.");
if (!app.includes("updateJudgeActionAvailability();") || !app.includes('for(const id of ["runBtn","submitBtn","runCustomBtn"])') || !app.includes("button.disabled=!available")) throw new Error("Run, submit, and custom-run actions must share one readiness state.");
if (!html.includes('id="topicFilter"') || !html.includes('id="statusFilter"') || !html.includes('id="librarySummary"') || !app.includes('spec?.statement') || !app.includes('$("#topicFilter").onchange=renderProblems') || !app.includes('$("#statusFilter").onchange=renderProblems')) throw new Error("Question search must cover statements and provide working topic/progress filters.");
if (!html.includes('id="testcaseTab"') || !html.includes('id="testResultTab"') || !html.includes('id="customInput"') || !html.includes('id="runCustomBtn"') || !html.includes('id="sampleInputSelect"')) throw new Error("Custom testcase input and result tabs are missing.");
if (!app.includes("function setOutputTab(tab)") || !app.includes("function restoreCustomInputDraft()") || !app.includes('$("#runCustomBtn").onclick=()=>runCode(false,$("#customInput").value)') || !app.includes("const sameQuestion=current?.id===requestQuestionId&&activeEditorModelKey===requestEditorKey")) throw new Error("Custom testcase flow or async judge navigation protection is missing.");
if (!edge.includes("const hasCustomInput = Object.prototype.hasOwnProperty.call(body, \"customInput\")") || !edge.includes("body.customInput.length > 10000") || !edge.includes('mode: "custom-run"') || !edge.includes("const selectedTests: Pair[]")) throw new Error("Server-side custom input validation and isolated execution response are missing.");
if (!edge.includes("const selectedTests: Pair[]") || !edge.includes("action === \"run\" ? tests : fullTestSuite") || !edge.includes("body.customInput as string")) throw new Error("Run and custom input must stay separate from the private 10-case Submit path.");
if (!html.includes('id="clearCustomInput"') || !app.includes('window.confirm("Reset your code to the starter template? Your current edits will be lost.")')) throw new Error("Destructive code reset must be confirmed and custom input must be clearable.");

if (!html.includes('id="workspaceGrid"') || !html.includes('id="problemEditorSplitter"') || !html.includes('id="testResultsSplitter"')) throw new Error("Resizable problem, editor, and test-result splitter controls are missing.");
if (!app.includes("function initializeWorkspaceResizers()") || !app.includes("WORKSPACE_LAYOUT_KEY") || !app.includes("initializeWorkspaceResizers();") || !app.includes("workspaceLayout.testResultsHeight")) throw new Error("Workspace splitters must initialize and persist user pane sizes.");
if (!css.includes("grid-template-columns:minmax(280px,var(--problem-pane-width,38%)) 8px minmax(0,1fr)") || !css.includes("grid-template-rows:minmax(210px,var(--problem-pane-mobile-height,42%)) 10px minmax(300px,1fr)") || !css.includes("height:var(--test-results-height,184px)") || !css.includes(".pane-splitter-vertical{")) throw new Error("Resizable workspace layout must support desktop and mobile panes.");
if (!css.includes(".problem-copy{font-size:15.5px;line-height:1.75}") || !css.includes(".test-row{font-size:14px;line-height:1.5}") || !css.includes(".workspace-mode #output{flex:1;min-height:0;max-height:none;overflow:auto;font-size:14px;line-height:1.7}")) throw new Error("Readable workspace typography rules are missing.");


if (!html.includes('class="problem-tabs"') || !html.includes('id="descriptionTab"') || !html.includes('id="testResultPanel"') || !html.includes('data-sample-case="custom"')) throw new Error("LeetCode-style workspace tabs and sample testcase navigation are missing.");
if (!html.includes('id="runBtn" class="run-btn"') || !html.includes('id="submitBtn" class="submit-btn"') || !html.includes('class="workspace-head-actions"')) throw new Error("Workspace run/submit actions must be in the top toolbar.");
if (!app.includes("function activateSampleTab(key)") || !app.includes('$("#testResultPanel")?.classList.toggle("hidden",testcase)') || !app.includes('document.querySelectorAll("[data-sample-case]")')) throw new Error("Sample case tabs or testcase/result panel switching are missing.");
if (!css.includes("var(--problem-pane-width,38%)") || !css.includes(".problem-tabs{") || !css.includes(".case-tabs{") || !css.includes("body.workspace-mode .output-panel{")) throw new Error("Open LeetCode-inspired workspace styling is missing.");


if (!html.includes('id="descriptionPanel"') || !app.includes('descriptionView?.classList.toggle("hidden",showStudy)') || !app.includes('panel?.classList.toggle("hidden",!showStudy)')) throw new Error("Description, Hint and Solution must replace each other in the same content pane.");
if (!app.includes('$("#descriptionTab").onclick=()=>setStudyPanel(null)') || !app.includes('activeStudyPanel=kind==="hint"||kind==="solution"?kind:null')) throw new Error("Problem tabs must have a stable active view and restore Description on selection.");
if (!html.includes('id="resultSummary"') || !app.includes("function setResultSummary(") || !app.includes("function setResultConsole(") || !app.includes('class="test-result-card ')) throw new Error("Expanded testcase result cards and verdict summary are missing.");
if (!css.includes(".test-result-card{") || !css.includes(".test-result-pair{") || !css.includes("body.workspace-mode #output.result-console") || !app.includes('WORKSPACE_LAYOUT_KEY="apx-workspace-layout-v3"')) throw new Error("Readable results panel and increased default height are missing.");


if (!html.includes('id="continueLearningBtn"') || !app.includes('continueButton.onclick=()=>openQuestion(next?.id||1)')) throw new Error("Dashboard Continue Learning action must open the next unsolved question.");
if (!html.includes('class="search-control"') || !html.includes('id="clearSearchBtn"') || !app.includes('$("#clearSearchBtn").onclick=') || !app.includes('event.key==="/"')) throw new Error("Problem search clear and slash shortcuts are missing.");
if (!app.includes('<details class="topic-card"') || !app.includes('class="topic-progress"') || !app.includes('class="problem-status completed"') || !app.includes('list.querySelectorAll(".problem-row").forEach(el=>el.addEventListener("click"')) throw new Error("Accessible collapsible topic groups and solved states are missing.");
if (!css.includes(".hero-continue{") || !css.includes(".topic-progress{") || !css.includes(".problem-row-title{") || !css.includes("grid-template-columns:repeat(3,minmax(0,1fr))") || !css.includes("calc(92px + env(safe-area-inset-bottom))")) throw new Error("Dashboard hierarchy, topic progress and labeled mobile navigation styles are missing.");


if (!html.includes('title="Back to problem list"') || !html.includes('title="Show problem description"') || !html.includes('title="Run sample tests (Ctrl + Enter)"')) throw new Error("Compact workspace controls must retain clear accessible tooltips.");
if (!css.includes('height:46px!important') || !css.includes('height:36px!important') || !css.includes('height:40px!important') || !css.includes('calc(100dvh - 46px)!important')) throw new Error("Compact header, problem tabs and editor toolbar dimensions are missing.");
if (!css.includes('width:27px;height:27px') || !css.includes('content:"AX"') || !css.includes('#resetCode small{display:none!important}')) throw new Error("Compact brand and icon-only reset control styles are missing.");


if (html.includes('data-view="submissions"') || !html.includes('id="problemSubmissionsLink"')) throw new Error("Submissions must only be opened from the selected question, not from global navigation.");
if (!html.includes('id="themeToggle"') || !html.includes('id="workspaceThemeToggle"') || !app.includes('localStorage.getItem(THEME_STORAGE_KEY)') || !app.includes('document.documentElement.dataset.theme=activeTheme')) throw new Error("Persistent light/dark theme controls are missing.");
if (!html.includes('id="backToQuestionBtn"') || !app.includes('body:JSON.stringify({action:"history",questionId:requestedQuestionId,offset:submissionsOffset,limit:25})') || !edge.includes('.eq("question_id", questionId)')) throw new Error("Submissions must be filtered to the selected question in both client and server.");
if (!app.includes('history.pushState({apxRoute:"workspace",questionId:id,fromProblems:true,scrollY:listScrollY}') || !app.includes('function handleAppPopState(event)') || !app.includes('restoreProblemListScroll(event.state?.scrollY)')) throw new Error("Question routes must survive refresh and restore the previous problem-list position on back.");
if (!css.includes('repeat(3,minmax(0,1fr))') || !css.includes(':root[data-theme="dark"]')) throw new Error("Three-item mobile navigation or dark theme styles are missing.");


if (!html.includes('id="submissionSuccessModal"') || !html.includes('id="successRuntime"') || !html.includes('id="successMemory"') || !html.includes("canvas-confetti@1.9.3")) throw new Error("Accepted submission dialog, metrics or confetti library is missing.");
if (!app.includes("function openSubmissionSuccess(") || !app.includes("if(data.accepted)openSubmissionSuccess(data,requestQuestionId)") || !app.includes('typeof window.confetti==="function"')) throw new Error("Success confetti must only fire after an accepted judge verdict.");
if (!executor.includes("function outputsMatch(actual, expected)") || !executor.includes("Math.abs(actualNumber - expectedNumber) <= 1e-5") || !executor.includes("outputsMatch(actual, test.expected)")) throw new Error("Native judge must compare decimal output with a strict numeric tolerance.");
if (!executor.includes("async function runCasesWithConcurrency(cases, concurrency, runCase)") || !executor.includes("runCasesWithConcurrency(body.cases, 3") || !executor.includes('"/tmp/apx-case-" + index')) throw new Error("Native judge must execute isolated testcases with bounded concurrency.");
if (!edge.includes("runtimeMs: result.runtimeMs == null ? null : Number.isFinite(Number(result.runtimeMs))") || !edge.includes("memoryMb: result.memoryMb == null ? null : Number.isFinite(Number(result.memoryMb))") || !edge.includes("runtimeMs, memoryMb,")) throw new Error("Execution metrics must preserve missing native-runner values as null instead of inventing zero.");
if (!html.includes('id="formatCode"') || !app.includes("function registerEditorFormatProviders()") || !app.includes('$("#formatCode").onclick=formatCurrentCode')) throw new Error("Language-aware editor formatting is missing.");
if (!app.includes('editor.addCommand(window.monaco.KeyMod.CtrlCmd|window.monaco.KeyMod.Shift|window.monaco.KeyCode.Enter,()=>runCode(true))') || !html.includes("Ctrl + Shift + Enter")) throw new Error("Ctrl+Shift+Enter submit shortcut is missing.");
if (!app.includes("function parseCompilerDiagnostics(output)") || !app.includes("function setEditorDiagnostics(output)") || !app.includes("setEditorDiagnostics(diagnosticText)") || !app.includes('window.monaco.editor.setModelMarkers(model,"apx-code-judge",markers)')) throw new Error("Compiler diagnostics must set and clear Monaco line markers.");
if (!html.includes('id="profileSkeleton"') || !app.includes("function setProfileSyncing(loading)") || !app.includes("profile-loading")) throw new Error("Profile shimmer skeleton is missing.");
if (!app.includes("publicRecent=Array.isArray(p.recentSubmissions)?p.recentSubmissions:[]") || !app.includes("publicRecent.filter(item=>item.verdict===\"Accepted\")")) throw new Error("Public profile activity filters must use the profile-local submission list.");
if (!app.includes("function leaderboardSkeletonMarkup(count=6)") || !app.includes("container.innerHTML=leaderboardSkeletonMarkup(6)") || !css.includes(".leaderboard-skeleton{")) throw new Error("Leaderboard shimmer skeleton is missing.");
if (!edge.includes("currentStreakDays") || !edge.includes('from("submission_history")') || !app.includes("applyActivityStreak(data.currentStreakDays)") || !html.includes('id="currentStreakPill"')) throw new Error("Actual submission streak is missing.");
if (!app.includes("function formatBraceCode(") || !app.includes("function formatPythonCode(") || !app.includes("provideDocumentFormattingEdits")) throw new Error("Safe Java/C/Python indentation formatting is missing.");


if (!app.includes("function warmVerdictAudio()") || !app.includes("function playVerdictSound(kind)") || !app.includes("function triggerSpideyCelebration()")) throw new Error("Verdict sound or 10/10 celebration integration is missing.");
if (!html.includes('id="soundToggle"') || !app.includes('$("#soundToggle").onclick=()=>setVerdictSoundsEnabled(!soundEnabled)') || !app.includes("function setVerdictSoundsEnabled(enabled)") || !app.includes("if(!soundEnabled)return;") || !app.includes('localStorage.setItem(SOUND_STORAGE_KEY,soundEnabled?"on":"off")') || !css.includes(".sound-toggle[aria-pressed=\"false\"] .sound-icon-off{display:block}")) throw new Error("Run/Submit verdict sounds must have a persistent, accessible mute/unmute control.");
if (!app.includes("aayein-meme.mp3") || !app.includes("anime-wow-sound-effect.mp3") || !app.includes("Number(data.passed)===3") || !app.includes("Number(data.passed)===10")) throw new Error("Run/Submit verdict sounds are not mapped to the correct complete testcase counts.");
if (!app.includes("if(!customRun)warmVerdictAudio()") || !app.includes("if(!customRun&&Array.isArray(data.results))")) throw new Error("Custom-input execution must not trigger testcase verdict sounds.");
if (!app.includes("const rig=document.createElement(\"div\")") || !app.includes('rig.append(webGlow,web,trailA,trailB,image)') || !app.includes('overlay.append(sparks,anchor,rig,badge)')) throw new Error("Spider-Man, tether and motion trails must share one attached animation rig.");
if (!css.includes("@property --apx-spidey-y") || !css.includes("@property --apx-spidey-web-length") || !css.includes("var(--apx-spidey-web-length)") || !css.includes("@keyframes apxSpideyTravel") || !css.includes("@keyframes apxSpideySwing")) throw new Error("Synchronized attached-rope travel and swing animation styles are missing.");
if (!app.includes("apx-spidey-sparks") || !app.includes("apx-spidey-trail") || !app.includes("fireConfetti(105") || !app.includes("apxRefreshMotion(view)") || !app.includes("apx-view-enter")) throw new Error("Cinematic Spider-Man effects and view transition hooks are missing.");
if (!css.includes("@keyframes apxSpideyBodyAction") || !css.includes("@keyframes apxSpideyTrailA") || !css.includes("@keyframes apxSpideyRing") || !css.includes("@keyframes apxAmbientDrift") || !css.includes("@keyframes apxPageEntrance") || !css.includes("@keyframes apxTapFlash")) throw new Error("Motion system animation styles are incomplete.");
if (!app.includes("/assets/spider-hang.webp?v=verdict-effects-20261214-10") || !/app\.js\?v=[^"']+/.test(html)) throw new Error("Spider-Man asset or app cache version is missing.");
if (!/styles\.css\?v=[^"']+/.test(html)) throw new Error("Stylesheet cache version is missing.");

if (!html.includes('rel="manifest" href="/manifest.webmanifest"') || !html.includes('/assets/apx-logo-192.png') || !html.includes('class="workspace-brand"><img') || !html.includes('rel="icon" type="image/x-icon" href="/favicon.ico') || !html.includes('rel="apple-touch-icon" sizes="180x180" href="/assets/apx-apple-touch-icon.png')) throw new Error("Official AP X CODE branding, browser favicon or install manifest is missing.");
if (!fs.existsSync(path.join(root, "favicon.ico")) || !fs.existsSync(path.join(root, "assets", "apx-apple-touch-icon.png"))) throw new Error("A browser or Apple icon asset is missing.");
if (!fs.existsSync(path.join(root, "manifest.webmanifest"))) throw new Error("PWA manifest file is missing.");
for (const id of ["29","30","31","32","33","35"]) {
  for (const language of ["java","python","c"]) {
    const template = starters[id]?.[language];
    if (typeof template !== "string" || !template.includes("WRITE YOUR CODE BELOW THIS LINE") || !template.includes("WRITE YOUR CODE ABOVE THIS LINE")) {
      throw new Error("Linked-list question " + id + " is missing its learner code area for " + language + ".");
    }
    if (!template.includes("class Node") && !template.includes("typedef struct Node")) {
      throw new Error("Linked-list question " + id + " is missing the provided Node structure for " + language + ".");
    }
    const aboveMarker = template.indexOf("WRITE YOUR CODE ABOVE THIS LINE");
    if (aboveMarker < 0 || /\\n\\s*return\\s+(?:head|0|false|False);?\\s*$/.test(template.slice(aboveMarker))) {
      throw new Error("Linked-list default return must stay inside the learner code area: Q" + id + " / " + language);
    }
  }
}
if (!app.includes("function focusStarterCodeArea()") || !app.includes("legacyLinkedListStarterHashes") || !app.includes("focusStarterCodeArea();")) {
  throw new Error("Linked-list starter cursor positioning or safe draft migration is missing.");
}
console.log("AP X CODE checks passed: 41 questions, 123 solutions, AP X CODE Native Judge, private 3+7 test suite, isolated Java/Python/C runtime, profile/history/leaderboard privacy, and no service-role key in frontend.");

if (!css.includes(".test-head{display:flex;justify-content:space-between;align-items:center;color:var(--text);font-size:14px") || !css.includes("font-size:13px;line-height:1.45") || !css.includes(".test-row .case-status{font-size:12px") || !css.includes("font:13px/1.7") || !css.includes(".workspace-mode .test-row{font-size:12px")) throw new Error("Judge test result and output typography must remain readable on desktop and mobile.");
