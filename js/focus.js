let timerDuration = 25 * 60; // 25 minutes in seconds
let timer = timerDuration;
let timerInterval = null;
// let completedSessions = JSON.parse(localStorage.getItem("lifelog_focus")) || [];
let completedSessions = JSON.parse(localStorage.getItem("lifesync_focus")) || [];


const timerDisplay = document.getElementById("timer");
const todayCountDisplay = document.getElementById("todayCount");

function updateDisplay() {
  const minutes = String(Math.floor(timer / 60)).padStart(2, "0");
  const seconds = String(timer % 60).padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
  const today = new Date().toISOString().split("T")[0];
  todayCountDisplay.textContent = completedSessions.filter(s => s.date === today).length;
}

function start() {
  if (timerInterval) return; // already running
  timerInterval = setInterval(() => {
    timer--;
    updateDisplay();
    if (timer <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      recordSession();
      reset();
      alert("Focus session completed!");
    }
  }, 1000);
}

function pause() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function reset() {
  timer = timerDuration;
  updateDisplay();
}

function recordSession() {
  const today = new Date().toISOString().split("T")[0];
  completedSessions.push({ date: today, duration: 25 });
  localStorage.setItem("lifelog_focus", JSON.stringify(completedSessions));
  updateDisplay();
}

// Initialize display
updateDisplay();

// Back button functionality
const backButton = document.getElementById('backButton');

if (backButton) {
    backButton.addEventListener('click', () => {
        if (history.length > 1) {
            history.back(); // go back to previous page
        } else {
            window.location.href = 'index.html'; // fallback if no history
        }
    });
}
