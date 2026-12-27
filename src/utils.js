import confetti from 'canvas-confetti';

export * from './utils/taskModel';
export * from './utils/storage';

export function formatDueDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return null;

  const parts = dateString.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  const [year, month, day] = parts;
  const targetDate = new Date(year, month - 1, day);
  if (isNaN(targetDate.getTime())) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const options = { month: 'short', day: 'numeric' };
  const formattedStr = targetDate.toLocaleDateString(undefined, options);

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      text: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      formattedDate: formattedStr,
      isOverdue: true,
      isToday: false,
      isTomorrow: false,
      isDueSoon: true,
      daysDiff: diffDays,
    };
  } else if (diffDays === 0) {
    return {
      text: 'Today',
      formattedDate: formattedStr,
      isOverdue: false,
      isToday: true,
      isTomorrow: false,
      isDueSoon: true,
      daysDiff: 0,
    };
  } else if (diffDays === 1) {
    return {
      text: 'Tomorrow',
      formattedDate: formattedStr,
      isOverdue: false,
      isToday: false,
      isTomorrow: true,
      isDueSoon: true,
      daysDiff: 1,
    };
  } else {
    return {
      text: `In ${diffDays} days (${formattedStr})`,
      formattedDate: formattedStr,
      isOverdue: false,
      isToday: false,
      isTomorrow: false,
      isDueSoon: diffDays <= 3,
      daysDiff: diffDays,
    };
  }
}

/**
 * Natural language parser for Quick Add task input
 * e.g. "Buy groceries tomorrow #personal !high"
 */
export function parseNaturalLanguageInput(rawText) {
  let title = rawText;
  let priority = null;
  let category = null;
  let dueDate = null;

  // Extract priority: !high, !med, !medium, !low
  const priorityMatch = title.match(/!(high|med|medium|low)/i);
  if (priorityMatch) {
    const p = priorityMatch[1].toLowerCase();
    priority = p === 'med' ? 'medium' : p;
    title = title.replace(priorityMatch[0], '').trim();
  }

  // Extract category: #work, #personal, #study, #health, #finance, #general
  const categoryMatch = title.match(/#(work|personal|study|health|finance|other|general)/i);
  if (categoryMatch) {
    const cat = categoryMatch[1].toLowerCase();
    category = cat === 'general' ? 'other' : cat;
    title = title.replace(categoryMatch[0], '').trim();
  }

  // Extract due date keywords: "today", "tomorrow", "next week"
  const lowerTitle = title.toLowerCase();
  const today = new Date();

  if (/\b(today)\b/i.test(title)) {
    dueDate = getLocalDateString(today);
    title = title.replace(/\b(today)\b/gi, '').trim();
  } else if (/\b(tomorrow)\b/i.test(title)) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dueDate = getLocalDateString(tomorrow);
    title = title.replace(/\b(tomorrow)\b/gi, '').trim();
  } else if (/\b(next week)\b/i.test(title)) {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    dueDate = getLocalDateString(nextWeek);
    title = title.replace(/\b(next week)\b/gi, '').trim();
  }

  // Clean up any double spaces
  title = title.replace(/\s+/g, ' ').trim();

  return {
    title,
    priority: priority || 'medium',
    category: category || 'work',
    dueDate,
  };
}

let sharedAudioCtx = null;

export function playSound(type = 'success') {
  try {
    const AudioContextClass = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioContextClass) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioContextClass();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }
    const ctx = sharedAudioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } else if (type === 'complete') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === 'alert') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(330, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch (err) {
    // AudioContext blocked or unavailable
  }
}

export function fireCelebration() {
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.7 },
      colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6'],
    });
  } catch (err) {
    console.debug('Confetti effect failed', err);
  }
}
