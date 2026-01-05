document.addEventListener('DOMContentLoaded', () => {
    const timeSlots = document.getElementById('time-slots');
    const datePicker = document.getElementById('date-picker');
    const moodCheckboxes = document.querySelectorAll('.mood-options input');
    
    // 1. Initialize Date Picker to Today
    const today = new Date().toISOString().split('T')[0];
    datePicker.value = today;

    // 2. Build Time Rows
    const hours = ["7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
                   "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", 
                   "7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM", "11:00 PM"];
    
    hours.forEach(hour => {
        const div = document.createElement('div');
        div.className = 'row';
        div.innerHTML = `<span class="time">${hour}</span><input type="text" class="task-input">`;
        timeSlots.appendChild(div);
    });

    // 3. Functions to Save/Load by Date
    function getSaveKey() {
        return `planner_data_${datePicker.value}`;
    }

    function highlightDay() {
        document.querySelectorAll('.days-row span').forEach(s => s.classList.remove('today'));
        const selectedDate = new Date(datePicker.value + 'T00:00:00');
        const daySpan = document.querySelector(`span[data-day="${selectedDate.getDay()}"]`);
        if(daySpan) daySpan.classList.add('today');
    }

    function saveData() {
        const data = {
            tasks: Array.from(document.querySelectorAll('.task-input')).map(i => i.value),
            priorities: Array.from(document.querySelectorAll('#priority-list .item')).map(item => ({
                text: item.querySelector('input[type="text"]').value,
                checked: item.querySelector('input[type="checkbox"]').checked
            })),
            water: Array.from(document.querySelectorAll('#water-tracker .icon')).map(i => i.classList.contains('active')),
            sleep: Array.from(document.querySelectorAll('#sleep-tracker .icon')).map(i => i.classList.contains('active')),
            notes: document.getElementById('notes').value,
            meals: [
                document.getElementById('meal-b').value, document.getElementById('meal-l').value,
                document.getElementById('meal-d').value, document.getElementById('meal-s').value
            ],
            mood: Array.from(moodCheckboxes).map(m => m.checked)
        };
        localStorage.setItem(getSaveKey(), JSON.stringify(data));
        document.getElementById('save-status').innerText = "Changes saved for " + datePicker.value;

        const today = datePicker.value;

let studyLog = JSON.parse(localStorage.getItem("lifesync_study_log")) || {};
studyLog[today] = { minutes: 60 }; // example 1 hour
localStorage.setItem("lifesync_study_log", JSON.stringify(studyLog));

document.dispatchEvent(new Event("lifesync:update"));

    }

    function loadData() {
        const saved = JSON.parse(localStorage.getItem(getSaveKey()));
        
        // Reset all fields first
        document.querySelectorAll('.task-input').forEach(i => i.value = "");
        document.querySelectorAll('input[type="checkbox"]').forEach(i => i.checked = false);
        document.querySelectorAll('.icon').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('textarea').forEach(i => i.value = "");
        
        if (saved) {
            document.querySelectorAll('.task-input').forEach((input, i) => input.value = saved.tasks[i] || "");
            const priorityItems = document.querySelectorAll('#priority-list .item');
            saved.priorities.forEach((p, i) => {
                if(priorityItems[i]) {
                    priorityItems[i].querySelector('input[type="text"]').value = p.text;
                    priorityItems[i].querySelector('input[type="checkbox"]').checked = p.checked;
                }
            });
            document.querySelectorAll('#water-tracker .icon').forEach((icon, i) => { if(saved.water[i]) icon.classList.add('active'); });
            document.querySelectorAll('#sleep-tracker .icon').forEach((icon, i) => { if(saved.sleep[i]) icon.classList.add('active'); });
            document.getElementById('notes').value = saved.notes || "";
            document.getElementById('meal-b').value = saved.meals[0] || "";
            document.getElementById('meal-l').value = saved.meals[1] || "";
            document.getElementById('meal-d').value = saved.meals[2] || "";
            document.getElementById('meal-s').value = saved.meals[3] || "";
            moodCheckboxes.forEach((box, i) => box.checked = saved.mood[i]);
        }
        highlightDay();
        updateWaterCount();
    }

    function updateWaterCount() {
        const count = document.querySelectorAll('#water-tracker .icon.active').length;
        document.getElementById('water-count').innerText = `${count}/8`;
    }

    // 4. Listeners
    datePicker.addEventListener('change', loadData);
    
    document.addEventListener('input', (e) => {
        if(e.target.type === "checkbox" && e.target.closest('.mood-options')) {
            moodCheckboxes.forEach(box => { if(box !== e.target) box.checked = false; });
        }
        saveData();
    });

    document.querySelectorAll('.tracker').forEach(t => {
        t.addEventListener('click', (e) => {
            if(e.target.classList.contains('icon')) {
                e.target.classList.toggle('active');
                updateWaterCount();
                saveData();
            }
        });
    });

    document.getElementById('clear-day-btn').addEventListener('click', () => {
        if(confirm("Clear everything for this specific day?")) {
            localStorage.removeItem(getSaveKey());
            loadData();
        }
    });

    loadData(); // Initial load
});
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
