let habits = JSON.parse(localStorage.getItem("habits")) || [];
let currentView = "weekly";
let chart;

// Open modal
document.getElementById("addBtn").onclick = () => {
  document.getElementById("habitModal").style.display = "flex";
};
function closeModal() {
  document.getElementById("habitModal").style.display = "none";
}

// Dark Mode
document.getElementById("darkModeBtn").onclick = () => {
  document.body.classList.toggle("dark");
};

// Add Habit
function addHabit() {
  const emoji = document.getElementById("habitEmoji").value || "✅";
  const name = document.getElementById("habitName").value.trim();
  if (!name) return;

  const habit = {
    emoji,
    name,
    streak: 0,
    completedDays: {}
  };

  habits.push(habit);
  saveHabits();
  renderHabits();
  document.getElementById("habitEmoji").value = "";
  document.getElementById("habitName").value = "";
  closeModal();
}

// Toggle day
function toggleDay(habitIndex, dayKey) {
  const habit = habits[habitIndex];
  if (habit.completedDays[dayKey]) {
    delete habit.completedDays[dayKey];
  } else {
    habit.completedDays[dayKey] = true;

    // Confetti 🎉
    confetti({ particleCount: 80, spread: 60 });
  }

  habit.streak = Object.keys(habit.completedDays).length;
  saveHabits();
  renderHabits();
}

// Save
function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

// Render
function renderHabits() {
  const list = document.getElementById("habitList");
  list.innerHTML = "";

  const days = generateDays(currentView);

  habits.forEach((habit, i) => {
    const card = document.createElement("div");
    card.className = "habit-card";
    card.draggable = true;
    card.ondragstart = (e) => e.dataTransfer.setData("text/plain", i);

    // Percent complete
    const percent = Math.round(Object.keys(habit.completedDays).length / days.length * 100);

    card.innerHTML = `
      <div class="habit-header">
        <span class="emoji">${habit.emoji}</span>
        <h2>${habit.name}</h2>
      </div>
      <div class="habit-stats">
        🔥 ${habit.streak} days | ${percent}%
      </div>
      <div class="calendar" id="cal-${i}"></div>
    `;

    list.appendChild(card);

    const cal = document.getElementById(`cal-${i}`);
    days.forEach(day => {
      const div = document.createElement("div");
      div.className = "day";
      div.innerText = day.label;
      if (habit.completedDays[day.key]) div.classList.add("done");
      div.onclick = () => toggleDay(i, day.key);
      cal.appendChild(div);
    });
  });

  updateChart();
  updateBadges();
}

// Generate days
function generateDays(view) {
  const today = new Date();
  const days = [];

  if (view === "weekly") {
    const start = today.getDate() - today.getDay();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), start + i);
      days.push({ key: d.toDateString(), label: d.toLocaleDateString("en-US", { weekday: "short" })[0] });
    }
  } else if (view === "monthly") {
    const month = today.getMonth();
    const year = today.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      days.push({ key: d.toDateString(), label: i });
    }
  } else if (view === "yearly") {
    for (let i = 0; i < 12; i++) {
      days.push({ key: `${today.getFullYear()}-${i}`, label: new Date(2000, i, 1).toLocaleString("en-US", { month: "short" }) });
    }
  }

  return days;
}

// Switch tabs
function switchView(view) {
  currentView = view;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelector(`.tab:nth-child(${view === "weekly" ? 1 : view === "monthly" ? 2 : 3})`).classList.add("active");
  renderHabits();
}

// Chart.js
function updateChart() {
  const ctx = document.getElementById("progressChart");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: habits.map(h => h.name),
      datasets: [{
        label: "% Complete",
        data: habits.map(h => Object.keys(h.completedDays).length),
        backgroundColor: ["#ff7eb3","#64b5f6","#81c784","#ffd54f"]
      }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
  });
}

// Badges
function updateBadges() {
  const list = document.getElementById("badgeList");
  list.innerHTML = "";

  habits.forEach(habit => {
    if (habit.streak >= 5) list.innerHTML += `<li>🌱 ${habit.name} - 5 Day Streak</li>`;
    if (habit.streak >= 30) list.innerHTML += `<li>⚡ ${habit.name} - 30 Day Streak</li>`;
    if (habit.streak >= 100) list.innerHTML += `<li>💎 ${habit.name} - 100 Day Master</li>`;
  });
}

// Init
renderHabits();
