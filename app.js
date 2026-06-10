document.addEventListener('DOMContentLoaded', () => {
  // ================= DOM 参照 =================
  const tabs = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('.tab-content');
  const headerDate = document.getElementById('header-date');

  // 時計関連
  const analogClock = document.getElementById('analog-clock');
  const clockFaceTicks = document.querySelector('.clock-face-ticks');
  const hourHand = document.getElementById('hour-hand');
  const minHand = document.getElementById('min-hand');
  const secHand = document.getElementById('sec-hand');
  const digitalTime = document.getElementById('digital-time');
  const digitalAmpm = document.getElementById('digital-ampm');
  const digitalDate = document.getElementById('digital-date');

  // 時計設定
  const pref12h = document.getElementById('pref-12h');
  const prefShowSec = document.getElementById('pref-show-sec');
  const prefHideAnalog = document.getElementById('pref-hide-analog');

  // 世界時計
  const worldTzSelect = document.getElementById('world-tz-select');
  const addWorldClockBtn = document.getElementById('add-world-clock-btn');
  const worldClockGrid = document.getElementById('world-clock-grid');

  // ストップウォッチ
  const swMin = document.getElementById('sw-min');
  const swSec = document.getElementById('sw-sec');
  const swMs = document.getElementById('sw-ms');
  const swBtnLap = document.getElementById('sw-btn-lap');
  const swBtnStart = document.getElementById('sw-btn-start');
  const swBtnReset = document.getElementById('sw-btn-reset');
  const swLapList = document.getElementById('sw-lap-list');
  const lapEmptyMessage = document.getElementById('lap-empty-message');

  // タイマー
  const timerValHr = document.getElementById('timer-val-hr');
  const timerValMin = document.getElementById('timer-val-min');
  const timerValSec = document.getElementById('timer-val-sec');
  const timerInputWrapper = document.getElementById('timer-input-wrapper');
  const timerCountdownDisplay = document.getElementById('timer-countdown-display');
  const timerProgress = document.getElementById('timer-progress');
  const timerBtnCancel = document.getElementById('timer-btn-cancel');
  const timerBtnStart = document.getElementById('timer-btn-start');
  const presetBtns = document.querySelectorAll('.preset-btn');

  // アラーム
  const alarmHr = document.getElementById('alarm-hr');
  const alarmMin = document.getElementById('alarm-min');
  const alarmLabel = document.getElementById('alarm-label');
  const addAlarmBtn = document.getElementById('add-alarm-btn');
  const alarmList = document.getElementById('alarm-list');
  const alarmEmptyMessage = document.getElementById('alarm-empty-message');

  // モーダル
  const alarmOverlay = document.getElementById('alarm-overlay');
  const alarmModalTitle = document.getElementById('alarm-modal-title');
  const alarmModalDesc = document.getElementById('alarm-modal-desc');
  const alarmModalSnooze = document.getElementById('alarm-modal-snooze');
  const alarmModalStop = document.getElementById('alarm-modal-stop');

  // ================= オーディオ合成 (Web Audio API) =================
  let audioCtx = null;
  let audioInterval = null;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function startAlarmSound() {
    initAudio();
    if (audioInterval) return;

    audioInterval = setInterval(() => {
      if (!audioCtx) return;
      
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(884, audioCtx.currentTime); // わずかなうなり

      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(audioCtx.currentTime + 0.4);
      osc2.stop(audioCtx.currentTime + 0.4);
    }, 600);
  }

  function stopAlarmSound() {
    if (audioInterval) {
      clearInterval(audioInterval);
      audioInterval = null;
    }
  }

  // ================= タブナビゲーション =================
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.dataset.tab;
      
      tabs.forEach(t => t.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(`sec-${targetTab}`).classList.add('active');
      initAudio(); // ユーザーのアクションに基づいてオーディオを初期化
    });
  });

  // ================= カレンダー情報 =================
  function updateHeaderDate() {
    const now = new Date();
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const day = days[now.getDay()];
    
    const formatted = `${year}年${month}月${date}日 (${day})`;
    headerDate.textContent = formatted;
  }
  updateHeaderDate();
  setInterval(updateHeaderDate, 60000);

  // ================= 1. メイン時計 =================
  // アナログ時計の目盛りと数字を動的に生成
  function createClockFace() {
    for (let i = 0; i < 60; i++) {
      const angleDeg = i * 6;
      const tick = document.createElement('div');
      tick.classList.add('tick');
      tick.style.transform = `rotate(${angleDeg}deg)`;
      
      if (i % 5 === 0) {
        tick.classList.add('hour-tick');
        
        // アナログの数字配置
        const numVal = i === 0 ? 12 : i / 5;
        const angleRad = (angleDeg * Math.PI) / 180;
        const radius = 110; // 半径より少し小さめに配置
        
        const numEl = document.createElement('div');
        numEl.classList.add('tick-number');
        numEl.textContent = numVal;
        
        // センタリングオフセット
        numEl.style.left = `calc(50% + ${Math.sin(angleRad) * radius}px)`;
        numEl.style.top = `calc(50% - ${Math.cos(angleRad) * radius}px)`;
        numEl.style.transform = 'translate(-50%, -50%)';
        
        analogClock.appendChild(numEl);
      }
      clockFaceTicks.appendChild(tick);
    }
  }
  createClockFace();

  // 表示設定の初期読み込み
  let displayPrefs = {
    use12h: localStorage.getItem('pref-12h') === 'true',
    showSec: localStorage.getItem('pref-show-sec') !== 'false',
    hideAnalog: localStorage.getItem('pref-hide-analog') === 'true'
  };

  // チェックボックスの初期状態反映
  pref12h.checked = displayPrefs.use12h;
  prefShowSec.checked = displayPrefs.showSec;
  prefHideAnalog.checked = displayPrefs.hideAnalog;

  if (displayPrefs.hideAnalog) {
    analogClock.classList.add('hide');
  }

  // 設定変更イベント
  pref12h.addEventListener('change', (e) => {
    displayPrefs.use12h = e.target.checked;
    localStorage.setItem('pref-12h', displayPrefs.use12h);
  });
  prefShowSec.addEventListener('change', (e) => {
    displayPrefs.showSec = e.target.checked;
    localStorage.setItem('pref-show-sec', displayPrefs.showSec);
  });
  prefHideAnalog.addEventListener('change', (e) => {
    displayPrefs.hideAnalog = e.target.checked;
    localStorage.setItem('pref-hide-analog', displayPrefs.hideAnalog);
    if (displayPrefs.hideAnalog) {
      analogClock.classList.add('hide');
    } else {
      analogClock.classList.remove('hide');
    }
  });

  // 時計更新ループ (スイープセコンドのために requestAnimationFrame を使用)
  function renderClock() {
    const now = new Date();
    
    // ミリ秒取得
    const ms = now.getMilliseconds();
    const sec = now.getSeconds();
    const min = now.getMinutes();
    const hour = now.getHours();

    // 1. アナログ針の角度計算 (スイープセコンドで滑らかに動く)
    if (!displayPrefs.hideAnalog) {
      const secAngle = (sec * 6) + (ms * 0.006);
      const minAngle = (min * 6) + (sec * 0.1);
      const hourAngle = ((hour % 12) * 30) + (min * 0.5);

      secHand.style.transform = `rotate(${secAngle}deg)`;
      minHand.style.transform = `rotate(${minAngle}deg)`;
      hourHand.style.transform = `rotate(${hourAngle}deg)`;
    }

    // 2. デジタル時計の描画
    let displayHour = hour;
    let ampmText = '';

    if (displayPrefs.use12h) {
      ampmText = hour >= 12 ? 'PM' : 'AM';
      displayHour = hour % 12;
      if (displayHour === 0) displayHour = 12;
      digitalAmpm.classList.remove('hide');
    } else {
      digitalAmpm.classList.add('hide');
    }

    const padH = String(displayHour).padStart(2, '0');
    const padM = String(min).padStart(2, '0');
    const padS = String(sec).padStart(2, '0');

    if (displayPrefs.showSec) {
      digitalTime.textContent = `${padH}:${padM}:${padS}`;
    } else {
      digitalTime.textContent = `${padH}:${padM}`;
    }
    digitalAmpm.textContent = ampmText;

    const days = ['日', '月', '火', '水', '木', '金', '土'];
    digitalDate.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 (${days[now.getDay()]})`;

    // アラームチェックは毎秒行う
    checkAlarms(now);

    requestAnimationFrame(renderClock);
  }
  requestAnimationFrame(renderClock);


  // ================= 2. 世界時計 =================
  let worldClocks = JSON.parse(localStorage.getItem('world-clocks')) || [
    { id: '1', zone: 'America/New_York', name: 'ニューヨーク (米国)' },
    { id: '2', zone: 'Europe/London', name: 'ロンドン (英国)' }
  ];

  function saveWorldClocks() {
    localStorage.setItem('world-clocks', JSON.stringify(worldClocks));
  }

  function renderWorldClocks() {
    worldClockGrid.innerHTML = '';
    const now = new Date();

    worldClocks.forEach(clock => {
      const card = document.createElement('div');
      card.classList.add('world-clock-card');

      // 対象タイムゾーンでの時刻算出
      let timeString = '';
      let dateString = '';
      let offsetString = '';

      try {
        // 時刻文字列の生成
        const formatterTime = new Intl.DateTimeFormat('ja-JP', {
          timeZone: clock.zone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        timeString = formatterTime.format(now);

        // 日付文字列の生成
        const formatterDate = new Intl.DateTimeFormat('ja-JP', {
          timeZone: clock.zone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          weekday: 'short'
        });
        dateString = formatterDate.format(now);

        // 時差(GMT/UTC)の計算
        const formatterOffset = new Intl.DateTimeFormat('ja-JP', {
          timeZone: clock.zone,
          timeZoneName: 'longOffset'
        });
        const parts = formatterOffset.formatToParts(now);
        const tzPart = parts.find(p => p.type === 'timeZoneName');
        offsetString = tzPart ? tzPart.value : '';
      } catch (err) {
        timeString = '--:--:--';
        dateString = 'エラー';
        offsetString = 'タイムゾーン不正';
      }

      card.innerHTML = `
        <div class="world-card-header">
          <span class="world-city-name">${clock.name}</span>
          <span class="world-tz-offset">${offsetString}</span>
        </div>
        <div class="world-card-time">${timeString}</div>
        <div class="world-card-date">${dateString}</div>
        <button class="world-card-delete" data-id="${clock.id}">
          <svg class="world-delete-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;

      // 削除イベント登録
      card.querySelector('.world-card-delete').addEventListener('click', () => {
        deleteWorldClock(clock.id);
      });

      worldClockGrid.appendChild(card);
    });
  }

  // 1秒ごとに世界時計の表示を更新
  setInterval(renderWorldClocks, 1000);
  renderWorldClocks();

  // 世界時計追加
  addWorldClockBtn.addEventListener('click', () => {
    const val = worldTzSelect.value;
    if (!val) return;

    const [zone, name] = val.split('|');
    
    // 重複チェック
    if (worldClocks.some(c => c.zone === zone)) {
      alert('その都市はすでに追加されています。');
      return;
    }

    worldClocks.push({
      id: String(Date.now()),
      zone: zone,
      name: name
    });

    saveWorldClocks();
    renderWorldClocks();
    worldTzSelect.value = '';
  });

  function deleteWorldClock(id) {
    worldClocks = worldClocks.filter(c => c.id !== id);
    saveWorldClocks();
    renderWorldClocks();
  }


  // ================= 3. ストップウォッチ =================
  let swRunning = false;
  let swStartTime = 0;
  let swElapsedTime = 0;
  let swInterval = null;
  let laps = [];

  function updateStopwatchDisplay() {
    const totalMs = swElapsedTime;
    const ms = Math.floor((totalMs % 1000) / 10);
    const sec = Math.floor((totalMs / 1000) % 60);
    const min = Math.floor((totalMs / 60000) % 100);

    swMin.textContent = String(min).padStart(2, '0');
    swSec.textContent = String(sec).padStart(2, '0');
    swMs.textContent = String(ms).padStart(2, '0');
  }

  function formatTime(totalMs) {
    const ms = Math.floor((totalMs % 1000) / 10);
    const sec = Math.floor((totalMs / 1000) % 60);
    const min = Math.floor((totalMs / 60000) % 100);
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  }

  function renderLaps() {
    swLapList.innerHTML = '';
    if (laps.length === 0) {
      lapEmptyMessage.classList.remove('hide');
      return;
    }
    lapEmptyMessage.classList.add('hide');

    laps.forEach((lap, index) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>ラップ ${laps.length - index}</td>
        <td>${formatTime(lap.lapTime)}</td>
        <td>${formatTime(lap.cumulativeTime)}</td>
      `;
      swLapList.appendChild(row);
    });
  }

  swBtnStart.addEventListener('click', () => {
    if (!swRunning) {
      // 開始
      initAudio();
      swRunning = true;
      swStartTime = Date.now() - swElapsedTime;
      swInterval = setInterval(() => {
        swElapsedTime = Date.now() - swStartTime;
        updateStopwatchDisplay();
      }, 10);

      swBtnStart.textContent = 'ストップ';
      swBtnStart.className = 'btn btn-danger';
      swBtnLap.disabled = false;
      swBtnReset.disabled = true;
    } else {
      // 停止
      swRunning = false;
      clearInterval(swInterval);
      swInterval = null;

      swBtnStart.textContent = 'スタート';
      swBtnStart.className = 'btn btn-success';
      swBtnLap.disabled = true;
      swBtnReset.disabled = false;
    }
  });

  swBtnLap.addEventListener('click', () => {
    if (!swRunning) return;

    const cumulative = swElapsedTime;
    const lastCumulative = laps.length > 0 ? laps[0].cumulativeTime : 0;
    const lapTime = cumulative - lastCumulative;

    // 最新のラップを配列の先頭に追加
    laps.unshift({
      lapTime: lapTime,
      cumulativeTime: cumulative
    });

    renderLaps();
  });

  swBtnReset.addEventListener('click', () => {
    if (swRunning) return;

    swElapsedTime = 0;
    laps = [];
    updateStopwatchDisplay();
    renderLaps();

    swBtnReset.disabled = true;
    swBtnLap.disabled = true;
  });


  // ================= 4. タイマー =================
  let timerDuration = 0; // 総時間（秒）
  let timerTimeLeft = 0; // 残り時間（秒）
  let timerInterval = null;
  let timerState = 'setup'; // 'setup' | 'running' | 'paused'
  const dashArray = 565.48; // Circle周長 2 * Math.PI * 90

  function setTimerProgress(percent) {
    const offset = dashArray * (1 - percent);
    timerProgress.style.strokeDashoffset = offset;
  }

  function formatTimerDisplay(secTotal) {
    const h = Math.floor(secTotal / 3600);
    const m = Math.floor((secTotal % 3600) / 60);
    const s = secTotal % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerView() {
    if (timerState === 'setup') {
      timerInputWrapper.classList.remove('hide');
      timerCountdownDisplay.classList.add('hide');
      setTimerProgress(1);
      timerBtnStart.textContent = 'スタート';
      timerBtnStart.className = 'btn btn-primary';
      timerBtnCancel.disabled = true;
    } else {
      timerInputWrapper.classList.add('hide');
      timerCountdownDisplay.classList.remove('hide');
      timerCountdownDisplay.textContent = formatTimerDisplay(timerTimeLeft);
      
      const percent = timerDuration > 0 ? timerTimeLeft / timerDuration : 0;
      setTimerProgress(percent);

      timerBtnCancel.disabled = false;

      if (timerState === 'running') {
        timerBtnStart.textContent = '一時停止';
        timerBtnStart.className = 'btn btn-secondary';
      } else if (timerState === 'paused') {
        timerBtnStart.textContent = '再開';
        timerBtnStart.className = 'btn btn-primary';
      }
    }
  }

  function startTimer() {
    if (timerState === 'setup') {
      // 設定値の取得
      const h = parseInt(timerValHr.value) || 0;
      const m = parseInt(timerValMin.value) || 0;
      const s = parseInt(timerValSec.value) || 0;

      timerDuration = h * 3600 + m * 60 + s;
      if (timerDuration <= 0) {
        alert('タイマーの時間を設定してください。');
        return;
      }
      timerTimeLeft = timerDuration;
      timerState = 'running';
    } else if (timerState === 'paused') {
      timerState = 'running';
    }

    initAudio();
    updateTimerView();

    timerInterval = setInterval(() => {
      timerTimeLeft--;
      updateTimerView();

      if (timerTimeLeft <= 0) {
        // タイマー終了！
        clearInterval(timerInterval);
        timerInterval = null;
        timerState = 'setup';
        updateTimerView();
        
        // アラームモーダル起動
        triggerAlarmModal('タイマー終了', '設定されたタイマーの時間が経過しました。', false);
      }
    }, 1000);
  }

  function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerState = 'paused';
    updateTimerView();
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerState = 'setup';
    timerDuration = 0;
    timerTimeLeft = 0;
    updateTimerView();
  }

  timerBtnStart.addEventListener('click', () => {
    if (timerState === 'setup' || timerState === 'paused') {
      startTimer();
    } else if (timerState === 'running') {
      pauseTimer();
    }
  });

  timerBtnCancel.addEventListener('click', () => {
    resetTimer();
  });

  // クイックプリセット
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (timerState !== 'setup') {
        resetTimer();
      }
      const sec = parseInt(btn.dataset.time);
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;

      timerValHr.value = h;
      timerValMin.value = m;
      timerValSec.value = s;
    });
  });


  // ================= 5. アラーム =================
  let alarms = JSON.parse(localStorage.getItem('alarms')) || [];
  let activeTriggeredAlarms = new Set(); // 重複鳴動を防ぐためのセット（毎分初期化）
  let lastCheckedMinute = -1;

  function saveAlarms() {
    localStorage.setItem('alarms', JSON.stringify(alarms));
  }

  function getDaysString(days) {
    if (days.length === 0) return '1回のみ';
    if (days.length === 7) return '毎日';
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
    return days.map(d => dayNames[d]).join(', ');
  }

  function renderAlarms() {
    alarmList.innerHTML = '';
    if (alarms.length === 0) {
      alarmEmptyMessage.classList.remove('hide');
      return;
    }
    alarmEmptyMessage.classList.add('hide');

    // 時間順にソートして並べる
    const sortedAlarms = [...alarms].sort((a, b) => {
      if (a.hr !== b.hr) return a.hr - b.hr;
      return a.min - b.min;
    });

    sortedAlarms.forEach(alarm => {
      const item = document.createElement('div');
      item.classList.add('alarm-item');
      if (!alarm.active) {
        item.classList.add('inactive');
      }

      const padH = String(alarm.hr).padStart(2, '0');
      const padM = String(alarm.min).padStart(2, '0');
      const daysText = getDaysString(alarm.days);
      const labelText = alarm.label ? alarm.label : 'アラーム';

      item.innerHTML = `
        <div class="alarm-item-info">
          <div class="alarm-item-time-wrapper">
            <span class="alarm-item-time">${padH}:${padM}</span>
            <span class="alarm-item-label">${labelText}</span>
          </div>
          <div class="alarm-item-days">${daysText}</div>
        </div>
        <div class="alarm-item-controls">
          <label class="switch-container">
            <input type="checkbox" class="alarm-toggle" ${alarm.active ? 'checked' : ''} data-id="${alarm.id}">
            <span class="slider"></span>
          </label>
          <button class="alarm-item-delete" data-id="${alarm.id}">
            <svg class="world-delete-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;

      // 有効無効切り替え
      item.querySelector('.alarm-toggle').addEventListener('change', (e) => {
        toggleAlarmActive(alarm.id, e.target.checked);
      });

      // 削除
      item.querySelector('.alarm-item-delete').addEventListener('click', () => {
        deleteAlarm(alarm.id);
      });

      alarmList.appendChild(item);
    });
  }

  // アラーム追加
  addAlarmBtn.addEventListener('click', () => {
    let hr = parseInt(alarmHr.value);
    let min = parseInt(alarmMin.value);

    if (isNaN(hr) || hr < 0 || hr > 23 || isNaN(min) || min < 0 || min > 59) {
      alert('正しい時間を設定してください。');
      return;
    }

    const label = alarmLabel.value.trim();
    
    // 曜日チェックボックス収集
    const checkedDays = [];
    document.querySelectorAll('.day-checkbox input:checked').forEach(input => {
      checkedDays.push(parseInt(input.value));
    });

    const newAlarm = {
      id: String(Date.now()),
      hr: hr,
      min: min,
      label: label,
      days: checkedDays,
      active: true
    };

    alarms.push(newAlarm);
    saveAlarms();
    renderAlarms();

    // フォームリセット
    alarmLabel.value = '';
    document.querySelectorAll('.day-checkbox input:checked').forEach(input => {
      input.checked = false;
    });
  });

  function toggleAlarmActive(id, active) {
    const alarm = alarms.find(a => a.id === id);
    if (alarm) {
      alarm.active = active;
      saveAlarms();
      renderAlarms();
    }
  }

  function deleteAlarm(id) {
    alarms = alarms.filter(a => a.id !== id);
    saveAlarms();
    renderAlarms();
  }

  // アラーム判定エンジン
  function checkAlarms(now) {
    const currentMin = now.getMinutes();
    const currentHr = now.getHours();
    const currentDay = now.getDay(); // 0(日) - 6(土)

    // 分が変わったら、鳴動済みリストをクリア
    if (currentMin !== lastCheckedMinute) {
      activeTriggeredAlarms.clear();
      lastCheckedMinute = currentMin;
    }

    alarms.forEach(alarm => {
      if (!alarm.active) return;
      
      // 時間と分が一致
      if (alarm.hr === currentHr && alarm.min === currentMin) {
        // 曜日指定の確認 (曜日指定がない場合は毎日/1回のみ扱いとして常にマッチ)
        const dayMatch = alarm.days.length === 0 || alarm.days.includes(currentDay);
        
        if (dayMatch && !activeTriggeredAlarms.has(alarm.id)) {
          // すでにこの分に鳴動していない場合のみ作動
          activeTriggeredAlarms.add(alarm.id);
          
          // アラーム鳴動！
          triggerAlarmModal(
            alarm.label ? alarm.label : 'アラーム時間です', 
            `${String(alarm.hr).padStart(2,'0')}:${String(alarm.min).padStart(2,'0')}`, 
            true, 
            alarm
          );
        }
      }
    });
  }

  renderAlarms();


  // ================= アラートモーダル制御 =================
  let currentRingingAlarm = null; // スヌーズや停止用

  function triggerAlarmModal(title, desc, isAlarm = true, alarmObj = null) {
    alarmModalTitle.textContent = title;
    alarmModalDesc.textContent = desc;
    currentRingingAlarm = alarmObj;

    if (isAlarm) {
      alarmModalSnooze.classList.remove('hide');
    } else {
      alarmModalSnooze.classList.add('hide');
    }

    alarmOverlay.classList.remove('hide');
    startAlarmSound();
  }

  // アラーム停止
  function dismissAlarm() {
    stopAlarmSound();
    alarmOverlay.classList.add('hide');

    // 繰り返し曜日設定がないアラーム（1回のみ）は、鳴り終わったら自動的にオフにする
    if (currentRingingAlarm) {
      if (currentRingingAlarm.days.length === 0) {
        toggleAlarmActive(currentRingingAlarm.id, false);
      }
      currentRingingAlarm = null;
    }
  }

  // スヌーズ (5分後に再設定)
  function snoozeAlarm() {
    if (!currentRingingAlarm) return;
    
    stopAlarmSound();
    alarmOverlay.classList.add('hide');

    // 5分後の時間を計算
    const now = new Date();
    const snoozeTime = new Date(now.getTime() + 5 * 60000);
    
    const snoozeHr = snoozeTime.getHours();
    const snoozeMin = snoozeTime.getMinutes();

    // スヌーズ用の一時的なアラームを登録
    const snoozeAlarmObj = {
      id: 'snooze-' + String(Date.now()),
      hr: snoozeHr,
      min: snoozeMin,
      label: `${currentRingingAlarm.label ? currentRingingAlarm.label : 'アラーム'} (スヌーズ)`,
      days: [], // 1回のみ
      active: true
    };

    alarms.push(snoozeAlarmObj);
    saveAlarms();
    renderAlarms();

    // 元のアラームが1回のみの場合はオフにする
    if (currentRingingAlarm.days.length === 0) {
      toggleAlarmActive(currentRingingAlarm.id, false);
    }
    
    currentRingingAlarm = null;
    alert('アラームを5分間スヌーズしました。');
  }

  alarmModalStop.addEventListener('click', dismissAlarm);
  alarmModalSnooze.addEventListener('click', snoozeAlarm);

});
