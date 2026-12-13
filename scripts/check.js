const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const edge = fs.readFileSync(path.join(root, "supabase", "functions", "judge", "index.ts"), "utf8");
const bank = JSON.parse(fs.readFileSync(path.join(root, "data", "problems.json"), "utf8"));
const study = JSON.parse(fs.readFileSync(path.join(root, "data", "solutions.json"), "utf8"));
const problems = bank.problems;

if (!Array.isArray(problems) || problems.length !== 34) throw new Error("Expected exactly 34 problem specifications.");
if (!Array.isArray(study.solutions) || study.solutions.length !== 34) throw new Error("Expected hints and solutions for all 34 questions.");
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
if (problems[16].samples[0].output !== "30") throw new Error("Q17 Baseball Game sample 1 must total 30.");
if (!app.includes('action:"profile"') || !app.includes("avatarDataUrl")) throw new Error("Profile editor integration is missing.");
if (!app.includes("solutionBankReady") || !app.includes('setStudyPanel("hint")') || !app.includes('setStudyPanel("solution")')) throw new Error("Hint/solution UI wiring is missing.");
if (!app.includes('quickSuggestions:false') || !app.includes('autoClosingBrackets:"languageDefined"') || !app.includes('autoClosingQuotes:"languageDefined"') || !app.includes('autoClosingDelete:"always"') || !app.includes('autoClosingOvertype:"always"') || !app.includes('autoIndent:"advanced"') || !app.includes('autoIndentOnPaste:true') || !app.includes('tabSize:4') || !app.includes('insertSpaces:true') || !app.includes('matchBrackets:"always"') || !app.includes('bracketPairColorization:{enabled:true}') || !app.includes('smoothScrolling:false') || !app.includes('cursorSmoothCaretAnimation:"off"')) throw new Error("Monaco editor must retain cursor stability and language-aware automatic indentation.");
if (!app.includes("let draftSaveTimer=null") || !app.includes("clearTimeout(draftSaveTimer)")) throw new Error("Debounced editor draft saving is missing.");
if (!app.includes("const editorModels=new Map()") || !app.includes("const editorViewStates=new Map()") || !app.includes("editor.setModel(nextModel)") || !app.includes("editor.restoreViewState(viewState)")) throw new Error("Per-question/per-language Monaco model and caret restoration is missing.");
if (!app.includes("function activeEditorContext()") || !app.includes("draftKey(context.id,context.language)") || !app.includes('window.addEventListener("pagehide",flushCurrentDraft)')) throw new Error("Editor draft persistence is not bound to the active model or page lifecycle.");
if (!html.includes('id="decreaseEditorFont"') || !html.includes('id="increaseEditorFont"') || !html.includes('id="editorFontSizeValue"')) throw new Error("Editor font-size controls are missing.");
if (!app.includes("MIN_EDITOR_FONT_SIZE=12") || !app.includes("MAX_EDITOR_FONT_SIZE=24") || !app.includes('localStorage.setItem("apx-editor-font-size"') || !app.includes("editor.updateOptions({fontSize:size,lineHeight:Math.round(size*1.55)})")) throw new Error("Editor font size controls are not persisted or applied to Monaco.");
if (app.includes("setModelLanguage(editor.getModel()") || app.includes("const questionId=current.id,language=editorLanguage,code=editor.getValue()")) throw new Error("The editor still reuses one mutable model across languages or drafts.");
if (!app.includes("async function loadSubmissions") || !app.includes('action:"history"') || !app.includes('view==="submissions"')) throw new Error("Submission history client integration is missing.");
if (!html.includes('data-view="submissions"') || !html.includes('id="submissionsView"') || !html.includes('id="submissionRows"')) throw new Error("My Submissions navigation or view is missing.");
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
if (!schema.includes('revoke all on table public.leaderboard_stats from public, anon, authenticated') || !schema.includes('Direct leaderboard stats access blocked') || !schema.includes('using (false) with check (false)')) throw new Error("Raw leaderboard statistics must remain private to the trusted Edge Function.");
if (!schema.includes('revoke all on table public.submissions from public, anon, authenticated') || !schema.includes('grant select, insert on table public.submissions to authenticated')) throw new Error("Submission table permissions are not least-privilege.");
if (!schema.includes('Direct profile access blocked') || !schema.includes('Direct submission history access blocked')) throw new Error("Private profile and source-code history tables require explicit deny policies.");
if (/\.from\(["'](?:profiles|submissions|submission_history|leaderboard_stats)["']\)/.test(app)) throw new Error("Private database tables must only be accessed through the trusted Edge Function.");
if (!judgeSource.includes("const MAX_REQUEST_BYTES = 160 * 1024;") || !judgeSource.includes("async function readJsonBody(") || !judgeSource.includes("await readJsonBody(req)") || !judgeSource.includes("Request body is too large.")) throw new Error("Judge request body size limit is missing.");
if (/service_role|SUPABASE_SERVICE_ROLE_KEY/i.test(app)) throw new Error("A server-only Supabase secret appears in frontend JavaScript.");


const baseCaseTemplates = JSON.parse(fs.readFileSync(path.join(root, "data", "base-case-templates.json"), "utf8"));
const baseCaseIds = ["9","10","11","12","13","29","30","31","32","33"];

for (const id of baseCaseIds) {
  for (const language of ["java", "python", "c"]) {
    const source = baseCaseTemplates.questions[id][language];
    const prefix = language === "python" ? "# " : "// ";
    const startToken = prefix + "<BASE_CASE_START>";
    const endToken = prefix + "<BASE_CASE_END>";
    const start = source.indexOf(startToken);
    const end = source.indexOf(endToken);
    const lineEnd = source.indexOf("\n", start);
    const region = start >= 0 && end > start && lineEnd >= 0 ? source.slice(lineEnd + 1, end).trim() : "";
    const expected = Number(id) >= 9 && Number(id) <= 13 ? "" : (language === "python" ? "# TODO: write your Base Case here" : "// TODO: write your Base Case here");
    if (region !== expected) throw new Error("Base Case starter must show the expected editable region: " + id + " / " + language);
  }
}
if (!app.includes('content:"Write code here"') || !app.includes('model.getLineContent(startLine).trim()===""') || !css.includes(".base-case-placeholder{") || !css.includes("color:#94a3b8!important")) throw new Error("Recursion Base Case placeholder must be light, blank by default, and disappear after typing.");
if (!html.includes('id="baseCaseHelp"') || !app.includes('$("#baseCaseHelp")') || !app.includes('"BASE CASE ONLY"') || !css.includes(".base-case-help{")) throw new Error("Visible Base Case-only instructions are missing.");
if (!baseCaseIds.every(id => ["java","python","c"].every(language => typeof baseCaseTemplates.questions?.[id]?.[language] === "string" && baseCaseTemplates.questions[id][language].includes("<BASE_CASE_START>") && baseCaseTemplates.questions[id][language].includes("<BASE_CASE_END>")))) throw new Error("Base Case-only templates must exist for all recursion/linked-list questions and all three languages.");
if (!app.includes("function handleEditorContentChange(event)") || !app.includes("change.rangeOffset>=allowed.start") || !app.includes("change.rangeOffset+change.rangeLength<=allowed.end") || !app.includes("Locked code cannot be edited") || !app.includes("function baseCaseEditableOffsets")) throw new Error("Locked editor range enforcement is missing.");
if (!app.includes("baseCaseTemplatesReady") || !app.includes("getStarterCode(current?.id,editorLanguage)") || !html.includes('id="editorModeHint"')) throw new Error("Base Case-only editor mode UI or template loading is missing.");
if (!app.includes("const BASE_CASE_QUESTION_IDS=new Set([9,10,11,12,13,29,30,31,32,33])") || !app.includes("TEMPLATE NOT LOADED · REFRESH") || !app.includes("The Base Case template could not load")) throw new Error("Base Case-only editor must fail closed when its templates are unavailable.");
if (!app.includes("const baseCaseOnly=isBaseCaseEditor()") || !app.includes("baseCaseOnly?'':'<button type=\"button\" id=\"useStudySolution\"")) throw new Error("Full solution cannot be loaded into a Base Case-only editor.");

if (!app.includes('autoClosingBrackets:"languageDefined"') || !app.includes('autoClosingQuotes:"languageDefined"') || !app.includes('autoSurround:"languageDefined"') || !app.includes('autoIndent:"advanced"') || !app.includes('trimAutoWhitespace:false')) throw new Error("Monaco must keep standard bracket pairing and normal language-aware Enter indentation without changing whitespace recovery.");
if (!app.includes("function restoreRejectedEditorEdit(model,changedValue)") || !app.includes('editor?.executeEdits("ap-x-code-base-case-guard"') || !app.includes("model.applyEdits([rollbackEdit])") || !app.includes("queueMicrotask(") || app.includes("model.setValue(acceptedEditorValue)")) throw new Error("Rejected Base Case edits must use Monaco undo-aware edits and preserve the cursor.");
if (!app.includes("restoredSelections") || !app.includes("editor.setSelections(restoredSelections)")) throw new Error("Base Case edit recovery must restore the cursor and selection at the corresponding document offsets.");

if (!app.includes("function updateJudgeActionAvailability()") || !app.includes("editorQuestionLoading") || !app.includes('editor.updateOptions({readOnly:true})') || !app.includes('editor.updateOptions({readOnly:false})') || !app.includes('if(current&&!editorQuestionLoading)restoreCurrentDraft()') || !app.includes('$("#customInput").disabled=true') || !app.includes('$("#languageSelect").disabled=true') || !app.includes('if(editorQuestionLoading){$("#editorStatus").textContent="Question is still loading. Try again in a moment.";return;}')) throw new Error("Question transitions must lock the stale editor and block judge runs until all question templates are ready.");
if (!app.includes('event.key==="Enter"&&editorHasFocus&&!event.isComposing') || !app.includes("event.stopPropagation();runCode(false)") || app.includes('event.key==="Enter"&&!editorHasFocus')) throw new Error("Ctrl/Cmd+Enter must run code when the editor is focused, not when focus is elsewhere.");
if (!app.includes("updateJudgeActionAvailability();") || !app.includes('for(const id of ["runBtn","submitBtn","runCustomBtn"])') || !app.includes("button.disabled=!available")) throw new Error("Run, submit, and custom-run actions must share one readiness state.");
if (!html.includes('id="topicFilter"') || !html.includes('id="statusFilter"') || !html.includes('id="librarySummary"') || !app.includes('spec?.statement') || !app.includes('$("#topicFilter").onchange=renderProblems') || !app.includes('$("#statusFilter").onchange=renderProblems')) throw new Error("Question search must cover statements and provide working topic/progress filters.");
if (!html.includes('id="testcaseTab"') || !html.includes('id="testResultTab"') || !html.includes('id="customInput"') || !html.includes('id="runCustomBtn"') || !html.includes('id="sampleInputSelect"')) throw new Error("Custom testcase input and result tabs are missing.");
if (!app.includes("function setOutputTab(tab)") || !app.includes("function restoreCustomInputDraft()") || !app.includes('$("#runCustomBtn").onclick=()=>runCode(false,$("#customInput").value)') || !app.includes("const sameQuestion=current?.id===requestQuestionId&&activeEditorModelKey===requestEditorKey")) throw new Error("Custom testcase flow or async judge navigation protection is missing.");
if (!edge.includes("const hasCustomInput = Object.prototype.hasOwnProperty.call(body, \"customInput\")") || !edge.includes("body.customInput.length > 10000") || !edge.includes('mode: "custom-run"') || !edge.includes("const selectedTests: Pair[]")) throw new Error("Server-side custom input validation and isolated execution response are missing.");
if (!edge.includes("const selectedTests: Pair[]") || !edge.includes("action === \"submit\" ? tests :") && !edge.includes("action === \"run\" ? tests.slice(0, 3) : tests")) throw new Error("Custom run must keep official sample and hidden submission test paths separate.");
if (!html.includes('id="clearCustomInput"') || !app.includes('window.confirm("Reset your code to the starter template? Your current edits will be lost.")')) throw new Error("Destructive code reset must be confirmed and custom input must be clearable.");

if (!html.includes('id="workspaceGrid"') || !html.includes('id="problemEditorSplitter"') || !html.includes('id="testResultsSplitter"')) throw new Error("Resizable problem, editor, and test-result splitter controls are missing.");
if (!app.includes("function initializeWorkspaceResizers()") || !app.includes("WORKSPACE_LAYOUT_KEY") || !app.includes("initializeWorkspaceResizers();") || !app.includes("workspaceLayout.testResultsHeight")) throw new Error("Workspace splitters must initialize and persist user pane sizes.");
if (!css.includes("grid-template-columns:minmax(280px,var(--problem-pane-width,43%)) 10px minmax(340px,1fr)") || !css.includes("grid-template-rows:minmax(210px,var(--problem-pane-mobile-height,42%)) 10px minmax(300px,1fr)") || !css.includes("height:var(--test-results-height,184px)") || !css.includes(".pane-splitter-vertical{")) throw new Error("Resizable workspace layout must support desktop and mobile panes.");
if (!css.includes(".problem-copy{font-size:15.5px;line-height:1.75}") || !css.includes(".test-row{font-size:14px;line-height:1.5}") || !css.includes(".workspace-mode #output{flex:1;min-height:0;max-height:none;overflow:auto;font-size:14px;line-height:1.7}")) throw new Error("Readable workspace typography rules are missing.");

console.log("AP X CODE checks passed: 34 questions, 102 solutions, private profile/history/leaderboard data, least-privilege submission access, bounded judge requests, and no service-role key in frontend.");

if (!css.includes(".test-head{display:flex;justify-content:space-between;align-items:center;color:var(--text);font-size:14px") || !css.includes("font-size:13px;line-height:1.45") || !css.includes(".test-row .case-status{font-size:12px") || !css.includes("font:13px/1.7") || !css.includes(".workspace-mode .test-row{font-size:12px")) throw new Error("Judge test result and output typography must remain readable on desktop and mobile.");
