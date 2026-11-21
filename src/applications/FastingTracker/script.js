let fastingStart = null;
let fastingInterval = null;
let milestones = [];

// Load milestones from JSON
async function loadMilestones() {
    const response = await fetch('milestones.json');
    milestones = await response.json();
    milestones.sort((a, b) => a.hours - b.hours);
    renderTimeline();
}

// Render timeline (current fast)
function renderTimeline() {
    const timeline = document.getElementById('milestones');
    timeline.innerHTML = '';
    milestones.forEach(m => {
        const li = document.createElement('li');
        li.textContent = `${m.hours}h: ${m.description}`;
        if (m.warning) li.classList.add('warning');
        li.title = m.description;  // Keep the tooltip
        li.id = `milestone-${m.hours}`;
        timeline.appendChild(li);
    });
}

// Update progress, milestones, and live elapsed time
function updateProgress() {
    if (!fastingStart || milestones.length === 0) return;

    const now = new Date();
    const elapsedMs = now - fastingStart;
    const elapsedHours = elapsedMs / (1000 * 60 * 60);

    milestones.forEach(m => {
        const li = document.getElementById(`milestone-${m.hours}`);
        if (!li) return;


        if (elapsedHours >= m.hours) {
            li.classList.add('reached');
            li.classList.remove('locked');

            if (m.warning) {
                // Optional: trigger alert popup once
                if (!li.dataset.alertShown) {
                    alert(`Warning: ${m.description}`);
                    li.dataset.alertShown = true;
                }
            }
        } else {
            li.classList.remove('reached');
            li.classList.add('locked');
        }
    });

    // Update elapsed time and progress bar (same as before)
    const days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((elapsedMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((elapsedMs % (1000 * 60)) / 1000);
    document.getElementById('fasted-duration').textContent =
        `${days}d ${hours}h ${minutes}m ${seconds}s`;

    const progressBarTotal = document.getElementById('progressTotal');
    const maxHours = milestones[milestones.length - 1].hours;
    const percent = Math.min((elapsedHours / maxHours) * 100, 100);
    progressBarTotal.style.width = percent + '%';

    // Progress toward next milestone
    const progressBarNext = document.getElementById('progressNext');

    let lastMilestoneHours = 0;
    let nextMilestoneHours = milestones[milestones.length - 1].hours; // default to final

    for (let i = 0; i < milestones.length; i++) {
        if (elapsedHours >= milestones[i].hours) {
            lastMilestoneHours = milestones[i].hours;
        } else {
            nextMilestoneHours = milestones[i].hours;
            break;
        }
    }

    const elapsedSinceLast = elapsedHours - lastMilestoneHours;
    const interval = nextMilestoneHours - lastMilestoneHours;
    const percentNext = Math.min((elapsedSinceLast / interval) * 100, 100);
    progressBarNext.style.width = percentNext + '%';
}

// Start fasting manually
function startFastManual() {
    const input = document.getElementById('start-time').value;
    if (!input) {
        alert('Please select a start time.');
        return;
    }
    startFast(new Date(input));
}

// Quick start fasting (now)
function quickStartFast() {
    const now = new Date();
    document.getElementById('start-time').value = now.toISOString().slice(0,16);
    startFast(now);
}

// Common start function
function startFast(startDate) {
    fastingStart = startDate;
    saveActiveFast();
    document.getElementById('progress-container').classList.remove('hidden');
    document.getElementById('start-btn').disabled = true;
    document.getElementById('quick-start-btn').disabled = true;
    document.getElementById('end-btn').disabled = false;
    updateProgress();
    if (fastingInterval) clearInterval(fastingInterval);
    fastingInterval = setInterval(updateProgress, 1000); // update every second
}

// End fasting
function endFast() {
    if (!fastingStart) return;
    const now = new Date();
    const durationHours = ((now - fastingStart) / (1000 * 60 * 60)).toFixed(2);

    // Save completed fast to history
    const history = JSON.parse(localStorage.getItem('fastHistory') || '[]');
    history.push({
        start: fastingStart.toISOString(),
        end: now.toISOString(),
        duration: durationHours
    });
    localStorage.setItem('fastHistory', JSON.stringify(history));

    fastingStart = null;
    document.getElementById('progress-container').classList.add('hidden');
    document.getElementById('end-btn').disabled = true;
    document.getElementById('progressTotal').style.width = '0%';
    document.getElementById('progressNext').style.width = '0%';
    document.getElementById('fasted-duration').textContent = '0d 0h 0m 0s';
    renderTimeline();
    renderHistory();
    clearActiveFast();
    if (fastingInterval) clearInterval(fastingInterval);
    document.getElementById('start-btn').disabled = false;
    document.getElementById('quick-start-btn').disabled = false;
    document.getElementById('end-btn').disabled = true;
}

// Render fasting history
function renderHistory() {
    const list = document.getElementById('history-list');
    const history = JSON.parse(localStorage.getItem('fastHistory') || '[]');
    list.innerHTML = '';

    if (history.length === 0) {
        list.innerHTML = '<li>No completed fasts yet.</li>';
        return;
    }

    history.forEach((fast, index) => {
        const li = document.createElement('li');
        li.classList.add('history-item');

        const text = document.createElement('span');
        text.textContent = `Start: ${new Date(fast.start).toLocaleString()}, End: ${new Date(fast.end).toLocaleString()}, Duration: ${fast.duration}h`;

        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => deleteHistoryItem(index));

        li.appendChild(text);
        li.appendChild(delBtn);
        list.appendChild(li);
    });
}

// Delete a single history item
function deleteHistoryItem(index) {
    const history = JSON.parse(localStorage.getItem('fastHistory') || '[]');
    history.splice(index, 1);
    localStorage.setItem('fastHistory', JSON.stringify(history));
    renderHistory();
}

// Clear all history
document.getElementById('clear-history-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all history?')) {
        localStorage.removeItem('fastHistory');
        renderHistory();
    }
});

// ---------- Active fast persistence ----------
function saveActiveFast() {
    localStorage.setItem('activeFast', JSON.stringify({
        start: fastingStart.toISOString()
    }));
}

function clearActiveFast() {
    localStorage.removeItem('activeFast');
}

// Check for active fast on page load and resume timer
async function checkActiveFast() {
    const active = JSON.parse(localStorage.getItem('activeFast'));
    if (active) {
        // Ensure milestones are loaded first
        if (milestones.length === 0) {
            await loadMilestones();
        }
        startFast(new Date(active.start));
    }
}

// Tabs logic
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));

        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');
    });
});

// Event listeners
document.getElementById('start-btn').addEventListener('click', startFastManual);
document.getElementById('quick-start-btn').addEventListener('click', quickStartFast);
document.getElementById('end-btn').addEventListener('click', endFast);

// Initialize
(async () => {
    await loadMilestones();
    renderHistory();
    checkActiveFast();
})();
