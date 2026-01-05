/**************************************************
 * LifeSync Dashboard JS – TRUE REAL-TIME (FINAL)
 **************************************************/

/* ================= CHART GLOBALS ================= */
Chart.defaults.animation.duration = 1000;
Chart.defaults.animation.easing = "easeOutQuart";

/* ================= STORAGE KEYS ================= */
const STORAGE = {
  STUDY: "lifesync_study_log",
  // ATTENDANCE: "lifesync_attendance", // 🔥 MATCHES attendance.js
  HABITS: "lifesync_habits",
  TASKS: "lifesync_tasks",
};

/* ================= SAFE STORAGE READ ================= */
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

/* ================= STUDY DATA ================= */
function getWeeklyStudyData() {
  const log = read(STORAGE.STUDY, {});
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const data = [0, 0, 0, 0, 0, 0, 0];

  Object.keys(log).forEach(dateStr => {
    const d = new Date(dateStr);
    if (isNaN(d)) return;

    const index = (d.getDay() + 6) % 7; // Monday = 0
    data[index] += (log[dateStr].minutes || 0) / 60;
  });

  return { labels, data };
}

function getMonthlyStudyData() {
  const log = read(STORAGE.STUDY, {});
  const labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
  const data = [0, 0, 0, 0];

  Object.keys(log).forEach(dateStr => {
    const d = new Date(dateStr);
    if (isNaN(d)) return;

    const week = Math.floor((d.getDate() - 1) / 7);
    if (week < 4) data[week] += (log[dateStr].minutes || 0) / 60;
  });

  return { labels, data };
}

function getTotalStudyHours() {
  const log = read(STORAGE.STUDY, {});
  const minutes = Object.values(log).reduce((sum, v) => sum + (v.minutes || 0), 0);
  return (minutes / 60).toFixed(1);
}

/* ================= ATTENDANCE ================= */
// function getAttendanceSummary() {
//   const attendance = read(STORAGE.ATTENDANCE, {});
//   let present = 0;
//   let absent = 0;

//   Object.values(attendance).forEach(day => {
//     Object.values(day).forEach(value => {
//       if (value === 1) present++;
//       if (value === 0) absent++;
//     });
//   });

//   return { present, absent };
// }

// function getAttendancePercentage() {
//   const { present, absent } = getAttendanceSummary();
//   const total = present + absent;
//   return total ? Math.round((present / total) * 100) : 0;
// }

/* ================= HABITS & TASKS ================= */
function getHabitStreak() {
  const habits = read(STORAGE.HABITS, []);
  const progress = read("lifesync_progress", {});
  const today = new Date().toISOString().split("T")[0];

  if (!Array.isArray(habits) || habits.length === 0) return 0;

  let completedToday = 0;
  habits.forEach(h => {
    if (progress[h.name]?.[today]) completedToday++;
  });

  return completedToday;
}

function getHabitStreakPercent() {
  const habits = read(STORAGE.HABITS, []);
  const completed = getHabitStreak();
  return habits.length ? Math.round((completed / habits.length) * 100) : 0;
}

function getPendingTasks() {
  const tasks = read(STORAGE.TASKS, []);
  return tasks.filter(t => !t.completed).length;
}

/* ================= DASHBOARD CARDS ================= */
function updateCards() {
  // const attendanceEl = document.getElementById("attendanceValue");
  // if (attendanceEl) attendanceEl.textContent = getAttendancePercentage() + "%";

  const studyEl = document.getElementById("studyHours");
  if (studyEl) studyEl.textContent = getTotalStudyHours();

  const habitEl = document.getElementById("habitStreak");
  const completed = getHabitStreak();
  const total = read(STORAGE.HABITS, []).length;
  if (habitEl) habitEl.textContent = total ? `${completed} / ${total}` : "0 / 0";

  const tasksEl = document.getElementById("tasksPending");
  if (tasksEl) tasksEl.textContent = getPendingTasks();
}

/* ================= CHART SETUP ================= */
const studyCtx = document.getElementById("studyChart")?.getContext("2d");
// const attendanceCtx = document.getElementById("attendanceChart")?.getContext("2d");

let studyChart = null;
let attendanceChart = null;

/* -------- STUDY BAR CHART -------- */
if (studyCtx) {
  const weekly = getWeeklyStudyData();
  studyChart = new Chart(studyCtx, {
    type: "bar",
    data: {
      labels: weekly.labels,
      datasets: [
        {
          label: "Study Hours",
          data: weekly.data,
          backgroundColor: "rgba(30,136,229,0.85)",
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } },
    },
  });
}

/* -------- ATTENDANCE PIE CHART -------- */
// if (attendanceCtx) {
//   const a = getAttendanceSummary();
//   attendanceChart = new Chart(attendanceCtx, {
//     type: "pie",
//     data: {
//       labels: ["Present", "Absent"],
//       datasets: [
//         {
//           data: [a.present, a.absent],
//           backgroundColor: ["rgba(76,175,80,0.9)", "rgba(244,67,54,0.9)"],
//         },
//       ],
//     },
//     options: {
//       responsive: true,
//       maintainAspectRatio: false,
//       plugins: { legend: { position: "bottom" } },
//     },
//   });
// }

/* ================= WEEK / MONTH TOGGLE ================= */
const studyRange = document.getElementById("studyRange");
if (studyRange && studyChart) {
  studyRange.addEventListener("change", () => {
    const data = studyRange.value === "month" ? getMonthlyStudyData() : getWeeklyStudyData();
    studyChart.data.labels = data.labels;
    studyChart.data.datasets[0].data = data.data;
    studyChart.update();
  });
}

/* ================= MAIN UPDATE ================= */
function updateDashboard() {
  updateCards();
  // updateWeeklySummary(); // <-- Add this line


  if (studyChart) {
    const data = studyRange?.value === "month" ? getMonthlyStudyData() : getWeeklyStudyData();
    studyChart.data.datasets[0].data = data.data;
    studyChart.update();
  }

  // if (attendanceChart) {
  //   const a = getAttendanceSummary();
  //   attendanceChart.data.datasets[0].data = [a.present, a.absent];
  //   attendanceChart.update();
  // }
}

/* ================= TRUE REAL-TIME ================= */
// SAME TAB
document.addEventListener("lifesync:update", updateDashboard);

// OTHER TABS
window.addEventListener("storage", updateDashboard);

// INITIAL LOAD
updateDashboard();


/* ================== WEEKLY SUMMARY UPDATE ================= */
// function updateWeeklySummary() {
//   const log = read(STORAGE.STUDY, {});
//   const habits = read(STORAGE.HABITS, []);
//   const progress = read("lifesync_progress", {});
//   const tasks = read(STORAGE.TASKS, []);

//   // ----- Total Study Hours This Week -----
//   const today = new Date();
//   const weekStart = new Date(today);
//   weekStart.setDate(today.getDate() - today.getDay() + 1); // Monday
//   let studyMinutes = 0;
//   Object.keys(log).forEach(dateStr => {
//     const d = new Date(dateStr);
//     if (d >= weekStart && d <= today) {
//       studyMinutes += log[dateStr].minutes || 0;
//     }
//   });
//   document.getElementById("weeklyStudyHours").textContent = (studyMinutes / 60).toFixed(1);

//   // ----- Habits Completed This Week -----
//   let completedHabits = 0;
//   habits.forEach(h => {
//     for (let i = 0; i < 7; i++) {
//       const d = new Date(today);
//       d.setDate(today.getDate() - i);
//       const key = d.toISOString().split("T")[0];
//       if (progress[h.name]?.[key]) completedHabits++;
//     }
//   });
//   document.getElementById("weeklyHabits").textContent = `${completedHabits} / ${habits.length * 7}`;

//   // ----- Tasks Completed This Week -----
//   const tasksThisWeek = tasks.filter(t => {
//     const due = new Date(t.dueDate || t.createdDate || today);
//     return due >= weekStart && due <= today;
//   });
//   const completedTasks = tasksThisWeek.filter(t => t.completed).length;
//   document.getElementById("weeklyTasks").textContent = `${completedTasks} / ${tasksThisWeek.length}`;
// }
