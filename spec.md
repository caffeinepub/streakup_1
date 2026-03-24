# StreakUp - Habit Tracker

## Current State
New project. No existing features.

## Requested Changes (Diff)

### Add
- Habit data model: id, name, color, icon, createdAt, completions (array of date strings)
- Add/edit/delete habits
- Mark habit as complete for today
- Streak calculation (consecutive days)
- Progress view with weekly stats per habit
- Browser-based daily reminder notifications (push via Notification API + setTimeout)
- Three screens: Home, Add Habit, Progress

### Modify
- N/A (new project)

### Remove
- N/A

## Implementation Plan
1. Backend: habits actor with CRUD ops, completions stored per habit, streak calculation
2. Frontend: mobile-first 3-tab layout (Home, Add, Progress)
3. Home: list habits, checkbox to toggle today's completion, show streak badge
4. Add Habit: form with name, color picker, icon selection
5. Progress: weekly bar chart per habit, overall completion rate
6. Notifications: browser Notification API with daily reminder time picker stored in localStorage
