const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAjlzF3Nvr0fA-IJXyYIjvqB_0zXc3YLb8',
  authDomain: 'osouji-stamp-rally.firebaseapp.com',
  databaseURL: 'https://osouji-stamp-rally-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'osouji-stamp-rally',
  storageBucket: 'osouji-stamp-rally.firebasestorage.app',
  messagingSenderId: '115730501831',
  appId: '1:115730501831:web:805bd74f6fc6800be2aee2'
};

const FIREBASE_SDK_BASE = 'https://www.gstatic.com/firebasejs/10.12.2';
const STORAGE_KEY_PREFIX = 'osouji-stamp-rally-v2:';
const SVG_NS = 'http://www.w3.org/2000/svg';
const ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;

const PAW_ELLIPSES = [
  { cx: '32', cy: '41.5', rx: '14.5', ry: '11' },
  { cx: '13.5', cy: '29.5', rx: '5.2', ry: '7.2', transform: 'rotate(-26 13.5 29.5)' },
  { cx: '25', cy: '19.5', rx: '5.5', ry: '7.6', transform: 'rotate(-10 25 19.5)' },
  { cx: '39', cy: '19.5', rx: '5.5', ry: '7.6', transform: 'rotate(10 39 19.5)' },
  { cx: '50.5', cy: '29.5', rx: '5.2', ry: '7.2', transform: 'rotate(26 50.5 29.5)' }
];

const DAYS = [
  {
    isoDate: '2026-12-05',
    id: 'day-1205',
    month: 12,
    day: 5,
    weekday: '土',
    isSunday: false,
    theme: '軽めの日',
    type: 'cleaning'
  },
  {
    isoDate: '2026-12-06',
    id: 'day-1206',
    month: 12,
    day: 6,
    weekday: '日',
    isSunday: true,
    theme: '',
    type: 'work',
    workTitle: 'かずや仕事',
    workNote: '仕事のため大掃除はお休み'
  },
  {
    isoDate: '2026-12-12',
    id: 'day-1212',
    month: 12,
    day: 12,
    weekday: '土',
    isSunday: false,
    theme: 'キッチン集中',
    type: 'cleaning'
  },
  {
    isoDate: '2026-12-13',
    id: 'day-1213',
    month: 12,
    day: 13,
    weekday: '日',
    isSunday: true,
    theme: '',
    type: 'work',
    workTitle: 'かずや仕事',
    workNote: '仕事のため大掃除はお休み'
  },
  {
    isoDate: '2026-12-19',
    id: 'day-1219',
    month: 12,
    day: 19,
    weekday: '土',
    isSunday: false,
    theme: '',
    type: 'cleaning'
  },
  {
    isoDate: '2026-12-20',
    id: 'day-1220',
    month: 12,
    day: 20,
    weekday: '日',
    isSunday: true,
    theme: '水回り',
    type: 'cleaning'
  },
  {
    isoDate: '2026-12-26',
    id: 'day-1226',
    month: 12,
    day: 26,
    weekday: '土',
    isSunday: false,
    theme: '',
    type: 'cleaning'
  },
  {
    isoDate: '2026-12-27',
    id: 'day-1227',
    month: 12,
    day: 27,
    weekday: '日',
    isSunday: true,
    theme: '仕上げ',
    type: 'cleaning'
  }
];

const CLEANING_DAYS = DAYS.filter((day) => day.type === 'cleaning');
const CLEANING_DAY_SET = new Set(CLEANING_DAYS.map((day) => day.isoDate));

const DEFAULT_TASKS = {
  genkan: { day: '2026-12-05', title: '玄関掃除', theme: '', note: '', order: 0 },
  rangehood: { day: '2026-12-12', title: 'レンジフード掃除・フィルター交換', theme: '', note: '', order: 0 },
  kitchen: { day: '2026-12-12', title: 'キッチン掃除', theme: '', note: '', order: 1 },
  fridge: { day: '2026-12-12', title: '冷蔵庫掃除', theme: '', note: '', order: 2 },
  danshari: { day: '2026-12-19', title: '断捨離・整理整頓', theme: '', note: '', order: 0 },
  'stairs-storage': { day: '2026-12-19', title: '階段下収納の整頓', theme: '', note: '', order: 1 },
  bath: { day: '2026-12-20', title: 'お風呂掃除', theme: '', note: '', order: 0 },
  drain: { day: '2026-12-20', title: '排水口掃除', theme: '', note: '', order: 1 },
  'vent-fan': { day: '2026-12-20', title: '換気扇掃除・フィルター交換', theme: '', note: '', order: 2 },
  'bulky-waste': { day: '2026-12-26', title: '粗大ごみの搬入', theme: '', note: '', order: 0 },
  windows: { day: '2026-12-26', title: '窓の拭き掃除', theme: '', note: '', order: 1 },
  flooring: { day: '2026-12-27', title: 'フローリングの水拭き掃除', theme: '', note: '', order: 0 }
};

const DEFAULT_ANGLES = {
  genkan: -8,
  rangehood: -11,
  kitchen: -5,
  fridge: -9,
  danshari: -6,
  'stairs-storage': -10,
  bath: -7,
  drain: -12,
  'vent-fan': 5,
  'bulky-waste': -9,
  windows: -6,
  flooring: -8
};

let currentRoomId = '';
let tasksState = {};
let stampsState = {};
let hasLocalCache = false;
let hasSyncedTasks = false;

let firebaseDb = null;
let firebaseApi = null;
let isFirebaseConnected = false;
let roomUnsubscribers = [];
let offlineFallbackTimer = null;
let copyFeedbackTimer = null;
let pendingDeleteTaskId = null;

const cardRefs = new Map();
const daySectionRefs = new Map();
let niboshiHappyTimer = null;
let niboshiAnimEndHandler = null;

const headerEl = document.getElementById('app-header');
const scheduleListEl = document.getElementById('schedule-list');
const stampCountEl = document.getElementById('stamp-count');
const stampTotalEl = document.getElementById('stamp-total');
const remainingTextEl = document.getElementById('remaining-text');
const progressTrackEl = document.getElementById('progress-track');
const progressFillEl = document.getElementById('progress-fill');
const celebrationBannerEl = document.getElementById('celebration-banner');
const niboshiStageEl = document.getElementById('niboshi-stage');
const niboshiMoverEl = document.getElementById('niboshi-mover');
const syncStatusEl = document.getElementById('sync-status');
const syncStatusTextEl = document.getElementById('sync-status-text');
const copyLinkButtonEl = document.getElementById('copy-link-button');
const copyLinkLabelEl = document.getElementById('copy-link-label');
const prefersReducedMotionQuery = typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

const resetButtonEl = document.getElementById('reset-button');
const resetDialogEl = document.getElementById('reset-dialog');
const cancelResetBtnEl = document.getElementById('cancel-reset-btn');
const confirmResetBtnEl = document.getElementById('confirm-reset-btn');

const deleteDialogEl = document.getElementById('delete-dialog');
const deleteDialogTitleEl = document.getElementById('delete-dialog-title');
const cancelDeleteBtnEl = document.getElementById('cancel-delete-btn');
const confirmDeleteBtnEl = document.getElementById('confirm-delete-btn');

function createDefaultTasks() {
  const clone = {};
  for (const [taskId, task] of Object.entries(DEFAULT_TASKS)) {
    clone[taskId] = { ...task };
  }
  return clone;
}

function getTodayInfo() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  return {
    month,
    day,
    shortDate: `${month}/${day}`
  };
}

function formatDisplayDate(dateStr) {
  if (typeof dateStr !== 'string') {
    return '';
  }
  const trimmed = dateStr.trim();
  if (/^\d{1,2}\/\d{1,2}$/.test(trimmed)) {
    return trimmed;
  }
  const parts = trimmed.split('-');
  if (parts.length !== 3) {
    return '';
  }
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) {
    return '';
  }
  return `${month}/${day}`;
}

function getTaskAngle(taskId) {
  if (Object.prototype.hasOwnProperty.call(DEFAULT_ANGLES, taskId)) {
    return DEFAULT_ANGLES[taskId];
  }
  const choices = [-11, -9, -7, -5, 4, 6];
  let hash = 0;
  for (let i = 0; i < taskId.length; i += 1) {
    hash = ((hash << 5) - hash + taskId.charCodeAt(i)) | 0;
  }
  return choices[Math.abs(hash) % choices.length];
}

function generateRandomId(length = 12) {
  const alphabet = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i += 1) {
      result += alphabet[bytes[i] % alphabet.length];
    }
    return result;
  }
  for (let i = 0; i < length; i += 1) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

function parseRoomIdFromHash(hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#')) {
    return '';
  }
  const match = hash.match(/#(?:.*&)?r=([A-Za-z0-9_-]{4,64})(?:&|$)/);
  if (match && ROOM_ID_PATTERN.test(match[1])) {
    return match[1];
  }
  return '';
}

function resolveRoomId() {
  const existing = parseRoomIdFromHash(window.location.hash);
  if (existing) {
    return existing;
  }
  const created = generateRandomId(12);
  try {
    window.history.replaceState(null, '', `#r=${created}`);
  } catch {
    window.location.hash = `r=${created}`;
  }
  return created;
}

function normalizeTasks(rawTasks) {
  if (!rawTasks || typeof rawTasks !== 'object' || Array.isArray(rawTasks)) {
    return {};
  }
  const cleaned = {};
  for (const [taskId, raw] of Object.entries(rawTasks)) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      continue;
    }
    if (typeof raw.day !== 'string' || !CLEANING_DAY_SET.has(raw.day)) {
      continue;
    }
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    if (!title) {
      continue;
    }
    const theme = typeof raw.theme === 'string' ? raw.theme.trim() : '';
    const note = typeof raw.note === 'string' ? raw.note.trim() : '';
    const order = Number.isFinite(Number(raw.order)) ? Number(raw.order) : 0;
    cleaned[taskId] = {
      day: raw.day,
      title,
      theme,
      note,
      order
    };
  }
  return cleaned;
}

function normalizeStamps(rawStamps) {
  if (!rawStamps || typeof rawStamps !== 'object' || Array.isArray(rawStamps)) {
    return {};
  }
  const cleaned = {};
  for (const [taskId, entry] of Object.entries(rawStamps)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      continue;
    }
    if (typeof entry.date === 'string') {
      const displayDate = formatDisplayDate(entry.date);
      if (displayDate) {
        cleaned[taskId] = { date: displayDate };
      }
    }
  }
  return cleaned;
}

function getStorageKey(roomId) {
  return `${STORAGE_KEY_PREFIX}${roomId}`;
}

function loadRoomCache(roomId) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(roomId));
    if (!raw) {
      return {
        tasks: createDefaultTasks(),
        stamps: {},
        hasCache: false
      };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        tasks: createDefaultTasks(),
        stamps: {},
        hasCache: false
      };
    }
    return {
      tasks: normalizeTasks(parsed.tasks),
      stamps: normalizeStamps(parsed.stamps),
      hasCache: true
    };
  } catch {
    return {
      tasks: createDefaultTasks(),
      stamps: {},
      hasCache: false
    };
  }
}

function saveRoomCache(roomId) {
  try {
    const payload = {
      tasks: tasksState,
      stamps: stampsState
    };
    window.localStorage.setItem(getStorageKey(roomId), JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function setSyncStatus(mode) {
  if (!syncStatusEl || !syncStatusTextEl) {
    return;
  }
  syncStatusEl.classList.remove('is-connecting', 'is-online', 'is-offline');
  if (mode === 'online') {
    syncStatusEl.classList.add('is-online');
    syncStatusTextEl.textContent = '共有中';
  } else if (mode === 'offline') {
    syncStatusEl.classList.add('is-offline');
    syncStatusTextEl.textContent = 'オフライン（この端末のみ）';
  } else {
    syncStatusEl.classList.add('is-connecting');
    syncStatusTextEl.textContent = '接続中…';
  }
}

function clearOfflineFallbackTimer() {
  if (offlineFallbackTimer) {
    window.clearTimeout(offlineFallbackTimer);
    offlineFallbackTimer = null;
  }
}

function cleanupRoomListeners() {
  clearOfflineFallbackTimer();
  for (const unsubscribe of roomUnsubscribers) {
    try {
      unsubscribe();
    } catch {
      // Ignore cleanup errors
    }
  }
  roomUnsubscribers = [];
  isFirebaseConnected = false;
}

async function ensureFirebase() {
  if (firebaseDb && firebaseApi) {
    return true;
  }
  try {
    const [appMod, dbMod] = await Promise.all([
      import(`${FIREBASE_SDK_BASE}/firebase-app.js`),
      import(`${FIREBASE_SDK_BASE}/firebase-database.js`)
    ]);
    const existingApps = appMod.getApps();
    const app = existingApps.length > 0 ? existingApps[0] : appMod.initializeApp(FIREBASE_CONFIG);
    firebaseDb = dbMod.getDatabase(app);
    firebaseApi = {
      ref: dbMod.ref,
      onValue: dbMod.onValue,
      set: dbMod.set,
      update: dbMod.update
    };
    return true;
  } catch {
    return false;
  }
}

async function connectAndSubscribeRoom(roomId) {
  cleanupRoomListeners();
  hasSyncedTasks = false;

  if (navigator.onLine === false) {
    setSyncStatus('offline');
  } else {
    setSyncStatus('connecting');
    offlineFallbackTimer = window.setTimeout(() => {
      if (!isFirebaseConnected) {
        setSyncStatus('offline');
      }
    }, 4500);
  }

  const ready = await ensureFirebase();
  if (!ready || roomId !== currentRoomId) {
    if (roomId === currentRoomId) {
      setSyncStatus('offline');
    }
    return;
  }

  const { ref, onValue, set } = firebaseApi;

  const connectedRef = ref(firebaseDb, '.info/connected');
  const unsubConnected = onValue(
    connectedRef,
    (snap) => {
      const connected = Boolean(snap.val());
      isFirebaseConnected = connected;
      if (connected) {
        clearOfflineFallbackTimer();
        setSyncStatus('online');
      } else if (navigator.onLine === false) {
        setSyncStatus('offline');
      }
    },
    () => {
      isFirebaseConnected = false;
      setSyncStatus('offline');
    }
  );
  roomUnsubscribers.push(unsubConnected);

  const tasksRef = ref(firebaseDb, `rooms/${roomId}/tasks`);
  const unsubTasks = onValue(
    tasksRef,
    (snap) => {
      if (roomId !== currentRoomId) {
        return;
      }
      if (!hasSyncedTasks) {
        hasSyncedTasks = true;
        if (!snap.exists()) {
          const initialTasks = hasLocalCache ? tasksState : createDefaultTasks();
          tasksState = initialTasks;
          saveRoomCache(roomId);
          renderAllCleaningDays();
          if (Object.keys(initialTasks).length > 0) {
            set(tasksRef, initialTasks).catch(() => {});
          }
          return;
        }
      }

      const remoteTasks = normalizeTasks(snap.val());
      tasksState = remoteTasks;
      saveRoomCache(roomId);
      renderAllCleaningDays();
    },
    () => {
      setSyncStatus('offline');
    }
  );
  roomUnsubscribers.push(unsubTasks);

  const stampsRef = ref(firebaseDb, `rooms/${roomId}/stamps`);
  const unsubStamps = onValue(
    stampsRef,
    (snap) => {
      if (roomId !== currentRoomId) {
        return;
      }
      stampsState = normalizeStamps(snap.val());
      saveRoomCache(roomId);
      for (const taskId of cardRefs.keys()) {
        applyTaskStateToCard(taskId, false);
      }
      for (const dayObj of CLEANING_DAYS) {
        updateDayProgress(dayObj.isoDate);
      }
      updateOverallProgress();
    },
    () => {
      setSyncStatus('offline');
    }
  );
  roomUnsubscribers.push(unsubStamps);
}

function getTasksForDay(dayIso) {
  return Object.entries(tasksState)
    .filter(([, task]) => task.day === dayIso)
    .map(([id, task]) => ({ id, ...task }))
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.id.localeCompare(b.id);
    });
}

function createBriefcaseSvg() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const body = document.createElementNS(SVG_NS, 'rect');
  body.setAttribute('x', '3');
  body.setAttribute('y', '7');
  body.setAttribute('width', '18');
  body.setAttribute('height', '13');
  body.setAttribute('rx', '2.5');
  body.setAttribute('fill', 'none');
  body.setAttribute('stroke', 'currentColor');
  body.setAttribute('stroke-width', '1.8');

  const handle = document.createElementNS(SVG_NS, 'path');
  handle.setAttribute('d', 'M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2');
  handle.setAttribute('fill', 'none');
  handle.setAttribute('stroke', 'currentColor');
  handle.setAttribute('stroke-width', '1.8');
  handle.setAttribute('stroke-linecap', 'round');

  const line = document.createElementNS(SVG_NS, 'path');
  line.setAttribute('d', 'M3 12.5h18');
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', 'currentColor');
  line.setAttribute('stroke-width', '1.6');

  svg.appendChild(body);
  svg.appendChild(handle);
  svg.appendChild(line);
  return svg;
}

function createWorkCard(dayObj) {
  const card = document.createElement('div');
  card.className = 'work-card';

  const iconWrap = document.createElement('span');
  iconWrap.className = 'work-card-icon';
  iconWrap.appendChild(createBriefcaseSvg());

  const body = document.createElement('div');
  body.className = 'work-card-body';

  const title = document.createElement('span');
  title.className = 'work-card-title';
  title.textContent = dayObj.workTitle || 'かずや仕事';

  const note = document.createElement('span');
  note.className = 'work-card-note';
  note.textContent = dayObj.workNote || '仕事のため大掃除はお休み';

  body.appendChild(title);
  body.appendChild(note);

  card.appendChild(iconWrap);
  card.appendChild(body);
  return card;
}

function createPawSvg(variantClass) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', `paw-svg ${variantClass}`);
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('width', '56');
  svg.setAttribute('height', '56');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  for (const attrs of PAW_ELLIPSES) {
    const ellipse = document.createElementNS(SVG_NS, 'ellipse');
    for (const [key, value] of Object.entries(attrs)) {
      ellipse.setAttribute(key, value);
    }
    svg.appendChild(ellipse);
  }

  return svg;
}

function createTaskCard(task, slotNo) {
  const card = document.createElement('div');
  card.className = 'task-card';
  card.dataset.taskId = task.id;
  card.dataset.dayIso = task.day;
  card.style.setProperty('--stamp-angle', `${getTaskAngle(task.id)}deg`);

  const mainButton = document.createElement('button');
  mainButton.type = 'button';
  mainButton.className = 'task-card-main';

  const info = document.createElement('span');
  info.className = 'task-info';

  const meta = document.createElement('span');
  meta.className = 'task-meta';

  const slotLabel = document.createElement('span');
  slotLabel.className = 'task-slot-no';
  slotLabel.textContent = `No.${String(slotNo).padStart(2, '0')}`;
  meta.appendChild(slotLabel);

  if (task.theme) {
    const themeTag = document.createElement('span');
    themeTag.className = 'task-theme';
    themeTag.textContent = task.theme;
    meta.appendChild(themeTag);
  }

  const titleEl = document.createElement('span');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;

  info.appendChild(meta);
  info.appendChild(titleEl);

  if (task.note) {
    const noteEl = document.createElement('span');
    noteEl.className = 'task-note';
    noteEl.textContent = task.note;
    info.appendChild(noteEl);
  }

  const stampSlot = document.createElement('span');
  stampSlot.className = 'stamp-slot';

  const circleWrap = document.createElement('span');
  circleWrap.className = 'stamp-circle-wrap';
  circleWrap.setAttribute('aria-hidden', 'true');

  const draft = document.createElement('span');
  draft.className = 'stamp-draft';
  draft.appendChild(createPawSvg('paw-svg-draft'));

  const seal = document.createElement('span');
  seal.className = 'stamp-seal';
  seal.appendChild(createPawSvg('paw-svg-seal'));

  circleWrap.appendChild(draft);
  circleWrap.appendChild(seal);

  const dateEl = document.createElement('span');
  dateEl.className = 'stamp-date';

  stampSlot.appendChild(circleWrap);
  stampSlot.appendChild(dateEl);

  mainButton.appendChild(info);
  mainButton.appendChild(stampSlot);
  mainButton.addEventListener('click', () => handleTaskToggle(task.id, task.day));

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'task-delete-btn';
  deleteButton.setAttribute('aria-label', `「${task.title}」を削除`);
  deleteButton.title = 'タスクを削除';
  deleteButton.textContent = '×';
  deleteButton.addEventListener('click', () => openDeleteDialog(task.id));

  card.appendChild(mainButton);
  card.appendChild(deleteButton);

  cardRefs.set(task.id, {
    cardEl: card,
    buttonEl: mainButton,
    sealEl: seal,
    dateEl,
    animTimer: null
  });

  applyTaskStateToCard(task.id, false);
  return card;
}

function createAddTaskFooter(dayObj) {
  const footer = document.createElement('div');
  footer.className = 'day-footer';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'add-task-toggle-btn';
  toggleBtn.textContent = '＋ タスクを追加';

  const form = document.createElement('form');
  form.className = 'add-task-form';
  form.hidden = true;
  form.noValidate = true;

  const titleField = document.createElement('label');
  titleField.className = 'add-task-field';
  const titleLabel = document.createElement('span');
  titleLabel.className = 'add-task-label';
  titleLabel.textContent = 'タスク名（必須）';
  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.className = 'add-task-input';
  titleInput.placeholder = '例：ベランダの掃き掃除';
  titleInput.maxLength = 60;
  titleInput.required = true;
  titleField.appendChild(titleLabel);
  titleField.appendChild(titleInput);

  const themeField = document.createElement('label');
  themeField.className = 'add-task-field';
  const themeLabel = document.createElement('span');
  themeLabel.className = 'add-task-label';
  themeLabel.textContent = 'テーマ ';
  const themeOptional = document.createElement('span');
  themeOptional.className = 'add-task-optional';
  themeOptional.textContent = '（任意）';
  themeLabel.appendChild(themeOptional);
  const themeInput = document.createElement('input');
  themeInput.type = 'text';
  themeInput.className = 'add-task-input';
  themeInput.placeholder = '例：外まわり';
  themeInput.maxLength = 24;
  themeField.appendChild(themeLabel);
  themeField.appendChild(themeInput);

  const noteField = document.createElement('label');
  noteField.className = 'add-task-field';
  const noteLabel = document.createElement('span');
  noteLabel.className = 'add-task-label';
  noteLabel.textContent = '補足 ';
  const noteOptional = document.createElement('span');
  noteOptional.className = 'add-task-optional';
  noteOptional.textContent = '（任意）';
  noteLabel.appendChild(noteOptional);
  const noteInput = document.createElement('input');
  noteInput.type = 'text';
  noteInput.className = 'add-task-input';
  noteInput.placeholder = '例：軍手とほうきを用意';
  noteInput.maxLength = 80;
  noteField.appendChild(noteLabel);
  noteField.appendChild(noteInput);

  const errorEl = document.createElement('p');
  errorEl.className = 'add-task-error';
  errorEl.hidden = true;

  const actions = document.createElement('div');
  actions.className = 'add-task-actions';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'add-task-cancel-btn';
  cancelBtn.textContent = 'キャンセル';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'add-task-submit-btn';
  submitBtn.textContent = '追加する';

  actions.appendChild(cancelBtn);
  actions.appendChild(submitBtn);

  form.appendChild(titleField);
  form.appendChild(themeField);
  form.appendChild(noteField);
  form.appendChild(errorEl);
  form.appendChild(actions);

  const closeForm = () => {
    form.reset();
    errorEl.textContent = '';
    errorEl.hidden = true;
    form.hidden = true;
    toggleBtn.hidden = false;
  };

  toggleBtn.addEventListener('click', () => {
    toggleBtn.hidden = true;
    form.hidden = false;
    errorEl.hidden = true;
    titleInput.focus();
  });

  cancelBtn.addEventListener('click', () => {
    closeForm();
    toggleBtn.focus();
  });

  titleInput.addEventListener('input', () => {
    if (!errorEl.hidden && titleInput.value.trim()) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
      errorEl.textContent = 'タスク名を入力してください。';
      errorEl.hidden = false;
      titleInput.focus();
      return;
    }
    const theme = themeInput.value.trim();
    const note = noteInput.value.trim();
    handleAddTask(dayObj.isoDate, { title, theme, note });
    closeForm();
  });

  footer.appendChild(toggleBtn);
  footer.appendChild(form);
  return footer;
}

function createDaySection(dayObj, todayInfo) {
  const section = document.createElement('section');
  section.className = 'day-section';
  if (dayObj.type === 'work') {
    section.classList.add('is-work-day');
  }
  section.dataset.dayId = dayObj.id;
  section.dataset.dayIso = dayObj.isoDate;

  const isToday = todayInfo.month === dayObj.month && todayInfo.day === dayObj.day;
  if (isToday) {
    section.classList.add('is-today');
  }

  const dayHeader = document.createElement('div');
  dayHeader.className = 'day-header';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'day-title-group';

  const heading = document.createElement('h2');
  heading.className = 'day-date-heading';

  const dateText = document.createElement('span');
  dateText.textContent = `${dayObj.month}/${dayObj.day}`;
  heading.appendChild(dateText);

  const weekdayBadge = document.createElement('span');
  weekdayBadge.className = 'day-weekday';
  if (dayObj.isSunday) {
    weekdayBadge.classList.add('is-sunday');
  }
  weekdayBadge.textContent = dayObj.weekday;
  heading.appendChild(weekdayBadge);

  titleGroup.appendChild(heading);

  if (dayObj.theme) {
    const themeTag = document.createElement('span');
    themeTag.className = 'day-theme';
    themeTag.textContent = dayObj.theme;
    titleGroup.appendChild(themeTag);
  }

  if (isToday) {
    const todayBadge = document.createElement('span');
    todayBadge.className = 'today-badge';
    todayBadge.textContent = '今日';
    titleGroup.appendChild(todayBadge);
  }

  const dayProgress = document.createElement('span');
  dayProgress.className = 'day-progress-pill';
  if (dayObj.type === 'work') {
    dayProgress.classList.add('is-work');
    dayProgress.textContent = '仕事';
    dayProgress.setAttribute('aria-label', `${dayObj.month}月${dayObj.day}日は仕事のためお休み`);
  } else {
    dayProgress.setAttribute('aria-label', `${dayObj.month}月${dayObj.day}日の進捗`);
  }

  dayHeader.appendChild(titleGroup);
  dayHeader.appendChild(dayProgress);
  section.appendChild(dayHeader);

  const tasksContainer = document.createElement('div');
  tasksContainer.className = 'day-tasks';

  if (dayObj.type === 'work') {
    tasksContainer.appendChild(createWorkCard(dayObj));
    section.appendChild(tasksContainer);
  } else {
    section.appendChild(tasksContainer);
    section.appendChild(createAddTaskFooter(dayObj));
  }

  daySectionRefs.set(dayObj.isoDate, {
    sectionEl: section,
    tasksContainerEl: tasksContainer,
    progressEl: dayProgress,
    dayObj
  });

  return section;
}

function buildScheduleSections() {
  const todayInfo = getTodayInfo();
  const fragment = document.createDocumentFragment();
  scheduleListEl.textContent = '';
  daySectionRefs.clear();

  for (const dayObj of DAYS) {
    fragment.appendChild(createDaySection(dayObj, todayInfo));
  }

  scheduleListEl.appendChild(fragment);
}

function renderAllCleaningDays() {
  for (const ref of cardRefs.values()) {
    if (ref.animTimer) {
      window.clearTimeout(ref.animTimer);
    }
  }
  cardRefs.clear();

  let slotCounter = 1;
  for (const dayObj of CLEANING_DAYS) {
    const sectionRef = daySectionRefs.get(dayObj.isoDate);
    if (!sectionRef) {
      continue;
    }

    const { tasksContainerEl } = sectionRef;
    tasksContainerEl.textContent = '';
    const dayTasks = getTasksForDay(dayObj.isoDate);

    if (dayTasks.length === 0) {
      const emptyEl = document.createElement('p');
      emptyEl.className = 'day-empty';
      emptyEl.textContent = 'タスクはまだありません';
      tasksContainerEl.appendChild(emptyEl);
    } else {
      const frag = document.createDocumentFragment();
      for (const task of dayTasks) {
        frag.appendChild(createTaskCard(task, slotCounter));
        slotCounter += 1;
      }
      tasksContainerEl.appendChild(frag);
    }

    updateDayProgress(dayObj.isoDate);
  }

  updateOverallProgress();
}

function applyTaskStateToCard(taskId, animateStamp) {
  const ref = cardRefs.get(taskId);
  if (!ref) {
    return;
  }

  const { cardEl, buttonEl, sealEl, dateEl } = ref;
  const entry = stampsState[taskId];
  const isStamped = Boolean(entry);

  cardEl.classList.toggle('is-stamped', isStamped);
  buttonEl.setAttribute('aria-pressed', String(isStamped));

  if (isStamped) {
    const displayDate = formatDisplayDate(entry.date);
    dateEl.textContent = displayDate ? `${displayDate} 済` : '済';

    if (animateStamp) {
      if (ref.animTimer) {
        window.clearTimeout(ref.animTimer);
        ref.animTimer = null;
      }
      cardEl.classList.remove('is-just-stamped');
      // Force reflow so rapid re-stamping replays cleanly
      void sealEl.offsetWidth;
      cardEl.classList.add('is-just-stamped');

      const clearAnim = () => {
        cardEl.classList.remove('is-just-stamped');
        if (ref.animTimer) {
          window.clearTimeout(ref.animTimer);
          ref.animTimer = null;
        }
      };

      sealEl.addEventListener('animationend', clearAnim, { once: true });
      ref.animTimer = window.setTimeout(clearAnim, 550);
    }
  } else {
    if (ref.animTimer) {
      window.clearTimeout(ref.animTimer);
      ref.animTimer = null;
    }
    cardEl.classList.remove('is-just-stamped');
    dateEl.textContent = '';
  }
}

function updateDayProgress(dayIso) {
  const ref = daySectionRefs.get(dayIso);
  if (!ref || ref.dayObj.type !== 'cleaning') {
    return;
  }

  const { sectionEl, progressEl } = ref;
  const dayTasks = getTasksForDay(dayIso);
  const total = dayTasks.length;
  const completed = dayTasks.filter((task) => Boolean(stampsState[task.id])).length;

  progressEl.textContent = `${completed}/${total}`;
  sectionEl.classList.toggle('is-day-complete', total > 0 && completed === total);
}

function clearNiboshiHappy() {
  if (niboshiHappyTimer) {
    window.clearTimeout(niboshiHappyTimer);
    niboshiHappyTimer = null;
  }
  if (niboshiMoverEl && niboshiAnimEndHandler) {
    niboshiMoverEl.removeEventListener('animationend', niboshiAnimEndHandler);
    niboshiAnimEndHandler = null;
  }
  if (niboshiStageEl) {
    niboshiStageEl.classList.remove('is-happy');
  }
}

function triggerNiboshiHappy() {
  if (!niboshiStageEl || (prefersReducedMotionQuery && prefersReducedMotionQuery.matches)) {
    return;
  }

  clearNiboshiHappy();
  // Force reflow so rapid stamping replays Niboshi's hop cleanly
  void niboshiStageEl.offsetWidth;
  niboshiStageEl.classList.add('is-happy');

  if (niboshiMoverEl) {
    niboshiAnimEndHandler = () => {
      clearNiboshiHappy();
    };
    niboshiMoverEl.addEventListener('animationend', niboshiAnimEndHandler, { once: true });
  }

  niboshiHappyTimer = window.setTimeout(clearNiboshiHappy, 650);
}

function updateOverallProgress() {
  const allTasks = Object.keys(tasksState);
  const totalCount = allTasks.length;
  const completedCount = allTasks.filter((taskId) => Boolean(stampsState[taskId])).length;
  const remainingCount = totalCount - completedCount;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllComplete = totalCount > 0 && completedCount === totalCount;

  stampCountEl.textContent = String(completedCount);
  stampTotalEl.textContent = String(totalCount);
  progressTrackEl.setAttribute('aria-valuemax', String(totalCount));
  progressTrackEl.setAttribute('aria-valuenow', String(completedCount));
  progressFillEl.style.width = `${percent}%`;

  if (isAllComplete) {
    remainingTextEl.textContent = '完了！';
    celebrationBannerEl.hidden = false;
    headerEl.classList.add('is-complete');
  } else {
    remainingTextEl.textContent = `あと ${remainingCount} 件`;
    celebrationBannerEl.hidden = true;
    headerEl.classList.remove('is-complete');
  }

  return isAllComplete;
}

function handleTaskToggle(taskId, dayIso) {
  let didStamp = false;
  let newEntry = null;

  if (stampsState[taskId]) {
    delete stampsState[taskId];
    saveRoomCache(currentRoomId);
    applyTaskStateToCard(taskId, false);
  } else {
    const today = getTodayInfo();
    newEntry = { date: today.shortDate };
    stampsState[taskId] = newEntry;
    saveRoomCache(currentRoomId);
    applyTaskStateToCard(taskId, true);
    didStamp = true;
  }

  updateDayProgress(dayIso);
  const isAllComplete = updateOverallProgress();

  if (didStamp && !isAllComplete) {
    triggerNiboshiHappy();
  } else {
    clearNiboshiHappy();
  }

  if (firebaseDb && firebaseApi) {
    const { ref, set } = firebaseApi;
    set(ref(firebaseDb, `rooms/${currentRoomId}/stamps/${taskId}`), newEntry).catch(() => {});
  }
}

function handleAddTask(dayIso, { title, theme, note }) {
  const dayTasks = getTasksForDay(dayIso);
  const maxOrder = dayTasks.reduce((max, task) => Math.max(max, task.order), -1);
  const taskId = `t-${Date.now().toString(36)}-${generateRandomId(4)}`;
  const newTask = {
    day: dayIso,
    title,
    theme,
    note,
    order: maxOrder + 1
  };

  tasksState[taskId] = newTask;
  saveRoomCache(currentRoomId);
  renderAllCleaningDays();

  if (firebaseDb && firebaseApi) {
    const { ref, set } = firebaseApi;
    set(ref(firebaseDb, `rooms/${currentRoomId}/tasks/${taskId}`), newTask).catch(() => {});
  }
}

function deleteTask(taskId) {
  if (!tasksState[taskId]) {
    return;
  }

  delete tasksState[taskId];
  delete stampsState[taskId];
  saveRoomCache(currentRoomId);
  clearNiboshiHappy();
  renderAllCleaningDays();

  if (firebaseDb && firebaseApi) {
    const { ref, update } = firebaseApi;
    update(ref(firebaseDb, `rooms/${currentRoomId}`), {
      [`tasks/${taskId}`]: null,
      [`stamps/${taskId}`]: null
    }).catch(() => {});
  }
}

function openDeleteDialog(taskId) {
  const task = tasksState[taskId];
  if (!task) {
    return;
  }

  const supportsDialog = Boolean(deleteDialogEl && typeof deleteDialogEl.showModal === 'function');
  if (supportsDialog) {
    pendingDeleteTaskId = taskId;
    deleteDialogTitleEl.textContent = `『${task.title}』を削除しますか？`;
    deleteDialogEl.showModal();
  } else if (window.confirm(`『${task.title}』を削除しますか？`)) {
    deleteTask(taskId);
  }
}

function resetAllData() {
  const defaultTasks = createDefaultTasks();
  tasksState = defaultTasks;
  stampsState = {};
  saveRoomCache(currentRoomId);
  clearNiboshiHappy();
  renderAllCleaningDays();

  if (firebaseDb && firebaseApi) {
    const { ref, update } = firebaseApi;
    update(ref(firebaseDb, `rooms/${currentRoomId}`), {
      tasks: defaultTasks,
      stamps: null
    }).catch(() => {});
  }
}

function setupResetDialog() {
  const supportsDialog = Boolean(resetDialogEl && typeof resetDialogEl.showModal === 'function');

  resetButtonEl.addEventListener('click', () => {
    if (supportsDialog) {
      resetDialogEl.showModal();
    } else if (window.confirm('スタンプをすべて消し、タスクを初期の12件に戻します。よろしいですか？')) {
      resetAllData();
    }
  });

  if (supportsDialog) {
    cancelResetBtnEl.addEventListener('click', () => {
      resetDialogEl.close();
    });

    confirmResetBtnEl.addEventListener('click', () => {
      resetAllData();
      resetDialogEl.close();
    });

    resetDialogEl.addEventListener('click', (event) => {
      if (event.target === resetDialogEl) {
        resetDialogEl.close();
      }
    });
  }
}

function setupDeleteDialog() {
  if (!deleteDialogEl || typeof deleteDialogEl.showModal !== 'function') {
    return;
  }

  cancelDeleteBtnEl.addEventListener('click', () => {
    pendingDeleteTaskId = null;
    deleteDialogEl.close();
  });

  confirmDeleteBtnEl.addEventListener('click', () => {
    const targetId = pendingDeleteTaskId;
    pendingDeleteTaskId = null;
    deleteDialogEl.close();
    if (targetId) {
      deleteTask(targetId);
    }
  });

  deleteDialogEl.addEventListener('click', (event) => {
    if (event.target === deleteDialogEl) {
      pendingDeleteTaskId = null;
      deleteDialogEl.close();
    }
  });
}

function showCopyFeedback(labelText) {
  if (!copyLinkButtonEl || !copyLinkLabelEl) {
    return;
  }
  if (copyFeedbackTimer) {
    window.clearTimeout(copyFeedbackTimer);
  }
  copyLinkButtonEl.classList.add('is-copied');
  copyLinkLabelEl.textContent = labelText;
  copyFeedbackTimer = window.setTimeout(() => {
    copyLinkButtonEl.classList.remove('is-copied');
    copyLinkLabelEl.textContent = '共有リンクをコピー';
    copyFeedbackTimer = null;
  }, 2000);
}

function copyTextFallback(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function setupCopyLinkButton() {
  if (!copyLinkButtonEl) {
    return;
  }
  copyLinkButtonEl.addEventListener('click', async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}#r=${currentRoomId}`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
        showCopyFeedback('コピーしました！');
        return;
      }
    } catch {
      // Fall through to execCommand fallback
    }
    if (copyTextFallback(shareUrl)) {
      showCopyFeedback('コピーしました！');
    } else {
      window.prompt('このリンクをコピーして共有してください：', shareUrl);
    }
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return;
  }
  if (
    window.location.protocol !== 'https:' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore registration error when offline or unavailable
    });
  });
}

function loadRoom(roomId) {
  currentRoomId = roomId;
  const cached = loadRoomCache(roomId);
  tasksState = cached.tasks;
  stampsState = cached.stamps;
  hasLocalCache = cached.hasCache;

  clearNiboshiHappy();
  renderAllCleaningDays();
  connectAndSubscribeRoom(roomId);
}

function init() {
  buildScheduleSections();
  setupResetDialog();
  setupDeleteDialog();
  setupCopyLinkButton();
  registerServiceWorker();

  const initialRoomId = resolveRoomId();
  loadRoom(initialRoomId);

  window.addEventListener('hashchange', () => {
    const nextRoomId = resolveRoomId();
    if (nextRoomId !== currentRoomId) {
      loadRoom(nextRoomId);
    }
  });

  window.addEventListener('offline', () => {
    isFirebaseConnected = false;
    setSyncStatus('offline');
  });

  window.addEventListener('online', () => {
    if (!isFirebaseConnected) {
      connectAndSubscribeRoom(currentRoomId);
    }
  });
}

init();
