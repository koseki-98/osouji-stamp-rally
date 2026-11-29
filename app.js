(() => {
  'use strict';

  const STORAGE_KEY = 'osouji-stamp-rally-v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAW_ELLIPSES = [
    { cx: '32', cy: '41.5', rx: '14.5', ry: '11' },
    { cx: '13.5', cy: '29.5', rx: '5.2', ry: '7.2', transform: 'rotate(-26 13.5 29.5)' },
    { cx: '25', cy: '19.5', rx: '5.5', ry: '7.6', transform: 'rotate(-10 25 19.5)' },
    { cx: '39', cy: '19.5', rx: '5.5', ry: '7.6', transform: 'rotate(10 39 19.5)' },
    { cx: '50.5', cy: '29.5', rx: '5.2', ry: '7.2', transform: 'rotate(26 50.5 29.5)' }
  ];

  const SCHEDULE = [
    {
      id: 'day-1205',
      month: 12,
      day: 5,
      weekday: '土',
      isSunday: false,
      theme: '軽めの日',
      tasks: [
        { id: 'genkan', title: '玄関掃除', angle: -8 }
      ]
    },
    {
      id: 'day-1212',
      month: 12,
      day: 12,
      weekday: '土',
      isSunday: false,
      theme: 'キッチン集中',
      tasks: [
        { id: 'rangehood', title: 'レンジフード掃除・フィルター交換', angle: -11 },
        { id: 'kitchen', title: 'キッチン掃除', angle: -5 },
        { id: 'fridge', title: '冷蔵庫掃除', angle: -9 }
      ]
    },
    {
      id: 'day-1219',
      month: 12,
      day: 19,
      weekday: '土',
      isSunday: false,
      theme: '',
      tasks: [
        { id: 'danshari', title: '断捨離・整理整頓', angle: -6 },
        { id: 'stairs-storage', title: '階段下収納の整頓', angle: -10 }
      ]
    },
    {
      id: 'day-1220',
      month: 12,
      day: 20,
      weekday: '日',
      isSunday: true,
      theme: '水回り',
      tasks: [
        { id: 'bath', title: 'お風呂掃除', angle: -7 },
        { id: 'drain', title: '排水口掃除', angle: -12 },
        { id: 'vent-fan', title: '換気扇掃除・フィルター交換', angle: 5 }
      ]
    },
    {
      id: 'day-1226',
      month: 12,
      day: 26,
      weekday: '土',
      isSunday: false,
      theme: '',
      tasks: [
        { id: 'bulky-waste', title: '粗大ごみの搬入', angle: -9 },
        { id: 'windows', title: '窓の拭き掃除', angle: -6 }
      ]
    },
    {
      id: 'day-1227',
      month: 12,
      day: 27,
      weekday: '日',
      isSunday: true,
      theme: '仕上げ',
      tasks: [
        { id: 'flooring', title: 'フローリングの水拭き掃除', angle: -8 }
      ]
    }
  ];

  const ALL_TASKS = SCHEDULE.flatMap((day) => day.tasks);
  const TOTAL_COUNT = ALL_TASKS.length;
  const VALID_TASK_IDS = new Set(ALL_TASKS.map((task) => task.id));

  let stampState = loadState();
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
  const prefersReducedMotionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const resetButtonEl = document.getElementById('reset-button');
  const resetDialogEl = document.getElementById('reset-dialog');
  const cancelResetBtnEl = document.getElementById('cancel-reset-btn');
  const confirmResetBtnEl = document.getElementById('confirm-reset-btn');

  function getTodayInfo() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return {
      year,
      month,
      day,
      isoDate: `${year}-${mm}-${dd}`
    };
  }

  function formatDisplayDate(isoDate) {
    if (typeof isoDate !== 'string') {
      return '';
    }
    const parts = isoDate.split('-');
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

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {};
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {};
      }
      const cleaned = {};
      for (const [taskId, entry] of Object.entries(parsed)) {
        if (VALID_TASK_IDS.has(taskId) && entry && typeof entry === 'object' && typeof entry.date === 'string') {
          cleaned[taskId] = { date: entry.date };
        }
      }
      return cleaned;
    } catch {
      return {};
    }
  }

  function saveState() {
    try {
      if (Object.keys(stampState).length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stampState));
      }
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function createDaySection(dayObj, todayInfo, startSlotNumber) {
    const section = document.createElement('section');
    section.className = 'day-section';
    section.dataset.dayId = dayObj.id;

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
    dayProgress.setAttribute('aria-label', `${dayObj.month}月${dayObj.day}日の進捗`);

    dayHeader.appendChild(titleGroup);
    dayHeader.appendChild(dayProgress);
    section.appendChild(dayHeader);

    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'day-tasks';

    dayObj.tasks.forEach((task, index) => {
      const slotNo = startSlotNumber + index;
      const card = createTaskCard(task, dayObj.id, slotNo);
      tasksContainer.appendChild(card);
    });

    section.appendChild(tasksContainer);

    daySectionRefs.set(dayObj.id, {
      sectionEl: section,
      progressEl: dayProgress,
      dayObj
    });

    return section;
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

  function createTaskCard(task, dayId, slotNo) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'task-card';
    button.dataset.taskId = task.id;
    button.dataset.dayId = dayId;
    button.style.setProperty('--stamp-angle', `${task.angle}deg`);

    const info = document.createElement('span');
    info.className = 'task-info';

    const slotLabel = document.createElement('span');
    slotLabel.className = 'task-slot-no';
    slotLabel.textContent = `No.${String(slotNo).padStart(2, '0')}`;

    const titleEl = document.createElement('span');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    info.appendChild(slotLabel);
    info.appendChild(titleEl);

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

    button.appendChild(info);
    button.appendChild(stampSlot);

    button.addEventListener('click', () => handleTaskToggle(task.id, dayId));

    cardRefs.set(task.id, {
      buttonEl: button,
      sealEl: seal,
      dateEl,
      animTimer: null
    });

    applyTaskStateToCard(task.id, false);
    return button;
  }

  function applyTaskStateToCard(taskId, animateStamp) {
    const ref = cardRefs.get(taskId);
    if (!ref) {
      return;
    }

    const { buttonEl, sealEl, dateEl } = ref;
    const entry = stampState[taskId];
    const isStamped = Boolean(entry);

    if (ref.animTimer) {
      window.clearTimeout(ref.animTimer);
      ref.animTimer = null;
    }

    buttonEl.classList.toggle('is-stamped', isStamped);
    buttonEl.setAttribute('aria-pressed', String(isStamped));

    if (isStamped) {
      const displayDate = formatDisplayDate(entry.date);
      dateEl.textContent = displayDate ? `${displayDate} 済` : '済';
      if (animateStamp) {
        buttonEl.classList.remove('is-just-stamped');
        // Force reflow so rapid re-stamping replays cleanly
        void sealEl.offsetWidth;
        buttonEl.classList.add('is-just-stamped');

        const clearAnim = () => {
          buttonEl.classList.remove('is-just-stamped');
          if (ref.animTimer) {
            window.clearTimeout(ref.animTimer);
            ref.animTimer = null;
          }
        };

        sealEl.addEventListener('animationend', clearAnim, { once: true });
        ref.animTimer = window.setTimeout(clearAnim, 550);
      } else {
        buttonEl.classList.remove('is-just-stamped');
      }
    } else {
      buttonEl.classList.remove('is-just-stamped');
      dateEl.textContent = '';
    }
  }

  function updateDayProgress(dayId) {
    const ref = daySectionRefs.get(dayId);
    if (!ref) {
      return;
    }

    const { sectionEl, progressEl, dayObj } = ref;
    const total = dayObj.tasks.length;
    const completed = dayObj.tasks.filter((task) => Boolean(stampState[task.id])).length;

    progressEl.textContent = `${completed}/${total}`;
    sectionEl.classList.toggle('is-day-complete', completed === total);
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
    const completedCount = ALL_TASKS.filter((task) => Boolean(stampState[task.id])).length;
    const remainingCount = TOTAL_COUNT - completedCount;
    const percent = TOTAL_COUNT > 0 ? Math.round((completedCount / TOTAL_COUNT) * 100) : 0;
    const isAllComplete = completedCount === TOTAL_COUNT && TOTAL_COUNT > 0;

    stampCountEl.textContent = String(completedCount);
    stampTotalEl.textContent = String(TOTAL_COUNT);
    progressTrackEl.setAttribute('aria-valuemax', String(TOTAL_COUNT));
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

  function handleTaskToggle(taskId, dayId) {
    let didStamp = false;

    if (stampState[taskId]) {
      delete stampState[taskId];
      saveState();
      applyTaskStateToCard(taskId, false);
    } else {
      const today = getTodayInfo();
      stampState[taskId] = { date: today.isoDate };
      saveState();
      applyTaskStateToCard(taskId, true);
      didStamp = true;
    }

    updateDayProgress(dayId);
    const isAllComplete = updateOverallProgress();

    if (didStamp && !isAllComplete) {
      triggerNiboshiHappy();
    } else {
      clearNiboshiHappy();
    }
  }

  function resetAllStamps() {
    stampState = {};
    saveState();

    for (const task of ALL_TASKS) {
      applyTaskStateToCard(task.id, false);
    }
    for (const dayObj of SCHEDULE) {
      updateDayProgress(dayObj.id);
    }
    clearNiboshiHappy();
    updateOverallProgress();
  }

  function setupResetDialog() {
    const supportsDialog = Boolean(resetDialogEl && typeof resetDialogEl.showModal === 'function');

    resetButtonEl.addEventListener('click', () => {
      if (supportsDialog) {
        resetDialogEl.showModal();
      } else if (window.confirm('これまでに押したスタンプと日付の記録をすべてリセットしますか？')) {
        resetAllStamps();
      }
    });

    if (supportsDialog) {
      cancelResetBtnEl.addEventListener('click', () => {
        resetDialogEl.close();
      });

      confirmResetBtnEl.addEventListener('click', () => {
        resetAllStamps();
        resetDialogEl.close();
      });

      resetDialogEl.addEventListener('click', (event) => {
        if (event.target === resetDialogEl) {
          resetDialogEl.close();
        }
      });
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      return;
    }
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore registration error when offline or unavailable
      });
    });
  }

  function init() {
    const todayInfo = getTodayInfo();
    const fragment = document.createDocumentFragment();

    let slotCounter = 1;
    for (const dayObj of SCHEDULE) {
      const section = createDaySection(dayObj, todayInfo, slotCounter);
      fragment.appendChild(section);
      slotCounter += dayObj.tasks.length;
    }

    scheduleListEl.appendChild(fragment);

    for (const dayObj of SCHEDULE) {
      updateDayProgress(dayObj.id);
    }
    updateOverallProgress();
    setupResetDialog();
    registerServiceWorker();
  }

  init();
})();
