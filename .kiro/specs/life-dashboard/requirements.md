# Requirements Document

## Introduction

The Life Dashboard is a client-side personal productivity web application built with HTML, CSS, and Vanilla JavaScript. It provides four core widgets on a single page: a live greeting with clock and date, a Pomodoro-style focus timer, a persistent to-do list, and a quick-access links panel. All state is stored in the browser's LocalStorage; no backend or build tooling is required.

## Glossary

- **Dashboard**: The single-page application rendered by `index.html`.
- **Widget**: One self-contained card section within the Dashboard (Greeting, Timer, Tasks, Links).
- **LocalStorage**: The browser-native `localStorage` API used for all client-side persistence.
- **Greeting_Widget**: The header card displaying the live clock, date, and time-of-day greeting.
- **Timer_Widget**: The focus countdown card with configurable duration and ring progress indicator.
- **Task_Manager**: The to-do list card that manages task creation, editing, completion, and deletion.
- **Link_Manager**: The quick links card that manages saved website shortcuts.
- **User**: The person operating the Dashboard in a modern browser tab.
- **Task**: A text string stored with a unique ID and a boolean completion state.
- **Link**: A named URL entry stored with a unique ID.
- **Dark_Mode**: A visual theme applied by toggling the `dark-mode` class on `<body>`.

---

## Requirements

### Requirement 1: Live Clock and Date Display

**User Story:** As a User, I want to see the current time and date at all times, so that I can stay oriented throughout my session.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE Greeting_Widget SHALL display the current time in `HH:MM:SS` format using the local system clock.
2. WHEN the Dashboard loads, THE Greeting_Widget SHALL display the current date in a human-readable format that includes the full weekday name, month name, day, and year.
3. WHILE the Dashboard is open, THE Greeting_Widget SHALL update the displayed time once per second.

---

### Requirement 2: Time-of-Day Greeting

**User Story:** As a User, I want a personalized greeting based on the time of day, so that the Dashboard feels contextually relevant.

#### Acceptance Criteria

1. WHILE the local hour is between 00:00 and 11:59 (inclusive), THE Greeting_Widget SHALL display the greeting text "Good Morning".
2. WHILE the local hour is between 12:00 and 17:59 (inclusive), THE Greeting_Widget SHALL display the greeting text "Good Afternoon".
3. WHILE the local hour is between 18:00 and 23:59 (inclusive), THE Greeting_Widget SHALL display the greeting text "Good Evening".
4. WHEN a User name is saved in LocalStorage, THE Greeting_Widget SHALL append the stored name to the greeting text, separated by a comma and a space.

---

### Requirement 3: Custom User Name

**User Story:** As a User, I want to set and persist my name, so that the greeting addresses me personally across sessions.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL provide a control that reveals an inline name-entry form when activated.
2. WHEN the User submits the name-entry form with a non-empty name, THE Greeting_Widget SHALL store the trimmed name in LocalStorage under a fixed key.
3. WHEN the User submits the name-entry form, THE Greeting_Widget SHALL hide the form and immediately update the greeting text.
4. WHEN the User cancels the name-entry form, THE Greeting_Widget SHALL hide the form without modifying the stored name.
5. WHEN the Dashboard loads and a name is present in LocalStorage, THE Greeting_Widget SHALL display the greeting with that name without requiring re-entry.

---

### Requirement 4: Light and Dark Mode

**User Story:** As a User, I want to toggle between light and dark visual themes, so that I can reduce eye strain in low-light environments.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control that switches the visual theme between light mode and dark mode.
2. WHEN the User activates the theme toggle, THE Dashboard SHALL apply the selected theme to all visible elements immediately.
3. WHEN the User activates the theme toggle, THE Dashboard SHALL persist the selected theme identifier in LocalStorage.
4. WHEN the Dashboard loads and a theme identifier is present in LocalStorage, THE Dashboard SHALL apply that theme before rendering any content.

---

### Requirement 5: Focus Timer Countdown

**User Story:** As a User, I want a configurable countdown timer, so that I can structure focused work sessions.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE Timer_Widget SHALL initialize the countdown to the duration stored in LocalStorage, or 25 minutes if no duration is stored.
2. WHEN the User activates the Start control and the timer is not already running, THE Timer_Widget SHALL begin decrementing the remaining time by one second per real-world second.
3. WHEN the User activates the Stop control while the timer is running, THE Timer_Widget SHALL pause the countdown at the current remaining time.
4. WHEN the User activates the Reset control, THE Timer_Widget SHALL stop any running countdown and restore the remaining time to the configured duration.
5. WHEN the remaining time reaches zero, THE Timer_Widget SHALL stop the countdown and notify the User that the focus session is complete.
6. WHILE the timer is running, THE Timer_Widget SHALL display the remaining time in `MM:SS` format, updated once per second.

---

### Requirement 6: Timer Ring Progress Indicator

**User Story:** As a User, I want a visual arc showing how much of the session remains, so that I can judge progress at a glance.

#### Acceptance Criteria

1. WHILE the timer is running or paused, THE Timer_Widget SHALL render a circular SVG ring whose filled arc corresponds to the ratio of remaining seconds to total session seconds.
2. WHEN the remaining time drops below 5 minutes, THE Timer_Widget SHALL change the ring arc color to the danger color defined in the design token set.
3. WHEN the timer is reset, THE Timer_Widget SHALL restore the ring arc to full and revert the arc color to the default accent color.

---

### Requirement 7: Configurable Pomodoro Duration

**User Story:** As a User, I want to change the focus timer duration, so that I can adapt sessions to different work styles.

#### Acceptance Criteria

1. THE Timer_Widget SHALL provide a numeric input that accepts integer values between 1 and 180 (minutes, inclusive).
2. WHEN the User submits a valid duration, THE Timer_Widget SHALL stop any running countdown, update the session duration, persist it in LocalStorage, and reset the displayed time to the new duration.
3. IF the submitted duration value is outside the range 1–180 or is not a valid integer, THEN THE Timer_Widget SHALL ignore the submission and leave the current duration unchanged.

---

### Requirement 8: Add Tasks

**User Story:** As a User, I want to add tasks to a list, so that I can track what I need to accomplish.

#### Acceptance Criteria

1. THE Task_Manager SHALL provide a text input and a submit control for entering new task text.
2. WHEN the User submits a non-empty task text, THE Task_Manager SHALL create a Task with a unique ID, the trimmed input text, and a completed state of false.
3. WHEN a Task is created, THE Task_Manager SHALL append it to the persisted task array in LocalStorage and re-render the task list.
4. IF the submitted task text, after trimming and case-folding, matches the text of any existing Task, THEN THE Task_Manager SHALL reject the submission and display a duplicate-prevention error message.
5. WHEN an error message is displayed, THE Task_Manager SHALL clear it automatically after 3 seconds.

---

### Requirement 9: Complete and Delete Tasks

**User Story:** As a User, I want to mark tasks done and remove them, so that I can maintain an accurate list.

#### Acceptance Criteria

1. WHEN the User toggles the completion checkbox on a Task, THE Task_Manager SHALL update that Task's completed state, persist the updated array in LocalStorage, and re-render the list.
2. WHEN a Task's completed state is true, THE Task_Manager SHALL render the task text with a strikethrough style and muted color.
3. WHEN the User activates the delete control on a Task, THE Task_Manager SHALL remove that Task from the array, persist the updated array in LocalStorage, and re-render the list.

---

### Requirement 10: Inline Task Editing

**User Story:** As a User, I want to edit task text in place, so that I can correct mistakes without deleting and re-adding items.

#### Acceptance Criteria

1. THE Task_Manager SHALL provide an edit control on each Task item.
2. WHEN the User activates the edit control, THE Task_Manager SHALL present the current task text in an editable input field.
3. WHEN the User saves the edited text with a non-empty value, THE Task_Manager SHALL update the Task text in the array, persist the change in LocalStorage, and re-render the list.
4. IF the edited text, after trimming and case-folding, matches the text of any other Task, THEN THE Task_Manager SHALL reject the edit and display a duplicate-prevention error message.
5. WHEN the User cancels the edit without saving, THE Task_Manager SHALL discard the input and restore the original task display.

---

### Requirement 11: Task Sorting

**User Story:** As a User, I want to sort my task list by different criteria, so that I can prioritize and review tasks efficiently.

#### Acceptance Criteria

1. THE Task_Manager SHALL provide a sort-order selector offering at least these options: default (insertion order), A–Z, Z–A, pending first, completed first.
2. WHEN the User selects a sort order, THE Task_Manager SHALL re-render the list in the chosen order and persist the selected sort order in LocalStorage.
3. WHEN the Dashboard loads and a sort order is present in LocalStorage, THE Task_Manager SHALL apply that sort order to the initial render.
4. THE Task_Manager SHALL sort only the rendered display; the underlying storage order SHALL remain insertion order.

---

### Requirement 12: Add Quick Links

**User Story:** As a User, I want to save website shortcuts on the Dashboard, so that I can open frequently used pages in one click.

#### Acceptance Criteria

1. THE Link_Manager SHALL provide a name input, a URL input, and a submit control for adding new links.
2. WHEN the User submits a name and a URL, THE Link_Manager SHALL create a Link with a unique ID, the trimmed name, and a normalized URL.
3. WHEN the submitted URL does not begin with `http://` or `https://`, THE Link_Manager SHALL prepend `https://` to the URL before storing it.
4. WHEN a Link is created, THE Link_Manager SHALL append it to the persisted link array in LocalStorage and re-render the links panel.
5. WHEN the Dashboard loads and a link array is present in LocalStorage, THE Link_Manager SHALL render those links; otherwise THE Link_Manager SHALL render a default set of three links (Google, Gmail, Calendar).

---

### Requirement 13: Remove Quick Links

**User Story:** As a User, I want to remove saved links I no longer need, so that the panel stays uncluttered.

#### Acceptance Criteria

1. THE Link_Manager SHALL render each Link as a pill element that includes a remove control.
2. WHEN the User activates the remove control on a Link, THE Link_Manager SHALL remove that Link from the array, persist the updated array in LocalStorage, and re-render the links panel.
3. WHEN a link is opened, THE Link_Manager SHALL open it in a new browser tab without navigating away from the Dashboard.

---

### Requirement 14: Responsive Layout

**User Story:** As a User, I want the Dashboard to display correctly on screens of different sizes, so that I can use it on both desktop and mobile devices.

#### Acceptance Criteria

1. WHILE the viewport width is greater than 720px, THE Dashboard SHALL render the four Widgets in a two-column grid layout.
2. WHILE the viewport width is 720px or less, THE Dashboard SHALL collapse the grid to a single-column layout and stack all Widgets vertically.
3. THE Dashboard SHALL use only one CSS file and one JavaScript file; no additional asset files are required for layout.

---

### Requirement 15: LocalStorage Persistence Contract

**User Story:** As a User, I want my data to survive page refreshes, so that I do not lose tasks, links, or settings between sessions.

#### Acceptance Criteria

1. THE Dashboard SHALL store tasks, links, user name, theme preference, focus timer duration, and sort order each under a distinct, fixed LocalStorage key.
2. WHEN the Dashboard loads, THE Dashboard SHALL read all persisted values from LocalStorage before rendering any Widget.
3. WHEN any persisted value is updated, THE Dashboard SHALL write the updated value to LocalStorage before the next user interaction is processed.
