import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  safeGetStorage,
  safeSetStorage,
  validateImportData,
  mergeTasks,
} from '../utils/storage';

describe('storage & import validation tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('safeGetStorage & safeSetStorage', () => {
    it('stores and retrieves valid JSON data', () => {
      const data = [{ id: '1', title: 'Task 1' }];
      const setResult = safeSetStorage('test_key', data);
      expect(setResult.success).toBe(true);

      const retrieved = safeGetStorage('test_key', []);
      expect(retrieved).toEqual(data);
    });

    it('safely recovers from corrupted JSON without crashing and creates a backup', () => {
      localStorage.setItem('bad_key', '{ broken json: true, ');

      const fallback = [{ id: 'fallback', title: 'Default' }];
      const retrieved = safeGetStorage('bad_key', fallback);

      expect(retrieved).toEqual(fallback);

      // Verify that backup key was created
      const keys = Object.keys(localStorage);
      const backupKey = keys.find((k) => k.startsWith('bad_key_corrupt_backup_'));
      expect(backupKey).toBeDefined();
    });

    it('gracefully handles QuotaExceededError without crashing', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        const error = new Error('Quota exceeded');
        error.name = 'QuotaExceededError';
        throw error;
      });

      const result = safeSetStorage('huge_key', { dummy: 'data' });
      expect(result.success).toBe(false);
      expect(result.isQuota).toBe(true);
    });
  });

  describe('validateImportData', () => {
    it('validates a plain array of tasks', () => {
      const json = JSON.stringify([
        { id: 'import-1', title: 'Imported 1', status: 'todo' },
        { id: 'import-2', title: 'Imported 2', status: 'completed' },
      ]);

      const validation = validateImportData(json);
      expect(validation.valid).toBe(true);
      expect(validation.tasks).toHaveLength(2);
      expect(validation.summary.validTasks).toBe(2);
      expect(validation.summary.completedCount).toBe(1);
    });

    it('validates an export bundle containing todos array', () => {
      const bundle = JSON.stringify({
        taskflow_version: 2,
        todos: [
          { id: 'bundle-1', title: 'Bundle Task', status: 'in_progress' },
        ],
      });

      const validation = validateImportData(bundle);
      expect(validation.valid).toBe(true);
      expect(validation.tasks).toHaveLength(1);
      expect(validation.summary.inProgressCount).toBe(1);
    });

    it('safely rejects malformed JSON strings', () => {
      const validation = validateImportData('{"title": incomplete json');
      expect(validation.valid).toBe(false);
      expect(validation.errors[0]).toMatch(/Malformed JSON/);
    });

    it('filters out invalid tasks that lack a title', () => {
      const json = JSON.stringify([
        { id: 'ok-1', title: 'Valid task' },
        { id: 'bad-1', description: 'No title provided' },
      ]);

      const validation = validateImportData(json);
      expect(validation.valid).toBe(true);
      expect(validation.tasks).toHaveLength(1);
      expect(validation.summary.invalidTasks).toBe(1);
      expect(validation.warnings.length).toBeGreaterThan(0);
    });
  });

  describe('mergeTasks', () => {
    it('merges new tasks and re-keys ID collisions to avoid overwriting existing tasks', () => {
      const existing = [
        { id: 'task-1', title: 'Original Task 1', status: 'todo' },
      ];
      const incoming = [
        { id: 'task-1', title: 'Incoming Task with colliding ID', status: 'in_progress' },
        { id: 'task-2', title: 'Incoming Task 2', status: 'completed' },
      ];

      const merged = mergeTasks(existing, incoming);
      expect(merged).toHaveLength(3);

      const titles = merged.map((t) => t.title);
      expect(titles).toContain('Original Task 1');
      expect(titles).toContain('Incoming Task with colliding ID');
      expect(titles).toContain('Incoming Task 2');

      const ids = merged.map((t) => t.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(3);
    });
  });
});
