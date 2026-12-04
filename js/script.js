document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEYS = {
    TASKS: "life_dashboard_tasks",
    LINKS: "life_dashboard_links",
    NAME: "life_dashboard_user_name",
    THEME: "life_dashboard_theme",
    POMODORO_MINS: "life_dashboard_pomodoro_mins",
    SORT_ORDER: "life_dashboard_sort_order"
  };

  // Greeting & Theme Elements
  const clockEl = document.getElementById("clock");
  const dateEl = document.getElementById("date");
  const greetingEl = document.getElementById("greeting");
  const editNameBtn = document.getElementById("edit-name-btn");
  const nameForm = document.getElementById("name-form");
  const nameInput = document.getElementById("name-input");
  const cancelNameBtn = document.getElementById("cancel-name-btn");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");

  // Timer Elements
  const pomodoroConfigForm = document.getElementById("pomodoro-config-form");
  const pomodoroMinutesInput = document.getElementById("pomodoro-minutes-input");
  const timerDisplayEl = document.getElementById("timer-display");
  const progressCircle = document.getElementById("progress-ring-circle");
  const startTimerBtn = document.getElementById("start-timer-btn");
  const stopTimerBtn = document.getElementById("stop-timer-btn");
  const resetTimerBtn = document.getElementById("reset-timer-btn");

  // Tasks Elements
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskErrorEl = document.getElementById("task-error");
  const taskListEl = document.getElementById("task-list");
  const taskSortSelect = document.getElementById("task-sort-select");

  // Quick Links Elements
  const linkForm = document.getElementById("link-form");
  const linkNameInput = document.getElementById("link-name-input");
  const linkUrlInput = document.getElementById("link-url-input");
  const linksContainerEl = document.getElementById("links-container");

  // State
  let userName = localStorage.getItem(STORAGE_KEYS.NAME) || "";
  let sortOrder = localStorage.getItem(STORAGE_KEYS.SORT_ORDER) || "default";
  let pomodoroMinutes = parseInt(localStorage.getItem(STORAGE_KEYS.POMODORO_MINS), 10) || 25;
  let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];
  let quickLinks = JSON.parse(localStorage.getItem(STORAGE_KEYS.LINKS)) || [
    { id: 1, name: "Google", url: "https://www.google.com" },
    { id: 2, name: "Gmail", url: "https://mail.google.com" },
    { id: 3, name: "Calendar", url: "https://calendar.google.com" }
  ];

  // 1. Light / Dark Mode
  function applyTheme(theme) {
    if (theme === "dark") {
      document.body.classList.add("dark-mode");
      themeToggleBtn.textContent = "Light Mode";
    } else {
      document.body.classList.remove("dark-mode");
      themeToggleBtn.textContent = "Dark Mode";
    }
  }

  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
  applyTheme(savedTheme);

  themeToggleBtn.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-mode");
    const newTheme = isDark ? "dark" : "light";
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
    themeToggleBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  });

  // 2. Clock, Date & Custom Greeting
  function updateClockAndGreeting() {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    clockEl.textContent = `${hours}:${minutes}:${seconds}`;

    const dateOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    };
    dateEl.textContent = now.toLocaleDateString("en-US", dateOptions);

    const hourNum = now.getHours();
    let timeGreeting = "Good Morning";
    if (hourNum >= 12 && hourNum < 18) {
      timeGreeting = "Good Afternoon";
    } else if (hourNum >= 18) {
      timeGreeting = "Good Evening";
    }

    greetingEl.textContent = userName ? `${timeGreeting}, ${userName}` : timeGreeting;
  }

  editNameBtn.addEventListener("click", () => {
    nameInput.value = userName;
    nameForm.classList.remove("hidden");
    nameInput.focus();
  });

  cancelNameBtn.addEventListener("click", () => {
    nameForm.classList.add("hidden");
  });

  nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    userName = nameInput.value.trim();
    localStorage.setItem(STORAGE_KEYS.NAME, userName);
    nameForm.classList.add("hidden");
    updateClockAndGreeting();
  });

  updateClockAndGreeting();
  setInterval(updateClockAndGreeting, 1000);

  // 3. Focus Timer with Progress Ring
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
  progressCircle.style.strokeDashoffset = 0;

  pomodoroMinutesInput.value = pomodoroMinutes;
  let totalSeconds = pomodoroMinutes * 60;
  let remainingSeconds = totalSeconds;
  let timerInterval = null;

  function renderTimer() {
    const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
    const secs = String(remainingSeconds % 60).padStart(2, "0");
    timerDisplayEl.textContent = `${mins}:${secs}`;

    const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    const offset = circumference * (1 - progress);
    progressCircle.style.strokeDashoffset = offset;
  }

  pomodoroConfigForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newMinutes = parseInt(pomodoroMinutesInput.value, 10);
    if (isNaN(newMinutes) || newMinutes < 1 || newMinutes > 180) return;

    clearInterval(timerInterval);
    timerInterval = null;
    pomodoroMinutes = newMinutes;
    localStorage.setItem(STORAGE_KEYS.POMODORO_MINS, String(pomodoroMinutes));
    totalSeconds = pomodoroMinutes * 60;
    remainingSeconds = totalSeconds;
    renderTimer();
  });

  startTimerBtn.addEventListener("click", () => {
    if (timerInterval !== null) return;
    timerInterval = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds--;
        renderTimer();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        alert("Focus session completed.");
      }
    }, 1000);
  });

  stopTimerBtn.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
  });

  resetTimerBtn.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    totalSeconds = pomodoroMinutes * 60;
    remainingSeconds = totalSeconds;
    renderTimer();
  });

  renderTimer();

  // 4. Tasks (Duplicate Prevention & Sort)
  taskSortSelect.value = sortOrder;

  function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }

  function showTaskError(message) {
    taskErrorEl.textContent = message;
    if (message) {
      setTimeout(() => {
        taskErrorEl.textContent = "";
      }, 3000);
    }
  }

  function getSortedTasks() {
    const copy = [...tasks];
    switch (sortOrder) {
      case "az":
        return copy.sort((a, b) => a.text.localeCompare(b.text));
      case "za":
        return copy.sort((a, b) => b.text.localeCompare(a.text));
      case "pending":
        return copy.sort((a, b) => Number(a.completed) - Number(b.completed));
      case "completed":
        return copy.sort((a, b) => Number(b.completed) - Number(a.completed));
      case "default":
      default:
        return copy;
    }
  }

  function renderTasks() {
    taskListEl.innerHTML = "";
    const displayedTasks = getSortedTasks();

    displayedTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-item";

      const leftDiv = document.createElement("div");
      leftDiv.className = "task-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        saveTasks();
        renderTasks();
      });

      const span = document.createElement("span");
      span.className = `task-text ${task.completed ? "completed" : ""}`;
      span.textContent = task.text;

      leftDiv.appendChild(checkbox);
      leftDiv.appendChild(span);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        const updatedText = prompt("Edit task:", task.text);
        if (updatedText === null) return;
        const trimmed = updatedText.trim();
        if (!trimmed) return;

        const isDuplicate = tasks.some(
          (t) => t.id !== task.id && t.text.toLowerCase() === trimmed.toLowerCase()
        );
        if (isDuplicate) {
          showTaskError("Duplicate task is not allowed.");
          return;
        }

        task.text = trimmed;
        saveTasks();
        renderTasks();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger btn-sm";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveTasks();
        renderTasks();
      });

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(leftDiv);
      li.appendChild(actionsDiv);
      taskListEl.appendChild(li);
    });
  }

  taskSortSelect.addEventListener("change", (e) => {
    sortOrder = e.target.value;
    localStorage.setItem(STORAGE_KEYS.SORT_ORDER, sortOrder);
    renderTasks();
  });

  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    const isDuplicate = tasks.some(
      (task) => task.text.toLowerCase() === text.toLowerCase()
    );

    if (isDuplicate) {
      showTaskError("Duplicate task is not allowed.");
      return;
    }

    tasks.push({
      id: Date.now(),
      text,
      completed: false
    });

    saveTasks();
    renderTasks();
    taskInput.value = "";
    showTaskError("");
  });

  renderTasks();

  // 5. Quick Links
  function saveLinks() {
    localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(quickLinks));
  }

  function normalizeUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `https://${trimmed}`;
  }

  function renderLinks() {
    linksContainerEl.innerHTML = "";

    quickLinks.forEach((link) => {
      const pill = document.createElement("div");
      pill.className = "link-pill";

      const anchor = document.createElement("a");
      anchor.className = "link-anchor";
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.textContent = link.name;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "link-remove";
      removeBtn.setAttribute("aria-label", `Remove ${link.name}`);
      removeBtn.textContent = "x";
      removeBtn.addEventListener("click", () => {
        quickLinks = quickLinks.filter((item) => item.id !== link.id);
        saveLinks();
        renderLinks();
      });

      pill.appendChild(anchor);
      pill.appendChild(removeBtn);
      linksContainerEl.appendChild(pill);
    });
  }

  linkForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = linkNameInput.value.trim();
    const rawUrl = linkUrlInput.value.trim();
    if (!name || !rawUrl) return;

    quickLinks.push({
      id: Date.now(),
      name,
      url: normalizeUrl(rawUrl)
    });

    saveLinks();
    renderLinks();
    linkNameInput.value = "";
    linkUrlInput.value = "";
  });

  renderLinks();
});