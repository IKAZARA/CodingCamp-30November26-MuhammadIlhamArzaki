# Design Document

## Overview

The Life Dashboard is a single-page personal productivity application delivered as three static files: `index.html`, `css/style.css`, and `js/script.js`. There is no build step, no framework, and no server. The entire application runs in the browser and persists all state through the `localStorage` API.

The page is divided into four widgets arranged in a responsive CSS Grid: a Greeting card spanning the full top row, and a Focus Timer, Task Manager, and Quick Links card filling the row below. Each widget is self-contained in terms of rendering and storage, yet they share a single JS module scope and a common set of CSS design tokens.

The implementation language is Vanilla JavaScript (ES2020, no modules). All DOM manipulation is imperative: the JS reads LocalStorage on `DOMContentLoaded`, then renders each widget, then attaches event listeners. Subsequent state changes follow a consistent pattern: mutate in-memory state → persist to LocalStorage → re-render the affected widget.

## Architecture

```mermaid
graph TD
    A[DOMContentLoaded] --> B[Read LocalStorage]
    B --> C[Apply Theme]
    B --> D[Init Greeting + Clock interval]
    B --> E[Init Timer]
    B --> F[Render Tasks]
    B --> G[Render Links]

    C --> H[User Interactions]
    D --> H
    E --> H
    F --> H
    G --> H

    H --> I{Mutate State}
    I --> J[Write LocalStorage]
    J --> K[Re-render Widget]
```

The application has no router, no component lifecycle, and no reactive data layer. Each widget function set (greeting, timer, tasks, links) is a closed group of functions sharing closure over their own slice of state.

**Interval management**: Two `setInterval` handles are live while the page is open:
1. The clock interval (1 s) — always running, updates the clock, date, and greeting text.
2. The timer countdown interval (1 s) — started and stopped by user action.

Both are referenced by module-level variables so they can be cleared on demand.

## Components and Interfaces

### Module Structure

All code lives inside a single `DOMContentLoaded` callback in `js/script.js`. Internal organisation:

```
DOMContentLoaded callback
├── STORAGE_KEYS  (constant object)
├── DOM references  (const declarations)
├── State variables  (let declarations)
│
├── Theme module
│   ├── applyTheme(theme: 'light' | 'dark'): void
│   └── themeToggleBtn click handler
│
├── Greeting module
│   ├── getGreetingText(hour: number): string
│   ├── updateClockAndGreeting(): void
│   └── nameForm, editNameBtn, cancelNameBtn event handlers
│
├── Timer module
│   ├── renderTimer(): void
│   ├── updateTimerRing(): void
│   ├── pomodoroConfigForm submit handler
│   ├── startTimerBtn, stopTimerBtn, resetTimerBtn click handlers
│   └── countdown setInterval body
│
├── Task module
│   ├── saveTasks(): void
│   ├── showTaskError(message: string): void
│   ├── getSortedTasks(): Task[]
│   ├── renderTasks(): void
│   ├── taskForm submit handler
│   └── taskSortSelect change handler
│
└── Links module
    ├── saveLinks(): void
    ├── normalizeUrl(raw: string): string
    ├── renderLinks(): void
    └── linkForm submit handler
```

### Public-ish Functions (called across sub-modules)

All functions are lexically scoped within the `DOMContentLoaded` callback; none are exported. Functions that contain testable pure logic are listed separately in the Data Models section.

### Event Flow

Each widget follows the same pattern:

```
User Action
  → Event handler
    → Validate input
      → If invalid: show error, return
    → Mutate state variable
    → Persist to localStorage
    → Re-render widget
```

Error messages (task duplicates, invalid timer input) are shown inline and auto-cleared after 3 seconds via `setTimeout`.

## Data Models

### LocalStorage Keys (STORAGE_KEYS)

| Key constant | localStorage key | Value type | Default |
|---|---|---|---|
| `TASKS` | `life_dashboard_tasks` | `Task[]` (JSON) | `[]` |
| `LINKS` | `life_dashboard_links` | `Link[]` (JSON) | default 3 links |
| `NAME` | `life_dashboard_user_name` | string | `""` |
| `THEME` | `life_dashboard_theme` | `"light"` \| `"dark"` | `"light"` |
| `POMODORO_MINS` | `life_dashboard_pomodoro_mins` | numeric string | `"25"` |
| `SORT_ORDER` | `life_dashboard_sort_order` | SortOrder string | `"default"` |

### Task

```javascript
{
  id: number,          // Date.now() at creation time — unique within session
  text: string,        // trimmed, non-empty
  completed: boolean   // false on creation
}
```

Duplicate detection compares `text.toLowerCase()` across the full task array.

### Link

```javascript
{
  id: number,   // Date.now() at creation time
  name: string, // trimmed display label
  url: string   // normalized — always starts with http:// or https://
}
```

Default links (rendered only when LocalStorage contains no link array):

```javascript
[
  { id: 1, name: "Google",   url: "https://www.google.com" },
  { id: 2, name: "Gmail",    url: "https://mail.google.com" },
  { id: 3, name: "Calendar", url: "https://calendar.google.com" }
]
```

### SortOrder

One of: `"default"` | `"az"` | `"za"` | `"pending"` | `"completed"`

Sort logic operates on a shallow copy of the tasks array; the stored array always remains in insertion order.

### Timer State

```javascript
// In-memory only — not stored as a single object
pomodoroMinutes: number  // persisted as POMODORO_MINS
remainingSeconds: number // derived: pomodoroMinutes * 60, never persisted
timerInterval: number | null  // setInterval handle
```

### SVG Ring Geometry

The timer ring is an SVG `<circle>` with `r="52"`, giving a circumference of `2π × 52 ≈ 326.73 px`. Progress is expressed as `stroke-dashoffset`:

```
offset = circumference × (1 − remainingSeconds / totalSeconds)
```

When `remainingSeconds < 300` (5 minutes), the class `warning` is added to the progress circle, switching `stroke` to `var(--danger)`.

### Pure Logic Functions

The following functions contain no DOM interaction and are the primary targets for property-based tests:

| Function | Signature | Description |
|---|---|---|
| `getGreetingText` | `(hour: number) => string` | Maps hour 0–23 to greeting string |
| `normalizeUrl` | `(raw: string) => string` | Prepends `https://` if no scheme present |
| `getSortedTasks` | `() => Task[]` | Returns sorted shallow copy of tasks |
| `formatTime` | `(seconds: number) => string` | Formats remaining seconds as `MM:SS` |
| `ringOffset` | `(remaining: number, total: number) => number` | Computes SVG stroke-dashoffset |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting text is correct for every valid hour

*For any* integer hour in [0, 23]: hours 0–11 SHALL produce "Good Morning", hours 12–17 SHALL produce "Good Afternoon", and hours 18–23 SHALL produce "Good Evening" — with no hour producing more than one result.

**Validates: Requirements 2.1, 2.2, 2.3**

---

### Property 2: Greeting includes name when name is non-empty

*For any* non-empty name string and any hour in [0, 23], the greeting output SHALL contain the substring `, <name>` (a comma, a space, then the name exactly as stored).

**Validates: Requirements 2.4**

---

### Property 3: URL normalization is idempotent

*For any* non-empty URL string, applying `normalizeUrl` twice SHALL produce the same result as applying it once.

**Validates: Requirements 12.3**

---

### Property 4: URL normalization preserves valid schemes

*For any* URL that already begins with `http://` or `https://`, `normalizeUrl` SHALL return it unchanged.

**Validates: Requirements 12.3**

---

### Property 5: Task sort preserves all tasks without mutating the source array

*For any* task array and any sort order value, `getSortedTasks` SHALL return an array of the same length containing the same task IDs as the original, and SHALL NOT alter the order or contents of the original array.

**Validates: Requirements 11.2, 11.4**

---

### Property 6: Timer display round-trip

*For any* integer `seconds` in [0, 10800] (0 to 180 minutes), parsing the `MM:SS` string produced by `formatTime(seconds)` back to seconds SHALL yield the original value.

**Validates: Requirements 5.6**

---

### Property 7: Ring offset is bounded

*For any* `remaining` in [0, total] where `total > 0`, `ringOffset(remaining, total)` SHALL return a value in [0, 326.73].

**Validates: Requirements 6.1**

---

### Property 8: Task creation stores trimmed text with completed = false

*For any* non-empty string (including strings with leading/trailing whitespace), creating a task from that input SHALL produce a Task object whose `text` equals the trimmed input and whose `completed` is `false`.

**Validates: Requirements 8.2**

---

### Property 9: Duplicate detection is case-insensitive and trim-invariant

*For any* existing task with text T, attempting to add a new task whose trimmed, lowercased text equals T.toLowerCase() SHALL be rejected — including inputs that differ from T only in case or surrounding whitespace.

**Validates: Requirements 8.4, 10.4**

---

### Property 10: Completion toggle is its own inverse

*For any* task with an arbitrary initial `completed` state, toggling `completed` twice SHALL restore the task to its original `completed` state.

**Validates: Requirements 9.1**

---

### Property 11: Deletion removes exactly the targeted task

*For any* array of tasks and any task ID present in that array, removing the task with that ID SHALL produce an array that does not contain the removed ID and that contains all other original IDs.

**Validates: Requirements 9.3, 13.2**

---

## Error Handling

### Input Validation

| Scenario | Handling |
|---|---|
| Empty task text | Silently ignored (form `required` + JS guard) |
| Duplicate task text (case-insensitive) | Inline error shown for 3 s, submission rejected |
| Timer duration out of range (< 1 or > 180) or non-integer | Submission ignored, current duration unchanged |
| Empty link name or URL | Silently ignored (JS guard) |
| Corrupt LocalStorage JSON | `JSON.parse` wrapped in try/catch; falls back to empty array / default value |

### Timer Edge Cases

- **Start while running**: guarded by `if (timerInterval !== null) return` — second Start click is a no-op.
- **Reset while running**: `clearInterval` is called before resetting `remainingSeconds`.
- **Timer reaches zero**: interval is cleared, `alert()` notifies the user, ring stays at 0 offset.

### LocalStorage Errors

If `localStorage.setItem` throws (private browsing quota in some browsers), the error is silently swallowed. The in-memory state remains correct for the current session.

### CSS Design Token Fallback

All color and spacing values are expressed as CSS custom properties. Browsers that do not support custom properties (IE 11) will render unstyled but functional HTML. The supported browser matrix (Chrome, Firefox, Edge, Safari) all support custom properties.

## Testing Strategy

This project has no test runner or build tooling. Property-based tests and unit tests are written with the assumption that pure logic functions will be extracted to a testable scope when tests are added.

### PBT Applicability Assessment

Property-based testing applies to the pure functions listed in the Data Models section (`getGreetingText`, `normalizeUrl`, `getSortedTasks`, `formatTime`, `ringOffset`). DOM interactions, `localStorage` reads/writes, and interval management are not suitable for PBT — those are covered by example-based unit tests.

### Unit Tests (Example-Based)

Focus on specific, concrete behaviors:

- Clock displays `HH:MM:SS` format with zero-padding.
- Date string contains full weekday, month, day, and year.
- Greeting appends `, <name>` when a name is stored.
- Submitting an empty name does not update the greeting (name `trim()` check).
- Dark mode class is toggled on `<body>` and persisted.
- Loading with `life_dashboard_theme = "dark"` applies dark mode before render.
- Start button is a no-op when timer is already running.
- Reset restores `remainingSeconds` to `pomodoroMinutes * 60`.
- Task add clears the input field on success.
- Task duplicate error clears after 3 seconds.
- Completed task renders with `.completed` class (strikethrough + muted color).
- Delete removes the task from both the DOM and LocalStorage.
- Edit via prompt with empty string is rejected.
- Link opened with `target="_blank"` and `rel="noopener noreferrer"`.
- Default links appear when LocalStorage contains no link array.

### Property-Based Tests

**Library**: [fast-check](https://fast-check.dev/) (pure JS, no build step needed with a CDN import for test runs) or any equivalent (Hypothesis port, QuickCheck JS).

**Minimum 100 iterations per property.**

Each test should reference its design property using this tag comment:
`// Feature: life-dashboard, Property <N>: <property_text>`

| Property | Generator inputs | Assertion |
|---|---|---|
| P1: Greeting correct for every hour | `fc.integer({min:0, max:23})` | hours 0–11 → "Good Morning"; 12–17 → "Good Afternoon"; 18–23 → "Good Evening" |
| P2: Greeting includes name | `fc.string({minLength:1})`, `fc.integer({min:0, max:23})` | output contains `", " + name` |
| P3: URL normalization idempotent | `fc.string({minLength:1})` | `normalizeUrl(normalizeUrl(x)) === normalizeUrl(x)` |
| P4: URL normalization preserves valid scheme | strings starting with `http://` or `https://` | result equals input |
| P5: Sort preserves tasks, no mutation | array of Task objects, any SortOrder | lengths equal, same IDs; original array unchanged |
| P6: Timer format round-trip | `fc.integer({min:0, max:10800})` | `parse(formatTime(s)) === s` |
| P7: Ring offset bounded | `fc.integer({min:0, max:N})`, `N > 0` | `0 ≤ offset ≤ 326.73` |
| P8: Task creation fields | `fc.string({minLength:1})` with optional padding | `task.text === input.trim()`, `task.completed === false` |
| P9: Duplicate detection | existing task text T, variants of T | submission rejected for any case/whitespace variant |
| P10: Completion toggle inverse | `fc.boolean()` for initial state | toggle twice restores original state |
| P11: Deletion removes exactly one | array of Tasks, random target ID | target absent, all others present |

### Integration / Smoke Tests

- Page loads without JS errors in Chrome, Firefox, Edge, Safari.
- All six LocalStorage keys are written after first user interaction with each widget.
- Refreshing the page restores all persisted values (name, theme, tasks, links, timer duration, sort order).
- Viewport at 800 px wide renders two-column grid.
- Viewport at 600 px wide collapses to single column.
