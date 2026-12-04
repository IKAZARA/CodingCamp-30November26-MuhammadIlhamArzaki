# Implementation Plan: Life Dashboard

## Overview

Implement the Life Dashboard as three static files (`index.html`, `css/style.css`, `js/script.js`) with no framework or build step. All code runs in the browser; state is persisted through the `localStorage` API. The implementation follows the design's closed-module pattern: a single `DOMContentLoaded` callback in `js/script.js` owns all state variables and sub-module functions.

## Tasks

- [x] 1. Scaffold HTML structure and CSS design tokens
  - Write the full `index.html` with all four widget cards: Greeting, Focus Timer, Tasks, Quick Links
  - Include all required DOM element IDs: `clock`, `date`, `greeting`, `edit-name-btn`, `name-form`, `name-input`, `cancel-name-btn`, `theme-toggle-btn`, `timer-ring-progress`, `timer-display`, `start-timer-btn`, `stop-timer-btn`, `reset-timer-btn`, `pomodoro-config-form`, `pomodoro-minutes-input`, `task-form`, `task-input`, `task-error`, `task-list`, `task-sort-select`, `link-form`, `link-name-input`, `link-url-input`, `links-container`
  - Add SVG ring markup: `<circle id="timer-ring-progress" class="timer-ring-progress" cx="60" cy="60" r="52"/>` inside a `viewBox="0 0 120 120"` SVG
  - Define all CSS custom properties (design tokens) in `:root` and their `body.dark-mode` overrides: `--bg`, `--card-bg`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--danger`, `--border`, etc.
  - Style `.timer-ring-progress` with `stroke-dasharray: 326.73` and `stroke-dashoffset: 0`; add `.warning` class rule that overrides `stroke` to `var(--danger)`
  - Add `.hidden { display: none !important }` utility class and `name-form` starts with this class applied
  - _Requirements: 1.1, 1.2, 4.1, 5.6, 6.1, 6.2, 14.3_

- [ ] 2. Implement LocalStorage bootstrap and theme module
  - [x] 2.1 Define the `STORAGE_KEYS` constant and all six keys: `life_dashboard_tasks`, `life_dashboard_links`, `life_dashboard_user_name`, `life_dashboard_theme`, `life_dashboard_pomodoro_mins`, `life_dashboard_sort_order`
    - Read all persisted values from `localStorage` before any widget initialisation
    - _Requirements: 15.1, 15.2_
  - [-] 2.2 Implement `applyTheme(theme)` — adds/removes `dark-mode` class on `<body>` and updates the toggle button label; call it on load with the stored theme or `"light"` default
    - Wire the `theme-toggle-btn` click handler: toggle class, derive new theme string, persist to `localStorage`, update button label
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [ ]* 2.3 Write unit tests for `applyTheme`
    - Test: loading with `life_dashboard_theme = "dark"` applies `dark-mode` class before render
    - Test: clicking the toggle adds and then removes `dark-mode` on successive clicks
    - Test: `localStorage` is updated after each toggle
    - _Requirements: 4.2, 4.3, 4.4_

- [ ] 3. Implement Greeting module (clock, date, greeting, name)
  - [-] 3.1 Implement `getGreetingText(hour)` — returns `"Good Morning"` for hours 0–11, `"Good Afternoon"` for 12–17, `"Good Evening"` for 18–23
    - _Requirements: 2.1, 2.2, 2.3_
  - [ ]* 3.2 Write property test for `getGreetingText`
    - **Property 1: Greeting text is correct for every valid hour**
    - **Validates: Requirements 2.1, 2.2, 2.3**
  - [~] 3.3 Implement `updateClockAndGreeting()` — formats current time as `HH:MM:SS` (zero-padded), formats date with `toLocaleDateString` options `{weekday:"long", year:"numeric", month:"long", day:"numeric"}`, derives greeting via `getGreetingText`, appends `, <name>` when `userName` is non-empty; call once on load and schedule with `setInterval` at 1000 ms
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4_
  - [ ]* 3.4 Write property test for greeting with name
    - **Property 2: Greeting includes name when name is non-empty**
    - **Validates: Requirements 2.4**
  - [~] 3.5 Wire name-entry form: `edit-name-btn` reveals `name-form` and focuses `name-input`; `cancel-name-btn` hides `name-form` without changes; `name-form` submit trims input, rejects empty strings, persists to `localStorage`, hides form, calls `updateClockAndGreeting()`
    - On load: if `life_dashboard_user_name` exists in `localStorage`, apply it to `userName` so the greeting renders correctly on first paint
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [~] 4. Checkpoint — Greeting and theme smoke test
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement pure timer functions and SVG ring
  - [~] 5.1 Implement `formatTime(seconds)` — converts an integer `[0, 10800]` to `MM:SS` with zero-padding
    - _Requirements: 5.6_
  - [ ]* 5.2 Write property test for `formatTime`
    - **Property 6: Timer display round-trip**
    - **Validates: Requirements 5.6**
  - [~] 5.3 Implement `ringOffset(remaining, total)` — returns `circumference × (1 − remaining / total)` where `circumference = 326.73`; clamps to `[0, 326.73]`
    - _Requirements: 6.1_
  - [ ]* 5.4 Write property test for `ringOffset`
    - **Property 7: Ring offset is bounded**
    - **Validates: Requirements 6.1**
  - [~] 5.5 Implement `updateTimerRing()` — reads `remainingSeconds` and `totalSeconds`, sets `stroke-dashoffset` on `#timer-ring-progress` via `ringOffset`, adds/removes class `warning` based on `remainingSeconds < 300`
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 6. Implement Timer module (countdown, controls, config)
  - [~] 6.1 Initialise timer state: load `pomodoroMinutes` from `localStorage` or default `25`; set `remainingSeconds = pomodoroMinutes * 60`; call `renderTimer()` and `updateTimerRing()` on load
    - Implement `renderTimer()` — calls `formatTime(remainingSeconds)` and writes result to `#timer-display`; also calls `updateTimerRing()`
    - _Requirements: 5.1, 5.6, 6.1_
  - [~] 6.2 Wire `pomodoro-config-form` submit: parse input as integer, reject values outside `[1, 180]` or non-integer (silent ignore), clear running interval, update `pomodoroMinutes`, persist to `localStorage`, reset `remainingSeconds`, call `renderTimer()`
    - Populate `pomodoro-minutes-input` with the loaded `pomodoroMinutes` value on page load
    - _Requirements: 7.1, 7.2, 7.3_
  - [~] 6.3 Wire `start-timer-btn`: no-op if `timerInterval !== null`; start `setInterval` at 1000 ms that decrements `remainingSeconds`, calls `renderTimer()`, and on reaching zero clears the interval and notifies the user
    - Wire `stop-timer-btn`: clears interval, sets `timerInterval = null`
    - Wire `reset-timer-btn`: clears interval, restores `remainingSeconds = pomodoroMinutes * 60`, calls `renderTimer()` (which also resets the ring and removes `warning` class)
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 6.3_

- [~] 7. Checkpoint — Timer smoke test
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement Task module — CRUD and persistence
  - [~] 8.1 Implement `saveTasks()` — serialises the `tasks` array to `localStorage` under `life_dashboard_tasks`
    - Implement `showTaskError(message)` — sets `#task-error` text; when message is non-empty, schedules a `setTimeout` to clear it after 3000 ms
    - _Requirements: 8.3, 8.5, 15.3_
  - [~] 8.2 Implement `renderTasks()` — clears `#task-list`, iterates `getSortedTasks()`, builds each `<li>` with: a checkbox (checked state = `task.completed`), a `<span>` with class `task-text` (plus class `completed` when done), an Edit button, and a Delete button; appends to list
    - Completed tasks render with `text-decoration: line-through` via the `.completed` CSS class
    - _Requirements: 9.1, 9.2, 11.1, 11.2_
  - [~] 8.3 Wire `task-form` submit: trim input, reject empty, check for case-insensitive duplicate across `tasks` array — if duplicate call `showTaskError`; otherwise push `{ id: Date.now(), text, completed: false }`, call `saveTasks()`, `renderTasks()`, clear input
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [ ]* 8.4 Write property tests for task creation
    - **Property 8: Task creation stores trimmed text with completed = false**
    - **Validates: Requirements 8.2**
    - **Property 9: Duplicate detection is case-insensitive and trim-invariant**
    - **Validates: Requirements 8.4**
  - [~] 8.5 Wire checkbox `change` handler in `renderTasks`: update `task.completed`, call `saveTasks()` and `renderTasks()`
    - Wire Delete button `click` handler: filter task out of array, call `saveTasks()` and `renderTasks()`
    - _Requirements: 9.1, 9.3_
  - [ ]* 8.6 Write property tests for complete and delete
    - **Property 10: Completion toggle is its own inverse**
    - **Validates: Requirements 9.1**
    - **Property 11: Deletion removes exactly the targeted task**
    - **Validates: Requirements 9.3**

- [ ] 9. Implement inline task editing (no `prompt()`)
  - [~] 9.1 Replace the Edit button handler in `renderTasks` with an inline edit flow: clicking Edit replaces the `<span>` with a `.task-edit-input` pre-filled with `task.text` and focuses it; replaces Edit with Save and Cancel buttons
    - _Requirements: 10.1, 10.2_
  - [~] 9.2 Wire Save: trim new value, reject empty, check case-insensitive duplicate against all other tasks — if duplicate call `showTaskError`; otherwise update `task.text`, call `saveTasks()` and `renderTasks()`
    - Wire Cancel: call `renderTasks()` without saving (restores original display)
    - _Requirements: 10.3, 10.4, 10.5_

- [ ] 10. Implement task sort
  - [~] 10.1 Implement `getSortedTasks()` — returns a shallow copy of `tasks` sorted by the current `sortOrder`: `"default"` (insertion order), `"az"` (localeCompare), `"za"` (reverse localeCompare), `"pending"` (incomplete first), `"completed"` (complete first); never mutates the original array
    - _Requirements: 11.1, 11.4_
  - [ ]* 10.2 Write property test for `getSortedTasks`
    - **Property 5: Task sort preserves all tasks without mutating the source array**
    - **Validates: Requirements 11.2, 11.4**
  - [~] 10.3 Populate `#task-sort-select` options (values: `default`, `az`, `za`, `pending`, `completed`); on load set `select.value` to the stored `sortOrder`; wire `change` handler to update `sortOrder`, persist to `localStorage`, call `renderTasks()`
    - On load: read `life_dashboard_sort_order` from `localStorage` and apply before the first `renderTasks()` call
    - _Requirements: 11.1, 11.2, 11.3_

- [~] 11. Checkpoint — Task module tests
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Implement Links module
  - [~] 12.1 Implement `normalizeUrl(raw)` — trims input; if it already starts with `http://` or `https://` (case-insensitive), return as-is; otherwise prepend `https://`
    - _Requirements: 12.3_
  - [ ]* 12.2 Write property tests for `normalizeUrl`
    - **Property 3: URL normalization is idempotent**
    - **Validates: Requirements 12.3**
    - **Property 4: URL normalization preserves valid schemes**
    - **Validates: Requirements 12.3**
  - [~] 12.3 Implement `saveLinks()` — serialises `quickLinks` to `localStorage` under `life_dashboard_links`
    - Initialise `quickLinks` from `localStorage` on load; fall back to the three default links `[{id:1,name:"Google",url:"https://www.google.com"},{id:2,name:"Gmail",url:"https://mail.google.com"},{id:3,name:"Calendar",url:"https://calendar.google.com"}]` only when the key is absent
    - _Requirements: 12.5, 15.1, 15.2_
  - [~] 12.4 Implement `renderLinks()` — clears `#links-container`, builds a `.link-pill` for each link containing an `<a>` with `target="_blank" rel="noopener noreferrer"` and a remove button with `aria-label`
    - Wire remove button: filter link out of array, call `saveLinks()` and `renderLinks()`
    - _Requirements: 13.1, 13.2, 13.3_
  - [~] 12.5 Wire `link-form` submit: trim name and raw URL, skip if either is empty, call `normalizeUrl` on the URL, push `{ id: Date.now(), name, url }`, call `saveLinks()`, `renderLinks()`, clear both inputs
    - _Requirements: 12.1, 12.2, 12.4_

- [ ] 13. Implement responsive CSS layout
  - [~] 13.1 Style the `.dashboard` as a two-column CSS Grid (`grid-template-columns: repeat(2, 1fr)`) with the `.greeting-card` spanning both columns (`grid-column: 1 / -1`)
    - _Requirements: 14.1_
  - [~] 13.2 Add `@media (max-width: 720px)` breakpoint that sets `.dashboard` to a single column; adjust font sizes for `.clock` and `.greeting` as needed
    - Confirm the entire layout uses only `index.html`, `css/style.css`, and `js/script.js` — no additional asset files
    - _Requirements: 14.2, 14.3_

- [ ] 14. Wire full initialisation sequence and integration
  - [~] 14.1 Ensure the top-level `DOMContentLoaded` callback reads all six `localStorage` keys first, then calls each module's init in order: `applyTheme` → `updateClockAndGreeting` + `setInterval` → timer init → `renderTasks` → `renderLinks`
    - Confirm all event listeners are attached after their respective init calls
    - _Requirements: 15.1, 15.2, 15.3_
  - [ ]* 14.2 Write integration smoke tests
    - Test: all six `localStorage` keys are present after first interaction with each widget
    - Test: refreshing the page restores name, theme, tasks, links, timer duration, and sort order
    - Test: page loads without JS errors in a modern browser
    - _Requirements: 15.1, 15.2, 15.3_

- [~] 15. Final checkpoint — Full integration and all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at module boundaries
- Property tests use [fast-check](https://fast-check.dev/) with a minimum of 100 iterations per property; each test file should include the tag comment `// Feature: life-dashboard, Property <N>: <property_text>`
- Pure functions (`getGreetingText`, `formatTime`, `ringOffset`, `normalizeUrl`, `getSortedTasks`) must be extractable to a testable scope (e.g. assigned to `window` in a test harness or moved to a separate module file) before property tests are run
- `prompt()` must not be used for inline task editing — the design requires a `.task-edit-input` element rendered directly in the task list item

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "3.1"] },
    { "id": 3, "tasks": ["2.3", "3.2", "3.3"] },
    { "id": 4, "tasks": ["3.4", "3.5"] },
    { "id": 5, "tasks": ["4"] },
    { "id": 6, "tasks": ["5.1", "5.3"] },
    { "id": 7, "tasks": ["5.2", "5.4", "5.5"] },
    { "id": 8, "tasks": ["6.1"] },
    { "id": 9, "tasks": ["6.2", "6.3"] },
    { "id": 10, "tasks": ["7"] },
    { "id": 11, "tasks": ["8.1"] },
    { "id": 12, "tasks": ["8.2", "8.3"] },
    { "id": 13, "tasks": ["8.4", "8.5"] },
    { "id": 14, "tasks": ["8.6", "9.1"] },
    { "id": 15, "tasks": ["9.2"] },
    { "id": 16, "tasks": ["10.1"] },
    { "id": 17, "tasks": ["10.2", "10.3"] },
    { "id": 18, "tasks": ["11"] },
    { "id": 19, "tasks": ["12.1"] },
    { "id": 20, "tasks": ["12.2", "12.3"] },
    { "id": 21, "tasks": ["12.4", "12.5"] },
    { "id": 22, "tasks": ["13.1"] },
    { "id": 23, "tasks": ["13.2"] },
    { "id": 24, "tasks": ["14.1"] },
    { "id": 25, "tasks": ["14.2"] },
    { "id": 26, "tasks": ["15"] }
  ]
}
```
