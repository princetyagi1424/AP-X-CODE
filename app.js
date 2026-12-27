const groups=[["Arrays",["Move Zeroes","Second Largest Element","Find All Numbers Appearing Twice in an Array","Rotate Array","Missing Number","Move Negative Numbers to the Beginning"]],["Strings",["Find First Unique Character in a Given String","Count Vowels and Consonants","Valid Palindrome","Substring of Size 3 with Distinct Characters"]],["Recursion",["Add Digits","Factorial Using Recursion","Power of 3 Using Recursion","Array Sorted or Not (Normal / Recursive Approach)","Reverse Vowels"]],["Stack",["Backspace String Compare","Valid Parentheses","Adjacent Duplicate Characters","Baseball Game","Maximum Depth of Parentheses","Remove Adjacent Duplicates"]],["Monotonic Stack",["Daily Temperatures","Next Greater Element","Next Smaller Element"]],["Sliding Window",["Maximum Sum of Subarray of Size K","Distinct Numbers in a Sliding Window","Longest Substring Without Repeating Characters","Maximum Average Subarray I"]],["Two Pointers",["Container With Most Water","Two Sum"]],["Binary Search",["Search Insert Position","Find First and Last Position of an Element in a Sorted Array","Kth Missing Positive Number"]],["Linked List",["Delete the Head Node of a Linked List","Find the Length of a Linked List","Insert a Node at the Beginning of a Linked List","Linked List Cycle Detection","Reverse Linked List","Delete the Nth Node from a Linked List"]],["Maths / Number Problems",["Double Reverse Number"]],["Dynamic Programming",["Palindrome Partition Count"]],["Select",["Recyclable and Low Fat Products","Find Customer Referee","Big Countries","Article Views I","Invalid Tweets"]],["Basic Joins",["Replace Employee ID With The Unique Identifier","Product Sales Analysis I","Customer Who Visited but Did Not Make Any Transactions","Rising Temperature","Average Time of Process per Machine","Employee Bonus","Students and Examinations","Managers with at Least 5 Direct Reports","Confirmation Rate"]],["Basic Aggregate Functions",["Not Boring Movies","Average Selling Price","Project Employees I","Percentage of Users Attended a Contest","Queries Quality and Percentage","Monthly Transactions I","Immediate Food Delivery II","Game Play Analysis IV"]],["Sorting and Grouping",["Number of Unique Subjects Taught by Each Teacher","User Activity for the Past 30 Days I","Product Sales Analysis III","Classes With at Least 5 Students","Find Followers Count","Biggest Single Number","Customers Who Bought All Products"]],["Advanced Select and Joins",["The Number of Employees Which Report to Each Employee","Primary Department for Each Employee","Triangle Judgement","Consecutive Numbers","Product Price at a Given Date","Last Person to Fit in the Bus","Count Salary Categories"]],["Subqueries",["Employees Whose Manager Left the Company","Exchange Seats","Movie Rating","Restaurant Growth","Friend Requests II: Who Has the Most Friends","Investments in 2016","Department Top Three Salaries"]],["Advanced String Functions / Regex / Clause",["Fix Names in a Table","Patients With a Condition","Delete Duplicate Emails","Second Highest Salary","Group Sold Products By The Date","List the Products Ordered in a Period","Find Users With Valid E-Mails"]]];

let questionDisplayNumberById=new Map();
function rebuildQuestionDisplayNumbers(){
 const byTopicAndTitle=new Map(questions.map(question=>[question.topic+"\u0000"+question.title,question]));
 const next=new Map();
 for(const [topic,titles] of groups){
  for(const title of titles){
   const question=byTopicAndTitle.get(topic+"\u0000"+title);
   if(question&&!next.has(question.id))next.set(question.id,next.size+1);
  }
 }
 for(const question of questions){if(!next.has(question.id))next.set(question.id,next.size+1)}
 questionDisplayNumberById=next;
}
function displayQuestionNumber(questionId){
 return questionDisplayNumberById.get(Number(questionId))||Number(questionId);
}
let questions=[];
function isSqlQuestionId(id){return Number(id)>=42&&Number(id)<=91}
function isQuestionSolved(question){return isSqlQuestionId(question?.id)?sqlSolved.has(Number(question.id)):solved.has(Number(question?.id))}
const $=s=>document.querySelector(s);
const THEME_STORAGE_KEY="apx-theme";
const PROBLEM_SCROLL_KEY="apx-problem-list-scroll";
function readThemePreference(){
 try{return localStorage.getItem(THEME_STORAGE_KEY)==="dark"?"dark":"light"}
 catch(error){console.warn("Theme preference storage unavailable:",error);return "light"}
}
let activeTheme=readThemePreference();
function applyTheme(theme){
 activeTheme=theme==="dark"?"dark":"light";
 document.documentElement.dataset.theme=activeTheme;
 document.body.dataset.theme=activeTheme;
 const dark=activeTheme==="dark";
 for(const id of ["themeToggle","workspaceThemeToggle"]){
  const button=$("#"+id);
  if(!button)continue;
  button.textContent=dark?"☀":"☾";
  button.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme");
  button.title=dark?"Switch to light theme":"Switch to dark theme";
 }
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.content=dark?"#0b1220":"#f5f7fb";
}
function toggleTheme(){
 const next=activeTheme==="dark"?"light":"dark";
 try{localStorage.setItem(THEME_STORAGE_KEY,next)}
 catch(error){console.warn("Could not save theme preference:",error)}
 applyTheme(next);
}
function saveProblemListScroll(){
 const value=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
 try{sessionStorage.setItem(PROBLEM_SCROLL_KEY,String(value))}
 catch(error){console.warn("Could not save problem list position:",error)}
 return value;
}
function restoreProblemListScroll(preferredValue=null){
 let stored=0;
 try{stored=Number(sessionStorage.getItem(PROBLEM_SCROLL_KEY))||0}
 catch(error){console.warn("Could not read problem list position:",error)}
 const value=Number.isFinite(Number(preferredValue))?Math.max(0,Number(preferredValue)):stored;
 requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({top:value,left:0,behavior:"auto"})));
}
function readStoredSolved(userId){
 if(!userId)return new Set();
 try{
  const value=JSON.parse(localStorage.getItem("apx-solved-"+userId)||"[]");
  return new Set(Array.isArray(value)?value.map(Number).filter(id=>Number.isInteger(id)&&id>=1&&id<=41):[]);
 }catch{return new Set()}
}
function persistSolved(){
 if(!session?.uid)return;
 try{localStorage.setItem("apx-solved-"+session.uid,JSON.stringify([...solved]))}
 catch(error){console.warn("Local progress storage unavailable:",error)}
}
let current=null,editor=null,client=null,session=null,firebaseAuth=null,editorQuestionLoading=false;
let preferredDsaLanguage="java";
let solved=new Set(),sqlSolved=new Set(),authRevision=0,judgeRequestActive=false,problemBankError=null,editorLanguage="java",suspendDraftSave=false,profileDisplayName="",profileAvatarUrl="",profileAvatarDraft=null,profileAvatarChanged=false,profileRemoveAvatar=false,profileSyncing=false,currentStreakDays=0,profileDashboardSnapshot=null;
let editorFormatProviders=[];
let submissionsOffset=0,submissionsHasMore=false,submissionsLoading=false,submissionsQuestionId=null;
let leaderboardUserId=null,leaderboardUserRank=null,leaderboardUserScore=0,leaderboardUserSolved=0,leaderboardLoadRevision=0;

let attemptsByQuestion={};
let attemptDays=[];
let activeJudgeAbortController=null,activeJudgeTimeoutId=null;
const GUEST_ATTEMPTS_KEY="apx-question-attempts-guest";
const GUEST_ATTEMPT_DAYS_KEY="apx-attempt-days-guest";
function attemptDaysStorageKey(userId=null){return userId?"apx-attempt-days-"+userId:GUEST_ATTEMPT_DAYS_KEY}
function localDateKey(date=new Date()){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0")}
function readAttemptDays(userId=null){
 try{const value=JSON.parse(localStorage.getItem(attemptDaysStorageKey(userId))||"[]");return Array.isArray(value)?value.filter(day=>/^\d{4}-\d{2}-\d{2}$/.test(day)).slice(-365):[]}
 catch(error){console.warn("Could not read local activity days:",error);return []}
}
function persistAttemptDays(){
 try{localStorage.setItem(attemptDaysStorageKey(),JSON.stringify(attemptDays))}
 catch(error){console.warn("Could not save local activity days:",error)}
}
function recordAttemptDay(){
 const today=localDateKey();if(!attemptDays.includes(today)){attemptDays.push(today);attemptDays.sort();attemptDays=attemptDays.slice(-365);persistAttemptDays()}
}
function attemptStorageKey(userId=session?.uid){return userId?"apx-question-attempts-"+userId:GUEST_ATTEMPTS_KEY}
function readAttemptStore(userId=null){
 try{const value=JSON.parse(localStorage.getItem(attemptStorageKey(userId))||"{}");return value&&typeof value==="object"&&!Array.isArray(value)?value:{}}
 catch(error){console.warn("Could not read local attempt history:",error);return {}}
}
function persistAttemptStore(){
 try{localStorage.setItem(attemptStorageKey(),JSON.stringify(attemptsByQuestion))}
 catch(error){console.warn("Could not save local attempt history:",error)}
}
function mergeGuestAttempts(userId){
 const guest=readAttemptStore(null),account=readAttemptStore(userId),merged={...account};
 for(const [id,value] of Object.entries(guest))merged[id]=Math.max(Number(merged[id])||0,Number(value)||0);
 attemptsByQuestion=merged;
 try{localStorage.setItem(attemptStorageKey(userId),JSON.stringify(merged))}catch(error){console.warn("Could not merge guest attempts:",error)}
 attemptDays=[...new Set([...readAttemptDays(userId),...readAttemptDays(null)])].sort().slice(-365);
 try{localStorage.setItem(attemptDaysStorageKey(userId),JSON.stringify(attemptDays))}catch(error){console.warn("Could not merge guest activity days:",error)}
}
function recordQuestionAttempt(questionId){
 const id=String(Number(questionId));
 if(!/^\d+$/.test(id)||Number(id)<1||Number(id)>91)return;
 attemptsByQuestion[id]=(Number(attemptsByQuestion[id])||0)+1;
 persistAttemptStore();
 recordAttemptDay();
 updateJudgeActionAvailability();
 if(current?.id===Number(id)&&activeStudyPanel==="solution")renderStudyPanel();
}
function hasAttemptedQuestion(questionId){return (Number(attemptsByQuestion[String(Number(questionId))])||0)>0}
function patternForId(id){return patternBank.find(pattern=>pattern.id===id)||null}
function patternsForQuestion(question){return (Array.isArray(question?.patterns)?question.patterns:[]).map(patternForId).filter(Boolean)}
function getPatternProgress(pattern){
 const ids=Array.isArray(pattern.questionIds)?pattern.questionIds:[];
 const done=ids.filter(id=>isQuestionSolved(questions.find(question=>question.id===id))).length;
 const total=ids.length,percent=total?Math.round(done/total*100):0;
 const mastered=total>0&&percent>=80&&done>=Math.min(2,total);
 return {done,total,percent,mastered};
}
const legacyDefaultTemplates={"java":"import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Read input and print your answer\n    }\n}","python":"import sys\n\ndata = sys.stdin.read().strip().split()\n# Read input and print your answer\n","c":"#include <stdio.h>\n\nint main(void) {\n    // Read input and print your answer\n    return 0;\n}"};
const templates={"sql":"-- Write your SQL query below.\n","java":"import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n\n        // Starter example: first read n, then read n array elements.\n        // Change this input section to match the problem's Input format.\n        if (!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) {\n            arr[i] = sc.nextInt();\n        }\n\n        // TODO: Write your logic here.\n\n        // Example output: print the array on one line.\n        for (int i = 0; i < n; i++) {\n            if (i > 0) System.out.print(\" \");\n            System.out.print(arr[i]);\n        }\n        System.out.println();\n    }\n}","python":"import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nif not data:\n    raise SystemExit\n\n# Starter example: first read n, then read n array elements.\n# Change this input section to match the problem's Input format.\nn = data[0]\narr = data[1:1 + n]\n\n# TODO: Write your logic here.\n\n# Example output: print the array on one line.\nprint(*arr)\n","c":"#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    // Starter example: first read n, then read n array elements.\n    // Change this input section to match the problem's Input format.\n    int n;\n    if (scanf(\"%d\", &n) != 1 || n < 0) return 0;\n\n    int *arr = n > 0 ? malloc((size_t)n * sizeof(int)) : NULL;\n    if (n > 0 && arr == NULL) return 1;\n\n    for (int i = 0; i < n; i++) {\n        if (scanf(\"%d\", &arr[i]) != 1) {\n            free(arr);\n            return 0;\n        }\n    }\n\n    // TODO: Write your logic here.\n\n    // Example output: print the array on one line.\n    for (int i = 0; i < n; i++) {\n        printf(\"%s%d\", i ? \" \" : \"\", arr[i]);\n    }\n    printf(\"\\n\");\n    free(arr);\n    return 0;\n}"};
const DEFAULT_EDITOR_FONT_SIZE=17;
const MIN_EDITOR_FONT_SIZE=16;
const MAX_EDITOR_FONT_SIZE=24;
function readEditorFontSize(){
 // Start a fresh page session at the default size; old saved preferences are intentionally ignored.
 try{localStorage.removeItem("apx-editor-font-size")}
 catch(error){console.warn("Editor preference storage unavailable:",error)}
 return DEFAULT_EDITOR_FONT_SIZE;
}
let editorFontSize=readEditorFontSize();
function updateEditorFontSizeControls(){
 const value=$("#editorFontSizeValue"),decrease=$("#decreaseEditorFont"),increase=$("#increaseEditorFont");
 if(value)value.textContent=editorFontSize+" px";
 if(decrease)decrease.disabled=editorFontSize<=MIN_EDITOR_FONT_SIZE;
 if(increase)increase.disabled=editorFontSize>=MAX_EDITOR_FONT_SIZE;
}
function refreshEditorFontMetrics(targetEditor=editor){
 if(!targetEditor||targetEditor!==editor)return;
 const monacoEditorApi=window.monaco?.editor;
 if(typeof monacoEditorApi?.remeasureFonts==="function")monacoEditorApi.remeasureFonts();
 targetEditor.layout();
}
function setEditorFontSize(nextSize){
 const size=Math.max(MIN_EDITOR_FONT_SIZE,Math.min(MAX_EDITOR_FONT_SIZE,Math.round(Number(nextSize)||DEFAULT_EDITOR_FONT_SIZE)));
 editorFontSize=size;
 if(editor){
  const targetEditor=editor;
  targetEditor.updateOptions({fontSize:size,lineHeight:Math.round(size*1.55)});
  requestAnimationFrame(()=>refreshEditorFontMetrics(targetEditor));
  if(document.fonts?.load){
   document.fonts.load(size+'px "JetBrains Mono"')
    .then(()=>refreshEditorFontMetrics(targetEditor))
    .catch(error=>console.warn("Could not refresh editor font metrics:",error));
  }
 }
 updateEditorFontSizeControls();
}

const WORKSPACE_LAYOUT_KEY="apx-workspace-layout-v3";
function readWorkspaceLayout(){
 try{
  const saved=JSON.parse(localStorage.getItem(WORKSPACE_LAYOUT_KEY)||"{}");
  return {
   problemWidth:Number.isFinite(Number(saved.problemWidth))?Math.min(62,Math.max(28,Number(saved.problemWidth))):38,
   problemMobileHeight:Number.isFinite(Number(saved.problemMobileHeight))?Math.min(.62,Math.max(.28,Number(saved.problemMobileHeight))):.42,
   testResultsHeight:typeof saved.testResultsHeight==="number"&&Number.isFinite(saved.testResultsHeight)?Math.min(520,Math.max(180,saved.testResultsHeight)):300
  };
 }catch(error){console.warn("Workspace layout preference unavailable:",error);return {problemWidth:38,problemMobileHeight:.42,testResultsHeight:300}}
}
const workspaceLayout=readWorkspaceLayout();
function saveWorkspaceLayout(){
 try{localStorage.setItem(WORKSPACE_LAYOUT_KEY,JSON.stringify(workspaceLayout))}
 catch(error){console.warn("Could not save workspace layout:",error)}
}
function applyWorkspaceLayout(grid){
 grid.style.setProperty("--problem-pane-width",workspaceLayout.problemWidth+"%");
 grid.style.setProperty("--problem-pane-mobile-height",(workspaceLayout.problemMobileHeight*100)+"%");
 if(Number.isFinite(workspaceLayout.testResultsHeight))grid.style.setProperty("--test-results-height",workspaceLayout.testResultsHeight+"px");
}
function initializeWorkspaceResizers(){
 const grid=$("#workspaceGrid"),problemHandle=$("#problemEditorSplitter"),resultsHandle=$("#testResultsSplitter");
 const editorPanel=problemHandle?.nextElementSibling;
 if(!grid||!problemHandle||!resultsHandle||!editorPanel)return;
 const mobileQuery=window.matchMedia("(max-width:680px)");
 applyWorkspaceLayout(grid);
 const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
 function updateProblemHandle(){
  const mobile=mobileQuery.matches;
  problemHandle.classList.toggle("pane-splitter-horizontal",mobile);
  problemHandle.classList.toggle("pane-splitter-vertical",!mobile);
  problemHandle.setAttribute("aria-orientation",mobile?"horizontal":"vertical");
  const minRatio=mobile?Math.max(.28,210/Math.max(1,grid.clientHeight)):.28;
  const maxRatio=mobile?Math.max(minRatio,Math.min(.62,(grid.clientHeight-310)/Math.max(1,grid.clientHeight))):.62;
  problemHandle.setAttribute("aria-valuemin",String(Math.round(minRatio*100)));
  problemHandle.setAttribute("aria-valuemax",String(Math.round(maxRatio*100)));
  problemHandle.setAttribute("aria-valuenow",String(Math.round((mobile?workspaceLayout.problemMobileHeight:workspaceLayout.problemWidth/100)*100)));
 }
 function setProblemWidth(value){
  const width=grid.clientWidth||grid.getBoundingClientRect().width;
  const minPercent=Math.max(28,280/Math.max(1,width)*100);
  const maxPercent=Math.min(62,(width-350)/Math.max(1,width)*100);
  workspaceLayout.problemWidth=clamp(value,minPercent,Math.max(minPercent,maxPercent));
  grid.style.setProperty("--problem-pane-width",workspaceLayout.problemWidth+"%");
  problemHandle.setAttribute("aria-valuenow",String(Math.round(workspaceLayout.problemWidth)));
  editor?.layout();
 }
 function setProblemHeightRatio(value){
  const height=Math.max(1,grid.clientHeight);
  const minRatio=Math.max(.28,210/height);
  const maxRatio=Math.max(minRatio,Math.min(.62,(height-310)/height));
  workspaceLayout.problemMobileHeight=clamp(value,minRatio,maxRatio);
  grid.style.setProperty("--problem-pane-mobile-height",(workspaceLayout.problemMobileHeight*100)+"%");
  problemHandle.setAttribute("aria-valuenow",String(Math.round(workspaceLayout.problemMobileHeight*100)));
  editor?.layout();
 }
 function resultsMaxHeight(){
  return Math.max(140,Math.min(520,editorPanel.clientHeight*.62,editorPanel.clientHeight-260));
 }
 function setResultsHeight(value){
  const next=clamp(value,110,resultsMaxHeight());
  workspaceLayout.testResultsHeight=next;
  grid.style.setProperty("--test-results-height",next+"px");
  resultsHandle.setAttribute("aria-valuenow",String(Math.round(next)));
  editor?.layout();
 }
 updateProblemHandle();
 problemHandle.addEventListener("pointerdown",event=>{
  if(event.button!==0)return;
  event.preventDefault();
  const mobile=mobileQuery.matches;
  const start=mobile?event.clientY:event.clientX;
  const initial=mobile?(problemHandle.previousElementSibling?.getBoundingClientRect().height||grid.clientHeight*workspaceLayout.problemMobileHeight):grid.clientWidth*workspaceLayout.problemWidth/100;
  const move=moveEvent=>{
   const delta=(mobile?moveEvent.clientY:moveEvent.clientX)-start;
   if(mobile)setProblemHeightRatio((initial+delta)/Math.max(1,grid.clientHeight));
   else setProblemWidth((initial+delta)/Math.max(1,grid.clientWidth)*100);
  };
  const finish=()=>{
   document.removeEventListener("pointermove",move);
   document.removeEventListener("pointerup",finish);
   document.removeEventListener("pointercancel",finish);
   document.body.classList.remove("workspace-resizing","workspace-resizing-row","workspace-resizing-col");
   saveWorkspaceLayout();
  };
  document.body.classList.add("workspace-resizing",mobile?"workspace-resizing-row":"workspace-resizing-col");
  document.addEventListener("pointermove",move);
  document.addEventListener("pointerup",finish,{once:true});
  document.addEventListener("pointercancel",finish,{once:true});
 });
 problemHandle.addEventListener("keydown",event=>{
  const mobile=mobileQuery.matches;
  const key=event.key;
  if(mobile&&(key==="ArrowUp"||key==="ArrowDown")){
   event.preventDefault();setProblemHeightRatio(workspaceLayout.problemMobileHeight+(key==="ArrowDown"?.02:-.02));saveWorkspaceLayout();
  }else if(!mobile&&(key==="ArrowLeft"||key==="ArrowRight")){
   event.preventDefault();setProblemWidth(workspaceLayout.problemWidth+(key==="ArrowRight"?2:-2));saveWorkspaceLayout();
  }else if(key==="Home"||key==="End"){
   event.preventDefault();
   if(mobile)setProblemHeightRatio(key==="Home"?.28:.62);
   else setProblemWidth(key==="Home"?28:62);
   saveWorkspaceLayout();
  }
 });
 resultsHandle.addEventListener("pointerdown",event=>{
  if(event.button!==0)return;
  event.preventDefault();
  const startY=event.clientY;
  const initial=resultsHandle.nextElementSibling?.getBoundingClientRect().height||workspaceLayout.testResultsHeight||184;
  const move=moveEvent=>setResultsHeight(initial-(moveEvent.clientY-startY));
  const finish=()=>{
   document.removeEventListener("pointermove",move);
   document.removeEventListener("pointerup",finish);
   document.removeEventListener("pointercancel",finish);
   document.body.classList.remove("workspace-resizing","workspace-resizing-row","workspace-resizing-col");
   saveWorkspaceLayout();
  };
  document.body.classList.add("workspace-resizing","workspace-resizing-row");
  document.addEventListener("pointermove",move);
  document.addEventListener("pointerup",finish,{once:true});
  document.addEventListener("pointercancel",finish,{once:true});
 });
 resultsHandle.addEventListener("keydown",event=>{
  if(event.key==="ArrowUp"||event.key==="ArrowDown"){
   event.preventDefault();setResultsHeight((workspaceLayout.testResultsHeight||resultsHandle.nextElementSibling?.getBoundingClientRect().height||184)+(event.key==="ArrowUp"?16:-16));saveWorkspaceLayout();
  }else if(event.key==="Home"||event.key==="End"){
   event.preventDefault();setResultsHeight(event.key==="Home"?110:resultsMaxHeight());saveWorkspaceLayout();
  }
 });
 const syncViewport=()=>{updateProblemHandle();editor?.layout()};
 window.addEventListener("resize",syncViewport);
 if(typeof mobileQuery.addEventListener==="function")mobileQuery.addEventListener("change",syncViewport);
 else if(typeof mobileQuery.addListener==="function")mobileQuery.addListener(syncViewport);
}

const pyqMorningQuestions=[35,36,37,38,39];
const pyqEveningQuestions=[40,41,35,25,2];
function renderPyqHub(){
 const root=$("#pyqHub");
 if(!root)return;
 root.innerHTML='<div class="pyq-hub-heading"><div><span class="eyebrow">EXAM PRACTICE</span><h2>PYQs</h2><p>Previous Year Questions organised by date and exam shift.</p></div><span class="pyq-hub-icon">▤</span></div>'+
 '<div class="pyq-stage" data-pyq-stage="dates"><button type="button" class="pyq-date-entry" data-pyq-action="open-date"><span class="pyq-date-entry-icon">▦</span><span class="pyq-date-entry-copy"><b>14 Dec 2026</b><small>10 question slots · 2 shifts</small></span><span class="pyq-entry-arrow">→</span></button></div>'+
 '<div class="pyq-stage hidden" data-pyq-stage="shifts"><button type="button" class="pyq-back-link" data-pyq-action="back-date">← All dates</button><div class="pyq-stage-title"><span class="eyebrow">14 DECEMBER 2026</span><h3>Select a shift</h3><p>Choose the morning or evening exam paper.</p></div><div class="pyq-shift-picker"><button type="button" class="pyq-shift-entry morning" data-pyq-action="open-shift" data-pyq-shift="morning"><span class="pyq-shift-entry-icon">☀</span><span><b>Morning Shift</b><small>5 questions · Q35–Q39</small></span><span class="pyq-entry-arrow">→</span></button><button type="button" class="pyq-shift-entry evening" data-pyq-action="open-shift" data-pyq-shift="evening"><span class="pyq-shift-entry-icon">☾</span><span><b>Evening Shift</b><small>5 questions · Includes 3 repeated library questions</small></span><span class="pyq-entry-arrow">→</span></button></div></div>'+
 '<div class="pyq-stage hidden" data-pyq-stage="questions"><button type="button" class="pyq-back-link" data-pyq-action="back-shifts">← Back to shifts</button><div class="pyq-stage-title"><span class="eyebrow">14 DECEMBER 2026</span><h3 id="pyqQuestionHeading">Morning Shift</h3><p>Select a question to open its statement, editor, examples and test cases.</p></div><div id="pyqQuestionList" class="pyq-question-list"></div></div>';
 root.onclick=event=>{
  const button=event.target.closest("button[data-pyq-action],button[data-pyq-id]");
  if(!button||!root.contains(button))return;
  const action=button.dataset.pyqAction;
  const showStage=name=>root.querySelectorAll("[data-pyq-stage]").forEach(stage=>stage.classList.toggle("hidden",stage.dataset.pyqStage!==name));
  if(action==="open-date"){showStage("shifts");return}
  if(action==="back-date"){showStage("dates");return}
  if(action==="back-shifts"){showStage("shifts");return}
  if(action==="open-shift"){
   const shift=button.dataset.pyqShift;
   const ids=shift==="morning"?pyqMorningQuestions:pyqEveningQuestions;
   const list=root.querySelector("#pyqQuestionList");
   root.querySelector("#pyqQuestionHeading").textContent=shift==="morning"?"Morning Shift":"Evening Shift";
   list.innerHTML=ids.map(id=>{
    const q=questions.find(item=>item.id===id);
    if(!q)return "";
    return '<button type="button" class="pyq-question" data-pyq-id="'+id+'"><span class="pyq-q-number">Q'+String(id).padStart(2,"0")+'</span><span class="pyq-q-copy"><b>'+escapeHtml(q.title)+'</b><small>'+escapeHtml(q.topic)+' · '+escapeHtml(q.difficulty)+' · 10 test cases</small></span><span class="pyq-open">Open →</span></button>';
   }).join("");
   showStage("questions");return;
  }
  if(button.dataset.pyqId){openQuestion(Number(button.dataset.pyqId));}
 };
}
let homeCalendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
function renderHomeTopicNav(){
 const root=$("#homeTopicNav");if(!root)return;
 const active=$("#topicFilter")?.value||"all";
 const total=questions.length;
 $("#homeTotalProblems").textContent=String(total);
 $("#homeTopicCount").textContent=String(groups.length);
 $("#homeAllTopicCount").textContent=String(total);
 root.innerHTML=groups.map(([topic])=>{
  const count=questions.filter(q=>q.topic===topic).length;
  return '<button type="button" class="home-topic-link'+(active===topic?' active':'')+'" data-home-topic="'+escapeHtml(topic)+'"><span>'+escapeHtml(topic)+'</span><small>'+count+'</small></button>';
 }).join("");
 document.querySelectorAll("[data-home-topic]").forEach(button=>button.onclick=()=>{
  $("#topicFilter").value=button.dataset.homeTopic;
  renderProblems();
  $("#topicList")?.scrollIntoView({behavior:"smooth",block:"start"});
 });
 document.querySelectorAll('.home-topic-link[data-home-topic="all"]').forEach(button=>button.classList.toggle("active",active==="all"));
}
function renderHomeActivityCalendar(){
 const root=$("#homeActivityCalendar");if(!root)return;
 const year=homeCalendarMonth.getFullYear(),month=homeCalendarMonth.getMonth();
 const today=new Date(),todayKey=localDateKey(today),first=new Date(year,month,1),days=new Date(year,month+1,0).getDate();
 const monthName=homeCalendarMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"});
 $("#homeActivityMonth").textContent=monthName;
 $("#homeDailyDate").textContent=today.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
 const active=new Set(attemptDays||[]);
 const count=[...active].filter(key=>key.startsWith(year+"-"+String(month+1).padStart(2,"0")+"-")).length;
 $("#homeActivityCount").textContent=count+" active day"+(count===1?"":"s");
 const offset=(first.getDay()+6)%7;
 const cells=["M","T","W","T","F","S","S"].map(day=>'<span class="calendar-weekday">'+day+'</span>');
 for(let i=0;i<offset;i++)cells.push('<span class="calendar-empty"></span>');
 for(let day=1;day<=days;day++){
  const key=year+"-"+String(month+1).padStart(2,"0")+"-"+String(day).padStart(2,"0");
  cells.push('<span class="calendar-day'+(active.has(key)?' active':'')+(key===todayKey?' today':'')+'">'+day+'</span>');
 }
 root.innerHTML=cells.join("");
 $("#calendarPrev")?.toggleAttribute("disabled",year===2020&&month===0);
 $("#calendarNext")?.toggleAttribute("disabled",year===today.getFullYear()&&month===today.getMonth());
}
function initializeHomeRail(){
 $("#calendarPrev")?.addEventListener("click",()=>{homeCalendarMonth=new Date(homeCalendarMonth.getFullYear(),homeCalendarMonth.getMonth()-1,1);renderHomeActivityCalendar()});
 $("#calendarNext")?.addEventListener("click",()=>{const now=new Date();if(homeCalendarMonth<new Date(now.getFullYear(),now.getMonth(),1)){homeCalendarMonth=new Date(homeCalendarMonth.getFullYear(),homeCalendarMonth.getMonth()+1,1);renderHomeActivityCalendar()}});
 document.querySelectorAll("[data-home-status]").forEach(button=>button.addEventListener("click",()=>{$("#statusFilter").value=button.dataset.homeStatus;renderProblems()}));
 $("#expandAllTopics")?.addEventListener("click",()=>document.querySelectorAll("#topicList .topic-card").forEach(card=>card.open=true));
 $("#collapseAllTopics")?.addEventListener("click",()=>document.querySelectorAll("#topicList .topic-card").forEach(card=>card.open=false));
 renderHomeActivityCalendar();
}
function renderProblems(){
 const searchEl=$("#searchInput"),topicEl=$("#topicFilter"),statusEl=$("#statusFilter"),difficultyEl=$("#difficultyFilter"),sortEl=$("#sortFilter"),list=$("#topicList");
 if(!searchEl||!topicEl||!statusEl||!list)return;
 const query=searchEl.value.trim().toLowerCase(),topicFilter=topicEl.value,statusFilter=statusEl.value,difficultyFilter=difficultyEl?.value||"all",sortFilter=sortEl?.value||"default",patternFilter=$("#patternFilter")?.value||"all";
 renderHomeTopicNav();
 const collapsedTopics=new Set([...list.querySelectorAll("details.topic-card:not([open])")].map(card=>card.dataset.topic));
 let visibleCount=0,visibleTopics=0;
 const difficultyRank={Easy:1,Medium:2,Hard:3,Expert:4};
 const sections=groups.map(([topic])=>{
  if(topicFilter!=="all"&&topic!==topicFilter)return "";
  let items=questions.filter(q=>{
   if(q.topic!==topic)return false;
   const isSolved=isQuestionSolved(q);
   if(statusFilter==="solved"&&!isSolved)return false;
   if(statusFilter==="unsolved"&&isSolved)return false;
   if(statusFilter==="attempted"&&!hasAttemptedQuestion(q.id))return false;
   if(difficultyFilter!=="all"&&q.difficulty!==difficultyFilter)return false;
   const spec=problemBank.find(problem=>problem.id===q.id);
   if(patternFilter!=="all"&&!spec?.patterns?.includes(patternFilter))return false;
   if(!query)return true;
   const tagNames=(spec?.patterns||[]).map(id=>patternForId(id)?.name||id).join(" ");
   const companyNames=Array.isArray(spec?.companies)?spec.companies.join(" "):"";
   const questionNumber=String(displayQuestionNumber(q.id));
   const haystack=[questionNumber,q.title,q.topic,tagNames,companyNames,spec?.statement,spec?.inputFormat,spec?.outputFormat].filter(Boolean).join(" ").toLowerCase();
   return haystack.includes(query);
  });
  if(sortFilter==="title")items.sort((a,b)=>a.title.localeCompare(b.title));
  else if(sortFilter==="difficulty")items.sort((a,b)=>(difficultyRank[a.difficulty]||99)-(difficultyRank[b.difficulty]||99)||displayQuestionNumber(a.id)-displayQuestionNumber(b.id));
  else if(sortFilter==="id")items.sort((a,b)=>displayQuestionNumber(a.id)-displayQuestionNumber(b.id));
  if(!items.length)return "";
  visibleTopics++;
  visibleCount+=items.length;
  const completed=items.filter(isQuestionSolved).length;
  const percent=Math.round(completed/items.length*100);
  const rows=items.map(q=>{
   const solvedQuestion=isQuestionSolved(q);
   const status=solvedQuestion?'<span class="problem-status completed">✓ Solved</span>':hasAttemptedQuestion(q.id)?'<span class="problem-status attempted">◌ Attempted</span>':'<span class="problem-status pending">Solve <span aria-hidden="true">→</span></span>';
   const pattern=patternsForQuestion(problemBank.find(problem=>problem.id===q.id))[0];
   return '<button type="button" class="problem-row" data-id="'+q.id+'" aria-label="Open '+escapeHtml(q.title)+'"><span class="problem-index">'+String(displayQuestionNumber(q.id)).padStart(2,"0")+'</span><span class="problem-row-title"><b>'+escapeHtml(q.title)+'</b><small>Question '+String(displayQuestionNumber(q.id)).padStart(2,"0")+'</small></span><span class="difficulty-badge '+q.difficulty.toLowerCase()+'">'+q.difficulty+'</span>'+(pattern?'<span class="problem-pattern-pill">'+escapeHtml(pattern.name)+'</span>':"")+status+'</button>';
  }).join("");
  const isOpen=!collapsedTopics.has(topic);
  const topicIcons={"Arrays":"▦","Strings":"Aa","Recursion":"↻","Stack":"▤","Monotonic Stack":"↗","Sliding Window":"▱","Two Pointers":"⇄","Binary Search":"⌕","Linked List":"⛓","Maths / Number Problems":"∑","Dynamic Programming":"◫"};
  return '<details class="topic-card" data-topic="'+escapeHtml(topic)+'"'+(isOpen?' open':'')+'><summary class="topic-head"><span class="topic-heading-copy"><span class="topic-title-line"><span class="topic-icon" aria-hidden="true">'+(topicIcons[topic]||"◇")+'</span><b class="topic-name">'+escapeHtml(topic)+'</b></span><small>'+items.length+' question'+(items.length===1?'':'s')+'</small></span><span class="topic-head-progress"><span class="topic-completion">'+completed+' / '+items.length+' solved</span><span class="topic-progress"><i style="width:'+percent+'%"></i></span></span><span class="topic-chevron" aria-hidden="true">⌄</span></summary><div class="topic-problems">'+rows+'</div></details>';
 }).filter(Boolean);
 list.innerHTML=sections.length?sections.join(""):'<div class="library-empty"><span class="library-empty-icon">⌕</span><b>No questions found</b><p>Try a different keyword or remove one or more filters.</p><button type="button" id="clearProblemFilters">Clear all filters</button></div>';
 const summary=$("#librarySummary");
 if(summary)summary.textContent=visibleCount+" question"+(visibleCount===1?"":"s")+" · "+visibleTopics+" topic"+(visibleTopics===1?"":"s")+" · "+(solved.size+sqlSolved.size)+" solved";
 const chips=$("#activeFilterChips");
 if(chips){
  const active=[];
  if(topicFilter!=="all")active.push(["Topic: "+topicFilter,"topicFilter"]);
  if(difficultyFilter!=="all")active.push(["Difficulty: "+difficultyFilter,"difficultyFilter"]);
  if(statusFilter!=="all")active.push(["Progress: "+statusFilter,"statusFilter"]);
  if(patternFilter!=="all")active.push(["Pattern: "+(patternForId(patternFilter)?.name||patternFilter),"patternFilter"]);
  if(query)active.push(['Search: "'+query+'"',"searchInput"]);
  chips.innerHTML=active.map(([label,id])=>'<button type="button" class="active-filter-chip" data-clear-filter="'+id+'">'+escapeHtml(label)+' <span aria-hidden="true">×</span></button>').join("")+(active.length?'<button type="button" class="clear-all-filters" data-clear-all-filters>Clear all</button>':"");
  chips.querySelectorAll("[data-clear-filter]").forEach(button=>button.addEventListener("click",()=>{
   const target=$("#"+button.dataset.clearFilter);if(target){if(target.tagName==="INPUT")target.value="";else target.value="all";renderProblems()}
  }));
  chips.querySelector("[data-clear-all-filters]")?.addEventListener("click",()=>resetProblemFilters());
 }
 const clear=$("#clearProblemFilters");
 if(clear)clear.onclick=()=>{resetProblemFilters();searchEl.focus()};
 const clearSearch=$("#clearSearchBtn");
 if(clearSearch)clearSearch.classList.toggle("hidden",!searchEl.value);
 list.querySelectorAll(".problem-row").forEach(el=>el.addEventListener("click",()=>openQuestion(Number(el.dataset.id))));
 updateStats();
 renderHomeActivityCalendar();
}
function resetProblemFilters(){
 const search=$("#searchInput");if(search)search.value="";
 ["topicFilter","difficultyFilter","statusFilter","patternFilter","sortFilter"].forEach(id=>{const control=$("#"+id);if(control)control.value=id==="sortFilter"?"default":"all"});
 renderProblems();
}



function applyActivityStreak(value){
 currentStreakDays=Number.isFinite(Number(value))?Math.max(0,Math.min(400,Math.floor(Number(value)))):0;
 const pill=$("#currentStreakPill"),count=$("#currentStreak");
 if(count)count.textContent=String(currentStreakDays);
 if(pill)pill.classList.toggle("hidden",!session);
}
function setProfileSyncing(loading){
 profileSyncing=Boolean(loading&&session);
 $("#userMini")?.classList.toggle("profile-loading",profileSyncing);
 if(!$("#profileModal")?.classList.contains("hidden")){
  $("#profileSkeleton")?.classList.toggle("hidden",!profileSyncing);
  $("#profileEditorContent")?.classList.toggle("hidden",profileSyncing);
 }
}
function userSnapshotUrl(){
 let timezone="UTC";
 try{timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch{}
 return JUDGE_URL+"?timezone="+encodeURIComponent(timezone);
}
function leaderboardSkeletonMarkup(count=6){
 return '<div class="leaderboard-skeleton" aria-label="Loading leaderboard" aria-busy="true">'+Array.from({length:count},()=>'<div class="leader-skeleton-row"><span class="skeleton-shimmer skeleton-rank"></span><span class="skeleton-shimmer skeleton-avatar"></span><span class="leader-skeleton-copy"><i class="skeleton-shimmer"></i><i class="skeleton-shimmer"></i></span><span class="skeleton-shimmer skeleton-score"></span></div>').join("")+'</div>';
}
function closeSubmissionSuccess(){
 $("#submissionSuccessModal")?.classList.add("hidden");
 document.body.classList.remove("success-dialog-open");
}
function openSubmissionSuccess(result,questionId){
 const overlay=$("#submissionSuccessModal");
 if(!overlay)return;
 const runtime=result?.runtimeMs,memory=result?.memoryMb;
 $("#successRuntime").textContent=runtime==null||!Number.isFinite(Number(runtime))?"—":Math.round(Number(runtime))+" ms";
 $("#successMemory").textContent=memory==null||!Number.isFinite(Number(memory))?"—":Number(memory).toFixed(1)+" MB";
 $("#successTestSummary").textContent=(Number(result?.passed)||10)+"/"+(Number(result?.total)||10)+" test cases passed";
 const next=questions.find(item=>item.id>questionId&&!isQuestionSolved(item));
 const nextButton=$("#successNextQuestion");
 nextButton.classList.toggle("hidden",!next);
 nextButton.onclick=()=>{
  closeSubmissionSuccess();
  const candidate=next||questions.find(item=>!isQuestionSolved(item));
  if(candidate)openQuestion(candidate.id);
 };
 overlay.classList.remove("hidden");
 document.body.classList.add("success-dialog-open");
 if(typeof window.confetti==="function"){
  const burst=origin=>window.confetti({particleCount:72,spread:70,startVelocity:36,gravity:.92,ticks:190,origin:{x:origin,y:.58},colors:["#60a5fa","#34d399","#f8fafc","#a78bfa","#fbbf24"]});
  burst(.22);burst(.78);
 }
}
function parseCompilerDiagnostics(output){
 const source=String(output||"");
 const found=[],seen=new Set();
 const patterns=[
  /(?:^|\n)[^\n:]+\.(?:java|c|h):(?<line>\d+):(?:(?<column>\d+):)?\s*(?:fatal error|error|warning):\s*(?<message>[^\n]+)/gi,
  /File "[^"]+", line (?<line>\d+)(?:, in [^\n]+)?[\s\S]{0,220}?(?<message>(?:SyntaxError|IndentationError|NameError|TypeError|ValueError|IndexError): [^\n]+)/gi
 ];
 for(const pattern of patterns){
  for(const match of source.matchAll(pattern)){
   const line=Number(match.groups?.line);
   if(!Number.isInteger(line)||line<1)continue;
   const column=Math.max(1,Number(match.groups?.column)||1);
   const message=String(match.groups?.message||match[0]).trim();
   const key=line+":"+column+":"+message;
   if(seen.has(key))continue;
   seen.add(key);found.push({line,column,message,severity:/warning/i.test(match[0])?"warning":"error"});
  }
 }
 return found;
}
function setEditorDiagnostics(output){
 const model=editor?.getModel();
 if(!model||!window.monaco?.editor)return;
 const markers=parseCompilerDiagnostics(output).filter(item=>item.line<=model.getLineCount()).map(item=>{
  const max=model.getLineMaxColumn(item.line);
  const start=Math.min(item.column,Math.max(1,max-1));
  return {startLineNumber:item.line,endLineNumber:item.line,startColumn:start,endColumn:Math.min(max,start+1),message:item.message,severity:item.severity==="warning"?window.monaco.MarkerSeverity.Warning:window.monaco.MarkerSeverity.Error,source:"AP X CODE Judge"};
 });
 window.monaco.editor.setModelMarkers(model,"apx-code-judge",markers);
 if(markers.length)editor.revealLineInCenter(markers[0].startLineNumber);
}
function scanBraceLine(line,inBlockComment){
 let open=0,close=0,block=inBlockComment,quote=null,escaped=false;
 for(let index=0;index<line.length;index++){
  const char=line[index],next=line[index+1];
  if(block){if(char==="*"&&next==="/"){block=false;index++}continue}
  if(quote){if(escaped){escaped=false;continue}if(char==="\\"){escaped=true;continue}if(char===quote)quote=null;continue}
  if(char==="/"&&next==="/")break;
  if(char==="/"&&next==="*"){block=true;index++;continue}
  if(char==='"'||char==="'"){quote=char;continue}
  if(char==="{")open++;else if(char==="}")close++;
 }
 return {open,close,block};
}
function formatBraceCode(source,tabSize,language){
 let depth=0,block=false;
 const lines=source.replace(/\r\n?/g,"\n").split("\n");
 const output=lines.map(line=>{
  const trimmed=line.trim();
  if(!trimmed)return "";
  const scan=scanBraceLine(line,block);block=scan.block;
  const leadingClosers=(trimmed.match(/^}+/)||[""])[0].length;
  let level=Math.max(0,depth-leadingClosers);
  if(/^(case\b|default\s*:)/.test(trimmed))level=Math.max(0,level-1);
  const directive=language==="c"&&trimmed.startsWith("#");
  const formatted=(directive?"":" ".repeat(level*tabSize))+trimmed;
  depth=Math.max(0,depth+scan.open-scan.close);
  return formatted;
 });
 const result=output.join("\n");
 return source.endsWith("\n")?result+"\n":result;
}
function scanPythonLine(line){
 let brackets=0,quote=null,escaped=false,comment=false;
 for(let i=0;i<line.length;i++){
  const char=line[i],next=line[i+1],third=line[i+2];
  if(comment)break;
  if(quote){if(escaped){escaped=false;continue}if(char==="\\"){escaped=true;continue}if(char===quote)quote=null;continue}
  if((char==='"'||char==="'")&&next===char&&third===char){i+=2;continue}
  if(char==='"'||char==="'"){quote=char;continue}
  if(char==="#"){comment=true;continue}
  if("([{".includes(char))brackets++;
  if(")]}".includes(char))brackets=Math.max(0,brackets-1);
 }
 const clean=line.replace(/#.*$/,"").trimEnd();
 return {brackets,opensBlock:/:\s*$/.test(clean)};
}
function formatPythonCode(source,tabSize){
 let level=0,bracketDepth=0,tripleQuote=null;
 const lines=source.replace(/\r\n?/g,"\n").split("\n");
 const output=lines.map(line=>{
  const trimmed=line.trim();
  if(!trimmed)return "";
  if(tripleQuote){
   const result=line.replace(/[ \t]+$/,"");
   if(result.includes(tripleQuote))tripleQuote=null;
   return result;
  }
  const dedent=/^(elif\b|else\s*:|except\b|finally\s*:|case\b)/.test(trimmed);
  const visibleLevel=Math.max(0,level-(dedent?1:0));
  const info=scanPythonLine(trimmed);
  let formatted=bracketDepth>0
   ?line.replace(/[ \t]+$/,"").replace(/\t/g," ".repeat(tabSize))
   :" ".repeat(visibleLevel*tabSize)+trimmed;
  if(trimmed.includes('"""')&&(trimmed.match(/"""/g)||[]).length%2===1)tripleQuote='"""';
  else if(trimmed.includes("'''")&&(trimmed.match(/'''/g)||[]).length%2===1)tripleQuote="'''";
  bracketDepth=Math.max(0,bracketDepth+info.brackets);
  if(bracketDepth===0&&info.opensBlock)level=visibleLevel+1;
  else if(bracketDepth===0)level=visibleLevel;
  return formatted;
 });
 const result=output.join("\n");
 return source.endsWith("\n")?result+"\n":result;
}
function registerEditorFormatProviders(){
 if(!window.monaco?.languages||editorFormatProviders.length)return;
 for(const language of ["java","python","c"]){
  editorFormatProviders.push(window.monaco.languages.registerDocumentFormattingEditProvider(language,{
   provideDocumentFormattingEdits(model,options){
    const formatted=language==="python"?formatPythonCode(model.getValue(),options.tabSize||4):formatBraceCode(model.getValue(),options.tabSize||4,language);
    return [{range:model.getFullModelRange(),text:formatted}];
   }
  }));
 }
}
async function formatCurrentCode(){
 if(!editor||editorQuestionLoading||!editor.getModel())return;
 const button=$("#formatCode");
 if(button)button.disabled=true;
 try{
  const before=editor.getValue();
  await editor.getAction("editor.action.formatDocument").run();
  const changed=editor.getValue()!==before;
  flushCurrentDraft();
  $("#editorStatus").textContent=changed?"Code formatted and saved":"Code is already formatted";
 }catch(error){
  console.error("Code formatting failed:",error);
  $("#editorStatus").textContent="Could not format this code";
 }finally{if(button)button.disabled=false;editor.focus()}
}
function updateStats(){
 const totalSolved=solved.size+sqlSolved.size;
 $("#solvedCount").textContent=totalSolved;
 if($("#statSolved"))$("#statSolved").innerHTML=totalSolved+' <i>/ 91</i>';
 if($("#progressBar"))$("#progressBar").style.width=(Math.min(totalSolved,91)/91*100)+"%";
 const continueButton=$("#continueLearningBtn");
 if(continueButton){
  const next=questions.find(question=>!isQuestionSolved(question));
  continueButton.innerHTML=next?'<span>Continue · Q'+String(displayQuestionNumber(next.id)).padStart(2,"0")+'</span><b aria-hidden="true">→</b>':'<span>Review all questions</span><b aria-hidden="true">↗</b>';
  continueButton.setAttribute("aria-label",next?"Continue with question "+next.id+": "+next.title:"Review all questions");
  continueButton.onclick=()=>openQuestion(next?.id||1);
 }
 const sqlSidebarProgress=$("#sql50SidebarProgress");
 if(sqlSidebarProgress){
  const sqlCount=[...sqlSolved].filter(isSqlQuestionId).length;
  sqlSidebarProgress.textContent=sqlCount+"/50";
  sqlSidebarProgress.setAttribute("aria-label",sqlCount+" of 50 SQL questions solved");
 }
 persistSolved();
}


let latestSubmissionSnapshot=null;
function activateProblemTab(activeId){
 ["descriptionTab","submissionDetailTab","hintToggle","solutionToggle"].forEach(id=>{const b=$("#"+id);if(b){const active=id===activeId;b.classList.toggle("active",active);b.setAttribute("aria-selected",String(active));}});
}
function openSubmissionDetailTab(){
 $("#descriptionPanel")?.classList.add("hidden");$("#studyPanel")?.classList.add("hidden");$("#submissionDetailPanel")?.classList.remove("hidden");activateProblemTab("submissionDetailTab");
}
function submissionMetric(value,suffix=""){return value==null||!Number.isFinite(Number(value))?"—":(Number(value)%1?Number(value).toFixed(2):Math.round(Number(value)))+suffix}
function renderSubmissionDetail(state,result,code,language,questionId){
 const panel=$("#submissionDetailPanel"),tab=$("#submissionDetailTab");if(!panel||!tab)return;
 const question=questions.find(q=>q.id===Number(questionId)),sql=isSqlQuestionId(questionId),rows=Array.isArray(result?.results)?result.results:[];
 const passed=Number(result?.passed)||rows.filter(x=>x.passed===true).length,total=Number(result?.total)||rows.length||(sql?1:10);
 const timings=rows.map(x=>Number(x.runtimeMs)).filter(x=>Number.isFinite(x)&&x>=0);
 const runtime=result?.runtimeMs!=null&&Number.isFinite(Number(result.runtimeMs))?Number(result.runtimeMs):(timings.length?timings.reduce((a,b)=>a+b,0)/timings.length:null);
 const memory=result?.memoryMb!=null&&Number.isFinite(Number(result.memoryMb))?Number(result.memoryMb):null;
 const accepted=state==="accepted",failed=state==="failed",status=accepted?"Accepted":failed?(result?.verdict||"Not Accepted"):"Pending…";
 tab.classList.remove("hidden");tab.querySelector("span").textContent=status;tab.classList.toggle("submission-tab-accepted",accepted);tab.classList.toggle("submission-tab-failed",failed);
 const bars=timings.length?'<div class="submission-runtime-chart">'+timings.map((v,i)=>'<div class="submission-runtime-bar-wrap"><span class="submission-runtime-bar" style="height:'+Math.max(5,v/Math.max(...timings,1)*100)+'%"></span><small>'+(i+1)+'</small></div>').join("")+'</div>':'<div class="submission-chart-empty">Per-testcase runtime data is not available.</div>';
 const related=patternsForQuestion(question).flatMap(p=>p.questionIds).filter(id=>id!==Number(questionId)).slice(0,3).map(id=>{const q=questions.find(x=>x.id===id);return q?'<button type="button" class="submission-related-chip" data-related-question="'+id+'">• '+escapeHtml(displayQuestionNumber(id)+". "+q.title)+'</button>':""}).join("")||'<span class="submission-muted">No related challenges available.</span>';
 const noteKey="apx-submission-note-"+questionId,tagsKey="apx-submission-tags-"+questionId;let note="",tags=[];
 try{note=localStorage.getItem(noteKey)||"";tags=JSON.parse(localStorage.getItem(tagsKey)||"[]");if(!Array.isArray(tags))tags=[]}catch{}
 const options=["Array","Hash Table","Two Pointers","Sorting","Dynamic Programming","SQL","Practice Again","Important"];
 panel.innerHTML='<div class="submission-status-line '+(accepted?"accepted":failed?"failed":"pending")+'"><span class="submission-status-dot"></span><b>'+status+'</b><span>'+passed+' / '+total+' testcases passed</span>'+(accepted?'<strong class="submission-check">✓</strong>':"")+'</div><div class="submission-user-line"><span class="submission-avatar">P</span><span>Submitted by you</span><span>·</span><span>'+new Date().toLocaleString()+'</span></div>'+
 (state==="pending"?'<div class="submission-pending-box"><span class="submission-spinner"></span><div><b>Preparing runtime environment</b><small>Your code is being compiled and checked against '+total+' testcases.</small></div></div>':
 '<section class="submission-metrics"><div class="submission-metric-card"><span>◷ Runtime</span><b>'+submissionMetric(runtime," ms")+'</b><small>Average of available testcase timings</small></div><div class="submission-metric-card"><span>▣ Memory</span><b>'+submissionMetric(memory," MB")+'</b><small>'+(memory==null?"Not reported by current runner":"Measured memory")+'</small></div></section><section class="submission-chart-card"><div class="submission-chart-heading"><b>Runtime by testcase</b><span>'+timings.length+' timings</span></div>'+bars+'<p class="submission-muted">Percentile comparison is not available yet, so no rank is estimated.</p></section>')+
 '<section class="submission-code-section"><div class="submission-section-heading"><b>Code</b><span>'+escapeHtml(({java:"Java",python:"Python 3",c:"C (GCC)",sql:"SQL"}[language]||language))+'</span></div><pre><code>'+escapeHtml(code||"")+'</code></pre></section><section class="submission-related-section"><b>More challenges</b><div class="submission-related-list">'+related+'</div></section><section class="submission-notes"><label for="submissionNote">Write your notes here</label><textarea id="submissionNote" maxlength="1200" placeholder="Record what you learned or what to improve…">'+escapeHtml(note)+'</textarea><div class="submission-tags-head"><span>Select related tags</span><small id="submissionTagCount">'+tags.length+'/5</small></div><div class="submission-tag-list">'+options.map(t=>'<label class="submission-tag-option"><input type="checkbox" value="'+t+'" '+(tags.includes(t)?"checked":"")+'><span>'+t+'</span></label>').join("")+'</div></section>';
 $("#submissionNote")?.addEventListener("input",e=>{try{localStorage.setItem(noteKey,e.target.value)}catch{}});
 panel.querySelectorAll(".submission-tag-option input").forEach(input=>input.addEventListener("change",()=>{const checked=[...panel.querySelectorAll(".submission-tag-option input:checked")];if(checked.length>5){input.checked=false;return}const selected=checked.map(x=>x.value);try{localStorage.setItem(tagsKey,JSON.stringify(selected))}catch{}$("#submissionTagCount").textContent=selected.length+"/5"}));
 panel.querySelectorAll("[data-related-question]").forEach(b=>b.addEventListener("click",()=>openQuestion(Number(b.dataset.relatedQuestion))));
 openSubmissionDetailTab();
}

function setResultSummary(title,detail,state="neutral"){
 const summary=$("#resultSummary");
 if(!summary)return;
 const icon=state==="accepted"?"✓":state==="failed"?"!":state==="running"?"◌":"↗";
 summary.className="result-summary "+state;
 summary.innerHTML='<span class="result-summary-icon">'+icon+'</span><div><b>'+escapeHtml(title)+'</b><span>'+escapeHtml(detail)+'</span></div>';
}
function setResultConsole(value=""){
 const output=$("#output");
 if(!output)return;
 const content=String(value??"");
 output.textContent=content;
 output.classList.toggle("hidden",!content.trim());
}
function renderTestRows(result=null,mode="idle"){
 const container=$("#testRows");
 if(!container)return;
 if(!result){
  setResultSummary("Ready to run","Run your code to see each sample's expected and actual output.","neutral");
  container.innerHTML='<div class="result-empty">Your testcase results will appear here after you run the code.</div>';
  setResultConsole("");
  return;
 }
 const received=Array.isArray(result.results)?result.results:[];
 const visible=received.filter(item=>!item.hidden).sort((a,b)=>Number(a.case)-Number(b.case));
 const rows=visible.map((item,index)=>{
  const caseNo=Number(item.case)||index+1,passed=Boolean(item.passed),status=passed?"passed":"failed";
  const expected=String(item.expected??"(not provided)"),actual=String(item.actual??"(no output)");
  const sample=problemBank.find(problem=>problem.id===current?.id)?.samples?.[caseNo-1];
  const input=sample&&typeof sample.input==="string"?'<div class="test-result-value"><label>Input</label><pre>'+escapeHtml(sample.input)+'</pre></div>':"";
  const diagnostics=[item.compile_output,item.stderr].filter(Boolean).join("\n");
  return '<article class="test-result-card '+status+'"><div class="test-result-card-head"><div class="test-case-label"><span class="test-case-number">'+caseNo+'</span><b>Case '+caseNo+'</b></div><span class="test-result-badge '+status+'">'+(passed?"✓ Passed":"✕ Failed")+'</span></div><div class="test-result-pair">'+input+'<div class="test-result-value"><label>Expected output</label><pre>'+escapeHtml(expected)+'</pre></div><div class="test-result-value"><label>Your output</label><pre>'+escapeHtml(actual)+'</pre></div></div>'+(diagnostics?'<pre class="test-result-diagnostic">'+escapeHtml(diagnostics)+'</pre>':"")+'</article>';
 }).join("");
 const isSql=current&&isSqlQuestionId(current.id);
 const hiddenRow=isSql?'<div class="hidden-test-summary"><span>SQL testcase suite</span><b class="'+(visible.length===1&&visible[0].passed?"passed":"failed")+'">1 sample · no hidden cases</b></div>':mode==="submit"
  ?'<div class="hidden-test-summary"><span>Hidden test cases</span><b class="'+((Number(result.hiddenPassed)||0)===7?"passed":"failed")+'">'+(Number(result.hiddenPassed)||0)+'/7 passed · details hidden</b></div>'
  :'<div class="hidden-test-summary"><span>Hidden test cases</span><b>Checked on Submit</b></div>';
 container.innerHTML=(rows||'<div class="result-empty">No visible testcase result was returned.</div>')+hiddenRow;
 const passed=Number(result.passed)||0;
 if(isSql){setResultSummary(mode==="submit"?(result.accepted?"Accepted":"Not accepted"):passed+"/1 sample passed",passed+"/1 testcase passed · no hidden cases",mode==="submit"&&result.accepted||mode!=="submit"&&passed===1?"accepted":"failed");}
 else if(mode==="submit"){
  setResultSummary(result.accepted?"Accepted":"Not accepted",passed+"/10 test cases passed · "+(Number(result.hiddenPassed)||0)+"/7 hidden cases passed",result.accepted?"accepted":"failed");
 }else{
  setResultSummary(passed+"/3 sample cases passed",passed===3?"All visible examples passed.":"Review the case output below and update your code.",passed===3?"accepted":"failed");
 }
}

function setOutputTab(tab){
 const testcase=tab==="testcase";
 $("#testcaseTab")?.classList.toggle("active",testcase);
 $("#testResultTab")?.classList.toggle("active",!testcase);
 $("#testcaseTab")?.setAttribute("aria-selected",String(testcase));
 $("#testResultTab")?.setAttribute("aria-selected",String(!testcase));
 $("#customTestcasePanel")?.classList.toggle("hidden",!testcase);
 $("#testResultPanel")?.classList.toggle("hidden",testcase);
}
function customInputStorageKey(id){return "apx-custom-input-"+id}
function activateSampleTab(key){
 document.querySelectorAll("[data-sample-case]").forEach(button=>{
  const active=button.dataset.sampleCase===String(key);
  button.classList.toggle("active",active);
  button.setAttribute("aria-selected",String(active));
 });
}
function saveCustomInputDraft(){
 if(!current)return;
 try{localStorage.setItem(customInputStorageKey(current.id),$("#customInput").value)}
 catch(error){console.warn("Custom input could not be saved locally:",error)}
 if(document.activeElement===$("#customInput"))activateSampleTab("custom");
}
function restoreCustomInputDraft(){
 const input=$("#customInput"),sampleSelect=$("#sampleInputSelect");
 if(!input)return;
 let saved=null;
 try{saved=localStorage.getItem(customInputStorageKey(current.id))}
 catch(error){console.warn("Custom input storage unavailable:",error)}
 const spec=problemBank.find(problem=>problem.id===current.id);
 if(isSqlQuestionId(current.id)){input.value=String(spec?.samples?.[0]?.input??"");activateSampleTab("1");if(sampleSelect)sampleSelect.value="";return;}
 if(saved===null){
  input.value=String(spec?.samples?.[0]?.input??"");
  activateSampleTab("1");
 }else{
  input.value=saved;
  const matched=(spec?.samples||[]).findIndex(sample=>String(sample.input??"")===saved);
  activateSampleTab(matched>=0?String(matched+1):"custom");
 }
 if(sampleSelect)sampleSelect.value="";
}
function loadSelectedSampleInput(){
 const sampleNumber=Number($("#sampleInputSelect")?.value);
 if(!Number.isInteger(sampleNumber)||sampleNumber<1||sampleNumber>3||!current)return;
 const spec=problemBank.find(problem=>problem.id===current.id);
 const sample=spec?.samples?.[sampleNumber-1];
 if(!sample)return;
 $("#customInput").value=String(sample.input??"");
 try{localStorage.setItem(customInputStorageKey(current.id),$("#customInput").value)}
 catch(error){console.warn("Custom input could not be saved locally:",error)}
 activateSampleTab(String(sampleNumber));
 $("#customInput").focus();
 $("#sampleInputSelect").value="";
}
function selectSampleTab(key){
 if(key==="custom"){
  $("#customInput").value="";
  try{localStorage.setItem(customInputStorageKey(current.id),"")}
  catch(error){console.warn("Custom input could not be saved locally:",error)}
  activateSampleTab("custom");
  $("#customInput").focus();
  return;
 }
 const select=$("#sampleInputSelect");
 if(select){select.value=String(key);loadSelectedSampleInput()}
}

function draftKey(id=current?.id,language=editorLanguage){return id?"apx-draft-"+id+"-"+language:null}
function editorModelKey(id,language){return String(id)+":"+language}
function editorLanguageId(language){return language==="sql"?"sql":language==="python"?"python":language==="c"?"c":"java"}
let questionStarterTemplates={};
const questionStarterTemplatesReady=fetch("/data/question-starters.json",{cache:"no-cache"})
 .then(r=>{if(!r.ok)throw new Error("Question starter templates request failed ("+r.status+").");return r.json()})
 .then(data=>{
  const ids=Array.from({length:41},(_,index)=>String(index+1));
  if(!data.questions||!ids.every(id=>["java","python","c"].every(lang=>typeof data.questions[id]?.[lang]==="string")))throw new Error("Question starter templates are incomplete.");
  questionStarterTemplates=data.questions;
  return questionStarterTemplates;
 })
 .catch(error=>{console.error("Question starter templates failed:",error);return {}});
function cleanLegacyStarterCode(value){
 if(typeof value!=="string")return value;
 const markers=["<"+["BASE","CASE","START"].join("_")+">","<"+["BASE","CASE","END"].join("_")+">"];
 return value.split(/\r?\n/).filter(line=>{
  const trimmed=line.trim();
  return !markers.some(marker=>trimmed==="// "+marker||trimmed==="# "+marker)
   && !/^(?:\/\/|#)\s*TODO: write your Base Case here$/.test(trimmed);
 }).join("\n");
}
const legacyLinkedListStarterHashes=Object.freeze({
  "29:java": [
    "bdfaaf61",
    "a652406c"
  ],
  "29:python": [
    "f06c61b3",
    "f0f4f3ed"
  ],
  "29:c": [
    "c62e547b",
    "bbad2ba8"
  ],
  "30:java": [
    "f4a73f29",
    "d8d265e3"
  ],
  "30:python": [
    "8a652bed",
    "bc8d1501"
  ],
  "30:c": [
    "d96147ba",
    "ab3dff38"
  ],
  "31:java": [
    "631571e9",
    "fd24382b"
  ],
  "31:python": [
    "136d4f63",
    "d6c1681e"
  ],
  "31:c": [
    "f11bcb0e",
    "862aa714"
  ],
  "32:java": [
    "dc1af54c",
    "ed0de7cf"
  ],
  "32:python": [
    "5756e061",
    "12474114"
  ],
  "32:c": [
    "a1999e50",
    "e713f6f4"
  ],
  "33:java": [
    "a1166c8a",
    "3d9802b4"
  ],
  "33:python": [
    "7c9c6fe0",
    "ec7e53fd"
  ],
  "33:c": [
    "048f225d",
    "5b55c3b2"
  ]
});
function starterDraftHash(value){
 let hash=2166136261;
 for(let index=0;index<value.length;index++){
  hash^=value.charCodeAt(index);
  hash=Math.imul(hash,16777619);
 }
 return (hash>>>0).toString(16).padStart(8,"0");
}

function getStarterCode(id,language){
 if(isSqlQuestionId(id))return "-- Write your SQL query below.\n";
 const starter=questionStarterTemplates[String(id)]?.[language];
 return typeof starter==="string"&&starter.trim()?starter:templates[language];
}
function updateJudgeActionAvailability(){
 const hasQuestion=Boolean(current&&problemBank.some(problem=>problem.id===current.id));
 const available=Boolean(editor&&!editorQuestionLoading&&hasQuestion&&!judgeRequestActive);
 const solutionButton=$("#solutionToggle");
 if(solutionButton){
  const locked=editorQuestionLoading||!hasQuestion||!hasAttemptedQuestion(current.id);
  solutionButton.disabled=locked;
  solutionButton.setAttribute("aria-disabled",String(locked));
  solutionButton.title=locked?"Run or submit your code once to unlock the solution.":"View the complete solution";
 }
 const cancel=$("#cancelJudgeBtn");if(cancel)cancel.classList.toggle("hidden",!judgeRequestActive);
 for(const id of ["runBtn","submitBtn","runCustomBtn"]){
  const button=$("#"+id);
  if(button)button.disabled=!available;
 }
 return available;
}
function handleEditorContentChange(){
 if(!editor?.getModel()||suspendDraftSave)return;
 saveCurrentDraft();
 setEditorDiagnostics("");
}

const editorModels=new Map();
const editorViewStates=new Map();
let activeEditorModelKey=null;
let draftSaveTimer=null;
let openQuestionRevision=0;

function readDraft(id,language){
 const starter=getStarterCode(id,language);
 try{
  const saved=localStorage.getItem(draftKey(id,language));
  if(saved===null)return starter;
  if(legacyDefaultTemplates[language]&&saved===legacyDefaultTemplates[language]){
   try{localStorage.setItem(draftKey(id,language),starter)}catch(error){console.warn("Could not migrate the old default starter template:",error)}
   return starter;
  }
  const cleaned=cleanLegacyStarterCode(saved);
  const legacyHashes=legacyLinkedListStarterHashes[id+":"+language];
  if(legacyHashes&&legacyHashes.includes(starterDraftHash(cleaned))){
   try{localStorage.removeItem(draftKey(id,language))}catch(error){console.warn("Could not refresh the old linked-list starter draft:",error)}
   return starter;
  }
  if(cleaned!==saved){try{localStorage.setItem(draftKey(id,language),cleaned)}catch(error){console.warn("Could not migrate the saved editor draft:",error)}}
  return cleaned;
 }catch(error){console.warn("Draft storage unavailable:",error);return starter}
}
function getQuestionEditorModel(id,language){
 const key=editorModelKey(id,language);
 let model=editorModels.get(key);
 if(model&&!model.isDisposed())return model;
 const uri=window.monaco.Uri.parse("inmemory://ap-x-code/question-"+id+"/"+language);
 model=window.monaco.editor.createModel(readDraft(id,language),editorLanguageId(language),uri);
 editorModels.set(key,model);
 return model;
}
function activeEditorContext(){
 if(!activeEditorModelKey)return null;
 const separator=activeEditorModelKey.lastIndexOf(":");
 if(separator<1)return null;
 const id=Number(activeEditorModelKey.slice(0,separator));
 const language=activeEditorModelKey.slice(separator+1);
 if(!Number.isInteger(id)||!["java","python","c","sql"].includes(language))return null;
 return {id,language};
}
function flushCurrentDraft(){
 if(draftSaveTimer){clearTimeout(draftSaveTimer);draftSaveTimer=null}
 if(!editor)return;
 const context=activeEditorContext();
 const model=editor.getModel();
 if(!context||!model)return;
 try{localStorage.setItem(draftKey(context.id,context.language),model.getValue())}
 catch(error){console.warn("Draft storage unavailable:",error)}
}
function saveCurrentDraft(){
 if(!editor)return;
 const context=activeEditorContext();
 const model=editor.getModel();
 if(!context||!model)return;
 const {id,language}=context;
 const code=model.getValue();
 if(draftSaveTimer)clearTimeout(draftSaveTimer);
 draftSaveTimer=setTimeout(()=>{
  draftSaveTimer=null;
  try{localStorage.setItem(draftKey(id,language),code)}
  catch(error){console.warn("Draft storage unavailable:",error)}
 },400);
}
function setEditorValue(value){
 if(!editor)return;
 const model=editor.getModel();
 if(!model||model.getValue()===value)return;
 suspendDraftSave=true;
 try{
  model.setValue(value);
  editor.setPosition({lineNumber:1,column:1});
  editor.setScrollTop(0);
  editor.setScrollLeft(0);
 }finally{suspendDraftSave=false}
 flushCurrentDraft();
}
function focusStarterCodeArea(){
 if(!current||!editor)return;
 const model=editor.getModel();
 if(!model||model.getValue()!==getStarterCode(current.id,editorLanguage))return;
 let markerLine=0;
 for(let line=1;line<=model.getLineCount();line++){
  if(model.getLineContent(line).includes("WRITE YOUR CODE BELOW THIS LINE")){markerLine=line;break;}
 }
 if(!markerLine||markerLine>=model.getLineCount())return;
 const targetLine=markerLine+1;
 const indentation=model.getLineContent(targetLine).match(/^\s*/)?.[0].length||0;
 editor.setPosition({lineNumber:targetLine,column:indentation+1});
 editor.revealLineInCenter(targetLine);
}
function restoreCurrentDraft(){
 if(!current||!editor)return;
 const nextKey=editorModelKey(current.id,editorLanguage);
 if(activeEditorModelKey===nextKey&&editor.getModel())return;
 flushCurrentDraft();
 if(activeEditorModelKey)editorViewStates.set(activeEditorModelKey,editor.saveViewState());
 const nextModel=getQuestionEditorModel(current.id,editorLanguage);
 editor.setModel(nextModel);
 activeEditorModelKey=nextKey;

 const viewState=editorViewStates.get(nextKey);
 if(viewState)editor.restoreViewState(viewState);
}
function buildFunctionSolutionCode(template,body){
 if(typeof template!=="string"||typeof body!=="string")return null;
 const lines=template.replace(/\r\n/g,"\n").split("\n");
 const startLine=lines.findIndex(line=>line.includes("WRITE YOUR CODE BELOW THIS LINE"));
 const endLine=lines.findIndex((line,index)=>index>startLine&&line.includes("WRITE YOUR CODE ABOVE THIS LINE"));
 if(startLine<0||endLine<=startLine)return null;
 const indentation=lines[startLine].match(/^\s*/)?.[0]||"";
 const bodyLines=body.replace(/\r\n/g,"\n").replace(/^\n+|\n+$/g,"").split("\n");
 const inserted=bodyLines.map(line=>line.trim()?indentation+line:"");
 return [...lines.slice(0,startLine+1),...inserted,...lines.slice(endLine)].join("\n");
}
function focusFunctionBodyArea(){
 if(!editor)return;
 const model=editor.getModel();
 if(!model)return;
 let startLine=0,endLine=0;
 for(let line=1;line<=model.getLineCount();line++){
  const content=model.getLineContent(line);
  if(!startLine&&content.includes("WRITE YOUR CODE BELOW THIS LINE"))startLine=line;
  else if(startLine&&content.includes("WRITE YOUR CODE ABOVE THIS LINE")){endLine=line;break}
 }
 if(!startLine||!endLine)return;
 let targetLine=startLine+1;
 while(targetLine<endLine&&!model.getLineContent(targetLine).trim())targetLine++;
 const indentation=model.getLineContent(targetLine).match(/^\s*/)?.[0].length||0;
 editor.setPosition({lineNumber:targetLine,column:indentation+1});
 editor.revealLineInCenter(targetLine);
}
function renderStudyPanel(){
 const panel=$("#studyPanel"),descriptionView=$("#descriptionPanel");
 const showStudy=activeStudyPanel==="hint"||activeStudyPanel==="solution";
 descriptionView?.classList.toggle("hidden",showStudy);
 panel?.classList.toggle("hidden",!showStudy);
 if(!panel||!current||!showStudy){if(panel&&!showStudy)panel.innerHTML="";return}
 const item=solutionBank.find(x=>x.id===current.id);
 if(!item){panel.innerHTML='<div class="study-error">Hint and solution material is unavailable. Reload the page to retry.</div>';panel.classList.remove("hidden");return}
 if(activeStudyPanel==="hint"){
  panel.innerHTML='<div class="study-panel-head"><div><span class="study-kicker">HINT</span><b>Think about the approach</b></div></div><p class="study-hint">'+escapeHtml(item.hint)+'</p><div class="study-meta"><span><b>Approach</b>'+escapeHtml(item.approach)+'</span><span><b>Complexity</b>'+escapeHtml(item.complexity)+'</span></div>';
 }else{
  const language=$("#languageSelect").value;
  if(!hasAttemptedQuestion(current.id)){
   panel.innerHTML='<div class="solution-lock-card"><span class="solution-lock-icon" aria-hidden="true">⌑</span><span class="study-kicker">SOLUTION LOCKED</span><h3>Try the problem before viewing the answer</h3><p>Make at least one Run or Submit attempt to unlock the complete explanation and code. Hints remain available.</p><div class="solution-lock-progress"><span>Attempts recorded</span><b>'+(Number(attemptsByQuestion[String(current.id)])||0)+' / 1</b></div><button type="button" id="solutionLockTry" class="study-tool-btn primary">Back to problem</button></div>';
   $("#solutionLockTry")?.addEventListener("click",()=>{setStudyPanel(null);$("#editor")?.scrollIntoView({behavior:"smooth",block:"center"});editor?.focus()});
   panel.classList.remove("hidden");return;
  }
  const guidedSolution=current?.topic==="Linked List"&&typeof item.functionSolutions?.[language]==="string";
  const code=guidedSolution?item.functionSolutions[language]:item.solutions?.[language];
  if(typeof code!=="string"||!code.trim()){panel.innerHTML='<div class="study-error">The selected language solution is unavailable.</div>';panel.classList.remove("hidden");return}
  const languageLabel={java:"Java",python:"Python 3",c:"C (GCC)"}[language]||language;
  const solutionHeading=guidedSolution?"FUNCTION SOLUTION":"COMPLETE SOLUTION";
  const isSql=isSqlQuestionId(current?.id);
  const solutionSubheading=guidedSolution?languageLabel+" · Function body only":isSql?"SQLite 3 · Query":languageLabel+" · Full program";
  const solutionNote=guidedSolution
   ?"This is the code for the marked function area only. The Node structure, function signature, input handling and output are already provided in your editor. Load changes only the marked area."
   :isSql?"Reference SQL query for the supplied schema and single testcase. Loading it replaces the current editor contents.":"Complete standalone program, including input reading and output. Loading it replaces the current editor contents.";
  panel.innerHTML='<div class="study-panel-head"><div><span class="study-kicker">'+solutionHeading+'</span><b>'+solutionSubheading+'</b></div><div class="study-tools"><select id="studyLanguageSelect" class="study-language-select" aria-label="Solution language">'+(isSql?'<option value="sql" selected>SQL (SQLite 3)</option>':'<option value="java"'+(language==="java"?" selected":"")+'>Java</option><option value="python"'+(language==="python"?" selected":"")+'>Python 3</option><option value="c"'+(language==="c"?" selected":"")+'>C (GCC)</option>')+'</select><button type="button" id="copyStudySolution" class="study-tool-btn">Copy code</button><button type="button" id="useStudySolution" class="study-tool-btn primary">'+(guidedSolution?"Load function":"Load in editor")+'</button></div></div><div class="study-meta"><span><b>Approach</b>'+escapeHtml(item.approach)+'</span><span><b>Complexity</b>'+escapeHtml(item.complexity)+'</span></div><pre class="study-code"><code>'+escapeHtml(code)+'</code></pre><p class="study-footnote">'+escapeHtml(solutionNote)+'</p>';
  const languageControl=$("#studyLanguageSelect");
  if(languageControl)languageControl.onchange=()=>{
   $("#languageSelect").value=languageControl.value;
   $("#languageSelect").dispatchEvent(new Event("change"));
  };
  const copyButton=$("#copyStudySolution");
  if(copyButton)copyButton.onclick=async()=>{
   try{await navigator.clipboard.writeText(code);copyButton.textContent="Copied";}
   catch{copyButton.textContent="Copy unavailable";}
  };
  const useButton=$("#useStudySolution");
  if(useButton)useButton.onclick=()=>{
   if(!editor){useButton.textContent="Editor not ready";return}
   if(guidedSolution){
    const mergedCode=buildFunctionSolutionCode(editor.getValue(),code);
    if(mergedCode===null){useButton.textContent="Reset template first";return}
    setEditorValue(mergedCode);
    focusFunctionBodyArea();
   }else{
    setEditorValue(code);
   }
   saveCurrentDraft();
   setResultSummary("Solution loaded","Run the visible samples to check the solution.","neutral");
   setResultConsole("");
   $("#runStatus").textContent="READY";
   useButton.textContent=guidedSolution?"Function loaded":"Loaded";
  };
 }
 panel.classList.remove("hidden");
}
function setStudyPanel(kind){
 if(kind==="solution"&&(!current||!hasAttemptedQuestion(current.id)))return;
 $("#submissionDetailPanel")?.classList.add("hidden");
 $("#descriptionPanel")?.classList.toggle("hidden",kind==="hint"||kind==="solution");
 activeStudyPanel=kind==="hint"||kind==="solution"?kind:null;
 activateProblemTab(activeStudyPanel==="hint"?"hintToggle":activeStudyPanel==="solution"?"solutionToggle":"descriptionTab");
 const hint=$("#hintToggle"),solution=$("#solutionToggle"),descriptionTab=$("#descriptionTab");
 hint?.setAttribute("aria-pressed",String(activeStudyPanel==="hint"));
 solution?.setAttribute("aria-pressed",String(activeStudyPanel==="solution"));
 hint?.setAttribute("aria-selected",String(activeStudyPanel==="hint"));
 solution?.setAttribute("aria-selected",String(activeStudyPanel==="solution"));
 descriptionTab?.setAttribute("aria-selected",String(!activeStudyPanel));
 descriptionTab?.classList.toggle("active",!activeStudyPanel);
 hint?.classList.toggle("active",activeStudyPanel==="hint");
 solution?.classList.toggle("active",activeStudyPanel==="solution");
 renderStudyPanel();
}

function parseSqlInsertRows(input){
 const statements=[...String(input||"").matchAll(/INSERT\s+INTO\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]+)\)\s*VALUES\s*([\s\S]*?);(?=\s*(?:INSERT\s+INTO|$))/gi)];
 if(!statements.length)return null;
 const tables=[];
 for(const match of statements){
  const columns=match[2].split(",").map(value=>value.trim()).filter(Boolean);
  const source=match[3];
  const rows=[];let row=null,cell="",quoted=false,depth=0;
  for(let i=0;i<source.length;i++){
   const ch=source[i];
   if(ch==="'"&&quoted&&source[i+1]==="'"){cell+="''";i++;continue;}
   if(ch==="'"){quoted=!quoted;cell+=ch;continue;}
   if(!quoted&&ch==="("){if(depth===0){row=[];cell="";}else cell+=ch;depth++;continue;}
   if(!quoted&&ch===")"){depth--;if(depth===0){row.push(cell.trim());rows.push(row);row=null;cell="";}else cell+=ch;continue;}
   if(!quoted&&depth===1&&ch===","){row.push(cell.trim());cell="";continue;}
   if(depth>0)cell+=ch;
  }
  if(columns.length&&rows.length&&rows.every(values=>values.length===columns.length))tables.push({table:match[1],columns,rows});
 }
 return tables.length?tables:null;
}
function sqlValueForCell(value){
 const text=String(value??"").trim();
 if(/^NULL$/i.test(text))return "NULL";
 if(text.length>=2&&text[0]==="'"&&text[text.length-1]==="'")return text.slice(1,-1).replace(/''/g,"'");
 return text;
}
function sqlTableMarkup(input,kind){
 if(kind==="input"){
  const tables=parseSqlInsertRows(input);
  if(!tables)return '<pre>'+escapeHtml(input)+'</pre>';
  return tables.map(parsed=>'<section class="sql-input-table-block"><b class="sql-input-table-name">'+escapeHtml(parsed.table)+'</b><div class="sql-example-table-wrap"><table class="sql-example-table"><thead><tr>'+parsed.columns.map(column=>'<th>'+escapeHtml(column)+'</th>').join("")+'</tr></thead><tbody>'+parsed.rows.map(row=>'<tr>'+row.map(value=>'<td>'+escapeHtml(sqlValueForCell(value))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div><small class="sql-table-caption">'+parsed.rows.length+' rows</small></section>').join("");
 }
 const rows=String(input??"").replace(/\r/g,"").trim().split("\n").filter(line=>line.length>0).map(line=>line.split("|"));
 if(!rows.length)return '<div class="sql-example-table-wrap"><table class="sql-example-table"><tbody><tr><td>Empty result</td></tr></tbody></table></div>';
 const width=Math.max(...rows.map(row=>row.length));
 return '<div class="sql-example-table-wrap"><table class="sql-example-table"><thead><tr>'+Array.from({length:width},(_,i)=>'<th>Column '+(i+1)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+Array.from({length:width},(_,i)=>'<td>'+escapeHtml(row[i]??"")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div><small class="sql-table-caption">'+rows.length+' result rows</small>';
}
function questionLearningMarkup(spec,study){
 const linked=patternsForQuestion(spec),primary=linked[0];
 const similar=primary?primary.questionIds.filter(id=>id!==spec.id).slice(0,4).map(id=>problemBank.find(item=>item.id===id)).filter(Boolean):[];
 const tags=linked.map(pattern=>'<button type="button" class="learning-pattern-chip" data-open-pattern="'+escapeHtml(pattern.id)+'">'+escapeHtml(pattern.name)+'</button>').join("");
 const progression=primary?'<section class="learning-progression"><h4>Brute force → Better → Optimal</h4><div><b>Brute force</b><p>'+escapeHtml(primary.bruteForce)+'</p></div><div><b>Better</b><p>'+escapeHtml(primary.better)+'</p></div><div><b>Optimal</b><p>'+escapeHtml(primary.optimal)+'</p></div></section>':"";
 const mistakes=primary?'<section class="learning-subsection"><h4>Common mistakes</h4><ul>'+primary.commonMistakes.map(item=>'<li>'+escapeHtml(item)+'</li>').join("")+'</ul></section>':"";
 const sample=Array.isArray(spec.samples)?spec.samples[0]:null;
 const dryRun=sample?'<section class="learning-subsection dry-run-card"><div class="dry-run-head"><h4>Visual dry-run guide</h4><span>Example 1</span></div><p>Input</p>'+(isSqlQuestionId(spec.id)?sqlTableMarkup(sample.input,"input"):'<pre>'+escapeHtml(sample.input)+'</pre>')+'<div class="dry-run-steps">'+(primary?.steps||[]).map((step,index)=>'<button type="button" class="dry-run-step '+(index===0?"active":"")+'" data-dry-run-step="'+index+'"><span>'+(index+1)+'</span><p>'+escapeHtml(step)+'</p></button>').join("")+'</div><p class="dry-run-output"><b>Expected output</b></p>'+(isSqlQuestionId(spec.id)?sqlTableMarkup(sample.output,"output"):'<code>'+escapeHtml(sample.output)+'</code>')+'<p class="dry-run-explanation">'+escapeHtml(sample.explanation||"Trace the state after each step.")+'</p></section>':"";
 const similarHtml=similar.length?'<section class="learning-subsection"><h4>Similar problems in this pattern</h4><div class="similar-problem-list">'+similar.map(item=>'<button type="button" data-similar-question="'+item.id+'"><span>Q'+String(displayQuestionNumber(item.id)).padStart(2,"0")+'</span><b>'+escapeHtml(item.title)+'</b><small>'+escapeHtml(item.difficulty)+'</small></button>').join("")+'</div></section>':"";
 const sqlGuide=isSqlQuestionId(spec.id)?'<section class="sql-question-learning-card"><div class="sql-question-learning-top"><span>SQL LEARNING PATH · STEP '+String(spec.learningOrder||"").padStart(2,"0")+'</span><b>'+escapeHtml(spec.learningStage||"SQL practice")+'</b></div><h3>'+escapeHtml(spec.concept||"SQL query practice")+'</h3><p class="sql-question-prerequisite">'+escapeHtml(spec.prerequisite||"Build on the SQL concepts from the previous questions.")+'</p><div class="sql-question-learning-steps">'+(spec.learningSteps||[]).map((step,index)=>'<div><span>'+String(index+1).padStart(2,"0")+'</span><p>'+escapeHtml(step)+'</p></div>').join("")+'</div><div class="sql-query-pattern"><span>QUERY PATTERN TO REMEMBER</span><pre><code>'+escapeHtml(spec.queryPattern||"SELECT columns FROM table WHERE condition;")+'</code></pre></div><div class="sql-question-mistakes"><b>Common mistakes to avoid</b><ul>'+(spec.commonMistakes||[]).map(item=>'<li>'+escapeHtml(item)+'</li>').join("")+'</ul></div></section>':"";
 return sqlGuide+'<section class="problem-learning-section"><div class="learning-section-heading"><span class="learning-eyebrow">PATTERN MASTERY</span><h3>This problem teaches</h3><div class="learning-pattern-tags">'+(tags||'<span>Core problem-solving</span>')+'</div></div>'+(primary?'<p class="learning-pattern-summary">'+escapeHtml(primary.summary)+'</p>':"")+'<section class="learning-subsection"><h4>Approach / intuition</h4><p>'+escapeHtml(study?.approach||"Read the constraints, identify the invariant, and choose the simplest correct strategy.")+'</p><p>'+escapeHtml(study?.hint||"Start with a small example and track how the state changes.")+'</p></section>'+progression+mistakes+'<section class="learning-subsection"><h4>Time & space complexity</h4><p>'+escapeHtml(study?.complexity||"Analyse the number of passes and the extra state used.")+'</p></section>'+dryRun+similarHtml+'</section>';
}
function renderPatterns(){
 const root=$("#patternsGrid"),summary=$("#patternsSummary");if(!root)return;
 if(!patternBank.length){root.innerHTML='<div class="empty-state">Learning patterns are unavailable. Reload the page to retry.</div>';return;}
 root.innerHTML=patternBank.map(pattern=>{
  const progress=getPatternProgress(pattern);
  return '<article class="pattern-learning-card"><div class="pattern-card-top"><span class="pattern-category">'+escapeHtml(pattern.category)+'</span><span class="pattern-mastery '+(progress.mastered?"mastered":"")+'">'+(progress.mastered?"Mastered":"In progress")+'</span></div><h3>'+escapeHtml(pattern.name)+'</h3><p>'+escapeHtml(pattern.summary)+'</p><div class="pattern-progress-meta"><b>'+progress.done+' / '+progress.total+' solved</b><span>'+progress.percent+'%</span></div><div class="pattern-progress-track"><i style="width:'+progress.percent+'%"></i></div><button type="button" data-pattern-open="'+escapeHtml(pattern.id)+'">Explore pattern <span aria-hidden="true">→</span></button></article>';
 }).join("");
 const mastered=patternBank.filter(pattern=>getPatternProgress(pattern).mastered).length;
 if(summary)summary.textContent=mastered+" / "+patternBank.length+" patterns mastered";
 root.querySelectorAll("[data-pattern-open]").forEach(button=>button.addEventListener("click",()=>{
  const filter=$("#patternFilter");if(filter)filter.value=button.dataset.patternOpen;
  const search=$("#searchInput");if(search)search.value="";
  showView("problems");renderProblems();window.scrollTo({top:0,left:0,behavior:"auto"});
 }));
}
function populatePatternFilter(){
 const select=$("#patternFilter");if(!select||!patternBank.length)return;
 const selected=select.value;
 select.innerHTML='<option value="all">All patterns</option>'+patternBank.map(pattern=>'<option value="'+escapeHtml(pattern.id)+'">'+escapeHtml(pattern.name)+'</option>').join("");
 if(patternBank.some(pattern=>pattern.id===selected))select.value=selected;
}
async function openQuestion(id,options={}){
 const nextQuestion=questions.find(q=>q.id===id);
 if(!nextQuestion)return;
 latestSubmissionSnapshot=null;
 $("#submissionDetailTab")?.classList.add("hidden");
 $("#submissionDetailPanel")?.classList.add("hidden");
 $("#descriptionPanel")?.classList.remove("hidden");
 activeStudyPanel=null;
 if(!options.fromHistory){
  const activeView=document.querySelector(".view:not(.hidden)")?.id?.replace(/View$/,"")||"problems";
  const fromView=options.fromView||activeView;
  const previousScrollY=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
  const previousHash=fromView==="studyplan"?"#study-plan":fromView==="submissions"?"#problem/"+(current?.id||id)+"/submissions":"#"+fromView;
  history.replaceState({apxRoute:fromView,scrollY:previousScrollY},"",previousHash);
  history.pushState({apxRoute:"workspace",questionId:id,fromProblems:fromView==="problems",fromView,scrollY:previousScrollY},"","#problem/"+id);
 }
 const revision=++openQuestionRevision;
 if(current&&editor){
  flushCurrentDraft();
  if(activeEditorModelKey)editorViewStates.set(activeEditorModelKey,editor.saveViewState());
 }
 editorQuestionLoading=true;
 if(editor)editor.updateOptions({readOnly:true});
 $("#languageSelect").disabled=true;
 $("#resetCode").disabled=true;
 $("#customInput").disabled=true;
 $("#sampleInputSelect").disabled=true;
 $("#clearCustomInput").disabled=true;
 current=nextQuestion;
 const backLabel=$("#backBtn .back-label");
 if(backLabel){
  const fromView=options.fromView||document.querySelector(".view:not(.hidden)")?.id?.replace(/View$/,"")||"problems";
  const labels={problems:"Problems",studyplan:"Study Plan",pyq:"PYQs",progress:"Progress",leaderboard:"Leaderboard",profile:"Profile"};
  backLabel.textContent=labels[fromView]||"Back";
  $("#backBtn").setAttribute("aria-label","Back to "+backLabel.textContent);
 }
 activeStudyPanel=null;
 $("#hintToggle")?.setAttribute("aria-pressed","false");
 $("#solutionToggle")?.setAttribute("aria-pressed","false");
 $("#hintToggle")?.classList.remove("active");
 $("#solutionToggle")?.classList.remove("active");
 $("#descriptionTab")?.classList.add("active");
 $("#descriptionTab")?.setAttribute("aria-selected","true");
 $("#hintToggle")?.setAttribute("aria-selected","false");
 $("#solutionToggle")?.setAttribute("aria-selected","false");
 $("#descriptionPanel")?.classList.remove("hidden");
 $("#studyPanel")?.classList.add("hidden");
 $("#studyPanel").innerHTML="";
 $("#problemTopic").textContent=current.topic.toUpperCase();
 $("#problemDifficulty").textContent=current.difficulty;
 $("#problemDifficulty").className="difficulty "+current.difficulty.toLowerCase();
 $("#problemNumber").textContent=String(displayQuestionNumber(id)).padStart(2,"0");
 $("#problemName").textContent=current.title;
 $("#description").innerHTML='<div class="problem-loading" role="status">Loading question details…</div>';
 $("#testRows").innerHTML='<div class="empty-state">Loading judge tests…</div>';
 setResultSummary("Loading question","Preparing the test workspace.","running");
 setResultConsole("");
 $("#runStatus").textContent="LOADING";
 $("#editorStatus").textContent="Loading question…";
 $("#runBtn").disabled=true;$("#submitBtn").disabled=true;$("#runCustomBtn").disabled=true;
 setOutputTab("testcase");
 showView("workspace");
 await Promise.all([problemBankReady,solutionBankReady,questionStarterTemplatesReady,patternBankReady]);
 if(revision!==openQuestionRevision||current?.id!==id)return;
 const spec=problemBank.find(q=>q.id===id);
 if(problemBankError||!spec){
  editorQuestionLoading=false;
  updateJudgeActionAvailability();
  $("#description").innerHTML='<div class="problem-load-error" role="alert"><b>Question details could not be loaded.</b><p>'+escapeHtml(problemBankError?.message||"Problem data is unavailable.")+'</p><button type="button" onclick="location.reload()">Reload page</button></div>';
  $("#testRows").innerHTML="";
  $("#runStatus").textContent="UNAVAILABLE";
  $("#editorStatus").textContent="Question data unavailable";
  return;
 }
 const isSqlQuestion=isSqlQuestionId(id);
 const languageSelect=$("#languageSelect");
 languageSelect.innerHTML=isSqlQuestion?'<option value="sql">SQL (SQLite 3)</option>':'<option value="java">Java</option><option value="python">Python 3</option><option value="c">C (GCC)</option>';
 if(!isSqlQuestion&&["java","python","c"].includes(editorLanguage))preferredDsaLanguage=editorLanguage;
 languageSelect.value=isSqlQuestion?"sql":preferredDsaLanguage;
 editorLanguage=languageSelect.value;
 $("#editorModeHint").textContent=isSqlQuestion?"Write one SQL query":"Write your solution";
 $("#formatCode").classList.toggle("hidden",isSqlQuestion);
 document.querySelectorAll('[data-sample-case="2"],[data-sample-case="3"],[data-sample-case="custom"]').forEach(button=>button.classList.toggle("hidden",isSqlQuestion));
 document.querySelector(".custom-testcase-toolbar label").textContent=isSqlQuestion?"Database setup for the sample":"Input (stdin)";
 document.querySelector(".custom-testcase-actions").classList.toggle("hidden",isSqlQuestion);
 $("#customInput").readOnly=isSqlQuestion;
 $("#clearCustomInput").disabled=isSqlQuestion;
 const sampleList=Array.isArray(spec.samples)?spec.samples:[];
 const sectionsHtml=(Array.isArray(spec.descriptionSections)?spec.descriptionSections:[]).map(section=>{
  const paragraphs=(Array.isArray(section.paragraphs)?section.paragraphs:[]).map(text=>'<p>'+escapeHtml(text)+'</p>').join("");
  const points=(Array.isArray(section.points)&&section.points.length?'<ul class="description-points">'+section.points.map(point=>'<li>'+escapeHtml(point)+'</li>').join("")+'</ul>':"");
  return '<section class="description-section"><h4>'+escapeHtml(section.heading||"Details")+'</h4>'+paragraphs+points+'</section>';
 }).join("");
 const constraintsHtml=Array.isArray(spec.constraints)?'<ul class="constraint-list">'+spec.constraints.map(item=>'<li>'+escapeHtml(item)+'</li>').join("")+'</ul>':"";
 const sqlSchemaHtml=isSqlQuestion&&spec.schema?'<section class="description-section sql-table-definitions"><h4>Database schema · tables and columns</h4><p class="sql-schema-intro">These tables are created automatically. Use only the table and column names shown here; do not create tables or insert rows in the editor.</p>'+[...spec.schema.matchAll(/CREATE\s+TABLE\s+(\w+)\s*\(([\s\S]*?)\);/gi)].map(match=>{const tableName=match[1];const columns=match[2].split(",").map(line=>line.trim()).filter(Boolean).map(line=>{const parts=line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s+([A-Za-z0-9_]+(?:\([^)]*\))?)/);return parts?{name:parts[1],type:parts[2]}:null}).filter(Boolean);return '<div class="sql-table-card"><b>Table: '+escapeHtml(tableName)+'</b><table class="sql-schema-table"><thead><tr><th>Column Name</th><th>Type</th></tr></thead><tbody>'+columns.map(column=>'<tr><td><code>'+escapeHtml(column.name)+'</code></td><td>'+escapeHtml(column.type)+'</td></tr>').join("")+'</tbody></table></div>'}).join("")+'</section>':"";
 const samplesHtml=sampleList.map((sample,i)=>'<article class="sample-card"><div class="sample-card-head"><b>Example '+(i+1)+'</b><span>'+(isSqlQuestion?"SQLite table example":"Sample testcase")+'</span></div><div class="sample-io '+(isSqlQuestion?"sql-sample-io":"")+'"><div><label>'+(isSqlQuestion?"Input data · table":"Input")+'</label>'+(isSqlQuestion?sqlTableMarkup(sample.input,"input"):'<pre>'+escapeHtml(sample.input)+'</pre>')+'</div><div><label>'+(isSqlQuestion?"Expected output · table":"Output")+'</label>'+(isSqlQuestion?sqlTableMarkup(sample.output,"output"):'<pre>'+escapeHtml(sample.output)+'</pre>')+'</div></div><p class="sample-explanation"><b>Explanation</b>'+escapeHtml(sample.explanation||"This output follows the rules described above.")+'</p></article>').join("");
 const inputFormatText=spec.inputFormat;
 const outputFormatText=spec.outputFormat;
 const learningItem=solutionBank.find(item=>item.id===id);
 const taskSteps=isSqlQuestion?["Check the table and column names in the database schema below.","Use the sample input tables to understand the available rows. The platform loads these rows automatically.","Write the SQL query that answers the task. Return only the requested columns and rows, in the required order."]:["Read the input in the order described below.","Apply the rule in the problem statement. Check the examples to understand tricky cases.","Print only the required answer in the exact output format. Do not print prompts or extra labels."];
 const taskGuideHtml='<section class="problem-guide" aria-label="How to solve this question"><div class="problem-guide-title"><span class="guide-step-icon">01</span><div><b>What do you need to do?</b><small>Read this before writing your solution</small></div></div><p class="problem-guide-summary">'+escapeHtml(spec.statement)+'</p><ol class="problem-guide-steps">'+taskSteps.map(step=>'<li>'+escapeHtml(step)+'</li>').join("")+'</ol></section>';
 const formatGuideHtml='<section class="problem-format-guide" aria-label="Input and output format"><div class="format-guide-heading"><b>Understand the input and output</b><span>Follow this format exactly</span></div><div class="statement-formats"><div class="format-card input-format-card"><span class="format-card-kicker">INPUT · '+(isSqlQuestion?"DATABASE":"STDIN")+'</span><b>What is given?</b><span>'+escapeHtml(inputFormatText)+'</span>'+(isSqlQuestion?'<small>Tables and sample rows are preloaded. Do not write CREATE TABLE or INSERT statements in the editor.</small>':'<small>Read values from standard input in the order shown. Follow the sample line breaks and spacing.</small>')+'</div><div class="format-card output-format-card"><span class="format-card-kicker">OUTPUT · '+(isSqlQuestion?"QUERY RESULT":"STDOUT")+'</span><b>What should you return?</b><span>'+escapeHtml(outputFormatText)+'</span><small>'+(isSqlQuestion?"Return the requested result columns and rows only.":"Print only the result; do not add labels or extra text.")+'</small></div></div></section>';
 $("#description").innerHTML=taskGuideHtml+'<section class="statement-block"><h3>Problem details</h3>'+sqlSchemaHtml+sectionsHtml+'</section><section class="samples-section"><div class="samples-heading"><div><h3>Input and expected output examples</h3><p>Compare the given input with the correct output. The explanation tells you why it matches.</p></div><span>'+(isSqlQuestion?"1 sample":"3 visible examples")+'</span></div><div class="sample-list">'+samplesHtml+'</div></section>'+formatGuideHtml+'<section class="description-section constraints-section"><h4>Limits and constraints</h4>'+constraintsHtml+'</section>'+questionLearningMarkup(spec,learningItem)+'<p class="problem-note">'+(isSqlQuestion?"This SQL problem has exactly one testcase. Run and Submit evaluate the sample in an isolated SQLite database.":"Run checks the 3 visible examples. Run Custom checks your own input. Submit checks all 10 test cases, including hidden cases.")+'</p>';
 $("#description").querySelectorAll("[data-open-pattern]").forEach(button=>button.addEventListener("click",()=>{const filter=$("#patternFilter");if(filter)filter.value=button.dataset.openPattern;showView("problems");renderProblems()}));
 $("#description").querySelectorAll("[data-similar-question]").forEach(button=>button.addEventListener("click",()=>openQuestion(Number(button.dataset.similarQuestion))));
 $("#description").querySelectorAll("[data-dry-run-step]").forEach(button=>button.addEventListener("click",()=>{
  $("#description").querySelectorAll("[data-dry-run-step]").forEach(step=>step.classList.toggle("active",step===button));
 }));
 renderTestRows();
 restoreCustomInputDraft();
 renderTestRows();
 $("#runStatus").textContent="IDLE";
 $("#editorStatus").textContent=current.topic==="Linked List"?"Ready · Write code between the marked lines":isSqlQuestion?"Ready · SQL query":"Ready";
 if(editor){
  restoreCurrentDraft();
  focusStarterCodeArea();
 }

 if(editor)editor.updateOptions({readOnly:false});
 editorQuestionLoading=false;
 $("#languageSelect").disabled=false;
 $("#resetCode").disabled=false;
 $("#customInput").disabled=false;
 $("#sampleInputSelect").disabled=false;
 $("#clearCustomInput").disabled=isSqlQuestion;
 updateJudgeActionAvailability();
 if(editor)setTimeout(()=>editor.layout(),80);
}


let sql50PlanOpened=false;
function renderSql50StudyPlan(){
 const root=$("#sql50PlanContent");if(!root)return;
 if(problemBankError){root.innerHTML='<div class="sql-plan-error" role="alert"><b>SQL 50 could not be loaded.</b><p>'+escapeHtml(problemBankError.message||"Question data unavailable.")+'</p><button id="retrySql50Plan" class="sql-plan-action">Reload plan</button></div>';$("#retrySql50Plan")?.addEventListener("click",()=>location.reload());return;}
 if(!problemBank.length){root.innerHTML='<div class="sql-plan-loading" role="status">Loading SQL 50…</div>';return;}
 const items=problemBank.filter(q=>isSqlQuestionId(q.id)).sort((a,b)=>a.id-b.id);
 if(items.length!==50){root.innerHTML='<div class="sql-plan-error" role="alert">Expected 50 SQL questions; loaded '+items.length+'. <button onclick="location.reload()">Reload</button></div>';return;}
 const done=items.filter(q=>sqlSolved.has(Number(q.id))).length,pct=Math.round(done/50*100);
 if(!sql50PlanOpened){
  root.innerHTML='<div class="sql-plan-breadcrumb"><span>STUDY PLAN</span><span>/</span><b>ALL PLANS</b></div><section class="sql-plan-library-hero"><span class="sql-plan-kicker"><span></span> AP X CODE · STUDY PLAN</span><h1>Study Plan</h1><p>Structured learning paths to build interview-ready problem-solving skills.</p></section><div class="sql-plan-library-heading"><h2>Ongoing</h2><span>1 study plan</span></div><button type="button" class="sql50-plan-tile" id="openSql50Plan"><span class="sql50-plan-art"><span>SQL</span><b>☁</b></span><span class="sql50-plan-tile-copy"><b>SQL 50</b><small>Beginner to Advanced · 50 guided questions</small><span class="sql50-plan-progress"><i style="width:'+pct+'%"></i></span><span class="sql50-plan-progress-meta">Total Progress <b>'+done+' / 50</b></span></span><span class="sql50-plan-open">→</span></button><div class="sql-plan-featured-heading">FEATURED</div><button type="button" class="sql50-featured-card" id="openSql50Featured"><span><b>SQL from Zero to Advanced</b><small>50 guided questions · Beginner to Advanced</small></span><span class="sql50-featured-art">☁<b>SQL</b></span><span class="sql50-featured-footer">50 questions · SQLite 3 <i>'+done+'/50 solved</i></span></button>';
  const open=()=>{sql50PlanOpened=true;renderSql50StudyPlan();window.scrollTo({top:0,left:0,behavior:"auto"});};
  $("#openSql50Plan")?.addEventListener("click",open);$("#openSql50Featured")?.addEventListener("click",open);return;
 }
 const groupsHtml=sqlLearningPath.map((stage,index)=>{
  const group=stage.questionIds.map(id=>items.find(q=>Number(q.id)===Number(id))).filter(Boolean),solvedCount=group.filter(q=>sqlSolved.has(Number(q.id))).length;
  const rows=group.map(q=>{const solvedQuestion=sqlSolved.has(Number(q.id));return '<button type="button" class="problem-row sql-study-problem-row" data-sql-question-id="'+q.id+'"><span class="problem-index">'+String(q.learningOrder).padStart(2,"0")+'</span><span class="problem-row-title"><b>'+escapeHtml(q.title)+'</b><small>Step '+String(q.learningOrder).padStart(2,"0")+' · '+escapeHtml(q.concept||q.topic)+'</small></span><span class="difficulty-badge '+String(q.difficulty).toLowerCase()+'">'+escapeHtml(q.difficulty)+'</span><span class="problem-status '+(solvedQuestion?"completed":"pending")+'">'+(solvedQuestion?"✓ Solved":"Solve →")+'</span></button>';}).join("");
  return '<details class="topic-card sql-study-topic" data-sql-topic="'+escapeHtml(stage.name)+'"'+(index===0?" open":"")+'><summary class="topic-head"><span class="topic-heading-copy"><span class="topic-title-line"><span class="topic-icon">'+(["▤","⇄","∑","⌘","↗","Aa"][index%6])+'</span><b class="topic-name">'+escapeHtml(stage.name)+'</b></span><small>'+escapeHtml(stage.level)+' · '+group.length+' questions</small></span><span class="topic-head-progress"><span class="topic-completion">'+solvedCount+' / '+group.length+' solved</span><span class="topic-progress"><i style="width:'+Math.round(solvedCount/group.length*100)+'%"></i></span></span><span class="topic-chevron">⌄</span></summary><div class="sql-learning-stage-description">'+escapeHtml(stage.description)+'</div><div class="topic-problems">'+rows+'</div></details>';
 }).join("");
 const guide=sqlQueryWritingGuide||{title:"How to write your first SQL query",intro:"Start with SELECT and FROM, then add filters and sorting.",clauseOrder:["SELECT columns","FROM table","WHERE condition","ORDER BY column","LIMIT number"],example:"SELECT name FROM Employees WHERE salary > 50000 ORDER BY salary DESC LIMIT 5;",explanation:[],reminders:[]};
 const guideHtml='<section class="sql-query-guide"><div class="sql-query-guide-heading"><span class="sql-plan-kicker">START HERE · ZERO EXPERIENCE NEEDED</span><h2>'+escapeHtml(guide.title)+'</h2><p>'+escapeHtml(guide.intro)+'</p></div><div class="sql-query-guide-grid"><div><span class="sql-guide-label">QUERY CLAUSE ORDER</span><ol>'+guide.clauseOrder.map(item=>'<li><code>'+escapeHtml(item)+'</code></li>').join("")+'</ol></div><div><span class="sql-guide-label">YOUR FIRST QUERY</span><pre><code>'+escapeHtml(guide.example)+'</code></pre></div></div><div class="sql-query-guide-explain">'+guide.explanation.map((item,i)=>'<p><b>'+String(i+1).padStart(2,"0")+'</b>'+escapeHtml(item)+'</p>').join("")+'</div><div class="sql-query-guide-reminders">'+guide.reminders.map(item=>'<span>✓ '+escapeHtml(item)+'</span>').join("")+'</div></section>';
 root.innerHTML='<div class="sql-plan-breadcrumb"><button type="button" id="backToStudyPlans" class="sql-plan-back-sections">← All study plans</button><span>/</span><b>SQL 50 · Learning Path</b></div><section class="sql-plan-banner sql-plan-open-banner"><div class="sql-plan-banner-copy"><span class="sql-plan-kicker"><span></span> AP X CODE · GUIDED SQL COURSE</span><h1>SQL from Zero to Advanced</h1><h2>Learn the query. Understand the result. Build confidence.</h2><p>Follow the recommended order. Every stage introduces a concept and then gives you real SQL interview problems to practise.</p><div class="sql-plan-tags"><span>SQLite 3</span><span>50 practice questions</span><span>6 learning stages</span></div></div><div class="sql-plan-banner-art"><div class="sql-plan-art-orbit orbit-one"></div><div class="sql-plan-art-orbit orbit-two"></div><div class="sql-plan-art-card"><span>SQL</span><b>SELECT</b><i>FROM tables</i><small>ORDER BY progress</small></div></div></section><div class="sql-plan-open-progress"><div><b>'+done+' / 50 solved</b><span>'+pct+'% complete</span></div><span class="sql-plan-progress-track"><i style="width:'+pct+'%"></i></span></div>'+guideHtml+'<div class="sql-plan-section-heading sql-plan-question-heading"><div><span class="eyebrow">RECOMMENDED LEARNING ORDER</span><h2>Follow these stages<span>.</span></h2><p>Start at Stage 1 and move forward. Each question shows the exact SQL concept it teaches.</p></div></div><div class="topic-list sql-study-topic-list">'+groupsHtml+'</div>';
 $("#backToStudyPlans")?.addEventListener("click",()=>{sql50PlanOpened=false;renderSql50StudyPlan();window.scrollTo({top:0,left:0,behavior:"auto"});});
 root.querySelectorAll("[data-sql-question-id]").forEach(button=>button.addEventListener("click",()=>openQuestion(Number(button.dataset.sqlQuestionId),{fromView:"studyplan"})));
}
function showView(view){
 if(view!=="workspace")openQuestionRevision++;
 document.body.classList.toggle("workspace-mode",view==="workspace");
 ["problems","workspace","leaderboard","progress","patterns","pyq","submissions","profile","studyplan"].forEach(v=>$("#"+v+"View").classList.toggle("hidden",v!==view));
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $("#pageTitle").textContent=view==="submissions"?"QUESTION SUBMISSIONS":view==="studyplan"?"STUDY PLAN":view.toUpperCase();
 if(view==="leaderboard")loadLeaderboard();
 if(view==="progress")renderProgress();
 if(view==="patterns")renderPatterns();
 if(view==="profile")renderProfileDashboard();
 if(view==="pyq")renderPyqHub();
 if(view==="studyplan")renderSql50StudyPlan();
 if(view==="submissions"){
  if(!submissionsQuestionId&&current)submissionsQuestionId=current.id;
  const question=questions.find(item=>item.id===Number(submissionsQuestionId));
  $("#submissionPageTitle").textContent=(question?.title||"Question")+" · Submissions";
  $("#submissionPageSubtitle").textContent="Only your attempts for this question are shown.";
  loadSubmissions(true);
 }
 if(editor&&view==="workspace")setTimeout(()=>editor.layout(),80);
 const activeView=$("#"+view+"View");
 if(activeView){
  activeView.classList.remove("apx-view-enter");
  void activeView.offsetWidth;
  activeView.classList.add("apx-view-enter");
  window.setTimeout(()=>activeView.classList.remove("apx-view-enter"),620);
 }
 if(typeof window.apxRefreshMotion==="function")window.apxRefreshMotion(view);
}
function openQuestionSubmissions(options={}){
 if(!current)return;
 submissionsQuestionId=current.id;
 if(!options.fromHistory){
  history.pushState({apxRoute:"submissions",questionId:current.id,fromQuestion:true},"","#problem/"+current.id+"/submissions");
 }
 showView("submissions");
 window.scrollTo({top:0,left:0,behavior:"auto"});
}
function returnToQuestion(){
 const state=history.state;
 if(state?.apxRoute==="submissions"&&state.fromQuestion){history.back();return}
 if(!current)returnToProblems();
 else{
  history.replaceState({apxRoute:"workspace",questionId:current.id,fromProblems:false},"","#problem/"+current.id);
  showView("workspace");
  window.scrollTo({top:0,left:0,behavior:"auto"});
 }
}
function returnToProblems(){
 const state=history.state;
 if(state?.apxRoute==="workspace"&&(state.fromProblems||state.fromView)){history.back();return}
 const scrollY=saveProblemListScroll();
 history.replaceState({apxRoute:"problems",scrollY},"","#problems");
 submissionsQuestionId=null;
 showView("problems");
 restoreProblemListScroll(scrollY);
}
function routeFromLocation(){
 const match=location.hash.match(/^#problem\/(\d+)(?:\/(submissions))?$/i);
 if(match){
  const questionId=Number(match[1]);
  if(!Number.isInteger(questionId)||questionId<1||questionId>91)return {view:"problems"};
  return {view:match[2]?"submissions":"workspace",questionId};
 }
 const profileMatch=location.hash.match(/^#profile\/([a-z0-9_]{3,20})$/i);
 if(profileMatch)return {view:"profile",username:profileMatch[1]};
 const view=location.hash.replace(/^#/,"");
 const routeViews={"leaderboard":"leaderboard","progress":"progress","patterns":"patterns","pyq":"pyq","profile":"profile","study-plan":"studyplan"};
 return {view:routeViews[view]||"problems"};
}
function handleAppPopState(event){
 const route=routeFromLocation();
 if(route.questionId){
  const routeHash=location.hash;
  const openRoute=()=>{
   if(location.hash!==routeHash)return;
   const openCurrent=()=>{
    if(location.hash!==routeHash)return;
    if(route.view==="submissions"){
     submissionsQuestionId=route.questionId;
     openQuestionSubmissions({fromHistory:true});
    }else{
     submissionsQuestionId=null;
     showView("workspace");
    }
   };
   if(current?.id===route.questionId&&document.body.classList.contains("workspace-mode"))openCurrent();
   else openQuestion(route.questionId,{fromHistory:true}).then(openCurrent);
  };
  if(questions.length)openRoute();
  else problemBankReady.then(openRoute);
  return;
 }
 submissionsQuestionId=null;
 showView(route.view);
 if(route.username)openPublicProfile(route.username);
 if(route.view==="problems")restoreProblemListScroll(event.state?.scrollY);
}
function initializeAppRoute(){
 const route=routeFromLocation();
 if(route.questionId){
  const routeHash=location.hash;
  const prior=history.state||{};
  history.replaceState({
   ...prior,
   apxRoute:route.view,
   questionId:route.questionId,
   fromProblems:prior.fromProblems===true,
   fromQuestion:prior.fromQuestion===true
  },"",location.href);
  problemBankReady.then(()=>{
   if(location.hash!==routeHash)return;
   openQuestion(route.questionId,{fromHistory:true}).then(()=>{
    if(location.hash!==routeHash)return;
    if(route.view==="submissions"){
     submissionsQuestionId=route.questionId;
     openQuestionSubmissions({fromHistory:true});
    }
   });
  });
  return;
 }
 history.replaceState({...(history.state||{}),apxRoute:route.view,scrollY:window.scrollY||0},"",location.href);
 if(route.view!=="problems")showView(route.view);
 if(route.username)openPublicProfile(route.username);
}
function renderProgress(){
 const solvedCount=solved.size+sqlSolved.size;
 const attempted=Object.values(attemptsByQuestion).filter(value=>Number(value)>0).length;
 const mastered=patternBank.filter(pattern=>getPatternProgress(pattern).mastered).length;
 const daySet=new Set(attemptDays);
 const today=new Date(),windowStart=new Date(today);windowStart.setDate(windowStart.getDate()-29);
 const activeDays30=attemptDays.filter(day=>new Date(day+"T00:00:00")>=windowStart).length;
 const consistencyScore=Math.round(activeDays30/30*100);
 let streakCursor=new Date(today),streak=0;
 if(!daySet.has(localDateKey(streakCursor)))streakCursor.setDate(streakCursor.getDate()-1);
 while(daySet.has(localDateKey(streakCursor))&&streak<365){streak++;streakCursor.setDate(streakCursor.getDate()-1)}
 const overview=$("#progressOverview");
 if(overview)overview.innerHTML='<div class="progress-overview-card"><span>PROBLEMS SOLVED</span><b>'+solvedCount+' <small>/ 91</small></b></div><div class="progress-overview-card"><span>QUESTIONS ATTEMPTED</span><b>'+attempted+'</b></div><div class="progress-overview-card"><span>PATTERNS MASTERED</span><b>'+mastered+' <small>/ '+patternBank.length+'</small></b></div><div class="progress-overview-card"><span>CONSISTENCY · LAST 30 DAYS</span><b>'+consistencyScore+'% <small>· '+streak+' day streak</small></b></div>';
 const empty=$("#progressEmptyState");
 if(empty){
  empty.classList.toggle("hidden",solvedCount>0||attempted>0);
  empty.innerHTML='<span class="learning-eyebrow">START WITH ONE GOOD PROBLEM</span><h2>Your progress starts here</h2><p>Choose a problem, make an attempt, and build mastery one pattern at a time. Your accepted solutions and learning history will appear here.</p><button type="button" id="progressStartSolving" class="study-tool-btn primary">Start solving</button>';
  $("#progressStartSolving")?.addEventListener("click",()=>{showView("problems");const next=questions.find(question=>!isQuestionSolved(question));if(next)openQuestion(next.id)});
 }
 const patternRoot=$("#progressPatterns");
 if(patternRoot){
  const weakest=patternBank.map(pattern=>({pattern,progress:getPatternProgress(pattern)})).filter(item=>!item.progress.mastered).sort((a,b)=>a.progress.percent-b.progress.percent).slice(0,3);
  const recommendations=weakest.flatMap(({pattern})=>pattern.questionIds).map(id=>problemBank.find(problem=>problem.id===id)).filter(problem=>problem&&!isQuestionSolved(problem)).filter((problem,index,array)=>array.findIndex(item=>item.id===problem.id)===index).slice(0,3);
  patternRoot.innerHTML='<div class="progress-pattern-heading"><div><span class="learning-eyebrow">PATTERN MASTERY</span><h2>Where to focus next</h2></div><button type="button" id="progressExplorePatterns">Explore all patterns →</button></div>'+(weakest.length?weakest.map(({pattern,progress})=>'<article class="progress-pattern-row"><div><b>'+escapeHtml(pattern.name)+'</b><small>'+progress.done+' / '+progress.total+' problems accepted</small></div><span>'+progress.percent+'%</span><div class="pattern-progress-track"><i style="width:'+progress.percent+'%"></i></div></article>').join(""):'<p class="progress-all-mastered">All available learning patterns are mastered. Continue practising to retain them.</p>')+'<div class="progress-recommendations"><span class="learning-eyebrow">DAILY FOCUS</span><h3>Today’s 3-problem focus</h3>'+(recommendations.length?recommendations.map((problem,index)=>'<button type="button" data-recommend-question="'+problem.id+'"><span>'+(index+1)+'</span><b>'+escapeHtml(problem.title)+'</b><small>'+escapeHtml(problem.difficulty)+'</small></button>').join(""):'<p>No remaining questions in the current focus set. Explore another pattern.</p>')+'</div>';
  $("#progressExplorePatterns")?.addEventListener("click",()=>showView("patterns"));
  patternRoot.querySelectorAll("[data-recommend-question]").forEach(button=>button.addEventListener("click",()=>openQuestion(Number(button.dataset.recommendQuestion))));
 }
 const icons=["▦","Aa","↻","▤","↗","▱","⇄","⌕","⛓","∑","DP","▤","⛓","∑","▦","↗","{}","Aa"];
 $("#progressTopics").innerHTML=groups.map(([name],index)=>{
  const all=questions.filter(q=>q.topic===name),done=all.filter(isQuestionSolved).length,percent=all.length?Math.round(done/all.length*100):0;
  return '<article class="topic-progress-card"><div class="topic-progress-card-head"><span class="topic-progress-icon">'+icons[index]+'</span><div><b>'+escapeHtml(name)+'</b><small>'+all.length+' questions</small></div><strong>'+done+'/'+all.length+'</strong></div><div class="topic-progress-track"><i style="width:'+percent+'%"></i></div><span class="topic-progress-caption">'+percent+'% complete</span></article>';
 }).join("");
}
function renderProfileDashboard(){
 const root=$("#profileDashboard");if(!root)return;
 if(!session){root.innerHTML='<div class="page-hero"><div class="eyebrow">YOUR CODING IDENTITY</div><h1>Your profile<span>.</span></h1><p>Sign in with Google to track your accepted solutions, activity and streaks.</p></div><div class="profile-empty-card"><div class="profile-empty-icon">P</div><h2>Sign in to view your dashboard</h2><p>Your private submissions and practice statistics will appear here.</p><button type="button" class="google-btn" id="profileSignIn">Continue with Google</button></div>';$("#profileSignIn")?.addEventListener("click",()=>modal("authModal",true));return}
 if(!profileDashboardSnapshot){
  if(profileSyncing){root.innerHTML='<div class="profile-empty-card"><h2>Loading your profile…</h2><p>Syncing verified solves, submissions and activity.</p></div>';return}
  root.innerHTML='<div class="profile-empty-card"><h2>Profile statistics unavailable</h2><p>Your account is signed in, but the dashboard could not sync. Retry to load your private progress.</p><button type="button" class="google-btn" id="retryProfileDashboard">Retry</button></div>';
  $("#retryProfileDashboard")?.addEventListener("click",()=>updateUser(session,++authRevision));return;
 }
 const d=profileDashboardSnapshot,solvedCount=solved.size,totalQuestions=Number(d.totalQuestions)||41,total=Number(d.totalSubmissions)||0,accepted=Number(d.acceptedAttempts)||0,rate=total?Math.round(accepted/total*100):0,current=Number(d.currentStreakDays)||0,best=Number(d.bestStreakDays)||0,rank=Number(d.leaderboard?.rank)||0,name=profileDisplayName||session.displayName||session.email||"Coder",avatar=profileAvatarUrl||session.photoURL||"",days=Array.isArray(d.activity)?d.activity:[],active=Number(d.activeDays)||days.filter(x=>Number(x.count)>0).length,activityTotal=days.reduce((n,x)=>n+(Number(x.count)||0),0);
 const sqlSolvedCount=Math.max(0,Math.min(50,Number(d.sqlSolvedCount)||0)),sqlBadgeUnlocked=d.hasSql50Badge===true;
 const sqlBadgeCard='<a class="profile-medal '+(sqlBadgeUnlocked?"unlocked":"locked")+' royal" href="#study-plan" data-open-study-plan title="SQL 50 — '+(sqlBadgeUnlocked?"Unlocked":"Locked")+'"><div class="profile-medal-ribbons"><i></i><i></i></div><div class="profile-medal-face"><span>🗄️</span>'+(sqlBadgeUnlocked?'<b>✓</b>':'<em>🔒</em>')+'</div><strong>SQL 50</strong><small>'+sqlSolvedCount+' / 50 accepted · Open plan</small></a>';
 const activityByDate=new Map(days.map(day=>[String(day.date),Number(day.count)||0]));
 const todayUtc=new Date();todayUtc.setUTCHours(0,0,0,0);
 const heatStart=new Date(todayUtc);heatStart.setUTCDate(heatStart.getUTCDate()-364-heatStart.getUTCDay());
 const heatDays=Array.from({length:365+todayUtc.getUTCDay()},(_,index)=>{const date=new Date(heatStart);date.setUTCDate(heatStart.getUTCDate()+index);const key=date.toISOString().slice(0,10);return {date,key,count:activityByDate.get(key)||0}});
 const monthLabels=heatDays.map((day,index)=>day.date.getUTCDate()===1?'<span style="grid-column:'+(Math.floor(index/7)+1)+'">'+escapeHtml(day.date.toLocaleDateString(undefined,{month:"short",timeZone:"UTC"}))+'</span>':"").join("");
 const heat=heatDays.map(day=>{const count=day.count,level=count===0?0:count===1?1:count<=3?2:count<=6?3:4,label=day.date.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});return '<span class="profile-heat-cell level-'+level+'" title="'+escapeHtml(label+": "+count+" submissions")+'" aria-label="'+escapeHtml(label+": "+count+" submissions")+'" role="img"></span>'}).join("");
 const difficultyStats=["Easy","Medium","Hard"].map(level=>{const all=questions.filter(q=>q.id<=41&&String(q.difficulty||"").toLowerCase()===level.toLowerCase()),done=all.filter(q=>solved.has(q.id)).length;return {level,done,total:all.length}});
 const topics=groups.map(([topic])=>{const items=questions.filter(q=>q.topic===topic),done=items.filter(isQuestionSolved).length,percent=items.length?Math.round(done/items.length*100):0;return '<div class="profile-topic-row"><div class="profile-topic-copy"><b>'+escapeHtml(topic)+'</b><span>'+done+' / '+items.length+'</span></div><div class="profile-topic-track"><i style="width:'+percent+'%"></i></div></div>'}).join("");
 const recent=Array.isArray(d.recentSubmissions)?d.recentSubmissions:[],recentHtml=recent.length?recent.map(item=>{const q=questions.find(x=>x.id===Number(item.questionId)),verdict=String(item.verdict||"Submitted"),ok=verdict==="Accepted",date=new Date(item.createdAt),dateText=Number.isNaN(date.getTime())?"Date unavailable":date.toLocaleString(),lang=({java:"Java",python:"Python 3",c:"C"}[item.language]||item.language||"—");return '<button type="button" class="profile-recent-row" data-profile-question="'+Number(item.questionId)+'"><span class="profile-recent-q">Q'+String(item.questionId).padStart(2,"0")+'</span><span class="profile-recent-main"><b>'+escapeHtml(q?.title||("Question "+item.questionId))+'</b><small>'+escapeHtml(lang)+' · '+escapeHtml(dateText)+' · '+Number(item.passedTests||0)+'/'+Number(item.totalTests||10)+' tests</small></span><span class="profile-verdict '+(ok?"accepted":"failed")+'">'+escapeHtml(verdict)+'</span></button>'}).join(""):'<div class="profile-no-recent">No submissions yet. Submit a solution to start building your history.</div>';
 root.innerHTML='<div class="profile-page-head"><div><div class="eyebrow">YOUR CODING IDENTITY</div><h1>Profile<span>.</span></h1><p>Your practice dashboard and coding consistency.</p></div><div class="profile-page-actions"><button type="button" class="profile-continue-action" id="profileContinuePractice">Continue practice →</button><button type="button" class="profile-edit-action" id="profileEditAction">Edit profile</button></div></div>'+
 '<section class="profile-identity-card"><div class="profile-identity-avatar">'+(avatar?'<img src="'+escapeHtml(avatar)+'" alt="Profile photo">':escapeHtml(name.slice(0,1).toUpperCase()||"P"))+'</div><div class="profile-identity-copy"><h2>'+escapeHtml(name)+'</h2><p>'+escapeHtml(session.email||"Google account")+'</p><span class="profile-identity-tag">AP X CODE member</span></div><div class="profile-identity-rank"><small>LEADERBOARD</small><b>'+(rank?"#"+rank:"Unranked")+'</b><span>'+Math.max(0,Number(d.leaderboard?.score)||0).toLocaleString("en-IN")+' points</span></div></section>'+
 '<section class="profile-social-identity"><div class="profile-handle-line"><span>@'+escapeHtml(d.username||"set_username")+'</span><button type="button" class="profile-copy-link" id="profileCopyLink">Copy profile link</button></div><p>'+escapeHtml(d.bio||"Add a short bio to introduce yourself to the AP X CODE community.")+'</p><div class="profile-social-meta">'+(d.location?'<span>⌖ '+escapeHtml(d.location)+'</span>':"")+(d.websiteUrl?'<a href="'+escapeHtml(d.websiteUrl)+'" target="_blank" rel="noopener noreferrer">Website ↗</a>':"")+(d.githubUrl?'<a href="'+escapeHtml(d.githubUrl)+'" target="_blank" rel="noopener noreferrer">GitHub ↗</a>':"")+(d.linkedinUrl?'<a href="'+escapeHtml(d.linkedinUrl)+'" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>':"")+'</div><div class="profile-connection-counts"><button type="button" id="profileFollowers"><b>'+Number(d.followersCount||0)+'</b><span>Followers</span></button><button type="button" id="profileFollowing"><b>'+Number(d.followingCount||0)+'</b><span>Following</span></button></div></section><section class="profile-section-card profile-find-people"><div class="profile-section-heading"><div><h2>Find developers</h2><p>Discover people in the AP X CODE community and follow their progress.</p></div></div><div class="profile-people-search"><input id="profilePeopleQuery" type="search" maxlength="24" placeholder="Search by name or username" aria-label="Search developers"><button type="button" id="profilePeopleSearch">Search</button></div><div id="profilePeopleResults" class="profile-people-results"><p class="profile-people-empty">Search for a developer to connect.</p></div></section>' +
 '<section class="profile-stat-grid"><article class="profile-stat-card"><small>PROBLEMS SOLVED</small><b>'+solvedCount+' <i>/ '+totalQuestions+'</i></b><span>Accepted questions</span></article><article class="profile-stat-card"><small>SQL 50 PROGRESS</small><b>'+sqlSolvedCount+' <i>/ 50</i></b><span>'+(sqlBadgeUnlocked?"SQL badge unlocked":"Accepted SQL problems")+'</span></article><article class="profile-stat-card"><small>SUBMISSIONS</small><b>'+total+'</b><span>Completed attempts</span></article><article class="profile-stat-card"><small>ACCEPTANCE RATE</small><b>'+rate+'%</b><span>'+accepted+' accepted attempts</span></article><article class="profile-stat-card"><small>CURRENT STREAK</small><b>'+current+' <i>days</i></b><span>Consecutive active days</span></article><article class="profile-stat-card"><small>BEST STREAK</small><b>'+best+' <i>days</i></b><span>Longest recorded streak</span></article></section>'+
 '<section class="profile-section-card profile-activity-card"><div class="profile-section-heading"><div><h2>Consistency</h2><p>'+activityTotal+' submissions in the last 365 days · '+active+' active days</p></div><span class="profile-activity-count">'+active+' days</span></div><div class="profile-heat-scroll"><div class="profile-month-labels">'+monthLabels+'</div><div class="profile-heatmap">'+heat+'</div></div><div class="profile-heat-legend"><span>Less</span><i class="level-0"></i><i class="level-1"></i><i class="level-2"></i><i class="level-3"></i><i class="level-4"></i><span>More</span></div><p class="profile-activity-note">Daily activity uses your local timezone. Each square represents one day.</p></section>'+
 '<section class="profile-section-card profile-achievements-card"><div class="profile-section-heading"><div><h2>Achievements</h2><p>Collect badges as you solve more problems</p></div><span class="profile-achievement-total">'+[{count:1},{count:5},{count:10},{count:25},{count:40}].filter(item=>solvedCount>=item.count).length+(sqlBadgeUnlocked?1:0)+' / 6 unlocked</span></div><div class="profile-achievement-grid">'+[{count:1,label:"First Blood",sub:"First accepted",icon:"⚡",tone:"gold"},{count:5,label:"Getting Started",sub:"5 solved",icon:"🚀",tone:"blue"},{count:10,label:"Problem Solver",sub:"10 solved",icon:"🧠",tone:"violet"},{count:25,label:"Code Warrior",sub:"25 solved",icon:"⚔️",tone:"cyan"},{count:40,label:"Algorithm Ace",sub:"40 solved",icon:"🏆",tone:"royal"}].map(item=>{const unlocked=solvedCount>=item.count;return '<div class="profile-medal '+(unlocked?"unlocked":"locked")+' '+item.tone+'" title="'+escapeHtml(item.label+" — "+item.sub+(unlocked?" · Unlocked":" · Locked"))+'"><div class="profile-medal-ribbons"><i></i><i></i></div><div class="profile-medal-face"><span>'+item.icon+'</span>'+(unlocked?'<b>✓</b>':'<em>🔒</em>')+'</div><strong>'+item.label+'</strong><small>'+item.sub+'</small></div>'}).join("")+sqlBadgeCard+'</div></section>'+
 '<section class="profile-section-card profile-difficulty-card"><div class="profile-section-heading"><div><h2>Difficulty breakdown</h2><p>Accepted questions by difficulty</p></div></div><div class="profile-difficulty-list">'+difficultyStats.map(item=>'<div class="profile-difficulty-row"><span class="difficulty '+item.level.toLowerCase()+'">'+item.level+'</span><b>'+item.done+' / '+item.total+'</b><div class="profile-difficulty-track"><i class="'+item.level.toLowerCase()+'" style="width:'+(item.total?Math.round(item.done/item.total*100):0)+'%"></i></div></div>').join("")+'</div></section>'+
  '<section class="profile-section-card profile-language-card"><div class="profile-section-heading"><div><h2>Languages</h2><p>Languages used in your saved submissions</p></div></div><div class="profile-language-list">'+(Array.isArray(d.languages)&&d.languages.length?d.languages.map(item=>'<div class="profile-language-row"><b>'+escapeHtml(({java:"Java",python:"Python 3",c:"C"}[item.language]||item.language))+'</b><span>'+Number(item.submissions||0)+' submissions</span></div>').join(""):'<p class="profile-people-empty">Your language statistics will appear after your first submission.</p>')+'</div></section>'+
 '<div class="profile-dashboard-columns"><section class="profile-section-card"><div class="profile-section-heading"><div><h2>Topics</h2><p>Accepted problems by topic</p></div></div><div class="profile-topic-list">'+topics+'</div></section><section class="profile-section-card profile-privacy-card"><div class="profile-section-heading"><div><h2>Leaderboard privacy</h2><p>Control whether your account appears in public rankings.</p></div></div><label class="profile-privacy-toggle"><input id="profileHideRanking" type="checkbox" '+(d.hideRanking?"checked":"")+'><span><b>Hide my ranking</b><small>Your profile and score will be hidden from the public leaderboard. Your private stats remain visible only to you.</small></span></label><button type="button" class="profile-save-privacy" id="saveProfilePrivacy">Save privacy setting</button><p id="profilePrivacyMessage" class="profile-privacy-message" role="status" aria-live="polite"></p><button type="button" class="profile-view-rankings" id="profileViewRankings">View rankings →</button></section></div>'+
 '<section class="profile-section-card profile-recent-card"><div class="profile-section-heading"><div><h2>Recent activity</h2><p>Latest '+recent.length+' of your saved attempts</p></div></div><div class="profile-activity-tabs"><button type="button" class="active" data-profile-activity="all">Submissions</button><button type="button" data-profile-activity="accepted">Recent AC</button></div><div id="profileRecentList" class="profile-recent-list">'+recentHtml+'</div></section>';
 $("#profileEditAction")?.addEventListener("click",openProfileEditor);
 root.querySelectorAll("[data-profile-activity]").forEach(button=>button.addEventListener("click",()=>{root.querySelectorAll("[data-profile-activity]").forEach(item=>item.classList.toggle("active",item===button));const acceptedOnly=button.dataset.profileActivity==="accepted",filtered=acceptedOnly?recent.filter(item=>item.verdict==="Accepted"):recent;const list=$("#profileRecentList");if(list)list.innerHTML=filtered.length?filtered.map(item=>{const q=questions.find(x=>x.id===Number(item.questionId)),date=new Date(item.createdAt),lang=({java:"Java",python:"Python 3",c:"C"}[item.language]||item.language||"—");return '<button type="button" class="profile-recent-row" data-profile-question="'+Number(item.questionId)+'"><span class="profile-recent-q">Q'+String(item.questionId).padStart(2,"0")+'</span><span class="profile-recent-main"><b>'+escapeHtml(q?.title||("Question "+item.questionId))+'</b><small>'+escapeHtml(lang)+' · '+escapeHtml(Number.isNaN(date.getTime())?"Date unavailable":date.toLocaleString())+'</small></span><span class="profile-verdict accepted">Accepted</span></button>'}).join(""):'<div class="profile-no-recent">'+(acceptedOnly?"No accepted submissions yet.":"No submissions yet.")+'</div>';list?.querySelectorAll("[data-profile-question]").forEach(item=>item.addEventListener("click",()=>openQuestion(Number(item.dataset.profileQuestion))))}));
 $("#profileCopyLink")?.addEventListener("click",()=>{const link=location.origin+"/#profile/"+encodeURIComponent(d.username||"");if(!d.username){$("#profileCopyLink").textContent="Set username first";return}navigator.clipboard?.writeText(link).then(()=>$("#profileCopyLink").textContent="Copied!").catch(()=>$("#profileCopyLink").textContent=link)});
 $("#profileFollowers")?.addEventListener("click",()=>openSocialList("followers"));
 $("#profileFollowing")?.addEventListener("click",()=>openSocialList("following"));
 $("#profilePeopleSearch")?.addEventListener("click",searchSocialProfiles);
 $("#profilePeopleQuery")?.addEventListener("keydown",event=>{if(event.key==="Enter")searchSocialProfiles()});
 $("#profileContinuePractice")?.addEventListener("click",()=>{history.pushState({apxRoute:"problems"},"","#problems");showView("problems")});
 $("#profileViewRankings")?.addEventListener("click",()=>{history.pushState({apxRoute:"leaderboard"},"","#leaderboard");showView("leaderboard")});
 $("#saveProfilePrivacy")?.addEventListener("click",saveProfilePrivacy);
 root.querySelectorAll("[data-profile-question]").forEach(button=>button.addEventListener("click",()=>openQuestion(Number(button.dataset.profileQuestion))));
}

async function socialApi(payload){
 if(!session)throw new Error("Sign in to use profile connections.");
 const token=await session.getIdToken();
 const response=await fetch(JUDGE_URL,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||"Could not load profile connections.");
 return data;
}
function socialProfileCard(profile){
 const name=String(profile.displayName||"Coder"),initial=escapeHtml(name.slice(0,1).toUpperCase()),avatar=profile.avatarUrl?'<img src="'+escapeHtml(profile.avatarUrl)+'" alt="">':initial;
 return '<article class="profile-person-card"><button type="button" class="profile-person-open" data-open-profile="'+escapeHtml(profile.username||"")+'"><span class="profile-person-avatar">'+avatar+'</span><span class="profile-person-copy"><b>'+escapeHtml(name)+'</b><small>@'+escapeHtml(profile.username||"")+' · '+Number(profile.followersCount||0)+' followers</small></span></button>'+(profile.isMe?'<span class="profile-you-tag">You</span>':'<button type="button" class="profile-follow-btn '+(profile.isFollowing?"following":"")+'" data-follow-user="'+escapeHtml(profile.username||"")+'" data-following="'+String(profile.isFollowing===true)+'">'+(profile.isFollowing?"Following":"Follow")+'</button>')+'</article>';
}
function renderSocialResults(container,profiles,emptyText){
 if(!container)return;
 container.innerHTML=profiles.length?profiles.map(socialProfileCard).join(""):'<p class="profile-people-empty">'+escapeHtml(emptyText)+'</p>';
 container.querySelectorAll("[data-open-profile]").forEach(button=>button.addEventListener("click",()=>openPublicProfile(button.dataset.openProfile)));
 container.querySelectorAll("[data-follow-user]").forEach(button=>button.addEventListener("click",()=>toggleSocialFollow(button.dataset.followUser,button.dataset.following!=="true",button)));
}
async function searchSocialProfiles(){
 const query=$("#profilePeopleQuery")?.value.trim()||"",container=$("#profilePeopleResults");
 if(query.length<2){container.innerHTML='<p class="profile-people-empty">Enter at least 2 characters.</p>';return}
 container.innerHTML='<p class="profile-people-empty">Searching…</p>';
 try{const data=await socialApi({action:"socialSearch",query});renderSocialResults(container,data.profiles||[],"No matching public profiles found.")}
 catch(error){container.innerHTML='<p class="profile-people-empty">'+escapeHtml(error.message)+'</p>'}
}
async function toggleSocialFollow(username,follow,button){
 if(!button||button.disabled)return;button.disabled=true;
 try{const data=await socialApi({action:"socialFollow",username,follow});button.textContent=data.following?"Following":"Follow";button.classList.toggle("following",data.following);button.dataset.following=String(data.following);const publicFollowers=$("#publicFollowersCount");if(publicFollowers)publicFollowers.textContent=String(data.followersCount||0);
  const delta=data.following?1:-1;profileDashboardSnapshot={...(profileDashboardSnapshot||{}),followingCount:Math.max(0,Number(profileDashboardSnapshot?.followingCount||0)+delta)};
  const count=$("#profileFollowing b");if(count)count.textContent=String(profileDashboardSnapshot.followingCount);
 }catch(error){button.textContent=error.message;setTimeout(()=>{button.textContent=follow?"Follow":"Following"},2200)}finally{button.disabled=false}
}
async function openSocialList(kind){
 const root=$("#profileDashboard");if(!root)return;
 let overlay=root.querySelector("#profileSocialOverlay");if(!overlay){overlay=document.createElement("div");overlay.id="profileSocialOverlay";overlay.className="profile-social-overlay";root.append(overlay)}
 overlay.innerHTML='<section class="profile-social-dialog"><div class="profile-social-dialog-head"><h2>'+ (kind==="followers"?"Followers":"Following")+'</h2><button type="button" id="closeSocialOverlay" aria-label="Close">×</button></div><div id="profileSocialList" class="profile-people-results"><p class="profile-people-empty">Loading…</p></div></section>';
 overlay.classList.add("open");overlay.querySelector("#closeSocialOverlay").onclick=()=>overlay.classList.remove("open");
 try{const data=await socialApi({action:"socialList",kind});renderSocialResults(overlay.querySelector("#profileSocialList"),data.profiles||[],"No connections yet. Search for developers to follow.")}
 catch(error){overlay.querySelector("#profileSocialList").innerHTML='<p class="profile-people-empty">'+escapeHtml(error.message)+'</p>'}
}
function renderPublicProfile(p){
 const root=$("#profileDashboard"),solvedIds=new Set((p.solvedQuestionIds||[]).map(Number)),publicSqlSolvedIds=new Set((p.sqlSolvedQuestionIds||[]).map(Number)),solvedQuestions=questions.filter(q=>solvedIds.has(q.id));
 const total=Number(p.submissionsCount)||0,accepted=Number(p.acceptedAttempts)||0,rate=total?Math.round(accepted/total*100):0;
 const activity=Array.isArray(p.activity)?p.activity:[],activityByDate=new Map(activity.map(day=>[String(day.date),Number(day.count)||0]));
 const today=new Date();today.setUTCHours(0,0,0,0);const start=new Date(today);start.setUTCDate(start.getUTCDate()-364-start.getUTCDay());
 const heatDays=Array.from({length:365+today.getUTCDay()},(_,index)=>{const date=new Date(start);date.setUTCDate(start.getUTCDate()+index);const key=date.toISOString().slice(0,10);return {date,count:activityByDate.get(key)||0}});
 const activeDates=[...activityByDate.entries()].filter(([,count])=>count>0).map(([key])=>key).sort();
 const streakAnchor=today.toISOString().slice(0,10),yesterday=new Date(today);yesterday.setUTCDate(yesterday.getUTCDate()-1);
 let currentStreak=0,streakCursor=activityByDate.has(streakAnchor)?new Date(today):yesterday;
 while(activityByDate.has(streakCursor.toISOString().slice(0,10))){currentStreak++;streakCursor.setUTCDate(streakCursor.getUTCDate()-1)}
 let bestStreak=0,runStreak=0,previousActive=null;
 for(const key of activeDates){const date=new Date(key+"T00:00:00.000Z");const gap=previousActive?(date-previousActive)/86400000:0;runStreak=previousActive&&gap===1?runStreak+1:1;bestStreak=Math.max(bestStreak,runStreak);previousActive=date}
 const monthLabels=heatDays.map((day,index)=>day.date.getUTCDate()===1?'<span style="grid-column:'+(Math.floor(index/7)+1)+'">'+escapeHtml(day.date.toLocaleDateString(undefined,{month:"short",timeZone:"UTC"}))+'</span>':"").join("");
 const heat=heatDays.map(day=>{const count=day.count,level=count===0?0:count===1?1:count<=3?2:count<=6?3:4,label=day.date.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});return '<span class="profile-heat-cell level-'+level+'" title="'+escapeHtml(label+": "+count+" submissions")+'" aria-label="'+escapeHtml(label+": "+count+" submissions")+'" role="img"></span>'}).join("");
 const topicHtml=groups.map(([name])=>{const all=questions.filter(q=>q.topic===name),done=all.filter(q=>isSqlQuestionId(q.id)?publicSqlSolvedIds.has(q.id):solvedIds.has(q.id)).length,percent=all.length?Math.round(done/all.length*100):0;return '<article class="profile-public-topic"><div><b>'+escapeHtml(name)+'</b><span>'+done+'/'+all.length+'</span></div><div class="topic-progress-track"><i style="width:'+percent+'%"></i></div></article>'}).join("");
 const difficulty=[["Easy",solvedQuestions.filter(q=>q.difficulty==="Easy").length,questions.filter(q=>q.id<=41&&q.difficulty==="Easy").length],["Medium",solvedQuestions.filter(q=>q.difficulty==="Medium").length,questions.filter(q=>q.id<=41&&q.difficulty==="Medium").length],["Hard",solvedQuestions.filter(q=>q.difficulty==="Hard"||q.difficulty==="Expert").length,questions.filter(q=>q.id<=41&&(q.difficulty==="Hard"||q.difficulty==="Expert")).length]];
 const difficultyHtml=difficulty.map(([name,done,count])=>'<div class="profile-public-difficulty '+String(name).toLowerCase()+'"><span>'+name+'</span><b>'+done+' <small>/ '+count+'</small></b></div>').join("");
 const languageCounts=p.languageCounts||{},languageNames={java:"Java",python:"Python 3",c:"C"};
 const languageHtml=Object.keys(languageNames).map(key=>'<div class="profile-language-row"><b>'+languageNames[key]+'</b><span>'+Number(languageCounts[key]||0)+' submissions</span></div>').join("");
 const medals=[{count:1,label:"First Blood",sub:"First accepted",icon:"⚡",tone:"gold"},{count:5,label:"Getting Started",sub:"5 solved",icon:"🚀",tone:"blue"},{count:10,label:"Problem Solver",sub:"10 solved",icon:"🧠",tone:"violet"},{count:25,label:"Code Warrior",sub:"25 solved",icon:"⚔️",tone:"cyan"},{count:40,label:"Algorithm Ace",sub:"40 solved",icon:"🏆",tone:"royal"}];
 const publicSqlSolvedCount=Math.max(0,Math.min(50,Number(p.sqlSolvedCount)||0)),publicSqlBadgeUnlocked=p.hasSql50Badge===true;
 const publicSqlBadge='<a class="profile-medal '+(publicSqlBadgeUnlocked?"unlocked":"locked")+' royal" href="#study-plan" data-open-study-plan title="SQL 50 — '+(publicSqlBadgeUnlocked?"Unlocked":"Locked")+'"><div class="profile-medal-ribbons"><i></i><i></i></div><div class="profile-medal-face"><span>🗄️</span>'+(publicSqlBadgeUnlocked?'<b>✓</b>':'<em>🔒</em>')+'</div><strong>SQL 50</strong><small>'+publicSqlSolvedCount+' / 50 accepted · Study plan</small></a>';
 const medalsHtml=medals.map(item=>{const unlocked=solvedIds.size>=item.count;return '<div class="profile-medal '+(unlocked?"unlocked":"locked")+' '+item.tone+'" title="'+escapeHtml(item.label+" — "+(unlocked?"Unlocked":"Locked"))+'"><div class="profile-medal-ribbons"><i></i><i></i></div><div class="profile-medal-face"><span>'+item.icon+'</span>'+(unlocked?'<b>✓</b>':'<em>🔒</em>')+'</div><strong>'+item.label+'</strong><small>'+item.sub+'</small></div>'}).join("")+publicSqlBadge;
 const recent=Array.isArray(p.recentSubmissions)?p.recentSubmissions:[];
 const recentHtml=rows=>rows.length?rows.map(item=>{const q=questions.find(x=>x.id===Number(item.questionId)),date=new Date(item.createdAt),lang=languageNames[item.language]||item.language||"—",acceptedVerdict=item.verdict==="Accepted";return '<article class="profile-recent-row"><span class="profile-recent-q">Q'+String(item.questionId).padStart(2,"0")+'</span><span class="profile-recent-main"><b>'+escapeHtml(q?.title||("Question "+item.questionId))+'</b><small>'+escapeHtml(lang)+' · '+escapeHtml(Number.isNaN(date.getTime())?"Date unavailable":date.toLocaleString())+'</small></span><span class="profile-verdict '+(acceptedVerdict?"accepted":"failed")+'">'+escapeHtml(item.verdict||"Submitted")+'</span></article>'}).join(""):'<div class="profile-no-recent">No public submissions yet.</div>';
 const initial=escapeHtml(String(p.displayName||"C").trim().slice(0,1).toUpperCase());
 const avatar=p.avatarUrl?'<img src="'+escapeHtml(p.avatarUrl)+'" alt="">':initial;
 const socialLinks=(p.websiteUrl?'<a href="'+escapeHtml(p.websiteUrl)+'" target="_blank" rel="noopener noreferrer">Website ↗</a>':"")+(p.githubUrl?'<a href="'+escapeHtml(p.githubUrl)+'" target="_blank" rel="noopener noreferrer">GitHub ↗</a>':"")+(p.linkedinUrl?'<a href="'+escapeHtml(p.linkedinUrl)+'" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>':"");
 return '<section class="profile-social-dialog profile-public-full"><div class="profile-social-dialog-head"><div><span class="eyebrow">AP X CODE · DEVELOPER PROFILE</span><h2>Public profile</h2></div><button type="button" id="closeSocialOverlay" aria-label="Close">×</button></div>'+
 '<section class="profile-public-identity"><span class="profile-person-avatar">'+avatar+'</span><div class="profile-public-name"><h1>'+escapeHtml(p.displayName||"Coder")+'</h1><small>@'+escapeHtml(p.username||"")+'</small><p>'+escapeHtml(p.bio||"No bio added yet.")+'</p><div class="profile-social-meta">'+socialLinks+'</div><small>'+escapeHtml(p.location||"")+'</small></div>'+(p.isMe?"":'<button type="button" id="publicFollowButton" class="profile-follow-btn '+(p.isFollowing?"following":"")+'" data-follow-user="'+escapeHtml(p.username)+'" data-following="'+String(p.isFollowing)+'">'+(p.isFollowing?"Following":"Follow")+'</button>')+'</section>'+
 '<div class="profile-public-stats"><span><b>'+solvedIds.size+' / '+(Number(p.totalQuestions)||41)+'</b>Problems solved</span><span><b>'+publicSqlSolvedCount+' / 50</b>SQL 50</span><span><b>'+total+'</b>Submissions</span><span><b>'+rate+'%</b>Acceptance rate</span><span><b>'+currentStreak+' days</b>Current streak</span><span><b>'+bestStreak+' days</b>Best streak</span><span><b id="publicFollowersCount">'+(Number(p.followersCount)||0)+'</b>Followers</span><span><b>'+(Number(p.followingCount)||0)+'</b>Following</span></div>'+
 '<section class="profile-section-card"><div class="profile-section-heading"><div><h2>Consistency</h2><p>'+activity.reduce((n,x)=>n+(Number(x.count)||0),0)+' submissions in the last 365 days · '+activity.filter(x=>Number(x.count)>0).length+' active days</p></div></div><div class="profile-heat-scroll"><div class="profile-month-labels">'+monthLabels+'</div><div class="profile-heatmap">'+heat+'</div></div><div class="profile-heat-legend"><span>Less</span><i class="level-0"></i><i class="level-1"></i><i class="level-2"></i><i class="level-3"></i><i class="level-4"></i><span>More</span></div></section>'+
 '<section class="profile-section-card"><div class="profile-section-heading"><div><h2>Skills & progress</h2><p>Verified accepted problems by difficulty and topic</p></div></div><div class="profile-public-difficulty-grid">'+difficultyHtml+'</div><div class="profile-public-topic-grid">'+topicHtml+'</div></section>'+
 '<section class="profile-section-card"><div class="profile-section-heading"><div><h2>Languages</h2><p>Submission activity by language</p></div></div><div class="profile-language-list">'+languageHtml+'</div></section>'+
 '<section class="profile-section-card"><div class="profile-section-heading"><div><h2>Achievements</h2><p>Milestones unlocked through accepted solutions</p></div><span class="profile-achievement-total">'+medals.filter(item=>solvedIds.size>=item.count).length+(publicSqlBadgeUnlocked?1:0)+' / 6 unlocked</span></div><div class="profile-achievement-grid">'+medalsHtml+'</div></section>'+
 '<section class="profile-section-card"><div class="profile-section-heading"><div><h2>Recent activity</h2><p>Latest '+recent.length+' public submission records</p></div></div><div class="profile-activity-tabs"><button type="button" class="active" data-public-activity="all">Submissions</button><button type="button" data-public-activity="accepted">Recent AC</button></div><div id="publicRecentList" class="profile-recent-list">'+recentHtml(recent)+'</div></section>'+
 '<section class="profile-section-card"><div class="profile-section-heading"><div><h2>Solved problems</h2><p>'+solvedQuestions.length+' verified accepted questions</p></div></div><div class="profile-public-solved-list">'+(solvedQuestions.length?solvedQuestions.map(q=>'<span><b>✓</b>'+escapeHtml(q.title)+'</span>').join(""):'<p class="profile-no-recent">No accepted problems yet.</p>')+'</div></section></section>';
}
async function openPublicProfile(username){
 const root=$("#profileDashboard");if(!root||!username)return;
 let overlay=root.querySelector("#profileSocialOverlay");if(!overlay){overlay=document.createElement("div");overlay.id="profileSocialOverlay";overlay.className="profile-social-overlay";root.append(overlay)}
 overlay.innerHTML='<section class="profile-social-dialog"><div class="profile-social-dialog-head"><h2>Developer profile</h2><button type="button" id="closeSocialOverlay" aria-label="Close">×</button></div><p class="profile-people-empty">Loading public profile…</p></section>';
 overlay.classList.add("open");overlay.querySelector("#closeSocialOverlay").onclick=()=>overlay.classList.remove("open");
 try{
  const token=session?await session.getIdToken():null,response=await fetch(JUDGE_URL+"?publicProfile="+encodeURIComponent(username),{headers:token?{"Authorization":"Bearer "+token,"apikey":SUPABASE_KEY}:{"apikey":SUPABASE_KEY},signal:AbortSignal.timeout(20000)}),data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Profile not found.");
  const p=data.profile,publicRecent=Array.isArray(p.recentSubmissions)?p.recentSubmissions:[];
  overlay.querySelector(".profile-social-dialog")?.remove();
  overlay.insertAdjacentHTML("beforeend",renderPublicProfile(p));
  overlay.querySelector("#closeSocialOverlay").onclick=()=>overlay.classList.remove("open");
  overlay.querySelector("#publicFollowButton")?.addEventListener("click",event=>{if(!session){modal("authModal",true);return}toggleSocialFollow(username,!p.isFollowing,event.currentTarget)});
  overlay.querySelectorAll("[data-public-activity]").forEach(button=>button.addEventListener("click",()=>{overlay.querySelectorAll("[data-public-activity]").forEach(item=>item.classList.toggle("active",item===button));const acceptedOnly=button.dataset.publicActivity==="accepted",rows=acceptedOnly?publicRecent.filter(item=>item.verdict==="Accepted"):publicRecent,list=overlay.querySelector("#publicRecentList");if(list)list.innerHTML=rows.length?rows.map(item=>{const q=questions.find(x=>x.id===Number(item.questionId)),date=new Date(item.createdAt),lang=({java:"Java",python:"Python 3",c:"C"}[item.language]||item.language||"—"),ok=item.verdict==="Accepted";return '<article class="profile-recent-row"><span class="profile-recent-q">Q'+String(item.questionId).padStart(2,"0")+'</span><span class="profile-recent-main"><b>'+escapeHtml(q?.title||("Question "+item.questionId))+'</b><small>'+escapeHtml(lang)+' · '+escapeHtml(Number.isNaN(date.getTime())?"Date unavailable":date.toLocaleString())+'</small></span><span class="profile-verdict '+(ok?"accepted":"failed")+'">'+escapeHtml(item.verdict||"Submitted")+'</span></article>'}).join(""):'<div class="profile-no-recent">'+(acceptedOnly?"No accepted submissions yet.":"No public submissions yet.")+'</div>'}));
  overlay.querySelectorAll("[data-profile-question]").forEach(button=>button.addEventListener("click",()=>openQuestion(Number(button.dataset.profileQuestion))));
 }catch(error){overlay.querySelector(".profile-social-dialog").innerHTML='<div class="profile-social-dialog-head"><h2>Developer profile</h2><button type="button" id="closeSocialOverlay" aria-label="Close">×</button></div><p class="profile-people-empty">'+escapeHtml(error.message)+'</p>';overlay.querySelector("#closeSocialOverlay").onclick=()=>overlay.classList.remove("open")}
}
async function saveProfilePrivacy(){
 const button=$("#saveProfilePrivacy"),message=$("#profilePrivacyMessage"),input=$("#profileHideRanking");if(!session||!input||!button||!message)return;
 button.disabled=true;message.textContent="Saving privacy setting…";
 try{const token=await session.getIdToken(),response=await fetch(JUDGE_URL,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},body:JSON.stringify({action:"privacy",hideRanking:input.checked}),signal:AbortSignal.timeout(15000)}),data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"Could not save privacy setting.");profileDashboardSnapshot={...(profileDashboardSnapshot||{}),hideRanking:data.hideRanking===true};message.textContent=data.hideRanking?"Your ranking is now hidden.":"Your ranking is visible on the leaderboard.";loadLeaderboard()}catch(error){message.textContent=error?.message||"Could not save privacy setting."}finally{button.disabled=false}
}
function languageInfo(){return {java:{language:"java",version:"15.0.2",file:"Main.java"},python:{language:"python",version:"3.10.0",file:"main.py"},c:{language:"c",version:"10.2.0",file:"main.c"},sql:{language:"sql",version:"3.45.0",file:"query.sql"}}[$("#languageSelect").value]}


function triggerSpideyCelebration(){
 const previous=$("#apxSpideyCelebration");
 if(previous)previous.remove();
 const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 if(reduceMotion)return;

 const overlay=document.createElement("div");
 overlay.id="apxSpideyCelebration";
 overlay.className="apx-spidey-overlay";
 overlay.setAttribute("aria-hidden","true");

 const sparks=document.createElement("div");
 sparks.className="apx-spidey-sparks";
 for(let i=0;i<18;i++){
  const spark=document.createElement("span");
  spark.className="apx-spidey-spark";
  spark.style.setProperty("--spark-angle",(i*20)+"deg");
  spark.style.setProperty("--spark-distance",(-26-(i%4)*13)+"px");
  spark.style.setProperty("--spark-delay",(i%6)*.035+"s");
  sparks.appendChild(spark);
 }

 const anchor=document.createElement("span");
 anchor.className="apx-spidey-anchor";
 const badge=document.createElement("div");
 badge.className="apx-spidey-badge";
 badge.innerHTML='<span class="apx-spidey-badge-mark">✦</span><span>PERFECT SUBMISSION</span><b>10 / 10</b>';

 // The tether, motion echoes and character all live on one rig.
 const rig=document.createElement("div");
 rig.className="apx-spidey-rig";
 const webGlow=document.createElement("span");
 webGlow.className="apx-spidey-web-glow";
 const web=document.createElement("span");
 web.className="apx-spidey-web";
 const image=document.createElement("img");
 image.className="apx-spidey-image";
 image.src="/assets/spider-hang.webp?v=verdict-effects-20261214-10";
 image.alt="";
 image.draggable=false;
 image.decoding="async";
 image.addEventListener("error",()=>{
  console.warn("Spider-Man celebration image could not be loaded.");
  overlay.remove();
 },{once:true});

 const trailA=image.cloneNode(false);
 trailA.className="apx-spidey-trail apx-spidey-trail-a";
 trailA.setAttribute("aria-hidden","true");
 trailA.alt="";
 const trailB=image.cloneNode(false);
 trailB.className="apx-spidey-trail apx-spidey-trail-b";
 trailB.setAttribute("aria-hidden","true");
 trailB.alt="";

 rig.append(webGlow,web,trailA,trailB,image);
 overlay.append(sparks,anchor,rig,badge);
 document.body.appendChild(overlay);
 requestAnimationFrame(()=>overlay.classList.add("is-ready"));

 const fireConfetti=(particleCount,origin,spread=72,startVelocity=36)=>{
  if(typeof window.confetti!=="function")return;
  window.confetti({
   particleCount,spread,startVelocity,gravity:.9,ticks:190,
   origin,colors:["#60a5fa","#22d3ee","#34d399","#f8fafc","#a78bfa","#fbbf24"],
   scalar:.92,zIndex:13001
  });
 };
 window.setTimeout(()=>fireConfetti(105,{x:.5,y:.68},78,42),420);
 window.setTimeout(()=>{
  fireConfetti(38,{x:.27,y:.5},58,30);
  fireConfetti(38,{x:.73,y:.5},58,30);
 },2450);
 window.setTimeout(()=>fireConfetti(72,{x:.5,y:.36},105,38),4380);

 window.setTimeout(()=>{
  if(!overlay.isConnected)return;
  overlay.classList.add("is-leaving");
  window.setTimeout(()=>overlay.remove(),520);
 },5850);
}

async function runCode(submit=false,customInput=null){
 if(!current)return;
 if(editorQuestionLoading){$("#editorStatus").textContent="Question is still loading. Try again in a moment.";return;}
 const requestQuestionId=current.id;
 const requestLanguage=editorLanguage;
 const requestEditorKey=activeEditorModelKey;
 if(problemBankError||!problemBank.some(problem=>problem.id===requestQuestionId)){
  setResultSummary("Question unavailable","Reload the page and retry.","failed");
  setResultConsole("Question details are unavailable.");
  $("#runStatus").textContent="QUESTION ERROR";
  setOutputTab("result");
  return;
 }
 if(!editor){setResultSummary("Editor unavailable","Refresh the page and try again.","failed");setResultConsole("The code editor has not loaded.");setOutputTab("result");return}
 if(judgeRequestActive){$("#editorStatus").textContent="A previous run is still finishing. Try again in a moment.";return}
 if(submit&&!session){modal("authModal",true);$("#authMessage").textContent="Sign in with Google before submitting.";return}
 const isSql=isSqlQuestionId(requestQuestionId);
 const customRun=!submit&&customInput!==null;
 const requiredCases=isSql?1:submit?10:3;
 if(isSql&&customRun){setResultSummary("Custom input unavailable","SQL problems use the single database sample shown above.","failed");setResultConsole("SQL questions have exactly one testcase and do not support custom stdin.");setOutputTab("result");return;}

 const requestCode=editor.getValue();
 if(submit){latestSubmissionSnapshot={questionId:requestQuestionId,code:requestCode,language:requestLanguage,state:"pending"};renderSubmissionDetail("pending",null,requestCode,requestLanguage,requestQuestionId);}
 setEditorDiagnostics("");
 if(typeof customInput==="string"&&customInput.length>10000){
  setResultSummary("Input too large","Keep custom input under 10,000 characters.","failed");
  setResultConsole("Custom input is too long. Keep it under 10,000 characters.");
  $("#runStatus").textContent="INPUT TOO LARGE";
  setOutputTab("result");
  return;
 }
 judgeRequestActive=true;
 const requestAbortController=new AbortController();
 activeJudgeAbortController=requestAbortController;
 const timeoutMs=submit?120000:60000;
 activeJudgeTimeoutId=window.setTimeout(()=>requestAbortController.abort("timeout"),timeoutMs);
 $("#cancelJudgeBtn")?.classList.remove("hidden");
 const runBtn=$("#runBtn"),submitBtn=$("#submitBtn"),customBtn=$("#runCustomBtn");
 runBtn.disabled=true;submitBtn.disabled=true;if(customBtn)customBtn.disabled=true;
 $("#runStatus").textContent=customRun?"RUNNING CUSTOM INPUT":isSql?(submit?"JUDGING 1 TEST":"RUNNING 1 SAMPLE"):submit?"JUDGING 10 TESTS":"RUNNING 3 SAMPLES";
 $("#editorStatus").textContent=customRun?"Running your custom input…":isSql?"Running the single SQL testcase…":submit?"Running visible and hidden tests…":"Running visible samples…";
 setResultSummary(customRun?"Running custom input":submit?"Submitting solution":"Running sample cases","Preparing the isolated runner and executing test cases…","running");
 const runningCases=isSql?1:3;
 $("#testRows").innerHTML=Array.from({length:runningCases},(_,index)=>'<article class="test-result-card running"><div class="test-result-card-head"><div class="test-case-label"><span class="test-case-number">'+(index+1)+'</span><b>Case '+(index+1)+'</b></div><span class="test-result-badge running">◌ Running</span></div><div class="test-result-pair"><div class="test-result-value"><label>Status</label><pre>Waiting for execution result…</pre></div></div></article>').join("")+(submit&&!isSql?'<div class="hidden-test-summary"><span>Hidden test cases</span><b>7 queued · details hidden</b></div>':"");
 setResultConsole("");
 setOutputTab("result");
 try{
  const lang=isSql?{language:"sql"}:languageInfo();
  const payload=isSql?{action:submit?"submit":"run",questionId:requestQuestionId,code:requestCode}:{action:submit?"submit":"run",questionId:requestQuestionId,language:lang.language,code:requestCode};
  if(customRun)payload.customInput=customInput;
  const judgeUrl=isSql?SQL_JUDGE_URL:JUDGE_URL;
  const judgeRequestOptions=async()=>({
   method:"POST",
   headers:{"Content-Type":"application/json","Authorization":submit?"Bearer "+await session.getIdToken():"Bearer "+SUPABASE_KEY,"apikey":SUPABASE_KEY},
   body:JSON.stringify(payload),
   signal:requestAbortController.signal
  });
  let response;
  try{
   response=await fetch(judgeUrl,await judgeRequestOptions());
  }catch(networkError){
   // Run is read-only and can safely retry once after a transient connection reset.
   // Submit is intentionally never retried to avoid duplicate saved submissions.
   if(submit||!(networkError instanceof TypeError))throw networkError;
   await new Promise(resolve=>setTimeout(resolve,650));
   response=await fetch(judgeUrl,await judgeRequestOptions());
  }

  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Judge service returned an unexpected response.");
  recordQuestionAttempt(requestQuestionId);
  if(!$("#progressView").classList.contains("hidden"))renderProgress();
  if(customRun){
   if(data.mode!=="custom-run"||!data.result||typeof data.result!=="object")throw new Error("Custom execution returned an incomplete result. Please retry.");
  }else if(!Array.isArray(data.results)||data.results.length!==requiredCases){
   throw new Error("Judge returned an incomplete test result. No verdict was recorded.");
  }
  if(submit&&data.accepted){
   if(isSql){
    sqlSolved.add(requestQuestionId);
    profileDashboardSnapshot={...(profileDashboardSnapshot||{}),sqlSolvedQuestionIds:[...sqlSolved],sqlSolvedCount:Number(data.sqlSolvedCount)||sqlSolved.size,hasSql50Badge:data.hasSql50Badge===true};
   }else{
    solved.add(requestQuestionId);
    refreshLeaderboardSnapshot();
   }
   updateStats();renderProblems();
   if(isSql&&!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
   if(isSql&&!$("#studyplanView").classList.contains("hidden"))renderSql50StudyPlan();
  }else if(submit&&!isSql){refreshLeaderboardSnapshot();}

  const sameQuestion=current?.id===requestQuestionId&&activeEditorModelKey===requestEditorKey;
  if(!sameQuestion)return;
  if(!customRun&&Array.isArray(data.results)){
   const allTestsPassed=submit
    ?data.accepted===true&&Number(data.passed)===requiredCases&&data.results.every(item=>item.passed===true)
    :Number(data.passed)===requiredCases&&data.results.every(item=>item.passed===true);

   /* Accepted submissions are shown inline in the submission detail panel. */
  }
  const sourceChanged=editorLanguage!==requestLanguage||editor.getValue()!==requestCode;
  const sourceNote=sourceChanged?"NOTE: These results are for the code snapshot sent when you clicked Run. Your editor has changed since then.\n\n":"";
  if(customRun){
   const result=data.result;
   setEditorDiagnostics([result.compile_output,result.stderr].filter(Boolean).join("\n"));
   const blocks=["CUSTOM INPUT · EXECUTION FINISHED","Status: "+String(result.status||"Finished"),"Output:\\n"+(result.actual||"(no standard output)")];
   if(result.compile_output)blocks.push("Compiler:\\n"+result.compile_output);
   if(result.stderr)blocks.push("Runtime error:\\n"+result.stderr);
   $("#testRows").innerHTML="";
   setResultSummary("Custom input finished",String(result.status||"Execution completed"),"neutral");
   setResultConsole(sourceNote+blocks.join("\\n\\n"));
   $("#runStatus").textContent=String(result.status||"EXECUTED").toUpperCase();
   $("#editorStatus").textContent="Custom input execution finished";
  }else if(!submit){
   const diagnosticText=data.results.flatMap(item=>[item.compile_output,item.stderr].filter(Boolean)).join("\n");
   setEditorDiagnostics(diagnosticText);
   renderTestRows(data,"run");
   const diagnostics=data.results.flatMap(item=>[item.compile_output,item.stderr].filter(Boolean)).join("\\n\\n");
   setResultConsole(sourceNote+diagnostics);
   $("#runStatus").textContent=data.passed+"/"+requiredCases+(isSql?" SQL SAMPLE PASSED":" SAMPLES PASSED");
   $("#editorStatus").textContent=data.passed===requiredCases?"All sample cases passed":"One or more samples failed";
  }else{
   const diagnosticText=data.results.filter(item=>!item.hidden).flatMap(item=>[item.compile_output,item.stderr].filter(Boolean)).join("\n");
   setEditorDiagnostics(diagnosticText);
   renderTestRows(data,"submit");
   latestSubmissionSnapshot={questionId:requestQuestionId,code:requestCode,language:requestLanguage,state:data.accepted?"accepted":"failed",result:data};
   renderSubmissionDetail(data.accepted?"accepted":"failed",data,requestCode,requestLanguage,requestQuestionId);
   closeSubmissionSuccess();
   const diagnostics=data.results.filter(item=>!item.hidden).flatMap(item=>[item.compile_output,item.stderr].filter(Boolean)).join("\\n\\n");
   setResultConsole(sourceNote+diagnostics);
   $("#runStatus").textContent=data.accepted?"ACCEPTED":data.passed+"/"+requiredCases+" PASSED";
   $("#editorStatus").textContent=data.accepted?(isSql?"SQL testcase accepted":"All 10 test cases passed"):"Some test cases failed";
  }
 }catch(error){
  const wasCancelled=requestAbortController.signal.aborted&&requestAbortController.signal.reason!=="timeout";
  const wasTimedOut=requestAbortController.signal.aborted&&requestAbortController.signal.reason==="timeout";
  const message=wasCancelled?"Execution request cancelled. No verdict was recorded.":wasTimedOut?"The judge took too long to respond. No verdict was recorded; please retry.":error?.name==="TimeoutError"?"The judge took too long to respond. No verdict was recorded; please retry.":error instanceof TypeError?"The judge service could not be reached after an automatic retry. No verdict was recorded. Refresh the page or check your connection and retry.":(error?.message||"Judge service is unavailable.");
  if(current?.id===requestQuestionId&&activeEditorModelKey===requestEditorKey){
   if(submit){const failedResult={passed:0,total:isSql?1:10,verdict:"Execution Error",results:[]};latestSubmissionSnapshot={questionId:requestQuestionId,code:requestCode,language:requestLanguage,state:"failed",result:failedResult};renderSubmissionDetail("failed",failedResult,requestCode,requestLanguage,requestQuestionId);}
   setResultSummary("Execution error","The judge could not complete this run.","failed");
   setResultConsole(message);
   $("#runStatus").textContent="ERROR";
   $("#editorStatus").textContent="Judge unavailable";
   setOutputTab("result");
  }
 }finally{
  if(activeJudgeTimeoutId!==null){window.clearTimeout(activeJudgeTimeoutId);activeJudgeTimeoutId=null;}
  if(activeJudgeAbortController===requestAbortController)activeJudgeAbortController=null;
  judgeRequestActive=false;
  updateJudgeActionAvailability();
 }
}


let problemBank=[];
let sqlLearningPath=[];
let sqlQueryWritingGuide=null;
let patternBank=[];
const patternBankReady=fetch("/data/patterns.json",{cache:"no-cache"})
 .then(response=>{if(!response.ok)throw new Error("Pattern catalogue request failed ("+response.status+").");return response.json()})
 .then(data=>{if(!Array.isArray(data.patterns)||!data.patterns.length||data.patterns.some(pattern=>!pattern.id||!pattern.name||!Array.isArray(pattern.questionIds)))throw new Error("Pattern catalogue is incomplete.");patternBank=data.patterns;return patternBank})
 .catch(error=>{console.error("Pattern catalogue failed to load:",error);return []});
const problemBankReady=fetch("/data/problems.json",{cache:"no-cache"})
 .then(response=>{if(!response.ok)throw new Error("Problem bank request failed ("+response.status+").");return response.json()})
 .then(data=>{if(!Array.isArray(data.problems)||data.problems.length!==91||data.problems.some(problem=>!Array.isArray(problem.samples)||problem.samples.length!==(problem.id>=42?1:3)||!Array.isArray(problem.patterns)||!problem.patterns.length))throw new Error("Problem bank must contain 91 questions and pattern tags for every question.");problemBank=data.problems;sqlLearningPath=Array.isArray(data.sqlLearningPath)?data.sqlLearningPath:[];sqlQueryWritingGuide=data.sqlQueryWritingGuide||null;questions=problemBank.map(problem=>({id:problem.id,topic:problem.topic,title:problem.title,difficulty:problem.difficulty,patterns:problem.patterns}));rebuildQuestionDisplayNumbers();if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();return problemBank})
 .catch(error=>{problemBankError=error;console.error("Problem bank failed to load:",error);return []});
let solutionBank=[];
let solutionBankError=null;
let activeStudyPanel=null;
const solutionBankReady=fetch("/data/solutions.json",{cache:"no-cache"})
 .then(response=>{if(!response.ok)throw new Error("Solution bank request failed ("+response.status+").");return response.json()})
 .then(async data=>{
  await problemBankReady;
  if(problemBankError||problemBank.length!==91)throw new Error("Problem bank must load before solution-title verification.");
  if(!Array.isArray(data.solutions)||data.solutions.length!==91||data.solutions.some((item,index)=>item.id!==index+1||item.title!==problemBank[index]?.title||!item.hint||!item.approach||!item.complexity||(index<41?!["java","python","c"].every(language=>typeof item.solutions?.[language]==="string"&&item.solutions[language].trim()):typeof item.solutions?.sql!=="string"||!item.solutions.sql.trim())))throw new Error("Question titles, hints or SQL/reference solutions do not match the problem bank.");
  solutionBank=data.solutions;return solutionBank;
 })
 .catch(error=>{solutionBankError=error;console.error("Solution bank failed to load:",error);return []});
const SUPABASE_URL="https://nzxmpzswpffceptefyjz.supabase.co";const IS_CLOUDFLARE_PAGES=/(^|\.)ap-x-code\.pages\.dev$/.test(location.hostname);const SQL_JUDGE_URL=IS_CLOUDFLARE_PAGES?location.origin+"/api/sql-judge":SUPABASE_URL+"/functions/v1/sql-judge";const JUDGE_URL=IS_CLOUDFLARE_PAGES?location.origin+"/api/judge":SUPABASE_URL+"/functions/v1/judge";const SUPABASE_KEY="sb_publishable_31weF0i_wYSRfVnw__UPBg_R1P9VYzv";
const FIREBASE_CONFIG={apiKey:"AIzaSyDIOwpWHr5CLICxaYmEbql_Cj8BeY5U4KE",authDomain:"ap-x-code.firebaseapp.com",projectId:"ap-x-code",storageBucket:"ap-x-code.firebasestorage.app",messagingSenderId:"235116501709",appId:"1:235116501709:web:06a5e0f077acd8ffc0e784"};
async function configureSupabase(){
 try{
  if(!window.firebase||!window.supabase)throw new Error("Authentication or database SDK failed to load.");
  if(!firebase.apps.length)firebase.initializeApp(FIREBASE_CONFIG);
  firebaseAuth=firebase.auth();
  client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  firebaseAuth.onAuthStateChanged(user=>{session=user;updateUser(user,++authRevision)},error=>{
   console.error("Firebase auth state error:",error);
   $("#userMini").querySelector("small").textContent="Sign-in state unavailable. Refresh to retry.";
  });
  loadLeaderboard();
 }catch(error){
  console.error("Platform initialization failed:",error);
  $("#userMini").querySelector("small").textContent="Authentication unavailable. Check your connection and refresh.";
  $("#leaderRows").innerHTML='<div class="empty-state">Leaderboard service could not initialize.</div>';
 }
}
function applyUserIdentity(user,nameOverride){
 const name=String(nameOverride||user?.displayName||user?.email||"Guest mode").trim();
 $("#userMini").querySelector("b").textContent=name;
 const avatar=$("#userMini .avatar");
 const photo=profileAvatarUrl||user?.photoURL||"";
 avatar.replaceChildren();
 if(photo){
  const image=document.createElement("img");
  image.src=photo;image.alt="Profile photo";
  avatar.appendChild(image);
 }else{
  avatar.textContent=name.slice(0,1).toUpperCase()||"G";
 }
}
function showProfilePreview(photoUrl){
 const image=$("#profilePreview"),fallback=$("#profilePreviewFallback");
 if(photoUrl){
  image.src=photoUrl;image.hidden=false;fallback.hidden=true;
 }else{
  image.removeAttribute("src");image.hidden=true;fallback.hidden=false;
  fallback.textContent=($("#profileName").value.trim()||"G").slice(0,1).toUpperCase();
 }
}
function fileToDataUrl(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(new Error("Could not read the selected image."));
  reader.onerror=()=>reject(new Error("Could not read the selected image."));
  reader.readAsDataURL(file);
 });
}
async function prepareProfileAvatar(file){
 if(!file||!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Choose a JPG, PNG or WebP image.");
 if(file.size>8*1024*1024)throw new Error("Choose an image smaller than 8 MB.");
 const source=await fileToDataUrl(file);
 const image=new Image();image.src=source;
 if(typeof image.decode==="function")await image.decode();
 else await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error("This image could not be opened."))});
 if(!image.naturalWidth||!image.naturalHeight||Math.max(image.naturalWidth,image.naturalHeight)>8000)throw new Error("The image dimensions are not supported.");
 const side=Math.min(image.naturalWidth,image.naturalHeight);
 const left=Math.floor((image.naturalWidth-side)/2),top=Math.floor((image.naturalHeight-side)/2);
 const canvas=document.createElement("canvas");canvas.width=320;canvas.height=320;
 const context=canvas.getContext("2d");
 if(!context)throw new Error("Image editing is unavailable in this browser.");
 context.drawImage(image,left,top,side,side,0,0,320,320);
 for(const quality of [.86,.78,.70,.62]){
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
  if(blob&&blob.size<=90*1024)return fileToDataUrl(blob);
 }
 throw new Error("This image could not be compressed below 90 KB. Try a simpler image.");
}
async function updateUser(user,revision){
 profileDashboardSnapshot=null;
 setProfileSyncing(Boolean(user));
 if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
 applyActivityStreak(0);
 profileDisplayName=user?.displayName||"";
 profileAvatarUrl="";
 applyUserIdentity(user,profileDisplayName);
  $("#userMini").querySelector("small").textContent=user?"Syncing progress…":"Sign in to sync progress";
 $("#loginBtn").textContent=user?"Sign out":"Sign in ↗";
 applyLeaderboardSnapshot(null);
 solved=readStoredSolved(user?.uid);sqlSolved=new Set();attemptsByQuestion=user?readAttemptStore(user.uid):readAttemptStore(null);attemptDays=user?readAttemptDays(user.uid):readAttemptDays(null);if(user)mergeGuestAttempts(user.uid);updateStats();renderProblems();
 $("#guestModeBanner")?.classList.toggle("hidden",Boolean(user));
 if(!user){
  profileDashboardSnapshot=null;
  if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
  if(!$("#submissionsView").classList.contains("hidden")){
   $("#submissionRows").innerHTML='<div class="empty-state">Sign in with Google to view your saved submissions.</div>';
   $("#submissionSummary").textContent="Your submission history is private to your account.";
   $("#loadMoreSubmissions").classList.add("hidden");
  }
  setProfileSyncing(false);
  loadLeaderboard();
  return;
 }
 try{
  const token=await user.getIdToken();
  const response=await fetch(userSnapshotUrl(),{headers:{"Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},signal:AbortSignal.timeout(15000)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Progress sync failed.");
  if(revision!==authRevision||session?.uid!==user.uid)return;
  solved=new Set(Array.isArray(data.solved)?data.solved.map(Number).filter(id=>Number.isInteger(id)&&id>=1&&id<=41):[]);
  sqlSolved=new Set(Array.isArray(data.sqlSolvedQuestionIds)?data.sqlSolvedQuestionIds.map(Number).filter(isSqlQuestionId):[]);
  profileDashboardSnapshot=data;
  applyLeaderboardSnapshot(data.leaderboard);
  if(typeof data.displayName==="string"&&data.displayName.trim())profileDisplayName=data.displayName.trim();
  profileAvatarUrl=typeof data.avatarUrl==="string"?data.avatarUrl:"";
  applyActivityStreak(data.currentStreakDays);
  setProfileSyncing(false);
  if(!$("#profileModal").classList.contains("hidden"))openProfileEditor();
  applyUserIdentity(user,profileDisplayName);
  updateStats();renderProblems();
  if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
  $("#userMini").querySelector("small").textContent="Signed in with Google · progress synced";
  loadLeaderboard();
  if(!$("#submissionsView").classList.contains("hidden"))loadSubmissions(true);
 }catch(error){
  if(revision!==authRevision||session?.uid!==user.uid)return;
  console.error("Progress sync failed:",error);
  profileDashboardSnapshot=null;
  setProfileSyncing(false);
  if(!$("#profileModal").classList.contains("hidden")){$("#profileSkeleton")?.classList.add("hidden");$("#profileEditorContent")?.classList.remove("hidden");$("#profileMessage").textContent="Profile details could not sync. Retry loading before saving.";$("#saveProfile").disabled=true;}
  if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
  applyActivityStreak(0);
  applyLeaderboardSnapshot(null);
  loadLeaderboard();
  $("#userMini").querySelector("small").textContent="Signed in · profile/progress sync unavailable";
 }
}
function rankSuffix(rank){
 const value=Number(rank);
 const mod100=value%100;
 if(mod100>=11&&mod100<=13)return "th";
 return value%10===1?"st":value%10===2?"nd":value%10===3?"rd":"th";
}
function rankBadgeMarkup(rank){
 const value=Number(rank);
 if(!Number.isInteger(value)||value<1)return '<span class="rank-badge rank-unranked" aria-label="Unranked"><b>—</b></span>';
 const tier=value===1?"gold":value===2?"silver":value===3?"bronze":"standard";
 const cup=value<=3?'<span class="rank-cup" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 3h10v3h4v2a5 5 0 0 1-5 5h-1v3h3v2H6v-2h3v-3H8a5 5 0 0 1-5-5V6h4V3Zm10 5V5H7v3a5 5 0 0 0 10 0ZM5 8H4a3 3 0 0 0 2.5 2.96A6.9 6.9 0 0 1 5 8Zm15 0h-1a6.9 6.9 0 0 1-1.5 2.96A3 3 0 0 0 20 8Z"/></svg></span>':"";
 return '<span class="rank-badge rank-'+tier+'" aria-label="Rank '+value+'">'+cup+'<b>'+value+'</b></span>';
}
function applyLeaderboardSnapshot(snapshot){
 const rank=Number(snapshot?.rank),score=Number(snapshot?.score),solvedCount=Number(snapshot?.solvedCount);
 leaderboardUserRank=Number.isInteger(rank)&&rank>0?rank:null;
 leaderboardUserScore=Number.isFinite(score)&&score>=0?score:0;
 leaderboardUserSolved=Number.isFinite(solvedCount)&&solvedCount>=0?solvedCount:0;
 renderHomeRank();
}
function renderHomeRank(){
 const medal=$("#homeRankMedal"),title=$("#homeRankTitle"),score=$("#homeRankScore"),hint=$("#homeRankHint");
 if(!medal||!title||!score||!hint)return;
 medal.innerHTML=rankBadgeMarkup(leaderboardUserRank);
 if(!session){
  title.textContent="Sign in to join";
  score.textContent="Your score will appear here";
  hint.textContent="Compete with other AP X CODE learners.";
 }else if(!leaderboardUserRank){
  title.textContent="Not ranked yet";
  score.textContent=leaderboardUserScore.toLocaleString("en-IN")+" points";
  hint.textContent="Solve and accept a question to enter the leaderboard.";
 }else{
  title.textContent=leaderboardUserRank+rankSuffix(leaderboardUserRank)+" place";
  score.textContent=leaderboardUserScore.toLocaleString("en-IN")+" points";
  hint.textContent=leaderboardUserRank===1?"You're leading the leaderboard.":leaderboardUserRank<=3?"You're on the podium. Keep going.":"Earn 100 points for each new accepted question.";
 }
}
async function refreshLeaderboardSnapshot(){
 if(!session)return;
 const requestedUser=session.uid,revision=authRevision;
 try{
  const token=await session.getIdToken();
  const response=await fetch(userSnapshotUrl(),{
   headers:{"Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},
   signal:AbortSignal.timeout(15000)
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Could not refresh leaderboard rank.");
  if(revision!==authRevision||session?.uid!==requestedUser)return;
  profileDashboardSnapshot=data;
  applyLeaderboardSnapshot(data.leaderboard);
  applyActivityStreak(data.currentStreakDays);
  if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
  loadLeaderboard();
 }catch(error){console.warn("Leaderboard rank refresh failed:",error)}
}
function renderLeaderboardRow(user,rank){
 const isCurrent=Boolean(user.isCurrent);
 const score=Math.max(0,Number(user.score)||0);
 const displayName=String(user.displayName||"Coder");
 return '<div class="leader-row '+(Number(rank)<=3?"leader-row-podium":"")+(isCurrent?" leader-row-current":"")+'"><span class="leader-rank-cell">'+rankBadgeMarkup(rank)+'</span><div class="leader-coder"><b>'+escapeHtml(displayName)+'</b>'+(isCurrent?'<span class="leader-you-pill">YOU</span>':"")+'</div><strong class="leader-score">'+score.toLocaleString("en-IN")+' <small>PTS</small></strong></div>';
}
async function loadLeaderboard(){
 const container=$("#leaderRows");
 if(!container)return;
 const requestRevision=++leaderboardLoadRevision;
 container.innerHTML=leaderboardSkeletonMarkup(6);
 try{
  const token=session?await session.getIdToken():SUPABASE_KEY;
  const response=await fetch(JUDGE_URL,{
   method:"POST",
   headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},
   body:JSON.stringify({action:"leaderboard"}),
   signal:AbortSignal.timeout(20000)
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Leaderboard temporarily unavailable.");
  if(requestRevision!==leaderboardLoadRevision)return;
  const rows=Array.isArray(data.rows)?data.rows:[];
  const ownPosition=data.ownPosition&&typeof data.ownPosition==="object"?data.ownPosition:null;
  if(session)applyLeaderboardSnapshot(data.currentUser||null);
  else applyLeaderboardSnapshot(null);
  if(!rows.length&&!ownPosition){
   container.innerHTML='<div class="leaderboard-empty-state"><span class="leaderboard-empty-icon">♜</span><span class="learning-eyebrow">LEADERBOARD OPEN</span><h2>Be the first to appear here</h2><p>Accepted solutions earn points. Solve your first problem and start building your public coding record.</p><div class="leaderboard-empty-actions"><button type="button" id="leaderboardStart" class="study-tool-btn primary">Start solving</button>'+(!session?'<button type="button" id="leaderboardSignIn" class="study-tool-btn">Sign in with Google</button>':"")+'</div></div>';
   $("#leaderboardStart")?.addEventListener("click",()=>{showView("problems");const next=questions.find(question=>!isQuestionSolved(question));if(next)openQuestion(next.id)});
   $("#leaderboardSignIn")?.addEventListener("click",()=>modal("authModal",true));
   return;
  }
  const topRows=rows.map(user=>renderLeaderboardRow(user,user.rank)).join("");
  container.innerHTML=topRows+(ownPosition?'<div class="leader-current-section">YOUR CURRENT POSITION</div>'+renderLeaderboardRow(ownPosition,ownPosition.rank):"");
 }catch(error){
  if(requestRevision!==leaderboardLoadRevision)return;
  console.error("Leaderboard load failed:",error);
  container.innerHTML='<div class="empty-state">Leaderboard temporarily unavailable. Retry from this page.</div>';
 }
}
async function loadSubmissions(reset=true){
 const rows=$("#submissionRows"),summary=$("#submissionSummary"),more=$("#loadMoreSubmissions"),refresh=$("#refreshSubmissions");
 const requestedQuestionId=Number(submissionsQuestionId);
 if(!rows||submissionsLoading)return;
 if(!Number.isInteger(requestedQuestionId)||requestedQuestionId<1||requestedQuestionId>34){
  rows.innerHTML='<div class="empty-state">Open a question first to view its submissions.</div>';
  summary.textContent="No question selected.";
  more.classList.add("hidden");
  return;
 }
 const question=questions.find(item=>item.id===requestedQuestionId);
 if(!session){
  rows.innerHTML='<div class="empty-state">Sign in with Google to see your attempts for this question.</div>';
  summary.textContent="Submissions for "+(question?.title||"this question");
  more.classList.add("hidden");
  return;
 }
 const requestedUser=session.uid,revision=authRevision;
 if(reset){submissionsOffset=0;submissionsHasMore=false;rows.innerHTML='<div class="empty-state">Loading submissions for this question…</div>';}
 submissionsLoading=true;
 more.disabled=true;if(refresh)refresh.disabled=true;
 try{
  const token=await session.getIdToken();
  const response=await fetch(JUDGE_URL,{
   method:"POST",
   headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},
   body:JSON.stringify({action:"history",questionId:requestedQuestionId,offset:submissionsOffset,limit:25}),
   signal:AbortSignal.timeout(20000)
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Could not load this question's submissions.");
  if(revision!==authRevision||session?.uid!==requestedUser||submissionsQuestionId!==requestedQuestionId)return;
  const records=(Array.isArray(data.submissions)?data.submissions:[]).filter(record=>Number(record.question_id)===requestedQuestionId);
  if(reset)rows.innerHTML="";
  if(records.length){
   const cards=records.map(record=>{
    const date=new Date(record.created_at);
    const dateLabel=Number.isNaN(date.getTime())?"Date unavailable":date.toLocaleString();
    const verdict=String(record.verdict||"Submitted");
    const accepted=verdict==="Accepted";
    const passed=Number(record.passed_tests)||0;
    const total=Number(record.total_tests)||10;
    const code=typeof record.source_code==="string"?record.source_code:"";
    return '<article class="submission-card"><div class="submission-card-top"><div class="submission-question"><span class="submission-number">Q'+String(requestedQuestionId).padStart(2,"0")+'</span><div><b>'+escapeHtml(question?.title||("Question "+requestedQuestionId))+'</b><small>'+escapeHtml(dateLabel)+'</small></div></div><span class="submission-verdict '+(accepted?"accepted":"not-accepted")+'">'+escapeHtml(verdict)+'</span></div><div class="submission-meta"><span>'+escapeHtml(({java:"Java",python:"Python 3",c:"C (GCC)"}[record.language]||record.language))+'</span><span>'+passed+'/'+total+' tests passed</span><span>Submission #'+escapeHtml(record.id)+'</span></div><details class="submission-code"><summary>View submitted code</summary><pre><code>'+escapeHtml(code)+'</code></pre></details></article>';
   }).join("");
   rows.insertAdjacentHTML("beforeend",cards);
   submissionsOffset+=records.length;
  }else if(reset){
   rows.innerHTML='<div class="empty-state"><b>No submissions for this question yet</b><p>Your attempts for '+escapeHtml(question?.title||"this question")+' will appear here after you press Submit.</p></div>';
  }
  submissionsHasMore=Boolean(data.hasMore);
  more.classList.toggle("hidden",!submissionsHasMore);
  summary.textContent=submissionsOffset
   ?"Showing "+submissionsOffset+" submission"+(submissionsOffset===1?"":"s")+" for "+(question?.title||"this question")
   :"No submissions saved for this question yet.";
 }catch(error){
  if(revision!==authRevision||session?.uid!==requestedUser||submissionsQuestionId!==requestedQuestionId)return;
  console.error("Question submission history load failed:",error);
  if(reset)rows.innerHTML='<div class="empty-state"><b>Could not load submissions</b><p>'+escapeHtml(error?.message||"Please try again.")+'</p><button type="button" id="retrySubmissions">Retry</button></div>';
  summary.textContent="Question history is temporarily unavailable.";
  const retry=$("#retrySubmissions");if(retry)retry.onclick=()=>loadSubmissions(true);
 }finally{
  submissionsLoading=false;
  more.disabled=false;if(refresh)refresh.disabled=false;
 }
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function modal(id,show){
 const element=$("#"+id);if(!element)return;
 element.classList.toggle("hidden",!show);
 if(id==="authModal"&&show){$("#authMessage").textContent="";$("#googleAuth").disabled=false}
}
function openProfileEditor(){
 if(!session){modal("authModal",true);$("#authMessage").textContent="Sign in with Google to edit your profile.";return}
 profileAvatarDraft=null;profileAvatarChanged=false;profileRemoveAvatar=false;
 $("#profileEmail").value=session.email||"";
 $("#profileName").value=profileDisplayName||session.displayName||"";
 $("#profileUsername").value=profileDashboardSnapshot?.username||"";
 $("#profileBio").value=profileDashboardSnapshot?.bio||"";
 $("#profileLocation").value=profileDashboardSnapshot?.location||"";
 $("#profileWebsite").value=profileDashboardSnapshot?.websiteUrl||"";
 $("#profileGithub").value=profileDashboardSnapshot?.githubUrl||"";
 $("#profileLinkedin").value=profileDashboardSnapshot?.linkedinUrl||"";
 $("#profileImageFile").value="";
 $("#profileMessage").textContent="";
 $("#saveProfile").disabled=false;
 showProfilePreview(profileAvatarUrl||session.photoURL||"");
 $("#profileSkeleton")?.classList.toggle("hidden",!profileSyncing);
 $("#profileEditorContent")?.classList.toggle("hidden",profileSyncing);
 $("#profileModal").classList.remove("hidden");
 if(profileSyncing){$("#profileMessage").textContent="Loading your saved profile details…";return}
 $("#profileName").focus();
}
async function handleProfileImage(){
 const input=$("#profileImageFile"),message=$("#profileMessage");
 const file=input.files?.[0];
 if(!file)return;
 message.textContent="Preparing image locally…";
 try{
  profileAvatarDraft=await prepareProfileAvatar(file);
  profileAvatarChanged=true;profileRemoveAvatar=false;
  showProfilePreview(profileAvatarDraft);
  message.textContent="Image ready. Save changes to apply it.";
 }catch(error){
  input.value="";
  message.textContent=error?.message||"Could not use this image.";
 }
}
function resetProfileImage(){
 profileAvatarDraft=null;profileAvatarChanged=true;profileRemoveAvatar=true;
 $("#profileImageFile").value="";
 showProfilePreview(session?.photoURL||"");
 $("#profileMessage").textContent="Google photo will be used after you save.";
}
async function saveProfile(){
 const button=$("#saveProfile"),message=$("#profileMessage");
 const displayName=$("#profileName").value.trim();
 const username=$("#profileUsername").value.trim().toLowerCase();
 const bio=$("#profileBio").value.trim(),locationValue=$("#profileLocation").value.trim();
 const websiteUrl=$("#profileWebsite").value.trim(),githubUrl=$("#profileGithub").value.trim(),linkedinUrl=$("#profileLinkedin").value.trim();
 if(!session){message.textContent="Your sign-in session has expired. Sign in again.";return}
 if(profileSyncing||!profileDashboardSnapshot){message.textContent="Profile details are still syncing. Wait for loading to finish, then save.";return}
 if(displayName.length<2||displayName.length>40){message.textContent="Enter a name between 2 and 40 characters.";$("#profileName").focus();return}
 if(!/^[a-z0-9_]{3,20}$/.test(username)){message.textContent="Username must be 3–20 characters: lowercase letters, numbers or underscore.";$("#profileUsername").focus();return}
 const validProfileUrl=value=>{if(!value)return true;try{const parsed=new URL(value);return parsed.protocol==="https:"&&Boolean(parsed.hostname)}catch{return false}};
 if(![websiteUrl,githubUrl,linkedinUrl].every(validProfileUrl)){message.textContent="Website and social links must be valid HTTPS URLs.";return}
 button.disabled=true;message.textContent="Saving profile…";
 try{
  const token=await session.getIdToken();
  const payload={action:"profile",displayName,username,bio,location:locationValue,websiteUrl,githubUrl,linkedinUrl};
  if(profileAvatarChanged){
   if(profileRemoveAvatar)payload.removeAvatar=true;
   else if(profileAvatarDraft)payload.avatarDataUrl=profileAvatarDraft;
  }
  const response=await fetch(JUDGE_URL,{
   method:"POST",
   headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"apikey":SUPABASE_KEY},
   body:JSON.stringify(payload),
   signal:AbortSignal.timeout(25000)
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Could not update your profile.");
  const savedName=String(data.displayName||displayName);
  try{
   if(firebaseAuth?.currentUser?.updateProfile)await firebaseAuth.currentUser.updateProfile({displayName:savedName});
  }catch(error){console.warn("Firebase display-name mirror could not be refreshed:",error)}
  profileDisplayName=savedName;
  profileAvatarUrl=typeof data.avatarUrl==="string"&&data.avatarUrl?data.avatarUrl:(profileRemoveAvatar?"":(session.photoURL||""));
  profileDashboardSnapshot={...(profileDashboardSnapshot||{}),displayName:savedName,avatarUrl:profileAvatarUrl};
  profileAvatarDraft=null;profileAvatarChanged=false;profileRemoveAvatar=false;
  profileDashboardSnapshot={...(profileDashboardSnapshot||{}),username:data.username,bio:data.bio||"",location:data.location||"",websiteUrl:data.websiteUrl||"",githubUrl:data.githubUrl||"",linkedinUrl:data.linkedinUrl||""};
  applyUserIdentity(session,savedName);
  if(!$("#profileView").classList.contains("hidden"))renderProfileDashboard();
  $("#userMini").querySelector("small").textContent="Profile updated · progress synced";
  showProfilePreview(profileAvatarUrl||session.photoURL||"");
  message.textContent="Profile updated successfully.";
  modal("profileModal",false);
  loadLeaderboard();
 }catch(error){
  message.textContent=error?.name==="TimeoutError"?"Request timed out. Check your connection and retry.":(error?.message||"Could not update your profile.");
 }finally{
  button.disabled=false;
 }
}
function showEditorError(message){
 const container=$("#editor");
 container.innerHTML='<div class="editor-load-error" role="alert"><b>Code editor could not load</b><span>'+escapeHtml(message)+'</span><button type="button" id="retryEditor">Retry editor</button></div>';
 $("#runBtn").disabled=true;$("#submitBtn").disabled=true;$("#runCustomBtn").disabled=true;
 const retry=$("#retryEditor");
 if(retry)retry.onclick=()=>{container.innerHTML="";initializeEditor()};
}
function initializeEditor(){
 if(typeof window.require!=="function"){showEditorError("The editor library did not load. Check your connection and retry.");return}
 window.require.config({paths:{vs:"https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs"}});
 window.require(["vs/editor/editor.main"],()=>{
  try{
   editorLanguage=$("#languageSelect").value;
   const initialModel=getQuestionEditorModel(0,editorLanguage);
   registerEditorFormatProviders();
   editor=window.monaco.editor.create($("#editor"),{
    model:initialModel,
    theme:"vs",
    automaticLayout:true,
    fontSize:editorFontSize,
    lineHeight:Math.round(editorFontSize*1.55),
    fontFamily:"JetBrains Mono",
    minimap:{enabled:false},
    scrollBeyondLastLine:false,
    roundedSelection:false,
    tabSize:4,
    wordWrap:"off",
    padding:{top:18,bottom:18},
    glyphMargin:false,
    renderLineHighlight:"line",
    cursorBlinking:"solid",
    cursorSmoothCaretAnimation:"off",
    smoothScrolling:false,
    cursorStyle:"line",
    cursorWidth:2,
    mouseWheelZoom:false,
    multiCursorModifier:"alt",
    selectionClipboard:false,
    readOnly:false,
    domReadOnly:false,
    stickyScroll:{enabled:false},
    overviewRulerLanes:0,
    scrollbar:{verticalScrollbarSize:10,horizontalScrollbarSize:10},
    quickSuggestions:false,
    suggestOnTriggerCharacters:false,
    acceptSuggestionOnEnter:"off",
    tabCompletion:"off",
    parameterHints:{enabled:false},
    autoClosingBrackets:"languageDefined",
    autoClosingQuotes:"languageDefined",
    autoClosingDelete:"always",
    autoClosingOvertype:"always",
    autoSurround:"languageDefined",
    autoIndent:"advanced",
    autoIndentOnPaste:true,
    insertSpaces:true,
    detectIndentation:false,
    trimAutoWhitespace:false,
    matchBrackets:"always",
    bracketPairColorization:{enabled:true},
    guides:{bracketPairs:true,indentation:true,highlightActiveIndentation:true},
    formatOnType:false,
    formatOnPaste:false,
    links:false,
    dragAndDrop:false
   });
   editor.addCommand(window.monaco.KeyMod.CtrlCmd|window.monaco.KeyCode.Enter,()=>runCode(false));
   editor.addCommand(window.monaco.KeyMod.CtrlCmd|window.monaco.KeyMod.Shift|window.monaco.KeyCode.Enter,()=>runCode(true));
   activeEditorModelKey=editorModelKey(0,editorLanguage);

   editor.onDidChangeModelContent(handleEditorContentChange);
   editor.onDidFocusEditorText(()=>{document.body.classList.add("code-editor-focused")});
   editor.onDidBlurEditorText(()=>{document.body.classList.remove("code-editor-focused");flushCurrentDraft()});
   document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flushCurrentDraft()});
   window.addEventListener("pagehide",flushCurrentDraft);
   if(current&&!editorQuestionLoading)restoreCurrentDraft();
   if(editorQuestionLoading)editor.updateOptions({readOnly:true});
   updateJudgeActionAvailability();
   updateEditorFontSizeControls();
   const initializedEditor=editor;
   requestAnimationFrame(()=>refreshEditorFontMetrics(initializedEditor));
   if(document.fonts?.load){
    document.fonts.load(editorFontSize+'px "JetBrains Mono"')
     .then(()=>refreshEditorFontMetrics(initializedEditor))
     .catch(error=>console.warn("Could not measure the editor font after loading:",error));
   }
   setTimeout(()=>editor?.layout(),80);
  }catch(error){console.error("Editor initialization failed:",error);showEditorError(error.message||"Editor initialization failed.")}
 },error=>{console.error("Monaco loader failed:",error);showEditorError("The editor service is unreachable. Check your connection and retry.")});
}
$("#searchInput").oninput=renderProblems;
$("#clearSearchBtn").onclick=()=>{$("#searchInput").value="";renderProblems();$("#searchInput").focus()};
$("#topicFilter").onchange=renderProblems;
$("#difficultyFilter")?.addEventListener("change",renderProblems);
$("#statusFilter").onchange=renderProblems;
$("#sortFilter")?.addEventListener("change",renderProblems);
$("#testcaseTab").onclick=()=>setOutputTab("testcase");
$("#testResultTab").onclick=()=>setOutputTab("result");
$("#sampleInputSelect").onchange=loadSelectedSampleInput;
$("#customInput").oninput=saveCustomInputDraft;
document.querySelectorAll("[data-sample-case]").forEach(button=>button.onclick=()=>selectSampleTab(button.dataset.sampleCase));
$("#clearCustomInput").onclick=()=>{$("#customInput").value="";saveCustomInputDraft();activateSampleTab("custom");$("#customInput").focus()};
$("#problemSubmissionsLink").onclick=()=>openQuestionSubmissions();
$("#backToQuestionBtn").onclick=returnToQuestion;
$("#descriptionTab").onclick=()=>{latestSubmissionSnapshot=null;$("#submissionDetailPanel")?.classList.add("hidden");$("#submissionDetailTab")?.classList.add("hidden");setStudyPanel(null)};
$("#submissionDetailTab").onclick=openSubmissionDetailTab;
$("#runCustomBtn").onclick=()=>runCode(false,$("#customInput").value);
$("#backBtn").onclick=returnToProblems;
document.querySelectorAll(".nav-item[data-view]").forEach(button=>button.onclick=()=>{
 const view=button.dataset.view;
 if(view==="problems"&&document.body.classList.contains("workspace-mode"))returnToProblems();
 else{history.pushState({apxRoute:view},"",view==="problems"?"#problems":"#"+view);showView(view)}
});

document.addEventListener("click",event=>{
 const planLink=event.target?.closest?.("[data-open-study-plan]");
 if(!planLink)return;
 event.preventDefault();
 history.pushState({apxRoute:"studyplan",scrollY:0},"","#study-plan");
 showView("studyplan");
 window.scrollTo({top:0,left:0,behavior:"auto"});
});
document.querySelectorAll("[data-close]").forEach(button=>button.onclick=()=>modal("authModal",false));
document.querySelectorAll("[data-profile-close]").forEach(button=>button.onclick=()=>$("#profileModal").classList.add("hidden"));
$("#profileModal").addEventListener("click",event=>{if(event.target===$("#profileModal"))$("#profileModal").classList.add("hidden")});
$("#loginBtn").onclick=async()=>{
 if(session){try{await firebaseAuth?.signOut()}catch(error){$("#authMessage").textContent=error.message||"Could not sign out."}return}
 if(!firebaseAuth){modal("authModal",true);$("#authMessage").textContent="Authentication service is unavailable. Refresh the page and retry.";return}
 modal("authModal",true);
};
$("#loginSmall").onclick=()=>modal("authModal",true);
$("#closeSuccessDialog").onclick=closeSubmissionSuccess;
$("#closeSuccessButton").onclick=closeSubmissionSuccess;
$("#submissionSuccessModal").addEventListener("click",event=>{if(event.target===$("#submissionSuccessModal"))closeSubmissionSuccess()});
$("#themeToggle").onclick=toggleTheme;
$("#workspaceThemeToggle").onclick=toggleTheme;
$("#refreshSubmissions").onclick=()=>loadSubmissions(true);
$("#loadMoreSubmissions").onclick=()=>loadSubmissions(false);
$("#profileImageFile").onchange=handleProfileImage;
$("#resetProfileImage").onclick=resetProfileImage;
$("#saveProfile").onclick=saveProfile;
$("#googleAuth").onclick=async()=>{
 const button=$("#googleAuth"),message=$("#authMessage");
 if(!firebaseAuth){message.textContent="Authentication service could not load. Refresh and retry.";return}
 button.disabled=true;message.textContent="Opening secure Google sign-in…";
 try{
  const provider=new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({prompt:"select_account"});
  await firebaseAuth.signInWithPopup(provider);
  modal("authModal",false);
 }catch(error){
  message.textContent=error.code==="auth/popup-closed-by-user"?"Google sign-in was cancelled.":(error.message||"Google sign-in failed.");
 }finally{button.disabled=false}
};
$("#hintToggle").onclick=()=>setStudyPanel("hint");
$("#guestSignInBtn")?.addEventListener("click",()=>modal("authModal",true));
$("#patternFilter")?.addEventListener("change",renderProblems);
$("#solutionToggle").onclick=()=>{if(!current||!hasAttemptedQuestion(current.id))return;setStudyPanel("solution")};
$("#languageSelect").onchange=()=>{
 if(editorQuestionLoading)return;
 const nextLanguage=$("#languageSelect").value;
 if(isSqlQuestionId(current?.id)?nextLanguage!=="sql":!["java","python","c"].includes(nextLanguage))return;
 if(!isSqlQuestionId(current?.id))preferredDsaLanguage=nextLanguage;
 if(editor){
  flushCurrentDraft();
  if(activeEditorModelKey)editorViewStates.set(activeEditorModelKey,editor.saveViewState());
 }
 editorLanguage=nextLanguage;
 if(editor&&current){
  restoreCurrentDraft();
  focusStarterCodeArea();
 }
 if(activeStudyPanel==="solution")renderStudyPanel();
 updateJudgeActionAvailability();
};
$("#decreaseEditorFont").onclick=()=>setEditorFontSize(editorFontSize-1);
$("#increaseEditorFont").onclick=()=>setEditorFontSize(editorFontSize+1);
updateEditorFontSizeControls();
initializeWorkspaceResizers();
$("#resetCode").onclick=()=>{if(editor){const starter=getStarterCode(current?.id,editorLanguage);if(editor.getValue()!==starter&&!window.confirm("Reset your code to the starter template? Your current edits will be lost."))return;setEditorValue(starter);saveCurrentDraft();focusStarterCodeArea()}};
$("#cancelJudgeBtn")?.addEventListener("click",()=>{if(judgeRequestActive&&activeJudgeAbortController){activeJudgeAbortController.abort("user-cancel");$("#editorStatus").textContent="Cancelling request…";}});
$("#runBtn").onclick=()=>runCode(false);
$("#submitBtn").onclick=()=>runCode(true);
$("#formatCode").onclick=formatCurrentCode;
document.addEventListener("keydown",event=>{
 const target=event.target;
 const editorHasFocus=Boolean(editor?.hasTextFocus?.())||Boolean(target?.closest?.("#editor"));
 const isTyping=target instanceof HTMLElement&&Boolean(target.closest("input,textarea,select,[contenteditable='true']"));
 if(event.key==="/"&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!isTyping&&!editorHasFocus&&!document.body.classList.contains("workspace-mode")){
  event.preventDefault();$("#searchInput")?.focus();return;
 }
 if(event.key==="Escape"&&!editorHasFocus){
  if(!$("#submissionSuccessModal").classList.contains("hidden"))closeSubmissionSuccess();
  else if(!$("#profileModal").classList.contains("hidden"))$("#profileModal").classList.add("hidden");
  else if(!$("#authModal").classList.contains("hidden"))modal("authModal",false);
  else if(document.body.classList.contains("workspace-mode"))returnToProblems();
  else if(target===$("#searchInput")&&$("#searchInput").value){$("#searchInput").value="";renderProblems();$("#searchInput").blur();}
 }
});
initializeHomeRail();
Promise.all([problemBankReady,patternBankReady]).then(()=>{populatePatternFilter();renderProblems();if(!$("#progressView").classList.contains("hidden"))renderProgress();if(!$("#patternsView").classList.contains("hidden"))renderPatterns();if(!$("#pyqView").classList.contains("hidden"))renderPyqHub();if(!$("#studyplanView").classList.contains("hidden"))renderSql50StudyPlan()});
renderProblems();
applyTheme(activeTheme);
window.addEventListener("popstate",handleAppPopState);
configureSupabase();
initializeEditor();
initializeAppRoute();

/* Lightweight motion helpers: no tracking, no external animation dependency. */
function initializeMicroInteractions(){
 const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 const bar=document.createElement("div");
 bar.className="apx-scroll-progress";
 bar.setAttribute("aria-hidden","true");
 document.body.appendChild(bar);
 let scrollFrame=0;
 const updateScrollProgress=()=>{
  scrollFrame=0;
  const root=document.documentElement;
  const max=Math.max(1,root.scrollHeight-window.innerHeight);
  bar.style.transform="scaleX("+Math.min(1,Math.max(0,window.scrollY/max))+")";
 };
 window.addEventListener("scroll",()=>{
  if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollProgress);
 },{passive:true});
 window.addEventListener("resize",updateScrollProgress,{passive:true});
 updateScrollProgress();

 const revealSelector=".hero-copy,.hero-stat,.stats-row,.stat-card,.section-head,.library-summary-row,.topic-card,.problem-row,.page-hero,.leader-row:not(.leader-head),.leader-table,.topic-progress-card,.workspace-head,.problem-panel,.editor-panel,.submission-toolbar,.submission-list,.submission-card,.submission-retention-note,.sample-card,.format-card,.test-result-card";
 let observer=null;
 if(!reduceMotion&&"IntersectionObserver" in window){
  observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entry.target.classList.add("apx-visible");
    observer.unobserve(entry.target);
   });
  },{threshold:.075,rootMargin:"0px 0px -22px 0px"});
 }
 const observeReveal=(root=document)=>{
  if(!root)return;
  const elements=[];
  if(root.matches?.(revealSelector))elements.push(root);
  root.querySelectorAll?.(revealSelector).forEach(element=>elements.push(element));
  elements.forEach((element,index)=>{
   if(reduceMotion||!observer){
    element.classList.add("apx-visible");
    return;
   }
   if(!element.classList.contains("apx-reveal")){
    element.classList.add("apx-reveal");
    const delay=index%4;
    if(delay)element.classList.add("apx-delay-"+delay);
   }
   if(element.closest(".hidden")||element.classList.contains("apx-visible"))return;
   observer.observe(element);
  });
 };
 window.apxRefreshMotion=view=>{
  const root=typeof view==="string"?document.getElementById(view+"View"):view||document;
  requestAnimationFrame(()=>observeReveal(root||document));
 };
 observeReveal(document);

 ["problems","workspace","leaderboard","progress","patterns","pyq","submissions","profile"].forEach(name=>{
  const view=document.getElementById(name+"View");
  if(!view)return;
  new MutationObserver(()=>{
   if(!view.classList.contains("hidden"))observeReveal(view);
  }).observe(view,{attributes:true,attributeFilter:["class"]});
 });
 for(const id of ["topicList","leaderRows","progressTopics","progressPatterns","patternsGrid","profileDashboard","testRows","submissionList","submissionRows"]){
  const root=document.getElementById(id);
  if(root)new MutationObserver(()=>observeReveal(root)).observe(root,{childList:true,subtree:true});
 }

 const finePointer=window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches===true;
 if(!reduceMotion&&finePointer){
  const cardSelector=".stat-card,.topic-card,.topic-progress-card,.leader-table,.submission-card,.sample-card";
  document.addEventListener("pointermove",event=>{
   const card=event.target.closest?.(cardSelector);
   if(!card||card.closest(".workspace-mode .editor-panel"))return;
   const rect=card.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   const x=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
   const y=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
   card.classList.add("apx-motion-card");
   card.style.setProperty("--apx-tilt-x",((.5-y)*3.4).toFixed(2)+"deg");
   card.style.setProperty("--apx-tilt-y",((x-.5)*3.8).toFixed(2)+"deg");
  },{passive:true});
  document.addEventListener("pointerout",event=>{
   const card=event.target.closest?.(cardSelector);
   if(!card||card.contains(event.relatedTarget))return;
   card.style.setProperty("--apx-tilt-x","0deg");
   card.style.setProperty("--apx-tilt-y","0deg");
  },{passive:true});
 }
 if(!reduceMotion){
  document.addEventListener("pointerdown",event=>{
   const button=event.target.closest?.("button");
   if(!button||button.disabled||button.closest(".monaco-editor")||button.classList.contains("pane-splitter"))return;
   button.classList.remove("apx-tapped");
   void button.offsetWidth;
   button.classList.add("apx-tapped");
   window.setTimeout(()=>button.classList.remove("apx-tapped"),420);
  },{passive:true});
 }
}

initializeMicroInteractions();
