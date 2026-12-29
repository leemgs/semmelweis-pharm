/* Semmelweis Pharm Guide — 공통 스크립트
   - 내비게이션/푸터 링크 렌더링
   - 접속 코드 게이트(SHA-256, docs/config/access.json)
   - 체크리스트 진행률 저장(localStorage)
   - 모바일 메뉴 접근성(aria-expanded, 바깥 클릭·ESC 닫기) */
const routes = [
  ['index.html', '홈'],
  ['admission.html', '입학'],
  ['study.html', '공부'],
  ['graduation.html', '졸업'],
  ['life.html', '부다페스트 생활'],
  ['costs.html', '유학비용'],
  ['resources.html', '공식 링크'],
];

const currentPage = () => location.pathname.split('/').pop() || 'index.html';

/* config/access.json 경로: 하위 경로(404 페이지 등)에서도 깨지지 않도록 스크립트 위치 기준으로 계산 */
const ACCESS_URL = (() => {
  try {
    if (document.currentScript && document.currentScript.src) {
      return new URL('../config/access.json', document.currentScript.src).href;
    }
  } catch (e) { /* ignore */ }
  return 'config/access.json';
})();

/* leemgs.github.io 공통 허용 키(localStorage): 한 번 입력하면 같은 origin 의 다른 프로젝트도 열린다.
 * 값은 일치한 digest 라서 access.json 에서 digest 가 빠지면 허용이 자동 무효화된다. */
const SHARED_KEY = 'leemgs_pages_access_v1';
const LEGACY_KEY = 'su-guide-access';

function storageGet(store, key) {
  try { return store.getItem(key); } catch { return null; }
}
function storageSet(store, key, value) {
  try { store.setItem(key, value); } catch { /* 저장소가 막힌 환경(시크릿 모드 등)에서는 이번 화면에서만 유지 */ }
}

function renderShell() {
  const here = currentPage();
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.innerHTML = routes
      .map(([url, label]) => `<a href="${url}" class="${here === url ? 'active' : ''}"${here === url ? ' aria-current="page"' : ''}>${label}</a>`)
      .join('');
  });
  document.querySelectorAll('.site-footer .footer-links').forEach((el) => {
    if (el.querySelector('a[href*="github.com/leemgs/semmelweis-pharm"]')) return;
    el.insertAdjacentHTML('beforeend', '<a href="https://github.com/leemgs/semmelweis-pharm" target="_blank" rel="noopener noreferrer">GitHub ↗</a>');
  });
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* 모바일 메뉴 토글: aria-expanded/aria-label 동기화, 바깥 클릭·ESC·링크 이동 시 닫기 */
  const menuBtn = document.querySelector('.menu-btn');
  const navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    if (!navLinks.id) navLinks.id = 'primary-nav';
    menuBtn.setAttribute('aria-controls', navLinks.id);
    const setOpen = (open) => {
      navLinks.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    };
    menuBtn.addEventListener('click', () => setOpen(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      if (e.target.closest('.nav')) return;
      setOpen(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }
}

async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function loadDigests() {
  const config = await fetch(ACCESS_URL, { cache: 'no-store' }).then((r) => {
    if (!r.ok) throw Error();
    return r.json();
  });
  return (config.digests || (config.digest ? [config.digest] : [])).map((d) => String(d).toLowerCase());
}

function sharedGrant() {
  const v = storageGet(localStorage, SHARED_KEY);
  if (v) return String(v).toLowerCase();
  const s = storageGet(sessionStorage, SHARED_KEY); // localStorage 막힌 환경 폴백
  return s ? String(s).toLowerCase() : '';
}

async function unlock(event) {
  event.preventDefault();
  const input = document.querySelector('#access-code');
  const error = document.querySelector('.auth-error');
  try {
    const digests = await loadDigests();
    const typed = await digest(input.value.trim());
    if (digests.includes(typed)) {
      storageSet(localStorage, SHARED_KEY, typed);
      storageSet(sessionStorage, SHARED_KEY, typed);
      storageSet(sessionStorage, LEGACY_KEY, 'granted');
      document.querySelector('.auth-overlay').hidden = true;
      document.documentElement.classList.remove('locked');
      input.value = '';
      error.textContent = '';
    } else {
      error.textContent = '접속 코드를 다시 확인해 주세요.';
      input.select();
    }
  } catch {
    error.textContent = '인증 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

function initAuth() {
  const overlay = document.querySelector('.auth-overlay');
  if (!overlay) return;
  const form = document.querySelector('#auth-form');
  if (form) form.addEventListener('submit', unlock);
  const saved = sharedGrant();
  if (!saved) {
    document.querySelector('#access-code').focus();
    return;
  }
  loadDigests().then((digests) => {
    if (digests.includes(saved)) {
      overlay.hidden = true;
      document.documentElement.classList.remove('locked');
    } else {
      document.querySelector('#access-code').focus();
    }
  }).catch(() => {
    document.querySelector('#access-code').focus();
  });
}

/* ── 체크리스트: 항목을 눌러 완료 표시(브라우저에 저장)하고 진행률 표시 ── */
const CHECK_KEY = 'su-guide-checks-v1';

function initChecklists() {
  const lists = document.querySelectorAll('ul.checklist');
  if (!lists.length) return;
  const page = currentPage();
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  let store = {};
  try {
    const saved = JSON.parse(localStorage.getItem(CHECK_KEY) || '{}');
    if (isRecord(saved)) store = saved;
  } catch { /* 손상된 저장 데이터는 빈 체크리스트로 복구 */ }
  const pageState = Object.prototype.hasOwnProperty.call(store, page) && isRecord(store[page])
    ? store[page] : {};
  Object.defineProperty(store, page, { value: pageState, enumerable: true, writable: true, configurable: true });

  lists.forEach((list, listIndex) => {
    const items = [...list.querySelectorAll(':scope > li')];
    if (!items.length) return;

    const progress = document.createElement('div');
    progress.className = 'checklist-progress';
    progress.setAttribute('role', 'status');
    progress.setAttribute('aria-live', 'polite');
    list.parentNode.insertBefore(progress, list);

    const update = () => {
      const done = items.filter((li) => li.classList.contains('done')).length;
      progress.innerHTML = `체크한 항목 <strong>${done}</strong> / ${items.length}`;
      progress.classList.toggle('all-done', done === items.length);
    };

    items.forEach((li, i) => {
      const id = `${listIndex}:${i}`;
      li.classList.add('check-item');
      li.setAttribute('role', 'checkbox');
      li.setAttribute('tabindex', '0');
      if (pageState[id] === true) li.classList.add('done');
      li.setAttribute('aria-checked', li.classList.contains('done') ? 'true' : 'false');
      const toggle = () => {
        const on = li.classList.toggle('done');
        li.setAttribute('aria-checked', on ? 'true' : 'false');
        if (on) pageState[id] = true; else delete pageState[id];
        storageSet(localStorage, CHECK_KEY, JSON.stringify(store));
        update();
      };
      li.addEventListener('click', toggle);
      li.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          toggle();
        }
      });
    });
    update();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderShell();
  initAuth();
  initChecklists();
});
