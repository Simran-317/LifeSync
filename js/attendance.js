// ===============================
// ELEMENT REFERENCES
// ===============================
const calendarEl = document.getElementById("calendar");
const dayNameEl = document.getElementById("dayName");
const fullDateEl = document.getElementById("fullDate");
const attendanceBody = document.getElementById("attendanceBody");
const subjectInput = document.getElementById("subjectInput");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectList = document.getElementById("subjectList");

const subjectChartCanvas = document.getElementById("subjectChart");
const totalChartCanvas = document.getElementById("totalChart");

// ===============================
// DATA
// ===============================
let subjects = JSON.parse(localStorage.getItem("subjects")) || [
  "Maths", "Physics", "Chemistry"
];

let attendanceData =
  JSON.parse(localStorage.getItem("lifesync_attendance")) || {};

let selectedDate = new Date().toISOString().split("T")[0];

let subjectChart = null;
let totalChart = null;

// ===============================
// DATE INFO
// ===============================
function updateDateInfo(date) {
  const d = new Date(date);
  dayNameEl.textContent = d.toLocaleDateString("en-US", { weekday: "long" });
  fullDateEl.textContent = d.toLocaleDateString("en-US", { dateStyle: "medium" });
}

// ===============================
// CALENDAR
// ===============================
function generateCalendar() {
  calendarEl.innerHTML = "";
  const today = new Date();
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();

  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), i);
    const iso =
      d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");

    const cell = document.createElement("div");
    cell.textContent = i;
    if (iso === selectedDate) cell.classList.add("active");

    cell.onclick = () => {
      selectedDate = iso;
      generateCalendar();
      loadAttendance();
    };

    calendarEl.appendChild(cell);
  }
}

// ===============================
// SUBJECT MANAGER
// ===============================
function renderSubjects() {
  subjectList.innerHTML = "";
  subjects.forEach((sub, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${sub}</span>
      <button onclick="deleteSubject(${i})">✖</button>`;
    subjectList.appendChild(li);
  });
  localStorage.setItem("subjects", JSON.stringify(subjects));
}

window.deleteSubject = function (i) {
  subjects.splice(i, 1);
  renderSubjects();
  loadAttendance();
};

addSubjectBtn.addEventListener("click", () => {
  const name = subjectInput.value.trim();
  if (!name) return;
  subjects.push(name);
  subjectInput.value = "";
  renderSubjects();
  loadAttendance();
});

// ===============================
// ATTENDANCE TABLE
// ===============================
function loadAttendance() {
  updateDateInfo(selectedDate);
  attendanceBody.innerHTML = "";

  if (!attendanceData[selectedDate]) {
    attendanceData[selectedDate] = {};
  }

  subjects.forEach(sub => {
    const tr = document.createElement("tr");

    const tdSub = document.createElement("td");
    tdSub.textContent = sub;

    const tdP = document.createElement("td");
    const p = document.createElement("input");
    p.type = "checkbox";

    const tdA = document.createElement("td");
    const a = document.createElement("input");
    a.type = "checkbox";

    const value = attendanceData[selectedDate][sub];
    p.checked = value === 1;
    a.checked = value === 0;

    p.onchange = () => {
      attendanceData[selectedDate][sub] = p.checked ? 1 : null;
      a.checked = false;
      saveAndUpdate();
    };

    a.onchange = () => {
      attendanceData[selectedDate][sub] = a.checked ? 0 : null;
      p.checked = false;
      saveAndUpdate();
    };

    tdP.appendChild(p);
    tdA.appendChild(a);
    tr.append(tdSub, tdP, tdA);
    attendanceBody.appendChild(tr);
  });

  updateCharts();
}

// ===============================
// CHARTS
// ===============================
function updateCharts() {
  const values = subjects.map(s => attendanceData[selectedDate]?.[s] ?? 0);
  const present = values.filter(v => v === 1).length;
  const absent = subjects.length - present;

  subjectChart?.destroy();
  totalChart?.destroy();

  subjectChart = new Chart(subjectChartCanvas, {
    type: "bar",
    data: {
      labels: subjects,
      datasets: [{
        data: values,
        backgroundColor: "#1E88E5"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: 0,
          max: 1,
          ticks: {
            stepSize: 1,
            callback: v => (v === 1 ? "P" : "A")
          }
        }
      }
    }
  });

  totalChart = new Chart(totalChartCanvas, {
    type: "pie",
    data: {
      labels: ["Present", "Absent"],
      datasets: [{
        data: [present, absent],
        backgroundColor: ["#4CAF50", "#E0E0E0"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } }
    }
  });
}

// ===============================
// SAVE & REAL-TIME UPDATE
// ===============================
// function saveAndUpdate() {
//   localStorage.setItem("lifesync_attendance", JSON.stringify(attendanceData));

// //   document.dispatchEvent(
// //     new CustomEvent("lifesync:update", { detail: "attendance" })
// //   );

//   updateCharts();
// }

function saveAndUpdate() {
  // 1️⃣ Save attendance to localStorage (ONLY source of truth)
  localStorage.setItem(
    "lifesync_attendance",
    JSON.stringify(attendanceData)
  );

  // 2️⃣ Update charts on attendance page immediately
  updateCharts();
}


// ===============================
// INIT
// ===============================
generateCalendar();
renderSubjects();
loadAttendance();

// ===============================
// BACK BUTTON
// ===============================
document.getElementById("backButton")?.addEventListener("click", () => {
  history.length > 1 ? history.back() : location.href = "index.html";
});
