// Grab elements
const titleInput = document.getElementById('title');
const descInput = document.getElementById('description');
const dueDateInput = document.getElementById('dueDate');
const addBtn = document.getElementById('addBtn');
const assignmentList = document.getElementById('assignmentList');

// Load assignments from localStorage
// let assignments = JSON.parse(localStorage.getItem('assignments')) || [];
let assignments = JSON.parse(localStorage.getItem('lifesync_tasks')) || [];


// Function to save to localStorage
function saveAssignments() {
    // localStorage.setItem('assignments', JSON.stringify(assignments));
    localStorage.setItem('lifesync_tasks', JSON.stringify(assignments));

}

// Function to render assignments
function renderAssignments() {
    assignmentList.innerHTML = '';
    assignments.forEach((assignment, index) => {
        const li = document.createElement('li');
        li.className = 'assignment-item' + (assignment.completed ? ' completed' : '');
        li.innerHTML = `
            <strong>${assignment.title}</strong>
            <p>${assignment.description}</p>
            ${assignment.dueDate ? `<small>Due: ${assignment.dueDate}</small>` : ''}
            <div class="assignment-actions">
                <button class="complete">${assignment.completed ? 'Undo' : 'Complete'}</button>
                <button class="edit">Edit</button>
                <button class="delete">Delete</button>
            </div>
        `;
        assignmentList.appendChild(li);

        // Complete button
        li.querySelector('.complete').addEventListener('click', () => {
            assignments[index].completed = !assignments[index].completed;
            saveAssignments();
            renderAssignments();
        });

        // Edit button
        li.querySelector('.edit').addEventListener('click', () => {
            const newTitle = prompt('Edit Title', assignment.title);
            const newDesc = prompt('Edit Description', assignment.description);
            if (newTitle) assignments[index].title = newTitle;
            if (newDesc) assignments[index].description = newDesc;
            saveAssignments();
            renderAssignments();
        });

        // Delete button
        li.querySelector('.delete').addEventListener('click', () => {
            assignments.splice(index, 1);
            saveAssignments();
            renderAssignments();
        });
    });
}

// Add new assignment
addBtn.addEventListener('click', () => {
    const title = titleInput.value.trim();
    const description = descInput.value.trim();
    const dueDate = dueDateInput.value;

    if (!title) {
        alert('Title cannot be empty');
        return;
    }

    assignments.push({ title, description, dueDate, completed: false });
    saveAssignments();
    renderAssignments();

    // Clear inputs
    titleInput.value = '';
    descInput.value = '';
    dueDateInput.value = '';
});

// Initial render
renderAssignments();

// Back button functionality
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

