# TaskFlow - Visual Task Manager

A mobile task management app built with **React Native** and **Expo**. Manage tasks across multiple boards, drag cards between Kanban columns, and get push notifications when task status changes.

---

## Features

### Kanban Board

- Horizontal scroll board with **To Do**, **In Progress**, and **Done** columns
- **Drag-and-drop** cards between columns with animated ghost card and drop-zone highlight
- Per-board task count and completion stats
- Create new boards with custom color coding

### List View

- All tasks grouped into sections: **Overdue**, **Due Today**, **This Week**, **Later**, **Completed**
- Filter between **All Tasks** and **My Tasks** (assigned to the current user)
- Overall progress bar showing completion ratio

### Task Detail

- View and edit: title, description, priority, deadline, estimated hours, and assignee
- One-tap status switcher (To Do → In Progress → Done)
- **Comments & activity log** with author avatars and timestamps
- Delete task with confirmation dialog

### Push Notifications

- Local notification fires whenever a task is moved between statuses
- Android notification channel (`task-updates`) with vibration and sound
- Foreground banners stay visible while the app is open

### Multi-Board Support

- Switch between boards via a horizontal pill selector
- Boards are color-coded and independent (tasks belong to one board)
- Add unlimited boards at runtime

---

## Tech Stack

| Layer           | Library                         |
| --------------- | ------------------------------- |
| Framework       | React Native 0.83 + Expo SDK 55 |
| Routing         | Expo Router (file-based)        |
| State           | Zustand 5                       |
| Styling         | NativeWind 5 (Tailwind CSS)     |
| Animations      | React Native Reanimated 4       |
| Gestures        | React Native Gesture Handler    |
| Notifications   | expo-notifications              |
| Language        | TypeScript 5.9                  |
| Package Manager | pnpm                            |

---

## Project Structure

```text
src/
├── app/
│   ├── index.tsx            # Login / name entry screen
│   ├── _layout.tsx          # Root layout + notification setup
│   ├── (main)/
│   │   ├── _layout.tsx      # Bottom tab navigator
│   │   ├── boards.tsx       # Kanban board screen
│   │   └── list.tsx         # List view screen
│   └── task/
│       └── [id].tsx         # Task detail / edit screen
├── components/
│   ├── TaskCard.tsx          # Card used in list view
│   ├── DraggableCard.tsx     # Drag-and-drop card for board
│   └── CreateTaskModal.tsx   # Modal for creating new tasks
├── store/
│   └── taskStore.ts          # Zustand store (tasks, boards, user)
├── types/
│   └── index.ts              # Task, Board, Comment, Priority types
├── utils/
│   ├── deadline.ts           # Deadline formatting and color helpers
│   └── notifications.ts      # Push notification setup and dispatch
└── constants/
    └── board.ts              # Column width / gap constants
```

---

## Getting Started (Development)

### Prerequisites

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- Expo CLI (`pnpm add -g expo-cli`)
- Android Studio (for emulator) or a physical Android device with **Expo Go**

### Install dependencies

```bash
pnpm install
```

### Start the dev server

```bash
pnpm start
```

Then press:

- `a` - open on Android emulator / device
- `i` - open on iOS simulator (macOS only)
- `w` - open in web browser

To target a platform directly:

```bash
pnpm android   # Android
pnpm ios       # iOS
pnpm web       # Web
```

---

## Building an APK with EAS

The project uses **EAS Build** (Expo Application Services) to produce Android APKs without a local Android SDK.

### 1. Log in to Expo

```bash
pnpm eas login
```

### 2. Build a preview APK

The `preview` profile in [eas.json](eas.json) is configured to output a standalone `.apk` file:

```bash
pnpm eas build --platform android --profile preview
```

EAS will queue the build on Expo's cloud infrastructure. When it finishes, you receive a download link for the `.apk`.

### 3. Build a production AAB (Google Play)

```bash
pnpm eas build --platform android --profile production
```

This produces an `.aab` (Android App Bundle) ready for Google Play submission.

### EAS profiles at a glance

| Profile      | Output | Use case                               |
| ------------ | ------ | -------------------------------------- |
| `preview`    | `.apk` | Install directly on any Android device |
| `production` | `.aab` | Google Play Store submission           |

> **Releases:** built APKs are available under the [Releases](../../releases) tab of this repository.

---

## Linting

```bash
pnpm lint
```

---

## Key Architectural Decisions

- **Zustand** over Redux - minimal boilerplate, no provider wrapping, selector-based subscriptions.
- **Reanimated shared values** drive ghost card position at 60 fps on the UI thread; JS state (`useState`) only updates on column boundary crossings to minimize re-renders.
- **expo-notifications** with `trigger: null` fires notifications immediately without a scheduler, keeping status-change feedback instant.
- State is in-memory only (no persistence). Restarting the app resets to the initial seed data.
