// ==============================
// SETTINGS – LIFESYNC
// ==============================

// Back button
document.getElementById("backButton").onclick = () => history.back();

// Elements
const themeToggle = document.getElementById("themeToggle");
const notifToggle = document.getElementById("notifToggle");

// ------------------------------
// LOAD SAVED STATES
// ------------------------------
themeToggle.checked = localStorage.getItem("lifesync_theme") === "dark";
notifToggle.checked = localStorage.getItem("lifesync_notifications") === "true";

if (themeToggle.checked) {
  document.body.classList.add("dark");
}

// ------------------------------
// TOGGLE EVENTS
// ------------------------------
themeToggle.addEventListener("change", () => {
  document.body.classList.toggle("dark", themeToggle.checked);
  localStorage.setItem(
    "lifesync_theme",
    themeToggle.checked ? "dark" : "light"
  );
});

notifToggle.addEventListener("change", () => {
  localStorage.setItem("lifesync_notifications", notifToggle.checked);
});

// ------------------------------
// PROFILE
// ------------------------------
function saveProfile() {
  const name = document.getElementById("profileName").value;
  const email = document.getElementById("profileEmail").value;

  localStorage.setItem(
    "lifesync_profile",
    JSON.stringify({ name, email })
  );

  alert("Profile saved");
}

(function loadProfile() {
  const profile = JSON.parse(localStorage.getItem("lifesync_profile")) || {};
  document.getElementById("profileName").value = profile.name || "";
  document.getElementById("profileEmail").value = profile.email || "";
})();

// ------------------------------
// BACKUP
// ------------------------------
function backupData() {
  const data = {};
  for (let key in localStorage) {
    if (key.startsWith("lifesync_")) {
      data[key] = localStorage.getItem(key);
    }
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "lifesync_backup.json";
  a.click();
}

// ------------------------------
// RESTORE
// ------------------------------
function restoreData(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const data = JSON.parse(reader.result);
    Object.keys(data).forEach((k) =>
      localStorage.setItem(k, data[k])
    );
    alert("Data restored");
    location.reload();
  };
  reader.readAsText(file);
}

// ------------------------------
// RESET & DELETE
// ------------------------------
function resetApp() {
  if (confirm("Reset all LifeSync data?")) {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("lifesync_"))
      .forEach((k) => localStorage.removeItem(k));
    location.reload();
  }
}

function deleteAccount() {
  if (confirm("Delete your account on this device?")) {
    localStorage.clear();
    alert("Account deleted");
    window.location.href = "index.html";
  }
}
