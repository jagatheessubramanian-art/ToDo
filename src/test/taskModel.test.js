import { describe, it, expect } from 'vitest';
import {
  normalizeTask,
  deduplicateTasks,
  updateTaskStatus,
  calculateTaskCounts,
} from '../utils/taskModel';

describe('taskModel utility tests', () => {
  describe('normalizeTask', () => {
    it('normalizes missing fields with safe defaults and stable ID', () => {
      const task = normalizeTask({ title: 'Test Task' });
      expect(task.id).toBeDefined();
      expect(task.title).toBe('Test Task');
      expect(task.status).toBe('todo');
      expect(task.completed).toBe(false);
      expect(task.priority).toBe('medium');
      expect(task.category).toBe('other');
      expect(Array.isArray(task.subtasks)).toBe(true);
    });

    it('synchronizes status and completed boolean in canonical form', () => {
      const task1 = normalizeTask({ title: 'Task 1', completed: true });
      expect(task1.status).toBe('completed');
      expect(task1.completed).toBe(true);

      const task2 = normalizeTask({ title: 'Task 2', status: 'completed' });
      expect(task2.completed).toBe(true);

      const task3 = normalizeTask({ title: 'Task 3', status: 'in_progress' });
      expect(task3.completed).toBe(false);
      expect(task3.status).toBe('in_progress');
    });

    it('preserves existing subtasks, priority, category and dates', () => {
      const input = {
        id: 't-100',
        title: 'Complete report',
        description: 'Detailed analysis',
        priority: 'high',
        category: 'finance',
        dueDate: '2026-11-01',
        subtasks: [{ id: 's1', title: 'Collect figures', completed: true }],
      };
      const normalized = normalizeTask(input);
      expect(normalized.id).toBe('t-100');
      expect(normalized.description).toBe('Detailed analysis');
      expect(normalized.priority).toBe('high');
      expect(normalized.category).toBe('finance');
      expect(normalized.dueDate).toBe('2026-11-01');
      expect(normalized.subtasks).toHaveLength(1);
      expect(normalized.subtasks[0].completed).toBe(true);
    });
  });

  describe('deduplicateTasks', () => {
    it('detects duplicate IDs and generates new stable IDs without dropping tasks', () => {
      const raw = [
        { id: 'dup-1', title: 'Task A', status: 'todo' },
        { id: 'dup-1', title: 'Task B', status: 'in_progress' },
        { id: 'dup-1', title: 'Task C', status: 'completed' },
      ];
      const result = deduplicateTasks(raw);
      expect(result).toHaveLength(3);
      const ids = result.map((t) => t.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(3);
      expect(result[0].title).toBe('Task A');
      expect(result[1].title).toBe('Task B');
      expect(result[2].title).toBe('Task C');
    });
  });

  describe('updateTaskStatus', () => {
    it('updates status and completed without mutating other properties', () => {
      const task = {
        id: 'task-1',
        title: 'Launch feature',
        description: 'Important rollout',
        priority: 'high',
        category: 'work',
        dueDate: '2026-10-30',
        starred: true,
        subtasks: [{ id: 'sub-1', title: 'Code review', completed: true }],
        status: 'todo',
        completed: false,
      };

      const inProgress = updateTaskStatus(task, 'in_progress');
      expect(inProgress.status).toBe('in_progress');
      expect(inProgress.completed).toBe(false);
      expect(inProgress.title).toBe('Launch feature');
      expect(inProgress.priority).toBe('high');
      expect(inProgress.starred).toBe(true);
      expect(inProgress.subtasks).toEqual(task.subtasks);

      const completed = updateTaskStatus(inProgress, 'completed');
      expect(completed.status).toBe('completed');
      expect(completed.completed).toBe(true);
      expect(completed.title).toBe('Launch feature');

      const backToTodo = updateTaskStatus(completed, 'todo');
      expect(backToTodo.status).toBe('todo');
      expect(backToTodo.completed).toBe(false);
    });
  });

  describe('calculateTaskCounts', () => {
    it('calculates counts accurately across all 3 statuses', () => {
      const tasks = [
        { id: '1', title: 'T1', status: 'todo', completed: false, starred: true, dueDate: '2026-10-25' },
        { id: '2', title: 'T2', status: 'todo', completed: false, starred: false, dueDate: '2026-10-26' },
        { id: '3', title: 'T3', status: 'in_progress', completed: false, starred: true, dueDate: '2026-10-25' },
        { id: '4', title: 'T4', status: 'completed', completed: true, starred: false, dueDate: '2026-10-20' },
      ];

      const counts = calculateTaskCounts(tasks, '2026-10-26');
      expect(counts.total).toBe(4);
      expect(counts.todo).toBe(2);
      expect(counts.in_progress).toBe(1);
      expect(counts.completed).toBe(1);
      expect(counts.active).toBe(3); // todo + in_progress
      expect(counts.pending).toBe(3);
      expect(counts.starred).toBe(2);
      expect(counts.today).toBe(1);
    });

    it('strictly excludes completed tasks from overdue counts', () => {
      const tasks = [
        // Overdue & incomplete
        { id: '1', title: 'T1', status: 'todo', completed: false, dueDate: '2026-10-20' },
        // Overdue & in progress
        { id: '2', title: 'T2', status: 'in_progress', completed: false, dueDate: '2026-10-21' },
        // Overdue past date BUT already completed: MUST NOT BE IN OVERDUE!
        { id: '3', title: 'T3', status: 'completed', completed: true, dueDate: '2026-10-15' },
        // Future task
        { id: '4', title: 'T4', status: 'todo', completed: false, dueDate: '2026-10-30' },
      ];

      const counts = calculateTaskCounts(tasks, '2026-10-26');
      expect(counts.overdue).toBe(2); // Only T1 and T2
    });
  });
});
