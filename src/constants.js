export const CATEGORIES = [
  { id: 'work', label: 'Work', color: '#3b82f6', bg: '#eff6ff', darkBg: 'rgba(59, 130, 246, 0.15)' },
  { id: 'personal', label: 'Personal', color: '#8b5cf6', bg: '#f5f3ff', darkBg: 'rgba(139, 92, 246, 0.15)' },
  { id: 'study', label: 'Study', color: '#06b6d4', bg: '#ecfeff', darkBg: 'rgba(6, 182, 212, 0.15)' },
  { id: 'health', label: 'Health', color: '#10b981', bg: '#ecfdf5', darkBg: 'rgba(16, 185, 129, 0.15)' },
  { id: 'finance', label: 'Finance', color: '#f59e0b', bg: '#fffbeb', darkBg: 'rgba(245, 158, 11, 0.15)' },
  { id: 'other', label: 'General', color: '#64748b', bg: '#f8fafc', darkBg: 'rgba(100, 116, 139, 0.15)' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low', color: '#6366f1', badgeClass: 'priority-low' },
  { id: 'medium', label: 'Medium', color: '#f59e0b', badgeClass: 'priority-medium' },
  { id: 'high', label: 'High', color: '#ef4444', badgeClass: 'priority-high' },
];

export const KANBAN_COLUMNS = [
  { id: 'todo', title: 'To Do', color: '#6366f1' },
  { id: 'in_progress', title: 'In Progress', color: '#f59e0b' },
  { id: 'completed', title: 'Completed', color: '#10b981' },
];

export const SORT_OPTIONS = [
  { id: 'created_desc', label: 'Newest' },
  { id: 'created_asc', label: 'Oldest' },
  { id: 'due_date_asc', label: 'Due Date' },
  { id: 'priority_desc', label: 'Priority' },
];

export const DEFAULT_PROFILES = [
  {
    id: 'personal',
    name: 'Personal Space',
    role: 'Personal Tasks',
    avatar: '🎯',
    color: '#6366f1',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'jack',
    name: 'Jack',
    role: 'Lead Developer',
    avatar: '👨‍💻',
    color: '#3b82f6',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'work',
    name: 'Work & Projects',
    role: 'Work Workspace',
    avatar: '💼',
    color: '#10b981',
    userAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  },
];

export const INITIAL_TODOS = [
  {
    id: '1',
    title: 'Complete React Todo App 💻',
    description: 'Finish designing dark glassmorphism dashboard UI with quick stats and motivational robot widget.',
    priority: 'high',
    category: 'work',
    dueDate: 'Today, 6:00 PM',
    completed: false,
    status: 'todo',
    starred: true,
    subtasks: [
      { id: 'sub-1', title: 'Add dark mountain backdrop and glow cards', completed: true },
      { id: 'sub-2', title: 'Implement Quick Stats donut chart and robot card', completed: true },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Study JavaScript ES6 Features',
    description: 'Review modules, destructuring, promises and async/await fundamentals.',
    priority: 'medium',
    category: 'study',
    dueDate: 'Yesterday',
    completed: true,
    status: 'completed',
    starred: false,
    subtasks: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '3',
    title: 'Prepare for College Presentation',
    description: 'Assemble key slides and test live demo components.',
    priority: 'medium',
    category: 'study',
    dueDate: 'Tomorrow, 10:00 AM',
    completed: false,
    status: 'todo',
    starred: true,
    subtasks: [],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '4',
    title: 'Exercise for 30 Minutes',
    description: 'Evening cardio and stretching session.',
    priority: 'low',
    category: 'health',
    dueDate: 'Oct 31, 2025',
    completed: true,
    status: 'completed',
    starred: false,
    subtasks: [],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: '5',
    title: 'Read a Book 📚',
    description: 'Chapter 4 to 6 of Atomic Habits.',
    priority: 'low',
    category: 'personal',
    dueDate: 'Nov 1, 2025',
    completed: false,
    status: 'todo',
    starred: false,
    subtasks: [],
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: '6',
    title: 'Review Sprint Deliverables',
    description: 'Validate responsive layouts across mobile, tablet, and widescreen.',
    priority: 'high',
    category: 'work',
    dueDate: 'Tomorrow, 5:00 PM',
    completed: false,
    status: 'todo',
    starred: false,
    subtasks: [],
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
];
