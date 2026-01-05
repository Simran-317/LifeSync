const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitTable = document.querySelector("#habitTable tbody");
const dateRow = document.getElementById("dateRow");
const todayScoreEl = document.getElementById("todayScore");
const todayStatusEl = document.getElementById("todayStatus");

const weekBtn = document.getElementById("weekBtn");
const monthBtn = document.getElementById("monthBtn");

let habits = JSON.parse(localStorage.getItem("lifesync_habits")) || [];
let progress = JSON.parse(localStorage.getItem("lifesync_progress")) || {};

let currentView = "week"; // default view

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

/* GET LAST 7 DAYS */
function getWeekDates() {
  const dates = [];
  const d = new Date();
  for (let i = 6; i >= 0; i--) {
    const temp = new Date(d);
    temp.setDate(d.getDate() - i);
    dates.push(temp.toISOString().split("T")[0]);
  }
  return dates;
}

/* GET LAST 30 DAYS */
function getMonthDates() {
  const dates = [];
  const d = new Date();
  for (let i = 29; i >= 0; i--) {
    const temp = new Date(d);
    temp.setDate(d.getDate() - i);
    dates.push(temp.toISOString().split("T")[0]);
  }
  return dates;
}

/* SAVE */
function save() {
  localStorage.setItem("lifesync_habits", JSON.stringify(habits));
  localStorage.setItem("lifesync_progress", JSON.stringify(progress));
}

/* ADD HABIT */
addHabitBtn.onclick = () => {
  const name = habitInput.value.trim();
  if (!name) return;

  habits.push({ name });
  habitInput.value = "";
  save();
  render();
};

/* EDIT */
function editHabit(index) {
  const newName = prompt("Edit habit", habits[index].name);
  if (!newName) return;

  progress[newName] = progress[habits[index].name] || {};
  delete progress[habits[index].name];
  habits[index].name = newName;

  save();
  render();
}

/* DELETE */
function deleteHabit(index) {
  if (!confirm("Delete habit?")) return;
  delete progress[habits[index].name];
  habits.splice(index, 1);
  save();
  render();
}

/* RENDER */
function render() {
  habitTable.innerHTML = "";
  dateRow.innerHTML = "<th>Habit</th>";

  const dates = currentView === "week" ? getWeekDates() : getMonthDates();

  dates.forEach(d => {
    const th = document.createElement("th");
    th.textContent = currentView === "week" ? d.slice(5) : d.slice(5);
    dateRow.appendChild(th);
  });

  let completedToday = 0;

  habits.forEach((habit, index) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.className = "habit-name";
    nameTd.innerHTML = `
      ${habit.name}
      <div class="habit-actions">
        <span onclick="editHabit(${index})">✏️</span>
        <span onclick="deleteHabit(${index})">❌</span>
      </div>
    `;
    tr.appendChild(nameTd);

    dates.forEach(date => {
      const td = document.createElement("td");
      const cb = document.createElement("input");
      cb.type = "checkbox";

      progress[habit.name] = progress[habit.name] || {};
      cb.checked = progress[habit.name][date] || false;

      cb.onchange = () => {
        progress[habit.name][date] = cb.checked;
        save();
        render();
      };

      if (date === todayISO() && cb.checked) completedToday++;

      td.appendChild(cb);
      tr.appendChild(td);
    });

    habitTable.appendChild(tr);
  });

  const percent = habits.length
    ? Math.round((completedToday / habits.length) * 100)
    : 0;

  todayScoreEl.textContent = percent + "%";
  todayStatusEl.textContent =
    percent === 100 ? "Perfect day 🎉" :
    percent === 0 ? "Start your habits 💪" :
    "Keep going 🔥";

  drawChart(dates);
}

/* CHART */
let chart;
function drawChart(dates) {
  const data = dates.map(d =>
    habits.filter(h => progress[h.name]?.[d]).length
  );

  if (chart) chart.destroy();

  chart = new Chart(document.getElementById("progressChart"), {
    type: "line",
    data: {
      labels: dates.map(d => d.slice(5)), // show MM-DD
      datasets: [{
        data,
        borderWidth: 2,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });
}

/* TOGGLE VIEW */
weekBtn.onclick = () => {
  currentView = "week";
  weekBtn.classList.add("active");
  monthBtn.classList.remove("active");
  render();
};

monthBtn.onclick = () => {
  currentView = "month";
  monthBtn.classList.add("active");
  weekBtn.classList.remove("active");
  render();
};

render();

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
