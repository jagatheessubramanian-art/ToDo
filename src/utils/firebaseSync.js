import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { deduplicateTasks, normalizeTask } from './taskModel';

const isTestEnv = () =>
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') ||
  (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test');

/**
 * Firestore rejects documents containing `undefined` values.
 * Recursively strips undefined keys while preserving arrays and primitives.
 */
function sanitizeForFirestore(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item));
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = sanitizeForFirestore(v);
      }
    }
    return clean;
  }
  return value;
}

function getTodosCollectionRef(uid, profileId) {
  return collection(db, 'users', uid, 'profiles', profileId, 'todos');
}

function getTodoDocRef(uid, profileId, todoId) {
  return doc(db, 'users', uid, 'profiles', profileId, 'todos', String(todoId));
}

/**
 * Subscribe to real-time updates for a user's profile tasks in Firestore.
 * Returns an unsubscribe function.
 */
export function subscribeUserTodos(uid, profileId, onData, onError) {
  if (!uid || !profileId || isTestEnv()) {
    return () => {};
  }

  const colRef = getTodosCollectionRef(uid, profileId);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const remoteTodos = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        remoteTodos.push(normalizeTask({ ...data, id: docSnap.id }));
      });
      onData(deduplicateTasks(remoteTodos), snapshot.metadata);
    },
    (err) => {
      console.warn('[TaskFlow] Firestore subscription error:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Create or update a single todo in Firestore.
 */
export async function saveTodoToFirestore(uid, profileId, todo) {
  if (!uid || !profileId || !todo?.id || isTestEnv()) return;
  try {
    const clean = sanitizeForFirestore(normalizeTask(todo));
    await setDoc(getTodoDocRef(uid, profileId, clean.id), clean, { merge: true });
  } catch (err) {
    console.warn('[TaskFlow] Failed to save todo to Firestore:', err);
  }
}

/**
 * Delete a single todo from Firestore.
 */
export async function deleteTodoFromFirestore(uid, profileId, todoId) {
  if (!uid || !profileId || !todoId || isTestEnv()) return;
  try {
    await deleteDoc(getTodoDocRef(uid, profileId, todoId));
  } catch (err) {
    console.warn('[TaskFlow] Failed to delete todo from Firestore:', err);
  }
}

/**
 * Seed or batch-write multiple todos into Firestore.
 */
export async function batchSaveTodosToFirestore(uid, profileId, todos) {
  if (!uid || !profileId || !Array.isArray(todos) || todos.length === 0 || isTestEnv()) {
    return;
  }
  try {
    const batch = writeBatch(db);
    deduplicateTasks(todos).forEach((todo) => {
      const clean = sanitizeForFirestore(normalizeTask(todo));
      batch.set(getTodoDocRef(uid, profileId, clean.id), clean, { merge: true });
    });
    await batch.commit();
  } catch (err) {
    console.warn('[TaskFlow] Failed to batch save todos to Firestore:', err);
  }
}

/**
 * Replace all todos in Firestore for a profile (used on import with 'replace' strategy).
 */
export async function replaceTodosInFirestore(uid, profileId, existingTodos, incomingTodos) {
  if (!uid || !profileId || isTestEnv()) return;
  try {
    const batch = writeBatch(db);
    const incomingIds = new Set(incomingTodos.map((t) => String(t.id)));

    (existingTodos || []).forEach((oldTodo) => {
      if (!incomingIds.has(String(oldTodo.id))) {
        batch.delete(getTodoDocRef(uid, profileId, oldTodo.id));
      }
    });

    deduplicateTasks(incomingTodos).forEach((todo) => {
      const clean = sanitizeForFirestore(normalizeTask(todo));
      batch.set(getTodoDocRef(uid, profileId, clean.id), clean);
    });

    await batch.commit();
  } catch (err) {
    console.warn('[TaskFlow] Failed to replace todos in Firestore:', err);
  }
}
