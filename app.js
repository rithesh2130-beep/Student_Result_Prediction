// Model & Scaler Parameters
const MODEL_COEF = [4.0814855, 0.84182605, 2.53920317, 1.68898309, 0.61853934];
const MODEL_INTERCEPT = 6.09718479;
const SCALER_MEAN = [6.41, 70.75, 63.7525, 4.9175, 7.0375];
const SCALER_SCALE = [3.60095821, 17.36469119, 19.80886781, 3.18915251, 1.98521882];

// App State
let currentHours = 5, currentAttendance = 75, currentMarks = 60, currentAssignments = 5, currentSleep = 7;
let localRecords = [];
try {
  const stored = localStorage.getItem('custom_student_records');
  if (stored) localRecords = JSON.parse(stored);
} catch (e) { console.error(e); }

let activeDataset = [...studentDataset, ...localRecords];
let filteredData = [...activeDataset];
let currentPage = 1, rowsPerPage = 10, currentSortColumn = null, currentSortDirection = 'asc';
let scatterChart = null, histogramChart = null, donutChart = null;

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  setupSliders();
  setupTableControls();
  setupModalHandlers();
  updateAllPredictions();
  initCharts();
  populateModelWeights();
  populateSummaryStats();
  calculateModelPerformance();
  renderTable();
});

// Tab Navigation
function setupTabs() {
  const tabs = document.querySelectorAll('.tab-btn'), panels = document.querySelectorAll('.tab-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.getElementById(target).classList.add('active');
      if (target === 'insights' && scatterChart) {
        scatterChart.resize(); histogramChart.resize(); donutChart.resize();
      }
    });
  });
}

// Slider Controls
function setupSliders() {
  const inputs = [
    { id: 'study_hours', set: (v) => currentHours = v, lbl: 'hours_val', suf: '' },
    { id: 'attendance', set: (v) => currentAttendance = v, lbl: 'attendance_val', suf: '%' },
    { id: 'previous_marks', set: (v) => currentMarks = v, lbl: 'marks_val', suf: '' },
    { id: 'assignments', set: (v) => currentAssignments = v, lbl: 'assignments_val', suf: '' },
    { id: 'sleep_hours', set: (v) => currentSleep = v, lbl: 'sleep_val', suf: 'h' }
  ];
  inputs.forEach(ip => {
    const el = document.getElementById(ip.id), badge = document.getElementById(ip.lbl);
    el.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value); ip.set(val);
      badge.textContent = val + ip.suf;
      updateAllPredictions(); updateScatterUserPoint();
    });
  });
}

// Prediction Formula
function makePrediction(hours, attendance, marks, assignments, sleep) {
  const X = [hours, attendance, marks, assignments, sleep];
  const scaled = X.map((x, i) => (x - SCALER_MEAN[i]) / SCALER_SCALE[i]);
  let logit = MODEL_INTERCEPT;
  scaled.forEach((val, i) => logit += val * MODEL_COEF[i]);
  const prob = 1 / (1 + Math.exp(-logit));
  return { prediction: prob >= 0.5 ? 1 : 0, probability: prob };
}

function updateAllPredictions() {
  const res = makePrediction(currentHours, currentAttendance, currentMarks, currentAssignments, currentSleep);
  const score = (currentHours * 5) + (currentAttendance * 0.2) + (currentMarks * 0.5) + (currentAssignments * 2) + currentSleep;
  const isPass = res.prediction === 1;
  const confidence = (isPass ? res.probability : (1 - res.probability)) * 100;
  
  const box = document.getElementById('pred_box'), badge = document.getElementById('result_badge');
  box.className = `glass-panel prediction-box ${isPass ? 'pass' : 'fail'}`;
  badge.className = `result-badge ${isPass ? 'pass' : 'fail'}`;
  badge.textContent = isPass ? 'PASS' : 'FAIL';
  
  document.getElementById('score_badge').textContent = score.toFixed(2);
  
  let rating = 'Needs Improvement', ratingClass = 'rating-text improve', stars = '⭐⭐';
  if (score >= 95) { rating = 'Excellent'; ratingClass = 'rating-text excellent'; stars = '⭐⭐⭐⭐⭐'; }
  else if (score >= 80) { rating = 'Very Good'; ratingClass = 'rating-text good'; stars = '⭐⭐⭐⭐'; }
  else if (score >= 70) { rating = 'Average'; ratingClass = 'rating-text average'; stars = '⭐⭐⭐'; }
  
  document.getElementById('rating_text').textContent = rating;
  document.getElementById('rating_text').className = ratingClass;
  document.getElementById('stars_rating').textContent = stars;
  
  const fill = document.getElementById('gauge_fill');
  fill.style.strokeDashoffset = 439.6 - (res.probability * 439.6);
  fill.className.baseVal = `gauge-fill ${isPass ? 'pass' : 'fail'}`;
  document.getElementById('gauge_percent').textContent = (res.probability * 100).toFixed(1) + '%';
  
  const sList = document.getElementById('suggestions_list'); sList.innerHTML = '';
  const tips = isPass ? [
    "Maintain attendance above 80% to secure academic scoring.", "Continue regular structured study sessions daily.",
    "Keep sleep duration at 7-8 hours for steady cognitive recall.", "Complete and turn in every academic assignment on time.",
    "Review mistakes on past assessments to keep previous marks high."
  ] : [
    "📚 Increase daily study hours. Target at least 7-8 hours.", "🏫 Improve attendance. Try to stay above 80% class presence.",
    "📝 Complete and submit all outstanding assignments immediately.", "😴 Prioritize sleep. Get at least 7 hours for memory consolidation.",
    "📖 Actively revise previous subjects and marks metrics."
  ];
  tips.forEach(txt => {
    const item = document.createElement('div');
    item.className = `suggestion-item ${isPass ? 'success-item' : 'warning-item'}`;
    const icon = isPass ? '<svg class="suggestion-icon" viewBox="0 0 20 20"><path d="M10 0a10 10 0 1010 10A10 10 0 0010 0zm4.59 7.59l-5.66 5.66a1 1 0 01-1.41 0l-2.83-2.83a1 1 0 011.41-1.41l2.12 2.12 4.95-4.95a1 1 0 011.42 1.42z"/></svg>' : '<svg class="suggestion-icon" viewBox="0 0 20 20"><path d="M10 0a10 10 0 1010 10A10 10 0 0010 0zm1 14H9v-2h2zm0-4H9V5h2z"/></svg>';
    item.innerHTML = `${icon}<div>${txt}</div>`; sList.appendChild(item);
  });
}

// Charting
function initCharts() {
  if (scatterChart) { scatterChart.destroy(); histogramChart.destroy(); donutChart.destroy(); }
  const passPts = [], failPts = [];
  activeDataset.forEach(r => {
    const pt = { x: r.Hours_Study, y: r.Previous_Marks };
    if (r.Result === 1) passPts.push(pt); else failPts.push(pt);
  });
  
  scatterChart = new Chart(document.getElementById('scatter_chart').getContext('2d'), {
    type: 'scatter',
    data: {
      datasets: [
        { label: 'Pass', data: passPts, backgroundColor: 'rgba(16, 185, 129, 0.4)', borderColor: 'rgba(16, 185, 129, 0.7)', borderWidth: 1, pointRadius: 4 },
        { label: 'Fail', data: failPts, backgroundColor: 'rgba(239, 68, 68, 0.4)', borderColor: 'rgba(239, 68, 68, 0.7)', borderWidth: 1, pointRadius: 4 },
        { label: 'Current', data: [{ x: currentHours, y: currentMarks }], backgroundColor: '#fbbf24', borderColor: '#fff', borderWidth: 2, pointRadius: 10, pointStyle: 'star' }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, min: 1, max: 12 }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, min: 30, max: 100 } } }
  });
  
  const hCounts = Array(12).fill(0);
  activeDataset.forEach(r => { if (r.Hours_Study >= 1 && r.Hours_Study <= 12) hCounts[r.Hours_Study - 1]++; });
  histogramChart = new Chart(document.getElementById('histogram_chart').getContext('2d'), {
    type: 'bar',
    data: { labels: ['1h', '2h', '3h', '4h', '5h', '6h', '7h', '8h', '9h', '10h', '11h', '12h'], datasets: [{ data: hCounts, backgroundColor: 'rgba(99, 102, 241, 0.65)', borderRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  });
  
  const pCount = activeDataset.filter(r => r.Result === 1).length;
  donutChart = new Chart(document.getElementById('donut_chart').getContext('2d'), {
    type: 'doughnut',
    data: { labels: ['Fail', 'Pass'], datasets: [{ data: [activeDataset.length - pCount, pCount], backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(16, 185, 129, 0.7)'], borderWidth: 4, hoverOffset: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom' } } }
  });
}
function updateScatterUserPoint() {
  if (scatterChart) { scatterChart.data.datasets[2].data = [{ x: currentHours, y: currentMarks }]; scatterChart.update('none'); }
}

// Table logic
function setupTableControls() {
  document.getElementById('search_input').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    filteredData = activeDataset.filter(r => r.Hours_Study.toString().includes(q) || r.Attendance.toString().includes(q) || r.Previous_Marks.toString().includes(q) || (r.Result === 1 ? 'pass' : 'fail').includes(q));
    currentPage = 1; renderTable();
  });
  document.getElementById('prev_page').addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
  document.getElementById('next_page').addEventListener('click', () => { if (currentPage < Math.ceil(filteredData.length / rowsPerPage)) { currentPage++; renderTable(); } });
  
  document.querySelectorAll('table.dataset-table th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      currentSortDirection = (currentSortColumn === col && currentSortDirection === 'asc') ? 'desc' : 'asc';
      currentSortColumn = col;
      document.querySelectorAll('table.dataset-table th[data-sort] .sort-indicator').forEach(ind => ind.textContent = ' ↕');
      th.querySelector('.sort-indicator').textContent = currentSortDirection === 'asc' ? ' ▲' : ' ▼';
      filteredData.sort((a, b) => (a[col] < b[col] ? -1 : 1) * (currentSortDirection === 'asc' ? 1 : -1));
      currentPage = 1; renderTable();
    });
  });
}

function renderTable() {
  const tbody = document.getElementById('table_body'), len = filteredData.length, pages = Math.ceil(len / rowsPerPage) || 1;
  tbody.innerHTML = '';
  if (currentPage > pages) currentPage = pages;
  
  filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).forEach(r => {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${r.Hours_Study} h</td><td>${r.Attendance}%</td><td>${r.Previous_Marks}</td><td>${r.Assignments_Done}/10</td><td>${r.Sleep_Hours} h</td><td><span class="pill-badge ${r.Result === 1 ? 'pass' : 'fail'}">${r.Result === 1 ? 'PASS' : 'FAIL'}</span></td>`;
    tbody.appendChild(row);
  });
  document.getElementById('prev_page').disabled = currentPage === 1;
  document.getElementById('next_page').disabled = currentPage === pages || len === 0;
  document.getElementById('page_info').textContent = `Page ${currentPage} of ${pages}`;
  document.getElementById('table_summary').textContent = len === 0 ? "Showing 0 to 0 of 0" : `Showing ${(currentPage - 1) * rowsPerPage + 1} to ${Math.min(currentPage * rowsPerPage, len)} of ${len}`;
}

// AI Explainer & Stats
function populateModelWeights() {
  const container = document.getElementById('weights_container'); container.innerHTML = '';
  const features = [
    { name: "Study Hours", val: MODEL_COEF[0], desc: "Strong positive impact. Daily study boost." },
    { name: "Attendance %", val: MODEL_COEF[1], desc: "Moderate positive impact. Higher attendance helps." },
    { name: "Previous Marks", val: MODEL_COEF[2], desc: "Strong positive impact. High baseline grades help." },
    { name: "Assignments Completed", val: MODEL_COEF[3], desc: "Positive impact. Completing homework helps." },
    { name: "Sleep Hours", val: MODEL_COEF[4], desc: "Minor positive impact. Maintained performance." }
  ].sort((a, b) => Math.abs(b.val) - Math.abs(a.val));
  
  features.forEach(f => {
    const card = document.createElement('div'); card.className = 'weight-row-card';
    const pct = (Math.abs(f.val) / 4.0814855) * 100, sgn = f.val >= 0 ? 'positive' : 'negative';
    card.innerHTML = `<div class="weight-row-header"><span class="weight-feature">${f.name}</span><span class="weight-value ${sgn}">${f.val >= 0 ? '+' : ''}${f.val.toFixed(4)}</span></div><div class="importance-bar-track"><div class="importance-bar-fill ${sgn}" style="width: ${pct}%"></div></div><div class="weight-desc">${f.desc}</div>`;
    container.appendChild(card);
  });
}

function populateSummaryStats() {
  const len = activeDataset.length;
  const pCount = activeDataset.filter(r => r.Result === 1).length;
  const sumHours = activeDataset.reduce((sum, r) => sum + r.Hours_Study, 0);
  const sumMarks = activeDataset.reduce((sum, r) => sum + r.Previous_Marks, 0);
  document.getElementById('stat_count').textContent = len;
  document.getElementById('stat_passrate').textContent = ((pCount / len) * 100).toFixed(1) + '%';
  document.getElementById('stat_hours').textContent = (sumHours / len).toFixed(1) + 'h';
  document.getElementById('stat_marks').textContent = (sumMarks / len).toFixed(1);
}

// Modal Handlers
function setupModalHandlers() {
  const modal = document.getElementById('add_student_modal'), form = document.getElementById('add_student_form');
  document.getElementById('open_add_modal_btn').addEventListener('click', () => modal.classList.add('active'));
  const close = () => { modal.classList.remove('active'); form.reset(); };
  document.getElementById('close_modal_btn').addEventListener('click', close);
  document.getElementById('cancel_modal_btn').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const H = parseInt(document.getElementById('new_study_hours').value), A = parseInt(document.getElementById('new_attendance').value), M = parseInt(document.getElementById('new_marks').value), As = parseInt(document.getElementById('new_assignments').value), S = parseInt(document.getElementById('new_sleep').value);
    const rType = document.querySelector('input[name="new_result_type"]:checked').value;
    const finalResult = rType === 'auto' ? makePrediction(H, A, M, As, S).prediction : parseInt(rType);
    
    const record = { Hours_Study: H, Attendance: A, Previous_Marks: M, Assignments_Done: As, Sleep_Hours: S, Result: finalResult };
    try {
      const res = await fetch('/add_student', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record) });
      const d = await res.json();
      if (res.ok && d.status === 'success') {
        activeDataset.push(record); updateAfterDataChanged();
        showToast("Success", "Record saved to server CSV!", "success"); close();
      } else { throw new Error(d.message); }
    } catch (err) {
      localRecords.push(record); localStorage.setItem('custom_student_records', JSON.stringify(localRecords));
      activeDataset.push(record); updateAfterDataChanged();
      showToast("Local Saved", "Saved to local storage session.", "warning"); close();
    }
  });
}

function updateAfterDataChanged() {
  document.getElementById('search_input').value = '';
  filteredData = [...activeDataset]; renderTable(); populateSummaryStats(); calculateModelPerformance(); initCharts();
}

// Toast alerts & performance matrix
function showToast(title, msg, type = 'success') {
  const container = document.getElementById('toast_container'); if (!container) return;
  const toast = document.createElement('div'); toast.className = `toast ${type}`;
  const icon = type === 'success' ? '<svg width="20" height="20" fill="var(--success)" viewBox="0 0 20 20"><path d="M10 0a10 10 0 1010 10A10 10 0 0010 0zm4.59 7.59l-5.66 5.66a1 1 0 01-1.41 0l-2.83-2.83a1 1 0 011.41-1.41l2.12 2.12 4.95-4.95a1 1 0 011.42 1.42z"/></svg>' : '<svg width="20" height="20" fill="var(--warning)" viewBox="0 0 20 20"><path d="M10 0a10 10 0 1010 10A10 10 0 0010 0zm1 14H9v-2h2zm0-4H9V5h2z"/></svg>';
  toast.innerHTML = `${icon}<div class="toast-message"><strong>${title}</strong><span>${msg}</span></div>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('removing'); toast.addEventListener('transitionend', () => toast.remove()); }, 4500);
}

function calculateModelPerformance() {
  let tp = 0, tn = 0, fp = 0, fn = 0;
  activeDataset.forEach(r => {
    const predicted = makePrediction(r.Hours_Study, r.Attendance, r.Previous_Marks, r.Assignments_Done, r.Sleep_Hours).prediction;
    if (r.Result === 1 && predicted === 1) tp++;
    else if (r.Result === 0 && predicted === 0) tn++;
    else if (r.Result === 0 && predicted === 1) fp++;
    else if (r.Result === 1 && predicted === 0) fn++;
  });
  const total = activeDataset.length;
  const acc = total > 0 ? ((tp + tn) / total) * 100 : 0;
  const prec = (tp + fp) > 0 ? (tp / (tp + fp)) * 100 : 0;
  const rec = (tp + fn) > 0 ? (tp / (tp + fn)) * 100 : 0;
  const f1 = (prec + rec) > 0 ? (2 * prec * rec) / (prec + rec) : 0;
  
  document.getElementById('perf_accuracy').textContent = acc.toFixed(1) + '%';
  document.getElementById('perf_precision').textContent = prec.toFixed(1) + '%';
  document.getElementById('perf_recall').textContent = rec.toFixed(1) + '%';
  document.getElementById('perf_f1').textContent = f1.toFixed(1) + '%';
  
  document.getElementById('val_tn').textContent = tn;
  document.getElementById('val_fn').textContent = fn;
  document.getElementById('val_fp').textContent = fp;
  document.getElementById('val_tp').textContent = tp;
}
