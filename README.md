# TaskFlow — Modern React Productivity & Task Management Suite

A modern, fast, and feature-rich task management dashboard built with **React 19**, **Vite**, and **Tailwind CSS / Vanilla CSS Variables**, featuring **Kanban**, **Calendar**, **List**, and **Analytics** views with full multi-workspace support and a mandatory authentication gate.

---

## 📸 Overview & Key Features

TaskFlow is an enterprise-grade productivity application optimized for desktop, laptops, tablets, and mobile devices.

### 🌟 Feature Highlights

#### 1. 🔐 Mandatory Authentication Gate
- **Strict Access Control**: No dashboard views, tasks, analytics, or workspaces can be accessed without active authentication.
- **Dedicated LOGIN & SIGN UP Experience**:
  - Purple gradient visual identity matching the TaskFlow theme.
  - Transparent ghost placeholders (`alex@taskflow.dev` / `password123`) for guidance without pre-filling values.
  - Email format validation and password length security checks.
  - Password visibility toggle (Show/Hide).
  - Compact, sleek navbar framing the login card directly without wide-screen stretching.
- **Continue with Google Integration**:
  - Interactive **Google Account Chooser dialog** featuring real device Google accounts (`Jagathees Subramanian - jagatheessubramanian@gmail.com` and `jack8654920j@gmail.com`) with official user avatars.
  - Option to enter and sign in with any custom Google account.
- **Session Persistence**:
  - "Remember me on this device" persistent authentication in `localStorage` (`taskflow_auth_session`).
  - Seamless 1-click logout in the navigation bar and user account modal, instantly locking the application back to the login gate.

#### 2. 🗂️ 4 Interactive Dashboard Views
- **List View**:
  - Full-featured task list with subtask checklists and miniature progress bars.
  - Quick-cycle status pill (**To Do** → **In Progress** → **Done**).
  - Star / important priority pinning.
  - Real-time search across titles, notes, and checklist items.
  - Filter tabs (**All**, **Today**, **Starred**, **Active**, **Done**) with live count badges.
  - Category filters and multi-level sorting (Recently Added, Due Date, Priority, Alphabetical).
- **Kanban Board**:
  - 3-column workflow: **To Do**, **In Progress**, and **Completed**.
  - Native HTML5 **Drag-and-Drop** between columns.
  - Directional transition buttons (`Start →`, `← To Do`, `Complete →`) providing a 100% keyboard-accessible alternative to drag-and-drop.
  - Strict 1-to-1 card mapping ensuring column counts always match card totals with zero duplicates.
  - Column quick-add task trigger.
- **Calendar View**:
  - Interactive monthly grid with strictly equal-width columns (Sun–Sat) across all screen resolutions.
  - Multi-device responsive design:
    - **Desktop / Laptop**: Colored task chips with titles truncated via ellipsis.
    - **Mobile (≤ 640px)**: Compact day headers (`S M T W T F S`) and color-coded status indicator dots.
  - Interactive day selection with a dedicated date task schedule drawer and 1-click date scheduling.
- **Productivity Analytics**:
  - Dynamic Productivity Score (0–100) calculated from actual completion rates and overdue metrics.
  - 7-Day Completion Velocity bar chart.
  - Category distribution and priority breakdown progress bars.

#### 3. 👥 Multi-Account & Workspace Support
- Multiple built-in workspaces: **Personal Space** (🎯), **Work & Projects** (💼), **Learning & Study** (📚).
- Isolated data storage per workspace with seamless real-time switching.
- **Data Validation & Recovery**:
  - Safe `localStorage` operations with automatic corruption recovery and timestamped backups (`${key}_corrupt_backup_${timestamp}`).
  - Storage quota failure handling with user alerts.
  - JSON Schema validation for imported task arrays and workspace bundles.
  - Interactive **Import Modal** featuring task preview breakdown and a choice between **Merge** (safe re-keying to prevent collision) and **Replace** strategies.
- Data export & import (JSON backup/restore with schema versioning) and reset to sample tasks.

#### 4. ⚡ Smart Task Creation & Editing
- Natural language parsing (e.g. typing `#work !high tomorrow` auto-sets category, priority, and date).
- Checklist steps / subtasks with live progress percentage.
- Duplicate task title warning and collision prevention.
- **Edit Task Modal** with comprehensive fields:
  - Title, Notes / Details, Checklist steps.
  - Category & Priority dropdowns.
  - **State Selector** (**To Do**, **In Progress**, **Completed**) that automatically updates the task's Kanban column and status in real-time.
  - Due date picker.

#### 5. 🔔 Reminders & Notifications
- Sticky reminders banner for overdue and tasks due today with 1-click filter actions.
- Animated toast notifications with countdown progress and action confirmation modals.
- Real-time task count metrics: Total, Active, Pending, In Progress, Completed, Starred, and Overdue (strictly excluding completed tasks from overdue).

#### 6. 🎨 Design, Accessibility & Tests
- **Dark Mode & Light Mode**: Complete dual-theme support with CSS variable tokens and system preference auto-detection.
- **Mobile Responsive**: Sticky mobile bottom navigation bar (`List`, `Kanban`, `Calendar`, `Analytics`) and touch-friendly controls.
- **Keyboard & Screen Reader Accessibility**:
  - Visible focus indicators (`:focus-visible`).
  - Escape key handling for all modals (`EditTodoModal`, `ConfirmModal`, `UserAccountModal`, `ImportModal`).
  - ARIA dialog labels, article roles, and accessible directional move buttons for Kanban cards as an alternative to drag-and-drop.
  - Respects `@media (prefers-reduced-motion: reduce)`.
- **Automated Tests**: 28 automated tests covering authentication, task CRUD, status transitions, counts, persistence, duplicate prevention, and import recovery.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **Testing**: [Vitest](https://vitest.dev/), [@testing-library/react](https://testing-library.com/), `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: Canvas Confetti
- **Storage**: Browser `localStorage` with multi-profile namespacing and auto-recovery

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure [Node.js](https://nodejs.org/) (v18 or higher) is installed.

### 2. Installation
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Run Automated Tests
```bash
npm test
```
To run tests in watch mode:
```bash
npm run test:watch
```

### 5. Build for Production
```bash
npm run build
```

To preview the built production bundle:
```bash
npm run preview
```

---

## 📂 Project Structure

```
Todo/
├── src/
│   ├── components/
│   │   ├── AnalyticsView.jsx     # Productivity analytics & velocity charts
│   │   ├── CalendarView.jsx      # Interactive month grid & date scheduler
│   │   ├── ConfirmModal.jsx      # Confirmation dialog with Escape key support
│   │   ├── EditTodoModal.jsx     # Task edit dialog with State, category & due date
│   │   ├── Header.jsx            # Brand navigation, workspace switcher & logout
│   │   ├── ImportModal.jsx       # Import preview & Merge/Replace strategy dialog
│   │   ├── KanbanBoard.jsx       # 3-column drag-and-drop Kanban workflow
│   │   ├── LoginPage.jsx         # Mandatory authentication page & Google Chooser
│   │   ├── RemindersBanner.jsx   # Due soon / Overdue alert banner
│   │   ├── StatsCard.jsx         # Summary metrics & daily progress meter
│   │   ├── Toast.jsx             # Notification toasts with progress countdown
│   │   ├── TodoFilters.jsx       # Search, filter tabs, and sort controls
│   │   ├── TodoForm.jsx          # Quick-add task composer with NLP
│   │   ├── TodoItem.jsx          # Individual task card with subtasks & status pill
│   │   ├── TodoList.jsx          # List view container
│   │   └── UserAccountModal.jsx  # Workspace switcher & profile manager
│   ├── utils/
│   │   ├── taskModel.js          # Task normalization, status transitions, counts
│   │   └── storage.js            # Safe storage, auto-recovery, schema validation
│   ├── test/
│   │   ├── setup.js              # Vitest & JSDOM mocks and matchers
│   │   ├── taskModel.test.js     # Task model and status unit tests
│   │   ├── storage.test.js       # Safe storage and validation unit tests
│   │   └── App.test.jsx          # Full application & login integration tests
│   ├── constants.js              # Categories, priorities, columns, sample data
│   ├── utils.js                  # Date helpers, NLP parser, audio, confetti
│   ├── App.jsx                   # Application state, authentication gate, routing
│   ├── index.css                 # Theme variables, responsive styles, animations
│   └── main.jsx                  # Application entry point
├── vitest.config.js              # Vitest test runner configuration
├── vite.config.js
├── public/                       # Static assets
├── package.json
└── README.md
```

---

## 🧪 Automated Test Coverage (28/28 Passing)

| Test Suite | Tests | Description |
| :--- | :--- | :--- |
| `src/test/App.test.jsx` | 13 | Mandatory login gate, Google sign-in, logout, task CRUD, status cycles, view switching, persistence |
| `src/test/storage.test.js` | 8 | Storage auto-recovery from corrupted JSON, quota errors, JSON schema validation, merge/replace import |
| `src/test/taskModel.test.js` | 7 | Task normalization, status transitions, duplicate prevention, accurate overdue and active counts |

---

## 📝 License
MIT
