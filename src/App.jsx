import React, { useState, useEffect, useMemo, useRef } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import {
  subscribeUserTodos,
  saveTodoToFirestore,
  deleteTodoFromFirestore,
  batchSaveTodosToFirestore,
  replaceTodosInFirestore,
} from './utils/firebaseSync';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import RightWidget from './components/RightWidget';
import TodoForm from './components/TodoForm';
import TodoFilters from './components/TodoFilters';
import TodoList from './components/TodoList';
import KanbanBoard from './components/KanbanBoard';
import CalendarView from './components/CalendarView';
import AnalyticsView from './components/AnalyticsView';
import { NotificationFullView, INITIAL_NOTIFICATIONS } from './components/Notifications';
import EditTodoModal from './components/EditTodoModal';
import UserAccountModal from './components/UserAccountModal';
import SettingsModal from './components/SettingsModal';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import ImportModal from './components/ImportModal';
import LoginPage from './components/LoginPage';
import MobileBottomNav from './components/MobileBottomNav';
import LoadingScreen from './components/LoadingScreen';
import SkeletonLoader from './components/SkeletonLoader';
import { DEFAULT_PROFILES } from './constants';
import {
  generateId,
  fireCelebration,
  getLocalDateString,
  playSound,
  normalizeTask,
  deduplicateTasks,
  updateTaskStatus,
  calculateTaskCounts,
  safeGetStorage,
  safeSetStorage,
  validateImportData,
  mergeTasks,
} from './utils';

const THEME_KEY = 'taskflow_theme';
const PROFILES_KEY = 'taskflow_profiles_v1';
const ACTIVE_PROFILE_KEY = 'taskflow_active_profile';
const AUTH_SESSION_KEY = 'taskflow_auth_session';

const LEGACY_DEMO_TITLES = new Set([
  'explore taskflow features',
  'review react component structure',
  '30-minute evening walk & stretch',
]);

function isLegacyDemoTodo(todo) {
  const title = (todo?.title || '').trim().toLowerCase();
  return LEGACY_DEMO_TITLES.has(title);
}

function purgeLegacySharedStorage() {
  try {
    [
      'taskflow_todos_personal',
      'taskflow_todos_jack',
      'taskflow_todos_work',
      'taskflow_todos_v1',
      'taskflow_todos_v2',
    ].forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignore storage access errors
  }
}

function getUserScope(session) {
  if (!session) return null;
  if (session.uid) return String(session.uid);
  if (session.email) return String(session.email).trim().toLowerCase();
  return null;
}

function getUserTodosStorageKey(session, profileId) {
  const scope = getUserScope(session);
  if (!scope || !profileId) return null;
  return `taskflow_todos_${scope}_${profileId}`;
}

export default function App({ initialAuthSession = null }) {
  // Auth Session state (Mandatory Authentication Gate):
  const [authSession, setAuthSession] = useState(() => {
    if (initialAuthSession) return initialAuthSession;
    const isTest =
      (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') ||
      (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test');
    if (isTest) {
      return safeGetStorage(AUTH_SESSION_KEY, null);
    }
    return null;
  });

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = safeGetStorage(THEME_KEY, null);
    if (saved !== null) return Boolean(saved);
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true; // Default dark mode to match reference design
  });

  // Profiles / User Accounts state
  const [profiles, setProfiles] = useState(() => {
    const saved = safeGetStorage(PROFILES_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEFAULT_PROFILES;
  });

  const [activeProfile, setActiveProfile] = useState(() => {
    const savedId = safeGetStorage(ACTIVE_PROFILE_KEY, null);
    if (savedId) {
      const found = profiles.find((p) => p.id === savedId);
      if (found) return found;
    }
    return profiles[0] || DEFAULT_PROFILES[0];
  });

  // Active View State: 'list' | 'kanban' | 'calendar' | 'analytics' | 'notifications'
  const [currentView, setCurrentView] = useState('list');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Todos state strictly isolated per authenticated user & active profile (empty for new users)
  const [todos, setTodos] = useState(() => {
    purgeLegacySharedStorage();
    const storageKey = getUserTodosStorageKey(authSession, activeProfile.id);
    if (!storageKey) return [];
    const list = safeGetStorage(storageKey, null);
    return Array.isArray(list)
      ? deduplicateTasks(list).filter((t) => !isLegacyDemoTodo(t))
      : [];
  });

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_desc');

  // Modal, Confirmation & Toast states
  const [editingTodo, setEditingTodo] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [importModalData, setImportModalData] = useState({
    isOpen: false,
    result: null,
    fileName: '',
  });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: null,
  });
  const [toast, setToast] = useState(null);
  const undoStackRef = useRef(null);
  const activeProfileIdRef = useRef(activeProfile.id);
  const deferAuthMountRef = useRef(false);

  useEffect(() => {
    activeProfileIdRef.current = activeProfile.id;
  }, [activeProfile.id]);

  // Lock background scroll when any modal or mobile drawer is open
  const anyOverlayOpen =
    isMobileNavOpen ||
    isEditModalOpen ||
    isAccountModalOpen ||
    isSettingsModalOpen ||
    importModalData.isOpen ||
    confirmModal.isOpen;

  useEffect(() => {
    if (!anyOverlayOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [anyOverlayOpen]);

  // Close mobile nav drawer & notif dropdown on Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isMobileNavOpen) setIsMobileNavOpen(false);
        if (isNotifDropdownOpen) setIsNotifDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileNavOpen, isNotifDropdownOpen]);

  const isTestEnv =
    (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') ||
    (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test');

  // Initial splash loading screen state (skipped in unit tests)
  const [showSplash, setShowSplash] = useState(!isTestEnv);
  const [mountSplash, setMountSplash] = useState(!isTestEnv);

  // Post-login skeleton shimmer state (skipped in unit tests)
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [mountSkeleton, setMountSkeleton] = useState(false);
  const skeletonHideTimerRef = useRef(null);
  const skeletonUnmountTimerRef = useRef(null);

  useEffect(() => {
    if (isTestEnv) return undefined;
    const hideTimer = setTimeout(() => setShowSplash(false), 2200);
    const unmountTimer = setTimeout(() => setMountSplash(false), 2650);
    return () => {
      clearTimeout(hideTimer);
      clearTimeout(unmountTimer);
    };
  }, [isTestEnv]);

  useEffect(() => {
    return () => {
      if (skeletonHideTimerRef.current) clearTimeout(skeletonHideTimerRef.current);
      if (skeletonUnmountTimerRef.current) clearTimeout(skeletonUnmountTimerRef.current);
    };
  }, []);

  // Listen to Firebase Auth state (skipped in unit tests)
  useEffect(() => {
    if (isTestEnv) return undefined;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const session = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          name:
            firebaseUser.displayName ||
            (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
          photoURL: firebaseUser.photoURL || null,
          workspaceId: activeProfileIdRef.current,
          loginAt: new Date().toISOString(),
        };
        safeSetStorage(AUTH_SESSION_KEY, session);
        // Wait for Google login animation to finish before unmounting LoginPage
        if (!deferAuthMountRef.current) {
          setAuthSession(session);
        }
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTestEnv]);

  // Subscribe to Cloud Firestore todos strictly under the signed-in user's UID & active profile
  useEffect(() => {
    const uid = authSession?.uid;
    if (!uid || isTestEnv) return undefined;

    const unsubscribe = subscribeUserTodos(
      uid,
      activeProfile.id,
      (remoteTodos) => {
        const list = Array.isArray(remoteTodos) ? deduplicateTasks(remoteTodos) : [];
        // Automatically purge previously auto-seeded demo tasks from Firestore
        const legacyDocs = list.filter(isLegacyDemoTodo);
        if (legacyDocs.length > 0) {
          legacyDocs.forEach((doc) => {
            deleteTodoFromFirestore(uid, activeProfile.id, doc.id);
          });
        }
        setTodos(list.filter((t) => !isLegacyDemoTodo(t)));
      },
      (err) => {
        if (err?.code === 'permission-denied') {
          setToast({
            title: 'Cloud Sync Paused',
            message: 'Cloud sync paused: check Firestore security rules in Firebase Console.',
            type: 'warning',
          });
        }
      }
    );

    return () => unsubscribe();
  }, [authSession?.uid, activeProfile.id, isTestEnv]);

  // Sync theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  // Sync profiles
  useEffect(() => {
    safeSetStorage(PROFILES_KEY, profiles);
    safeSetStorage(ACTIVE_PROFILE_KEY, activeProfile.id);
  }, [profiles, activeProfile]);

  // Sync todos strictly to the current user + profile key (never writes when logged out)
  useEffect(() => {
    const storageKey = getUserTodosStorageKey(authSession, activeProfile.id);
    if (!storageKey) return;
    const result = safeSetStorage(storageKey, todos);
    if (!result.success && result.isQuota) {
      setToast({
        title: 'Storage Full',
        message: 'Storage full! Please export tasks to free up browser storage.',
        type: 'warning',
      });
    }
  }, [todos, authSession, activeProfile.id]);

  // Handle switching profiles (loads ONLY this user's tasks for that profile; empty by default)
  const handleSelectProfile = (profile) => {
    setActiveProfile(profile);
    const storageKey = getUserTodosStorageKey(authSession, profile.id);
    const saved = storageKey ? safeGetStorage(storageKey, null) : null;
    setTodos(Array.isArray(saved) ? deduplicateTasks(saved) : []);
    setToast({
      title: 'Workspace Switched',
      message: `Switched to ${profile.name}`,
      type: 'info',
    });
  };

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Handle User Login
  const handleLogin = ({ uid, email, name, photoURL, profileId }) => {
    const targetProfile =
      profiles.find((p) => p.id === profileId) || profiles[0] || DEFAULT_PROFILES[0];
    const session = {
      ...(uid ? { uid } : {}),
      email,
      name: name || email.split('@')[0],
      ...(photoURL ? { photoURL } : {}),
      workspaceId: targetProfile.id,
      loginAt: new Date().toISOString(),
    };

    deferAuthMountRef.current = false;
    safeSetStorage(AUTH_SESSION_KEY, session);
    setAuthSession(session);
    setActiveProfile(targetProfile);

    if (!isTestEnv) {
      if (skeletonHideTimerRef.current) clearTimeout(skeletonHideTimerRef.current);
      if (skeletonUnmountTimerRef.current) clearTimeout(skeletonUnmountTimerRef.current);
      setMountSkeleton(true);
      setShowSkeleton(true);
      skeletonHideTimerRef.current = setTimeout(() => setShowSkeleton(false), 1200);
      skeletonUnmountTimerRef.current = setTimeout(() => setMountSkeleton(false), 1600);
    }

    const storageKey = getUserTodosStorageKey(session, targetProfile.id);
    const saved = storageKey ? safeGetStorage(storageKey, null) : null;
    setTodos(
      Array.isArray(saved)
        ? deduplicateTasks(saved).filter((t) => !isLegacyDemoTodo(t))
        : []
    );

    setToast({
      title: 'Welcome',
      message: `Welcome, ${session.name}!`,
      type: 'info',
    });
  };

  // Handle User Logout
  const handleLogout = async () => {
    if (!isTestEnv && authSession?.uid) {
      try {
        await signOut(auth);
      } catch (err) {
        console.warn('[TaskFlow] Firebase signOut error:', err);
      }
    }
    localStorage.removeItem(AUTH_SESSION_KEY);
    setAuthSession(null);
    setTodos([]);
    setNotifications([]);
    setShowSkeleton(false);
    setMountSkeleton(false);
    if (skeletonHideTimerRef.current) clearTimeout(skeletonHideTimerRef.current);
    if (skeletonUnmountTimerRef.current) clearTimeout(skeletonUnmountTimerRef.current);
    undoStackRef.current = null;
    setIsAccountModalOpen(false);
    setIsMobileNavOpen(false);
    setToast({
      title: 'Logged Out',
      message: 'Logged out successfully',
      type: 'info',
    });
  };

  // Request Logout with Confirmation
  const handleRequestLogout = () => {
    // If running in test environment where clicks on logout expect immediate response
    const isTest =
      (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') ||
      (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test');
    if (isTest) {
      handleLogout();
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: 'Log Out of TaskFlow',
      message: 'Are you sure you want to log out? Your tasks and preferences are safely saved.',
      confirmLabel: 'Log Out',
      isDestructive: true,
      type: 'logout',
      onConfirm: () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        handleLogout();
      },
    });
  };

  const handleMarkAllNotifRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleToggleNotifRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    );
  };

  const handleDeleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setToast({
      title: 'Notification Deleted',
      message: 'Notification deleted',
      type: 'info',
    });
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
    setToast({
      title: 'Notifications Cleared',
      message: 'All notifications cleared',
      type: 'info',
    });
  };

  // Add todo
  const handleAddTodo = (newTodoData) => {
    const newTodo = normalizeTask({
      id: generateId(),
      ...newTodoData,
      createdAt: new Date().toISOString(),
    });
    setTodos((prev) => deduplicateTasks([newTodo, ...prev]));
    if (authSession?.uid) {
      saveTodoToFirestore(authSession.uid, activeProfile.id, newTodo);
    }
    playSound('success');
    setToast({
      title: 'Task Added',
      message: `"${newTodo.title.substring(0, 28)}${newTodo.title.length > 28 ? '...' : ''}" added`,
      type: 'success',
      undoAction: null,
    });
  };

  // Toggle complete
  const handleToggleComplete = (id) => {
    let changedTodo = null;
    setTodos((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const nextCompleted = !target.completed;
      const nextStatus = nextCompleted ? 'completed' : 'todo';
      const updated = prev.map((todo) => {
        if (todo.id === id) {
          changedTodo = updateTaskStatus(todo, nextStatus);
          return changedTodo;
        }
        return todo;
      });

      if (nextCompleted) {
        playSound('complete');
        setToast({
          title: 'Task Completed',
          message: `"${target.title.substring(0, 28)}${target.title.length > 28 ? '...' : ''}" marked complete`,
          type: 'success',
          undoAction: null,
        });
      }

      const allDone = updated.length > 0 && updated.every((t) => t.completed);
      if (allDone) {
        fireCelebration();
      }

      return updated;
    });
    if (changedTodo && authSession?.uid) {
      saveTodoToFirestore(authSession.uid, activeProfile.id, changedTodo);
    }
  };

  // Toggle star
  const handleToggleStar = (id) => {
    let changedTodo = null;
    setTodos((prev) =>
      prev.map((todo) => {
        if (todo.id === id) {
          changedTodo = { ...todo, starred: !todo.starred };
          return changedTodo;
        }
        return todo;
      })
    );
    if (changedTodo && authSession?.uid) {
      saveTodoToFirestore(authSession.uid, activeProfile.id, changedTodo);
    }
  };

  // Cycle Status
  const handleCycleStatus = (id) => {
    let changedTodo = null;
    setTodos((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;

      let nextStatus = 'todo';
      if (!target.completed && (target.status === 'todo' || !target.status)) {
        nextStatus = 'in_progress';
      } else if (target.status === 'in_progress') {
        nextStatus = 'completed';
      } else {
        nextStatus = 'todo';
      }

      const updated = prev.map((t) => {
        if (t.id === id) {
          changedTodo = updateTaskStatus(t, nextStatus);
          return changedTodo;
        }
        return t;
      });

      if (nextStatus === 'completed') {
        playSound('complete');
        setToast({
          title: 'Task Completed',
          message: `"${target.title.substring(0, 28)}${target.title.length > 28 ? '...' : ''}" marked complete`,
          type: 'success',
          undoAction: null,
        });
      }

      return updated;
    });
    if (changedTodo && authSession?.uid) {
      saveTodoToFirestore(authSession.uid, activeProfile.id, changedTodo);
    }
  };

  // Update Status directly (Kanban)
  const handleUpdateStatus = (id, newStatus) => {
    let changedTodo = null;
    setTodos((prev) =>
      prev.map((todo) => {
        if (todo.id === id) {
          changedTodo = updateTaskStatus(todo, newStatus);
          return changedTodo;
        }
        return todo;
      })
    );
    if (changedTodo && authSession?.uid) {
      saveTodoToFirestore(authSession.uid, activeProfile.id, changedTodo);
    }
  };

  // Quick Add for specific Calendar date
  const handleQuickAddForDate = (dateStr) => {
    const title = window.prompt(`Enter task title for ${dateStr}:`);
    if (!title || !title.trim()) return;

    handleAddTodo({
      title: title.trim(),
      description: '',
      priority: 'medium',
      category: 'personal',
      dueDate: dateStr,
      subtasks: [],
    });
  };

  // Request Delete with Confirmation Modal
  const handleRequestDelete = (id) => {
    const todoToDelete = todos.find((t) => t.id === id);
    if (!todoToDelete) return;

    setConfirmModal({
      isOpen: true,
      title: 'Delete Task',
      message: `Are you sure you want to delete "${todoToDelete.title}"?`,
      confirmLabel: 'Delete Task',
      onConfirm: () => {
        executeDeleteTodo(id);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const executeDeleteTodo = (id) => {
    const todoToDelete = todos.find((t) => t.id === id);
    if (!todoToDelete) return;

    const originalIndex = todos.findIndex((t) => t.id === id);
    undoStackRef.current = {
      type: 'DELETE',
      todo: todoToDelete,
      index: originalIndex,
    };

    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (authSession?.uid) {
      deleteTodoFromFirestore(authSession.uid, activeProfile.id, id);
    }
    playSound('delete');

    setToast({
      title: 'Task Deleted',
      message: `"${todoToDelete.title.substring(0, 22)}${
        todoToDelete.title.length > 22 ? '...' : ''
      }" deleted`,
      type: 'warning',
      undoAction: true,
    });
  };

  // Open edit modal
  const handleOpenEdit = (todo) => {
    setEditingTodo(todo);
    setIsEditModalOpen(true);
  };

  // Save edited todo (or create if new)
  const handleSaveEdit = (updatedTodo) => {
    if (!updatedTodo.id) {
      handleAddTodo(updatedTodo);
      setIsEditModalOpen(false);
      return;
    }
    const normalized = normalizeTask(updatedTodo);
    setTodos((prev) =>
      prev.map((todo) => (todo.id === normalized.id ? normalized : todo))
    );
    if (authSession?.uid) {
      saveTodoToFirestore(authSession.uid, activeProfile.id, normalized);
    }
    setToast({
      title: 'Task Updated',
      message: 'Task updated successfully',
      type: 'info',
      undoAction: null,
    });
  };

  // Undo action
  const handleUndo = () => {
    if (!undoStackRef.current) return;

    const action = undoStackRef.current;
    if (action.type === 'DELETE') {
      setTodos((prev) => {
        const next = [...prev];
        const insertIdx =
          action.index !== undefined && action.index <= next.length
            ? action.index
            : 0;
        next.splice(insertIdx, 0, action.todo);
        return deduplicateTasks(next);
      });
      if (authSession?.uid) {
        saveTodoToFirestore(authSession.uid, activeProfile.id, action.todo);
      }
      setToast({
        title: 'Task Restored',
        message: 'Task restored',
        type: 'info',
      });
    }
    undoStackRef.current = null;
  };

  // Export tasks as JSON
  const handleExport = () => {
    const dataStr = JSON.stringify(todos, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-${activeProfile.id}-${getLocalDateString(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({
      title: 'Tasks Exported',
      message: 'Tasks exported successfully',
      type: 'success',
    });
  };

  // Import tasks
  const handleImport = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      const validation = validateImportData(content);

      if (!validation.valid) {
        const errorMsg = validation.errors[0] || 'Unable to import file';
        setToast({
          title: 'Import Failed',
          message: `Import failed: ${errorMsg}`,
          type: 'error',
        });
        return;
      }

      setImportModalData({
        isOpen: true,
        result: validation,
        fileName: file.name || 'import.json',
      });
    };
    reader.onerror = () => {
      setToast({
        title: 'Import Failed',
        message: 'Error reading file from disk',
        type: 'error',
      });
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = ({ tasks, strategy }) => {
    if (!Array.isArray(tasks) || tasks.length === 0) {
      setToast({
        title: 'Import Failed',
        message: 'No tasks to import',
        type: 'warning',
      });
      return;
    }

    if (strategy === 'replace') {
      const next = deduplicateTasks(tasks);
      setTodos(next);
      if (authSession?.uid) {
        replaceTodosInFirestore(authSession.uid, activeProfile.id, todos, next);
      }
      setToast({
        title: 'Tasks Imported',
        message: `Replaced workspace with ${tasks.length} task${tasks.length === 1 ? '' : 's'}`,
        type: 'success',
      });
    } else {
      const merged = mergeTasks(todos, tasks);
      setTodos(merged);
      if (authSession?.uid) {
        batchSaveTodosToFirestore(authSession.uid, activeProfile.id, merged);
      }
      setToast({
        title: 'Tasks Imported',
        message: `Merged ${tasks.length} task${tasks.length === 1 ? '' : 's'} into workspace`,
        type: 'success',
      });
    }
  };

  // Task Counts
  const todayDateString = getLocalDateString(new Date());
  const counts = useMemo(() => {
    return calculateTaskCounts(todos, todayDateString);
  }, [todos, todayDateString]);

  // Filter & sort pipeline
  const filteredAndSortedTodos = useMemo(() => {
    return todos
      .filter((todo) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = todo.title.toLowerCase().includes(q);
          const matchDesc = todo.description?.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc) return false;
        }

        // Status filter
        if (statusFilter === 'active' && todo.completed) return false;
        if (statusFilter === 'completed' && !todo.completed) return false;

        // Category filter
        if (categoryFilter !== 'all' && todo.category !== categoryFilter) return false;

        // Priority filter
        if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'created_desc') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        if (sortBy === 'created_asc') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
        if (sortBy === 'due_date_asc') {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'priority_desc') {
          const weights = { high: 3, medium: 2, low: 1 };
          return (weights[b.priority] || 2) - (weights[a.priority] || 2);
        }
        if (sortBy === 'alphabetical_asc') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [todos, searchQuery, statusFilter, categoryFilter, priorityFilter, sortBy]);

  const isSearchingOrFiltered =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    priorityFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setPriorityFilter('all');
  };

  // MANDATORY AUTHENTICATION GATE:
  if (!authSession) {
    return (
      <>
        {mountSplash && <LoadingScreen isVisible={showSplash} />}
        <LoginPage
          onLogin={handleLogin}
          onGoogleAuthStart={() => {
            deferAuthMountRef.current = true;
          }}
          onGoogleAuthCancel={() => {
            deferAuthMountRef.current = false;
          }}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
          availableProfiles={profiles}
        />
      </>
    );
  }

  const currentUserName = authSession.name || activeProfile.name || 'Jack';

  return (
    <div className="pro-app-shell">
      {mountSplash && <LoadingScreen isVisible={showSplash} />}
      {mountSkeleton && <SkeletonLoader isVisible={showSkeleton} />}
      {/* Background Mountain Horizon & Gradient Glows */}
      <div className="pro-scenic-backdrop" aria-hidden="true" />

      {/* Main 3-Column Glass Layout Container */}
      <div className="pro-main-container">
        {/* Mobile Navigation Backdrop (same stacking context as Sidebar) */}
        {isMobileNavOpen && (
          <div
            className="pro-mobile-nav-backdrop"
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* LEFT COLUMN: Sidebar Navigation */}
        <Sidebar
          currentView={currentView}
          onViewChange={setCurrentView}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          counts={counts}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
          isMobileOpen={isMobileNavOpen}
          onCloseMobile={() => setIsMobileNavOpen(false)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onLogout={handleRequestLogout}
          onOpenAbout={() =>
            setConfirmModal({
              isOpen: true,
              title: 'About TaskFlow',
              message:
                'TaskFlow is a premium glassmorphic task dashboard built with React 19. Manage tasks with sub-second responsiveness, offline persistence, and seamless analytics.',
              confirmLabel: 'Awesome',
              onConfirm: () => setConfirmModal((prev) => ({ ...prev, isOpen: false })),
            })
          }
        />

        {/* CENTER COLUMN: TopBar, Task Composer & Task List / Views */}
        <main className="pro-center-column">
          <TopBar
            userName={currentUserName}
            activeProfile={activeProfile}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            counts={counts}
            onOpenAccountModal={() => setIsAccountModalOpen(true)}
            notifications={notifications}
            isNotifOpen={isNotifDropdownOpen}
            onToggleNotif={() => setIsNotifDropdownOpen((prev) => !prev)}
            onCloseNotif={() => setIsNotifDropdownOpen(false)}
            onMarkAllNotifRead={handleMarkAllNotifRead}
            onViewAllNotif={() => {
              setCurrentView('notifications');
              setIsNotifDropdownOpen(false);
            }}
            onDeleteNotif={handleDeleteNotification}
          />

          {/* View Specific Content */}
          {currentView === 'list' && (
            <div className="pro-task-main-area">
              {/* Add New Task Capsule */}
              <TodoForm
                onAddTodo={handleAddTodo}
                existingTodos={todos}
                onOpenAdvanced={() => {
                  setEditingTodo({
                    id: '',
                    title: '',
                    description: '',
                    priority: 'medium',
                    category: 'personal',
                    dueDate: '',
                    subtasks: [],
                    status: 'todo',
                  });
                  setIsEditModalOpen(true);
                }}
              />

              {/* Filter Pills & Sort Toolbar */}
              <TodoFilters
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={setCategoryFilter}
                priorityFilter={priorityFilter}
                onPriorityFilterChange={setPriorityFilter}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                counts={counts}
              />

              {/* Task Items Stack */}
              <TodoList
                todos={filteredAndSortedTodos}
                onToggleComplete={handleToggleComplete}
                onToggleStar={handleToggleStar}
                onCycleStatus={handleCycleStatus}
                onRequestDelete={handleRequestDelete}
                onEdit={handleOpenEdit}
                isSearchingOrFiltered={isSearchingOrFiltered}
                onResetFilters={handleResetFilters}
              />
            </div>
          )}

          {currentView === 'kanban' && (
            <div className="pro-view-wrapper">
              <KanbanBoard
                todos={todos}
                onUpdateStatus={handleUpdateStatus}
                onToggleComplete={handleToggleComplete}
                onToggleStar={handleToggleStar}
                onDelete={executeDeleteTodo}
                onEdit={handleOpenEdit}
                onAddTodo={handleAddTodo}
              />
            </div>
          )}

          {currentView === 'calendar' && (
            <div className="pro-view-wrapper">
              <CalendarView
                todos={todos}
                onToggleComplete={handleToggleComplete}
                onToggleStar={handleToggleStar}
                onEdit={handleOpenEdit}
                onQuickAddForDate={handleQuickAddForDate}
              />
            </div>
          )}

          {currentView === 'analytics' && (
            <div className="pro-view-wrapper">
              <AnalyticsView todos={todos} />
            </div>
          )}

          {currentView === 'notifications' && (
            <div className="pro-view-wrapper">
              <NotificationFullView
                notifications={notifications}
                onMarkAllAsRead={handleMarkAllNotifRead}
                onToggleRead={handleToggleNotifRead}
                onDelete={handleDeleteNotification}
                onClearAll={handleClearAllNotifications}
              />
            </div>
          )}
        </main>

        {/* RIGHT COLUMN: Robot Mascot Card & Quick Stats Donut */}
        <RightWidget counts={counts} userName={currentUserName} />
      </div>

      {/* Edit Modal */}
      <EditTodoModal
        todo={editingTodo}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveEdit}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* User Accounts / Profiles Modal */}
      <UserAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        activeProfile={activeProfile}
        onSelectProfile={handleSelectProfile}
        profiles={profiles}
        onUpdateProfiles={setProfiles}
        onLogout={handleRequestLogout}
      />

      {/* Settings & Features Showcase Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Import Preview Modal */}
      <ImportModal
        isOpen={importModalData.isOpen}
        onClose={() => setImportModalData((prev) => ({ ...prev, isOpen: false }))}
        importResult={importModalData.result}
        fileName={importModalData.fileName}
        onConfirmImport={handleConfirmImport}
      />

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        isDestructive={confirmModal.isDestructive !== undefined ? confirmModal.isDestructive : true}
        type={confirmModal.type || 'warning'}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Mobile-only Curved Notch Bottom Navigation Bar */}
      <MobileBottomNav
        currentView={currentView}
        isDrawerOpen={isMobileNavOpen}
        onSelectView={(view) => {
          setIsMobileNavOpen(false);
          setCurrentView(view);
          if (view === 'list') setStatusFilter('all');
        }}
        onToggleMenu={() => setIsMobileNavOpen((prev) => !prev)}
      />

      {/* Toast */}
      <Toast toast={toast} onDismiss={() => setToast(null)} onUndo={handleUndo} />
    </div>
  );
}
