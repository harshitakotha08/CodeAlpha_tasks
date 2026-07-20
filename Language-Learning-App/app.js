const lessons = [
  { title: "Café conversations", type: "Phrases", text: "Order drinks with ease", icon: "☕", color: "#fff0e4", progress: 65 },
  { title: "Food & flavors", type: "Vocabulary", text: "18 words · In progress", icon: "🍊", color: "#fff4cd", progress: 42 },
  { title: "Present tense", type: "Grammar", text: "The basics of -ar verbs", icon: "✎", color: "#e5f6ed", progress: 0 },
  { title: "Meeting people", type: "Phrases", text: "Introduce yourself warmly", icon: "👋", color: "#ebe6ff", progress: 0 },
  { title: "Around town", type: "Vocabulary", text: "Find your way around", icon: "🗺️", color: "#e8f5ff", progress: 20 },
  { title: "Questions", type: "Grammar", text: "Ask for what you need", icon: "❔", color: "#fff0f4", progress: 0 }
];
const questions = [
  { prompt: 'How do you say “thank you” in Spanish?', answers: ["Por favor", "Gracias", "Hola", "Adiós"], correct: 1 },
  { prompt: 'What does “Buenos días” mean?', answers: ["Good morning", "Good night", "See you later", "You’re welcome"], correct: 0 },
  { prompt: 'Choose the Spanish word for “water”.', answers: ["Pan", "Leche", "Agua", "Café"], correct: 2 },
  { prompt: 'How would you say “please”?', answers: ["Perdón", "Por favor", "De nada", "Bien"], correct: 1 },
  { prompt: '“¿Cómo estás?” is asking…', answers: ["Where are you?", "What is it?", "How are you?", "What time is it?"], correct: 2 }
];
const state = { done: Number(localStorage.getItem('lingobloom-done') || 2), best: Number(localStorage.getItem('lingobloom-best') || 0), question: 0, selected: null, submitted: false, score: 0 };
const $ = s => document.querySelector(s);
function closePanels() { $('#overlay').classList.remove('show'); document.querySelectorAll('.modal,.mobile-drawer').forEach(x => x.classList.remove('show')); }
function openPanel(id) { closePanels(); $('#overlay').classList.add('show'); $(id).classList.add('show'); }
function renderCourses(filter = 'all') { const content = lessons.filter(x => filter === 'all' || x.type === filter).map(x => `<article class="course-card" data-title="${x.title}"><div class="course-icon" style="background:${x.color}">${x.icon}</div><h3>${x.title}</h3><p>${x.text}</p><span class="arrow">→</span><div class="progress-line"><i style="width:${x.progress}%"></i></div></article>`).join(''); $('#courseGrid').innerHTML = content; $('#lessonList').innerHTML = lessons.filter(x => filter === 'all' || x.type === filter).map(x => `<article class="lesson-row"><div class="course-icon" style="background:${x.color}">${x.icon}</div><div><h3>${x.title}</h3><p>${x.type} · ${x.text}</p></div><button class="start-lesson">Start →</button></article>`).join(''); }
function renderQuiz() { const q = questions[state.question]; $('#quizCounter').textContent = `QUESTION ${state.question + 1} OF ${questions.length}`; $('#quizBar').style.width = `${((state.question + 1) / questions.length) * 100}%`; $('#quizPrompt').textContent = q.prompt; $('#answers').innerHTML = q.answers.map((a, i) => `<button class="answer ${state.selected === i ? 'selected' : ''}" data-index="${i}"><b>${String.fromCharCode(65+i)}.</b> ${a}</button>`).join(''); $('#quizFeedback').textContent = ''; $('#nextQuestion').textContent = 'Check answer →'; $('#nextQuestion').disabled = state.selected === null; }
function updateDashboard() { $('#goalNumber').textContent = state.done; $('#wordsLearned').textContent = 24 + Math.max(0, state.done - 2) * 3; $('#quizScore').textContent = `${state.best}%`; $('#achievementBar').style.width = `${Math.min(100, (24 + Math.max(0,state.done-2)*3)/30*100)}%`; }
function toast(message) { const t = $('#toast'); t.textContent = message; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600); }
function startLesson() { state.done = Math.min(5, state.done + 1); localStorage.setItem('lingobloom-done', state.done); updateDashboard(); toast(state.done >= 5 ? 'Daily goal complete — amazing work! ✨' : 'Lesson started — you’re making progress!'); }
document.addEventListener('click', e => { const nav = e.target.closest('[data-view]'); if(nav){ document.querySelectorAll('.view,.nav-link').forEach(x=>x.classList.remove('active')); $(`#${nav.dataset.view}`).classList.add('active'); document.querySelector(`.nav-link[data-view="${nav.dataset.view}"]`)?.classList.add('active'); window.scrollTo({top:0,behavior:'smooth'}); }
  if(e.target.closest('.drawer-link')) closePanels();
  if(e.target.closest('#profileButton')) openPanel('#profileModal');
  if(e.target.closest('#notificationsButton')) openPanel('#notificationsModal');
  if(e.target.closest('#helpButton')) openPanel('#helpModal');
  if(e.target.closest('#mobileMenu')) openPanel('#mobileDrawer');
  if(e.target.closest('.close-panel') || e.target.id==='overlay') closePanels();
  if(e.target.closest('#flashcard') && !e.target.closest('#speakWord')) $('#flashcard').classList.toggle('flipped');
  if(e.target.closest('#speakWord')) { if ('speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance('Gracias')); } else toast('Audio playback is not supported in this browser.'); }
  if(e.target.closest('.start-lesson')) startLesson();
  const card=e.target.closest('.course-card'); if(card){ $('#learn').classList.add('active'); $('#home').classList.remove('active'); document.querySelectorAll('.nav-link').forEach(x=>x.classList.toggle('active',x.dataset.view==='learn')); toast(`${card.dataset.title} is ready for you!`); }
  const answer=e.target.closest('.answer'); if(answer&&!state.submitted){state.selected=+answer.dataset.index; renderQuiz();}
  if(e.target.id==='nextQuestion'&&!e.target.disabled){const q=questions[state.question]; if(!state.submitted){state.submitted=true; const ok=state.selected===q.correct; document.querySelectorAll('.answer').forEach((b,i)=>b.classList.add(i===q.correct?'correct':i===state.selected?'wrong':'')); $('#quizFeedback').textContent=ok?'Correct! Beautiful work.':'Almost — the correct answer is highlighted.'; $('#nextQuestion').textContent=state.question===questions.length-1?'See results →':'Next question →'; if(ok)state.score++;}else{if(state.question===questions.length-1){const pct=Math.round(state.score/questions.length*100); state.best=Math.max(state.best,pct); localStorage.setItem('lingobloom-best',state.best); updateDashboard(); toast(`Quiz complete: ${pct}% correct!`); state.question=0;state.score=0;state.selected=null;state.submitted=false;renderQuiz();}else{state.question++;state.selected=null;state.submitted=false;renderQuiz();}}}
  if(e.target.id==='quitQuiz'){state.question=0;state.score=0;state.selected=null;state.submitted=false;renderQuiz();toast('Quiz reset — take your time.');}
  const chip=e.target.closest('.chip');if(chip){document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));chip.classList.add('active');renderCourses(chip.dataset.category);}
});
$('#languageSelect').addEventListener('change', e => { const data={Spanish:'🇪🇸',French:'🇫🇷',Japanese:'🇯🇵'}; $('#languageFlag').textContent=data[e.target.value]; toast(`Now learning ${e.target.value}!`); });
$('#weekChart').innerHTML=['M','T','W','T','F','S','S'].map((d,i)=>`<div class="bar-day ${i<4?'active':''}" style="height:${[38,62,47,82,28,18,24][i]}px"><small>${d}</small></div>`).join('');
renderCourses(); renderQuiz(); updateDashboard(); $('#profileWords').textContent=$('#wordsLearned').textContent;
