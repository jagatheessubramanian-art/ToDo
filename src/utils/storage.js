import { deduplicateTasks, normalizeTask, generateId } from './taskModel';

/**
 * Safely retrieve and parse item from localStorage.
 * If data is corrupt or throws, automatically backs up the corrupted value and returns fallback.
 */
export function safeGetStorage(key, fallbackValue) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallbackValue;
    }
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return fallbackValue;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[TaskFlow] Corrupted data detected in localStorage for key "${key}". Backing up & recovering.`, err);
    try {
      const corruptRaw = localStorage.getItem(key);
      if (corruptRaw) {
        localStorage.setItem(`${key}_corrupt_backup_${Date.now()}`, corruptRaw);
      }
    } catch (backupErr) {
      console.error('[TaskFlow] Failed to backup corrupt storage key', backupErr);
    }
    return fallbackValue;
  }
}

/**
 * Safely write item to localStorage.
 * Catches QuotaExceededError or write failures gracefully.
 */
export function safeSetStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { success: false, error: 'localStorage is not available' };
    }
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return { success: true };
  } catch (err) {
    console.error(`[TaskFlow] Failed to write key "${key}" to localStorage`, err);
    const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
    return {
      success: false,
      isQuota,
      error: isQuota
        ? 'Storage quota exceeded. Please export your tasks and free up space.'
        : 'Failed to save changes to browser storage.',
    };
  }
}

/**
 * Validates and normalizes imported task data.
 * Supports:
 * 1. Array of task objects: [ { title, ... } ]
 * 2. Workspace export format: { version, workspace, todos: [...], profiles: [...] }
 */
export function validateImportData(rawData) {
  const result = {
    valid: false,
    tasks: [],
    profiles: null,
    errors: [],
    warnings: [],
    summary: {
      totalFound: 0,
      validTasks: 0,
      invalidTasks: 0,
      todoCount: 0,
      inProgressCount: 0,
      completedCount: 0,
    },
  };

  if (!rawData) {
    result.errors.push('No data provided to import.');
    return result;
  }

  let parsed = rawData;
  if (typeof rawData === 'string') {
    try {
      parsed = JSON.parse(rawData);
    } catch (parseErr) {
      result.errors.push('Malformed JSON: File is not valid JSON.');
      return result;
    }
  }

  let taskArray = [];

  if (Array.isArray(parsed)) {
    taskArray = parsed;
  } else if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.todos)) {
      taskArray = parsed.todos;
      if (Array.isArray(parsed.profiles)) {
        result.profiles = parsed.profiles;
      }
    } else if (Array.isArray(parsed.tasks)) {
      taskArray = parsed.tasks;
      if (Array.isArray(parsed.profiles)) {
        result.profiles = parsed.profiles;
      }
    } else {
      result.errors.push('Unrecognized format: Expected a list of tasks or an export bundle with a "todos" or "tasks" array.');
      return result;
    }
  } else {
    result.errors.push('Invalid data structure: Expected a JSON array or object.');
    return result;
  }

  result.summary.totalFound = taskArray.length;

  if (taskArray.length === 0) {
    result.warnings.push('The imported file contains 0 tasks.');
    result.valid = true;
    return result;
  }

  const validTasks = [];

  taskArray.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      result.summary.invalidTasks++;
      return;
    }

    // A task must have a title or be convertible
    const rawTitle = item.title ? String(item.title).trim() : '';
    if (!rawTitle) {
      result.summary.invalidTasks++;
      result.warnings.push(`Item #${index + 1} skipped because it lacks a title.`);
      return;
    }

    const normalized = normalizeTask(item, index);
    validTasks.push(normalized);

    if (normalized.status === 'completed') {
      result.summary.completedCount++;
    } else if (normalized.status === 'in_progress') {
      result.summary.inProgressCount++;
    } else {
      result.summary.todoCount++;
    }
  });

  // Deduplicate IDs among imported tasks
  const deduplicated = deduplicateTasks(validTasks);

  result.tasks = deduplicated;
  result.summary.validTasks = deduplicated.length;
  result.valid = deduplicated.length > 0 || taskArray.length === 0;

  return result;
}

/**
 * Merges imported tasks with existing tasks.
 * Existing task IDs take precedence; any imported task with an ID matching an existing task
 * receives a new unique ID to guarantee zero collision and zero lost tasks.
 */
export function mergeTasks(existingTasks = [], incomingTasks = []) {
  const existingNormalized = deduplicateTasks(existingTasks);
  const existingIdSet = new Set(existingNormalized.map((t) => t.id));

  const rekeyedIncoming = incomingTasks.map((t) => {
    const copy = { ...t };
    if (existingIdSet.has(copy.id)) {
      copy.id = generateId();
    }
    existingIdSet.add(copy.id);
    return normalizeTask(copy);
  });

  return [...existingNormalized, ...rekeyedIncoming];
}
