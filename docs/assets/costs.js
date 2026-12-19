/* Semmelweis Pharm Guide — 5년 유학비용 계산기
   - 입력값을 브라우저(localStorage)에 저장해 다시 열어도 유지
   - 최소/최대 역전·빈 값 같은 잘못된 입력을 안전하게 보정
   - 현재 계산 결과(학년·학기·월별 + 요약)를 CSV로 내보내기 */
const costDefaults = { usdKrw: 1465, tuitionUsd: 6620, monthlyMin: 2000000, monthlyMax: 2500000, initialSetup: 5000000, annualInflation: 3 };
const materialFees = [0, 800, 1600, 1600, 1600];
const academicYears = ['2026/27', '2027/28', '2028/29', '2029/30', '2030/31'];
const INPUT_KEY = 'su-guide-cost-inputs-v1';
const won = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 });
const money = (value) => `${won.format(Math.round(value / 10000))}만원`;

const field = (key) => document.querySelector(`[name="${key}"]`);

function readNumber(input, fallback) {
  const value = Number.parseFloat(input && input.value);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function getInputs() {
  const out = {};
  Object.keys(costDefaults).forEach((key) => {
    out[key] = readNumber(field(key), costDefaults[key]);
  });
  if (out.usdKrw <= 0) out.usdKrw = costDefaults.usdKrw;
  if (out.annualInflation > 30) out.annualInflation = 30;
  return out;
}

function saveInputs() {
  try {
    const raw = {};
    Object.keys(costDefaults).forEach((key) => {
      const el = field(key);
      if (el) raw[key] = el.value;
    });
    localStorage.setItem(INPUT_KEY, JSON.stringify(raw));
  } catch (e) { /* 저장소가 막힌 환경에서는 무시 */ }
}

function restoreInputs() {
  try {
    const raw = JSON.parse(localStorage.getItem(INPUT_KEY) || "null");
    if (!raw) return false;
    Object.keys(costDefaults).forEach((key) => {
      const el = field(key);
      if (el && raw[key] !== undefined && raw[key] !== "" && Number.isFinite(Number.parseFloat(raw[key]))) {
        el.value = raw[key];
      }
    });
    return true;
  } catch (e) {
    return false;
  }
}

let lastResult = null;

function calculate() {
  const input = getInputs();
  let note = "";
  if (input.monthlyMax < input.monthlyMin) {
    input.monthlyMax = input.monthlyMin;
    note = " 월 생활비 최대가 최소보다 작아 최소값으로 맞췄습니다.";
  }

  let fiveYearMin = 0;
  let fiveYearMax = 0;
  const yearlyRows = [];
  const semesterRows = [];
  const monthlyRows = [];
  const yearlyData = [];
  const semesterData = [];
  const monthlyData = [];

  academicYears.forEach((academicYear, yearIndex) => {
    const factor = (1 + input.annualInflation / 100) ** yearIndex;
    const tuitionPerSemester = input.tuitionUsd * input.usdKrw * factor;
    const materialPerYear = materialFees[yearIndex] * input.usdKrw * factor;
    const livingMin = input.monthlyMin * 12 * factor;
    const livingMax = input.monthlyMax * 12 * factor;
    const setup = yearIndex === 0 ? input.initialSetup : 0;
    const yearMin = tuitionPerSemester * 2 + materialPerYear + livingMin + setup;
    const yearMax = tuitionPerSemester * 2 + materialPerYear + livingMax + setup;
    fiveYearMin += yearMin;
    fiveYearMax += yearMax;

    const yRow = {
      grade: `${yearIndex + 1}학년`, year: academicYear,
      tuition: money(tuitionPerSemester * 2), material: money(materialPerYear),
      living: `${money(livingMin)}–${money(livingMax)}`, setup: money(setup),
      total: `${money(yearMin)}–${money(yearMax)}`,
    };
    yearlyData.push(yRow);
    yearlyRows.push(`<tr><td>${yRow.grade}</td><td>${yRow.year}</td><td>${yRow.tuition}</td><td>${yRow.material}</td><td>${yRow.living}</td><td>${yRow.setup}</td><td><strong>${yRow.total}</strong></td></tr>`);

    [1, 2].forEach((semester) => {
      const semesterMaterial = materialPerYear / 2;
      const semesterLivingMin = input.monthlyMin * 6 * factor;
      const semesterLivingMax = input.monthlyMax * 6 * factor;
      const semesterSetup = yearIndex === 0 && semester === 1 ? setup : 0;
      const semesterMin = tuitionPerSemester + semesterMaterial + semesterLivingMin + semesterSetup;
      const semesterMax = tuitionPerSemester + semesterMaterial + semesterLivingMax + semesterSetup;
      const sRow = {
        term: `${yearIndex + 1}학년 ${semester}학기`, year: academicYear,
        tuition: money(tuitionPerSemester), material: money(semesterMaterial),
        living: `${money(semesterLivingMin)}–${money(semesterLivingMax)}`,
        total: `${money(semesterMin)}–${money(semesterMax)}`,
      };
      semesterData.push(sRow);
      semesterRows.push(`<tr><td>${sRow.term}</td><td>${sRow.year}</td><td>${sRow.tuition}</td><td>${sRow.material}</td><td>${sRow.living}</td><td><strong>${sRow.total}</strong></td></tr>`);
    });

    for (let month = 1; month <= 12; month += 1) {
      const monthMin = input.monthlyMin * factor;
      const monthMax = input.monthlyMax * factor;
      const mRow = {
        grade: `${yearIndex + 1}학년`, year: academicYear, month: `${month}개월차`,
        term: month <= 6 ? '1학기' : '2학기', range: `${money(monthMin)}–${money(monthMax)}`,
      };
      monthlyData.push(mRow);
      monthlyRows.push(`<tr><td>${mRow.grade}</td><td>${mRow.year}</td><td>${mRow.month}</td><td>${mRow.term}</td><td>${mRow.range}</td></tr>`);
    }
  });

  document.querySelector('#yearly-body').innerHTML = yearlyRows.join('');
  document.querySelector('#semester-body').innerHTML = semesterRows.join('');
  document.querySelector('#monthly-body').innerHTML = monthlyRows.join('');
  document.querySelector('#total-min').textContent = money(fiveYearMin);
  document.querySelector('#total-max').textContent = money(fiveYearMax);
  document.querySelector('#monthly-target').textContent = `${money(fiveYearMin / 60)}–${money(fiveYearMax / 60)}`;
  const condition = `환율 ${won.format(input.usdKrw)}원/USD · 연 물가상승률 ${input.annualInflation}% 가정`;
  document.querySelector('#calculated-at').textContent = `${condition}.${note}`;

  lastResult = {
    condition,
    summary: [
      ['5년 최소 예상', money(fiveYearMin)],
      ['5년 최대 예상', money(fiveYearMax)],
      ['60개월 균등 확보 목표', `${money(fiveYearMin / 60)}–${money(fiveYearMax / 60)}`],
    ],
    yearly: yearlyData, semester: semesterData, monthly: monthlyData,
  };
  saveInputs();
}

function resetCalculator() {
  Object.entries(costDefaults).forEach(([key, value]) => {
    const el = field(key);
    if (el) el.value = value;
  });
  try { localStorage.removeItem(INPUT_KEY); } catch (e) { /* ignore */ }
  calculate();
  const saved = document.querySelector('#cost-saved');
  if (saved) saved.textContent = '입력값을 기본값으로 되돌렸습니다.';
}

const csvCell = (value) => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';

function exportCsv() {
  if (!lastResult) calculate();
  const lines = [];
  const push = (cells) => lines.push(cells.map(csvCell).join(','));
  push(['구분', '값']);
  lastResult.summary.forEach(([label, value]) => push([label, value]));
  push(['계산 조건', lastResult.condition]);
  push([]);
  push(['학년·연도별', '학년', '학년도', '연 등록금', '재료비', '12개월 생활비', '초기 정착', '연간 합계']);
  lastResult.yearly.forEach((r) => push(['', r.grade, r.year, r.tuition, r.material, r.living, r.setup, r.total]));
  push([]);
  push(['학기별', '학기', '학년도', '등록금', '재료비', '6개월 생활비', '학기 합계']);
  lastResult.semester.forEach((r) => push(['', r.term, r.year, r.tuition, r.material, r.living, r.total]));
  push([]);
  push(['월별 생활자금', '학년', '학년도', '월', '계획 학기', '월 생활비 범위']);
  lastResult.monthly.forEach((r) => push(['', r.grade, r.year, r.month, r.term, r.range]));

  const csv = '\uFEFF' + lines.join('\r\n') + '\r\n';
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'semmelweis-5year-costs.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const saved = document.querySelector('#cost-saved');
  if (saved) saved.textContent = '현재 계산 결과를 semmelweis-5year-costs.csv 로 내려받았습니다.';
}

document.addEventListener('DOMContentLoaded', () => {
  const restored = restoreInputs();
  const form = document.querySelector('#cost-form');
  if (form) form.addEventListener('input', calculate);
  const reset = document.querySelector('#reset-costs');
  if (reset) reset.addEventListener('click', resetCalculator);
  const exportBtn = document.querySelector('#export-costs');
  if (exportBtn) exportBtn.addEventListener('click', exportCsv);
  calculate();
  const saved = document.querySelector('#cost-saved');
  if (saved && restored) saved.textContent = '이 브라우저에 저장해 둔 입력값을 불러왔습니다.';
});
