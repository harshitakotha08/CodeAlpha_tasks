const defaultCards = [
  {
    question: "What is the purpose of a flashcard?",
    answer: "To help you practice active recall by testing yourself on one idea at a time."
  },
  {
    question: "What does HTML stand for?",
    answer: "HyperText Markup Language."
  },
  {
    question: "Which CSS property changes text color?",
    answer: "The color property."
  }
];

const storageKey = "flashcard-quiz-deck";

const cardCounter = document.querySelector("#card-counter");
const cardLabel = document.querySelector("#card-label");
const cardText = document.querySelector("#card-text");
const progressBar = document.querySelector("#progress-bar");
const previousBtn = document.querySelector("#previous-btn");
const nextBtn = document.querySelector("#next-btn");
const showAnswerBtn = document.querySelector("#show-answer-btn");
const themeSelect = document.querySelector("#theme-select");
const speedSelect = document.querySelector("#speed-select");
const reverseToggle = document.querySelector("#reverse-toggle");
const slideshowBtn = document.querySelector("#slideshow-btn");
const shuffleBtn = document.querySelector("#shuffle-btn");
const installBtn = document.querySelector("#install-btn");
const cardForm = document.querySelector("#card-form");
const questionInput = document.querySelector("#question-input");
const answerInput = document.querySelector("#answer-input");
const saveCardBtn = document.querySelector("#save-card-btn");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const deckList = document.querySelector("#deck-list");

let cards = loadCards();
let currentIndex = 0;
let showingAnswer = false;
let editingIndex = null;
let reverseMode = false;
let slideshowTimer = null;
let deferredInstallPrompt = null;

function loadCards() {
  const savedCards = localStorage.getItem(storageKey);

  if (!savedCards) {
    return [...defaultCards];
  }

  try {
    const parsedCards = JSON.parse(savedCards);
    return Array.isArray(parsedCards) ? parsedCards : [...defaultCards];
  } catch {
    return [...defaultCards];
  }
}

function saveCards() {
  localStorage.setItem(storageKey, JSON.stringify(cards));
}

function renderCard() {
  const hasCards = cards.length > 0;
  const currentCard = cards[currentIndex];
  const frontText = reverseMode ? currentCard?.answer : currentCard?.question;
  const backText = reverseMode ? currentCard?.question : currentCard?.answer;
  const progress = hasCards ? ((currentIndex + 1) / cards.length) * 100 : 0;

  cardCounter.textContent = hasCards ? `${currentIndex + 1} / ${cards.length}` : "0 / 0";
  cardLabel.textContent = showingAnswer
    ? reverseMode ? "Question" : "Answer"
    : reverseMode ? "Answer" : "Question";
  cardText.textContent = hasCards
    ? showingAnswer ? backText : frontText
    : "Add your first flashcard to start studying.";
  progressBar.style.width = `${progress}%`;

  previousBtn.disabled = !hasCards || cards.length === 1;
  nextBtn.disabled = !hasCards || cards.length === 1;
  showAnswerBtn.disabled = !hasCards;
  slideshowBtn.disabled = !hasCards || cards.length === 1;
  shuffleBtn.disabled = !hasCards || cards.length === 1;
  showAnswerBtn.textContent = showingAnswer
    ? reverseMode ? "Show Answer" : "Show Question"
    : reverseMode ? "Show Question" : "Show Answer";
}

function renderDeckList() {
  deckList.innerHTML = "";

  if (cards.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No flashcards yet. Add one above.";
    deckList.append(emptyState);
    return;
  }

  cards.forEach((card, index) => {
    const item = document.createElement("article");
    item.className = "deck-item";
    if (index === currentIndex) {
      item.classList.add("active");
    }

    const question = document.createElement("p");
    question.className = "deck-question";
    question.textContent = card.question;

    const answer = document.createElement("p");
    answer.className = "deck-answer";
    answer.textContent = card.answer;

    const actions = document.createElement("div");
    actions.className = "deck-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEditing(index));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteCard(index));

    actions.append(editButton, deleteButton);
    item.append(question, answer, actions);
    deckList.append(item);
  });
}

function renderApp() {
  renderCard();
  renderDeckList();
}

function resetForm() {
  editingIndex = null;
  cardForm.reset();
  saveCardBtn.textContent = "Add Flashcard";
  cancelEditBtn.classList.add("hidden");
}

function stopSlideshow() {
  clearInterval(slideshowTimer);
  slideshowTimer = null;
  slideshowBtn.textContent = "Start Slideshow";
  slideshowBtn.classList.remove("is-running");
}

function goToNextCard() {
  if (cards.length === 0) {
    return;
  }

  currentIndex = (currentIndex + 1) % cards.length;
  showingAnswer = false;
  renderApp();
}

function goToPreviousCard() {
  if (cards.length === 0) {
    return;
  }

  currentIndex = (currentIndex - 1 + cards.length) % cards.length;
  showingAnswer = false;
  renderApp();
}

function startSlideshow() {
  stopSlideshow();
  slideshowBtn.textContent = "Stop Slideshow";
  slideshowBtn.classList.add("is-running");
  slideshowTimer = setInterval(goToNextCard, Number(speedSelect.value));
}

function shuffleCards() {
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[randomIndex]] = [cards[randomIndex], cards[index]];
  }

  currentIndex = 0;
  showingAnswer = false;
  saveCards();
  renderApp();
}

function startEditing(index) {
  editingIndex = index;
  questionInput.value = cards[index].question;
  answerInput.value = cards[index].answer;
  saveCardBtn.textContent = "Save Changes";
  cancelEditBtn.classList.remove("hidden");
  questionInput.focus();
}

function deleteCard(index) {
  cards.splice(index, 1);

  if (currentIndex >= cards.length) {
    currentIndex = Math.max(cards.length - 1, 0);
  }

  if (editingIndex === index) {
    resetForm();
  }

  if (cards.length < 2) {
    stopSlideshow();
  }

  showingAnswer = false;
  saveCards();
  renderApp();
}

cardForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  if (!question || !answer) {
    return;
  }

  const card = { question, answer };

  if (editingIndex === null) {
    cards.push(card);
    currentIndex = cards.length - 1;
  } else {
    cards[editingIndex] = card;
    currentIndex = editingIndex;
  }

  showingAnswer = false;
  saveCards();
  resetForm();
  renderApp();
});

cancelEditBtn.addEventListener("click", resetForm);

showAnswerBtn.addEventListener("click", () => {
  showingAnswer = !showingAnswer;
  renderCard();
});

previousBtn.addEventListener("click", () => {
  goToPreviousCard();
});

nextBtn.addEventListener("click", () => {
  goToNextCard();
});

themeSelect.addEventListener("change", () => {
  document.body.dataset.theme = themeSelect.value;
});

speedSelect.addEventListener("change", () => {
  if (slideshowTimer) {
    startSlideshow();
  }
});

reverseToggle.addEventListener("change", () => {
  reverseMode = reverseToggle.checked;
  showingAnswer = false;
  renderCard();
});

slideshowBtn.addEventListener("click", () => {
  if (slideshowTimer) {
    stopSlideshow();
  } else {
    startSlideshow();
  }
});

shuffleBtn.addEventListener("click", shuffleCards);

if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
  document.body.classList.add("is-standalone");
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.classList.remove("hidden");
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    return;
  }

  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.classList.add("hidden");
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installBtn.classList.add("hidden");
  document.body.classList.add("is-standalone");
});

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}

renderApp();
