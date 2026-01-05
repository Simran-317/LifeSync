function register() {
  const name = regName.value.trim();
  const email = regEmail.value.trim();
  const password = regPassword.value.trim();

  if (!name || !email || !password) {
    alert("All fields required");
    return;
  }

  const user = { name, email, password };
  localStorage.setItem("lifelog_user", JSON.stringify(user));

  // Initialize empty databases
  localStorage.setItem("lifelog_attendance", JSON.stringify([]));
  localStorage.setItem("lifelog_timetable", JSON.stringify([]));
  localStorage.setItem("lifelog_assignments", JSON.stringify([]));
  localStorage.setItem("lifelog_habits", JSON.stringify([]));
  localStorage.setItem("lifelog_focus", JSON.stringify([]));
  localStorage.setItem("lifelog_planner", JSON.stringify([]));
  localStorage.setItem("lifelog_settings", JSON.stringify({ theme: "light" }));

  window.location.href = "dashboard.html";
}

function login() {
  const email = loginEmail.value.trim();
  const password = loginPassword.value.trim();

  const user = JSON.parse(localStorage.getItem("lifelog_user"));

  if (!user || user.email !== email || user.password !== password) {
    alert("Invalid credentials");
    return;
  }

  window.location.href = "dashboard.html";
}

// Protect pages
(function () {
  if (location.pathname.includes("dashboard")) {
    if (!localStorage.getItem("lifelog_user")) {
      location.href = "index.html";
    }
  }
})();
