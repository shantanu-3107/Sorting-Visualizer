const state = {
  algorithms: [],
  activeAlgoId: 'merge',
  inputArray: [38, 27, 43, 3, 9, 82, 10, 54, 19, 67, 25, 48, 71, 14],
  trace: null,
  currentStep: -1,
  playing: false,
  timerId: null,
  speed: 1.5
};

const els = {
  engineBadge: document.getElementById('engine-badge'),
  algoTabs: document.getElementById('algo-tabs'),
  presetSelect: document.getElementById('preset-select'),
  sizeGroup: document.getElementById('size-group'),
  sizeSlider: document.getElementById('size-slider'),
  sizeValue: document.getElementById('size-value'),
  customInputGroup: document.getElementById('custom-input-group'),
  customArrayInput: document.getElementById('custom-array-input'),
  applyCustomBtn: document.getElementById('apply-custom-btn'),
  speedSlider: document.getElementById('speed-slider'),
  speedValue: document.getElementById('speed-value'),
  shuffleBtn: document.getElementById('shuffle-btn'),
  resetBtn: document.getElementById('reset-btn'),
  prevBtn: document.getElementById('prev-btn'),
  playBtn: document.getElementById('play-btn'),
  nextBtn: document.getElementById('next-btn'),
  algoTitle: document.getElementById('algo-title'),
  algoSummary: document.getElementById('algo-summary'),
  complexityPills: document.getElementById('complexity-pills'),
  barsStage: document.getElementById('bars-stage'),
  rangeIndicator: document.getElementById('range-indicator'),
  stepCounter: document.getElementById('step-counter'),
  stepScrubber: document.getElementById('step-scrubber'),
  stepTypeBadge: document.getElementById('step-type-badge'),
  stepMessage: document.getElementById('step-message'),
  metricComparisons: document.getElementById('metric-comparisons'),
  metricSwaps: document.getElementById('metric-swaps'),
  metricWrites: document.getElementById('metric-writes'),
  metricTotalSteps: document.getElementById('metric-total-steps'),
  codeFilename: document.getElementById('code-filename'),
  codeViewer: document.getElementById('code-viewer'),
  traceList: document.getElementById('trace-list'),
  compareBtn: document.getElementById('compare-btn'),
  compareModal: document.getElementById('compare-modal'),
  compareBackdrop: document.getElementById('compare-backdrop'),
  closeCompareBtn: document.getElementById('close-compare-btn'),
  compareArrayPreview: document.getElementById('compare-array-preview'),
  compareBody: document.getElementById('compare-body')
};

function generatePresetArray(preset, size) {
  const arr = [];
  if (preset === 'reversed') {
    for (let i = 0; i < size; i++) {
      arr.push(Math.round(95 - (i * 85) / Math.max(1, size - 1)));
    }
    return arr;
  }
  if (preset === 'nearly') {
    for (let i = 0; i < size; i++) {
      arr.push(Math.round(10 + (i * 85) / Math.max(1, size - 1)));
    }
    for (let i = 1; i < size - 1; i += 3) {
      const tmp = arr[i];
      arr[i] = arr[i + 1];
      arr[i + 1] = tmp;
    }
    return arr;
  }
  if (preset === 'few') {
    const pool = [15, 35, 55, 75, 92];
    for (let i = 0; i < size; i++) {
      arr.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return arr;
  }
  for (let i = 0; i < size; i++) {
    arr.push(8 + Math.floor(Math.random() * 88));
  }
  return arr;
}

function stopPlayback() {
  state.playing = false;
  if (state.timerId) {
    clearTimeout(state.timerId);
    state.timerId = null;
  }
  els.playBtn.textContent = 'Play';
}

function scheduleNextStep() {
  if (!state.playing || !state.trace) return;
  if (state.currentStep >= state.trace.steps.length - 1) {
    stopPlayback();
    return;
  }
  const delay = Math.max(30, Math.round(380 / state.speed));
  state.timerId = setTimeout(() => {
    state.currentStep++;
    renderCurrentFrame();
    scheduleNextStep();
  }, delay);
}

function togglePlayback() {
  if (!state.trace || state.trace.steps.length === 0) return;
  if (state.playing) {
    stopPlayback();
    return;
  }
  if (state.currentStep >= state.trace.steps.length - 1) {
    state.currentStep = -1;
  }
  state.playing = true;
  els.playBtn.textContent = 'Pause';
  scheduleNextStep();
}

function renderAlgorithmInfo() {
  const algo = state.algorithms.find((a) => a.id === state.activeAlgoId);
  if (!algo) return;

  els.algoTitle.textContent = algo.name;
  els.algoSummary.textContent = algo.summary;
  els.complexityPills.innerHTML = `
    <span class="pill">Best: <strong>${algo.best}</strong></span>
    <span class="pill">Avg: <strong>${algo.average}</strong></span>
    <span class="pill">Worst: <strong>${algo.worst}</strong></span>
    <span class="pill">Space: <strong>${algo.space}</strong></span>
    <span class="pill">Stable: <strong>${algo.stable ? 'Yes' : 'No'}</strong></span>
  `;

  els.codeFilename.textContent = `cpp/algorithms/${algo.file}`;
  const lines = algo.code.split('\n');
  els.codeViewer.innerHTML = '';
  lines.forEach((lineText, idx) => {
    const row = document.createElement('div');
    row.className = 'code-line';
    row.dataset.line = String(idx + 1);

    const num = document.createElement('span');
    num.className = 'line-num';
    num.textContent = String(idx + 1);

    const txt = document.createElement('span');
    txt.className = 'line-text';
    txt.textContent = lineText;

    row.appendChild(num);
    row.appendChild(txt);
    els.codeViewer.appendChild(row);
  });
}

function renderTabs() {
  els.algoTabs.innerHTML = '';
  state.algorithms.forEach((algo) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `algo-tab ${algo.id === state.activeAlgoId ? 'active' : ''}`;
    btn.textContent = algo.name;
    btn.addEventListener('click', () => {
      if (state.activeAlgoId === algo.id) return;
      state.activeAlgoId = algo.id;
      renderTabs();
      renderAlgorithmInfo();
      loadSortTrace();
    });
    els.algoTabs.appendChild(btn);
  });
}

function renderTraceSidebar() {
  els.traceList.innerHTML = '';
  if (!state.trace) return;
  const fragment = document.createDocumentFragment();
  state.trace.steps.forEach((step, idx) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'trace-item';
    item.dataset.step = String(idx);
    item.innerHTML = `
      <span class="mono" style="min-width:34px;color:#64748b">#${idx + 1}</span>
      <span class="step-type-badge ${step.type}">${step.type}</span>
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(step.message)}</span>
    `;
    item.addEventListener('click', () => {
      stopPlayback();
      state.currentStep = idx;
      renderCurrentFrame();
    });
    fragment.appendChild(item);
  });
  els.traceList.appendChild(fragment);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function computeSortedIndicesUpTo(stepIndex) {
  const sortedSet = new Set();
  if (!state.trace || stepIndex < 0) return sortedSet;
  for (let i = 0; i <= stepIndex; i++) {
    const st = state.trace.steps[i];
    if (st.type === 'sorted') {
      st.indices.forEach((idx) => sortedSet.add(idx));
    } else if (st.type === 'done') {
      st.array.forEach((_, idx) => sortedSet.add(idx));
    }
  }
  return sortedSet;
}

function computeActiveRangeUpTo(stepIndex) {
  if (!state.trace || stepIndex < 0) return null;
  let range = null;
  for (let i = 0; i <= stepIndex; i++) {
    const st = state.trace.steps[i];
    if (st.type === 'range' && st.indices.length >= 2) {
      range = st.indices;
    } else if (st.type === 'done') {
      range = null;
    }
  }
  return range;
}

function renderCurrentFrame() {
  if (!state.trace) return;
  const steps = state.trace.steps;
  const totalSteps = steps.length;
  const idx = state.currentStep;
  const step = idx >= 0 ? steps[idx] : null;
  const arr = step ? step.array : state.trace.initial;
  const maxVal = Math.max(1, ...arr.map((v) => Math.abs(v)));
  const showValues = arr.length <= 24;

  const sortedSet = computeSortedIndicesUpTo(idx);
  const activeRange = computeActiveRangeUpTo(idx);

  els.barsStage.innerHTML = '';
  arr.forEach((val, barIdx) => {
    const col = document.createElement('div');
    col.className = 'bar-col';

    if (activeRange && barIdx >= activeRange[0] && barIdx <= activeRange[1]) {
      col.classList.add('in-range');
    }

    if (step && step.type !== 'range' && step.indices.includes(barIdx)) {
      col.classList.add(`state-${step.type}`);
    } else if (sortedSet.has(barIdx)) {
      col.classList.add('state-sorted');
    }

    if (showValues) {
      const valEl = document.createElement('span');
      valEl.className = 'bar-val mono';
      valEl.textContent = String(val);
      col.appendChild(valEl);
    }

    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    const pct = Math.max(6, Math.round((Math.abs(val) / maxVal) * 86));
    fill.style.height = `${pct}%`;
    fill.title = `arr[${barIdx}] = ${val}`;
    col.appendChild(fill);

    if (showValues) {
      const idxEl = document.createElement('span');
      idxEl.className = 'bar-idx mono';
      idxEl.textContent = String(barIdx);
      col.appendChild(idxEl);
    }

    els.barsStage.appendChild(col);
  });

  els.rangeIndicator.textContent = activeRange
    ? `Active Subarray Range: [${activeRange[0]} .. ${activeRange[1]}]`
    : 'Active Subarray Range: —';

  els.stepCounter.textContent = `Step ${idx + 1} / ${totalSteps}`;
  els.stepScrubber.max = String(Math.max(0, totalSteps - 1));
  els.stepScrubber.value = String(Math.max(0, idx));

  if (step) {
    els.stepTypeBadge.className = `step-type-badge ${step.type}`;
    els.stepTypeBadge.textContent = step.type;
    els.stepMessage.textContent = step.message;
    els.metricComparisons.textContent = String(step.comparisons);
    els.metricSwaps.textContent = String(step.swaps);
    els.metricWrites.textContent = String(step.writes);
  } else {
    els.stepTypeBadge.className = 'step-type-badge';
    els.stepTypeBadge.textContent = 'ready';
    els.stepMessage.textContent = 'Initial unsorted array loaded. Press Play or Next to step through the C++ execution.';
    els.metricComparisons.textContent = '0';
    els.metricSwaps.textContent = '0';
    els.metricWrites.textContent = '0';
  }
  els.metricTotalSteps.textContent = String(totalSteps);

  // Highlight active C++ line
  const prevLine = els.codeViewer.querySelector('.active-line');
  if (prevLine) prevLine.classList.remove('active-line');
  if (step && step.line > 0) {
    const lineEl = els.codeViewer.querySelector(`.code-line[data-line="${step.line}"]`);
    if (lineEl) {
      lineEl.classList.add('active-line');
      lineEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  // Highlight active trace item
  const prevTrace = els.traceList.querySelector('.trace-item.active');
  if (prevTrace) prevTrace.classList.remove('active');
  if (idx >= 0) {
    const traceEl = els.traceList.querySelector(`.trace-item[data-step="${idx}"]`);
    if (traceEl) {
      traceEl.classList.add('active');
      traceEl.scrollIntoView({ block: 'nearest' });
    }
  }

  els.prevBtn.disabled = idx < 0;
  els.nextBtn.disabled = idx >= totalSteps - 1;
}

function updateEngineBadge(engine) {
  if (engine === 'cpp') {
    els.engineBadge.className = 'engine-badge live';
    els.engineBadge.textContent = 'Engine: Live C++ Binary';
  } else {
    els.engineBadge.className = 'engine-badge fallback';
    els.engineBadge.textContent = 'Engine: JS Mirror (compile C++ for native binary)';
  }
}

async function loadSortTrace() {
  stopPlayback();
  const csv = state.inputArray.join(',');
  const res = await fetch(`/api/sort?algo=${encodeURIComponent(state.activeAlgoId)}&array=${encodeURIComponent(csv)}`);
  const data = await res.json();
  state.trace = data;
  state.currentStep = -1;
  updateEngineBadge(data.engine);
  renderTraceSidebar();
  renderCurrentFrame();
}

async function openCompareModal() {
  els.compareModal.classList.remove('hidden');
  els.compareArrayPreview.textContent = `Input [${state.inputArray.length} items]: [ ${state.inputArray.join(', ')} ]`;
  els.compareBody.innerHTML = '<p style="color:#94a3b8">Running all 7 C++ algorithms...</p>';

  const csv = state.inputArray.join(',');
  const res = await fetch(`/api/bench?array=${encodeURIComponent(csv)}`);
  const data = await res.json();
  const results = data.results || [];
  const maxSteps = Math.max(1, ...results.map((r) => r.steps));

  const rowsHtml = results
    .map((r) => {
      const pct = Math.max(4, Math.round((r.steps / maxSteps) * 100));
      return `
        <tr>
          <td><strong>${escapeHtml(r.name)}</strong></td>
          <td class="mono">${r.comparisons}</td>
          <td class="mono">${r.swaps}</td>
          <td class="mono">${r.writes}</td>
          <td class="mono">
            <span class="mini-bar-wrap"><span class="mini-bar-fill" style="width:${pct}%"></span></span>
            ${r.steps}
          </td>
        </tr>
      `;
    })
    .join('');

  els.compareBody.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Algorithm</th>
          <th>Comparisons</th>
          <th>Swaps</th>
          <th>Array Writes</th>
          <th>Total Trace Steps</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function closeCompareModal() {
  els.compareModal.classList.add('hidden');
}

function bindEvents() {
  els.presetSelect.addEventListener('change', () => {
    const preset = els.presetSelect.value;
    if (preset === 'custom') {
      els.customInputGroup.classList.remove('hidden');
      els.sizeGroup.classList.add('hidden');
    } else {
      els.customInputGroup.classList.add('hidden');
      els.sizeGroup.classList.remove('hidden');
      state.inputArray = generatePresetArray(preset, Number(els.sizeSlider.value));
      loadSortTrace();
    }
  });

  els.sizeSlider.addEventListener('input', () => {
    const size = Number(els.sizeSlider.value);
    els.sizeValue.textContent = String(size);
    const preset = els.presetSelect.value === 'custom' ? 'random' : els.presetSelect.value;
    state.inputArray = generatePresetArray(preset, size);
    loadSortTrace();
  });

  els.applyCustomBtn.addEventListener('click', () => {
    const nums = els.customArrayInput.value
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n) && n >= 0 && n <= 999);
    if (nums.length < 2) {
      alert('Please enter at least 2 integers between 0 and 999 separated by commas.');
      return;
    }
    state.inputArray = nums.slice(0, 40);
    loadSortTrace();
  });

  els.speedSlider.addEventListener('input', () => {
    state.speed = Number(els.speedSlider.value);
    els.speedValue.textContent = `${state.speed}x`;
  });

  els.shuffleBtn.addEventListener('click', () => {
    const preset = els.presetSelect.value === 'custom' ? 'random' : els.presetSelect.value;
    if (els.presetSelect.value === 'custom') {
      els.presetSelect.value = 'random';
      els.customInputGroup.classList.add('hidden');
      els.sizeGroup.classList.remove('hidden');
    }
    state.inputArray = generatePresetArray(preset, Number(els.sizeSlider.value));
    loadSortTrace();
  });

  els.resetBtn.addEventListener('click', () => {
    stopPlayback();
    state.currentStep = -1;
    renderCurrentFrame();
  });

  els.prevBtn.addEventListener('click', () => {
    stopPlayback();
    if (state.currentStep >= 0) {
      state.currentStep--;
      renderCurrentFrame();
    }
  });

  els.nextBtn.addEventListener('click', () => {
    stopPlayback();
    if (state.trace && state.currentStep < state.trace.steps.length - 1) {
      state.currentStep++;
      renderCurrentFrame();
    }
  });

  els.playBtn.addEventListener('click', togglePlayback);

  els.stepScrubber.addEventListener('input', () => {
    stopPlayback();
    state.currentStep = Number(els.stepScrubber.value);
    renderCurrentFrame();
  });

  els.compareBtn.addEventListener('click', openCompareModal);
  els.closeCompareBtn.addEventListener('click', closeCompareModal);
  els.compareBackdrop.addEventListener('click', closeCompareModal);
}

async function init() {
  bindEvents();
  const res = await fetch('/api/algorithms');
  const data = await res.json();
  state.algorithms = data.algorithms || [];
  updateEngineBadge(data.cppEngineAvailable ? 'cpp' : 'js-fallback');
  renderTabs();
  renderAlgorithmInfo();
  await loadSortTrace();
}

init();
