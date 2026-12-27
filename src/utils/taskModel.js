export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function getLocalDateString(date = new Date()) {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    const fallback = new Date();
    return `${fallback.getFullYear()}-${String(fallback.getMonth() + 1).padStart(2, '0')}-${String(fallback.getDate()).padStart(2, '0')}`;
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const TASK_STATUSES = ['todo', 'in_progress', 'completed'];

export const VALID_PRIORITIES = ['low', 'medium', 'high'];

export const VALID_CATEGORIES = ['work', 'personal', 'study', 'health', 'finance', 'other'];

/**
 * Normalizes a single task to ensure stable ID, valid status, boolean completed,
 * and valid attributes without mutating or losing existing fields.
 */
export function normalizeTask(task, fallbackIndex = 0) {
  if (!task || typeof task !== 'object') {
    return {
      id: generateId(),
      title: `Task ${fallbackIndex + 1}`,
      description: '',
      priority: 'medium',
      category: 'other',
      dueDate: null,
      status: 'todo',
      completed: false,
      starred: false,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
  }

  // 1. Ensure stable ID
  const id = task.id && String(task.id).trim() ? String(task.id).trim() : generateId();

  // 2. Normalize Status & Completed (single source of truth)
  let status = task.status;
  if (status !== 'todo' && status !== 'in_progress' && status !== 'completed') {
    status = task.completed ? 'completed' : 'todo';
  }
  const completed = status === 'completed';

  // 3. Normalize Priority
  const priority = VALID_PRIORITIES.includes(task.priority) ? task.priority : 'medium';

  // 4. Normalize Category
  const category = VALID_CATEGORIES.includes(task.category) ? task.category : 'other';

  // 5. Normalize Due Date (YYYY-MM-DD or null)
  let dueDate = null;
  if (task.dueDate && typeof task.dueDate === 'string') {
    const trimmedDate = task.dueDate.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      dueDate = trimmedDate;
    }
  }

  // 6. Normalize Subtasks
  const rawSubtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
  const subtasks = rawSubtasks.map((st, idx) => ({
    id: st?.id && String(st.id).trim() ? String(st.id).trim() : `sub-${id}-${idx}-${Date.now().toString(36)}`,
    title: String(st?.title || '').trim() || `Step ${idx + 1}`,
    completed: Boolean(st?.completed),
  }));

  return {
    id,
    title: String(task.title || '').trim() || 'Untitled Task',
    description: typeof task.description === 'string' ? task.description : '',
    priority,
    category,
    dueDate,
    status,
    completed,
    starred: Boolean(task.starred),
    subtasks,
    createdAt: task.createdAt && !isNaN(new Date(task.createdAt).getTime())
      ? new Date(task.createdAt).toISOString()
      : new Date().toISOString(),
  };
}

/**
 * Deduplicates tasks by ID. If duplicate IDs are encountered,
 * subsequent tasks receive a new unique ID so no data is discarded.
 */
export function deduplicateTasks(tasks = []) {
  if (!Array.isArray(tasks)) return [];
  const seenIds = new Set();
  return tasks.map((task, idx) => {
    const normalized = normalizeTask(task, idx);
    if (seenIds.has(normalized.id)) {
      normalized.id = generateId();
    }
    seenIds.add(normalized.id);
    return normalized;
  });
}

/**
 * Pure function to update task status across all 3 statuses.
 * Preserves all other fields (id, notes, subtasks, priority, category, dueDate, etc.)
 */
export function updateTaskStatus(task, newStatus) {
  if (!TASK_STATUSES.includes(newStatus)) {
    return task;
  }
  return {
    ...task,
    status: newStatus,
    completed: newStatus === 'completed',
  };
}

/**
 * Centralized calculation of counts from actual task data.
 * Excludes completed tasks from overdue calculation.
 */
export function calculateTaskCounts(todos = [], todayDateString = getLocalDateString()) {
  const total = todos.length;
  let completed = 0;
  let in_progress = 0;
  let todo = 0;
  let starred = 0;
  let overdue = 0;
  let today = 0;

  for (const t of todos) {
    if (t.status === 'completed' || t.completed) {
      completed++;
    } else if (t.status === 'in_progress') {
      in_progress++;
    } else {
      todo++;
    }

    if (t.starred && t.status !== 'completed' && !t.completed) {
      starred++;
    }

    // Overdue MUST strictly exclude completed tasks
    if (t.status !== 'completed' && !t.completed && t.dueDate && t.dueDate < todayDateString) {
      overdue++;
    }

    if (t.dueDate === todayDateString) {
      today++;
    }
  }

  const active = total - completed; // tasks not completed

  return {
    total,
    completed,
    in_progress,
    todo,
    active,
    pending: active,
    starred,
    overdue,
    today,
  };
}
