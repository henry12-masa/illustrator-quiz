const params = new URLSearchParams(location.search);
const type = params.get("type") || "all";
const QUESTION_LIMIT = 50;
const AUTO_NEXT_MS = 1200;

const quizInfo = {
  adobeProfessional: { title: "Adobe Certified Professional", desc: "Adobe製品の基本操作・制作ワークフロー・著作権・書き出し・デザイン基礎" },
  illustratorCreator: { title: "Illustratorクリエイター能力認定試験", desc: "ベクター編集・ペンツール・文字・カラー・アートボード・印刷入稿" },
  photoshopCreator: { title: "Photoshopクリエイター能力認定試験", desc: "画像補正・レイヤー・選択範囲・マスク・合成・Web/印刷書き出し" }
};

const pageTitle = document.getElementById("pageTitle");
const pageDesc = document.getElementById("pageDesc");
const quizList = document.getElementById("quizList");

if (type === "all") {
  document.title = "Adobe・クリエイター資格クイズ";
  pageTitle.textContent = "Adobe・クリエイター資格クイズ";
  pageDesc.textContent = "3カテゴリ・各150問から50問ランダムで出題";
} else {
  const info = quizInfo[type] || quizInfo.adobeProfessional;
  document.title = info.title;
  pageTitle.textContent = info.title;
  pageDesc.textContent = info.desc;
}

quizList.innerHTML = `
  <a href="index.html" class="${type === "all" ? "active" : ""}">全カテゴリ50問</a>
  ${Object.keys(quizInfo).map(key => `<a href="?type=${key}" class="${type === key ? "active" : ""}">${quizInfo[key].title}</a>`).join("")}
`;

function normalizeQuestion(q){
  return { question: q.question || q.q, choices: q.choices || q.c, answer: q.answer || q.a, explanation: q.explanation || q.e || "" };
}
function shuffle(array){ return array.map(v => [Math.random(), v]).sort((a,b) => a[0] - b[0]).map(v => v[1]); }
function uniqueByQuestion(array){
  const seen = new Set();
  return array.filter(q => { const k = q.question; if (seen.has(k)) return false; seen.add(k); return true; });
}

let questions = [];
if (type === "all") {
  Object.keys(quizInfo).forEach(key => {
    if (window.quizData && Array.isArray(window.quizData[key])) questions.push(...window.quizData[key].map(normalizeQuestion));
  });
} else {
  questions = window.quizData?.[type] ? window.quizData[type].map(normalizeQuestion) : [];
}
questions = uniqueByQuestion(shuffle(questions)).slice(0, QUESTION_LIMIT);

let currentIndex = 0, score = 0, answered = false, autoTimer = null;
const counter = document.getElementById("counter"), scoreEl = document.getElementById("score"), questionEl = document.getElementById("question"), choicesEl = document.getElementById("choices"), resultEl = document.getElementById("result"), nextBtn = document.getElementById("nextBtn"), progressBar = document.getElementById("progressBar");

function showQuestion(){
  clearTimeout(autoTimer); answered = false; resultEl.textContent = ""; nextBtn.style.display = "none";
  if (questions.length === 0) { questionEl.textContent = "問題データが読み込めませんでした"; choicesEl.innerHTML = ""; counter.textContent = "0 / 0"; scoreEl.textContent = "スコア: 0"; progressBar.style.width = "0%"; return; }
  if (currentIndex >= questions.length) { questionEl.textContent = "終了！"; choicesEl.innerHTML = ""; counter.textContent = `${questions.length} / ${questions.length}`; scoreEl.textContent = `スコア: ${score}`; resultEl.textContent = `${questions.length}問中 ${score}問正解`; progressBar.style.width = "100%"; return; }
  const q = questions[currentIndex];
  counter.textContent = `${currentIndex + 1} / ${questions.length}`; scoreEl.textContent = `スコア: ${score}`; questionEl.textContent = q.question; progressBar.style.width = `${((currentIndex + 1) / questions.length) * 100}%`; choicesEl.innerHTML = "";
  shuffle(q.choices).forEach(choice => {
    const btn = document.createElement("button"); btn.textContent = choice;
    btn.onclick = () => answerQuestion(choice, btn, q);
    choicesEl.appendChild(btn);
  });
}
function answerQuestion(choice, btn, q){
  if (answered) return; answered = true;
  if (choice === q.answer) { score++; resultEl.textContent = "正解！"; btn.classList.add("correct"); }
  else { resultEl.textContent = `不正解。正解は「${q.answer}」`; btn.classList.add("wrong"); }
  [...choicesEl.children].forEach(b => { b.disabled = true; if (b.textContent === q.answer) b.classList.add("correct"); });
  if (q.explanation) resultEl.textContent += ` ${q.explanation}`;
  scoreEl.textContent = `スコア: ${score}`; nextBtn.style.display = "block";
  autoTimer = setTimeout(() => { currentIndex++; showQuestion(); }, AUTO_NEXT_MS);
}
nextBtn.onclick = () => { clearTimeout(autoTimer); currentIndex++; showQuestion(); };
showQuestion();
