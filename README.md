<p align="center">
  <img src="assets/repo-logo.svg" alt="semmelweis-pharm logo" width="100%">
</p>

# Semmelweis Pharm Guide

세멜바이즈 대학교(Semmelweis University) 약학대학 입학부터 졸업까지의 과정을 정리한 비공식 한국어 가이드 웹사이트입니다.

- 🔗 사이트: `docs/` 폴더 기반 정적 페이지 (GitHub Pages 배포 대상)
- 🌐 대상: 세멜바이즈 약학대학 진학을 준비하거나 재학 중인 한국어 사용자

> 최근 갱신: 2026-12-25 — 2026/27 공식 학사일정·1학년 커리큘럼, 실제 납부 기록(4회 송금·USD 13 추가 송금 보전), 2026년 가을학기 실제 생활비 패턴, 공식 링크(학사일정·커리큘럼·SEMAPHOR·Neptun·캠퍼스)를 반영했습니다.

## 구성

| 페이지 | 내용 |
| --- | --- |
| `docs/index.html` | 메인 홈 — 5년 10학기 과정 한눈에 보기 |
| `docs/admission.html` | 입학 준비 — 합격 수락, 납부, 서류, 등록, 2026/27 실제 납부 기록 |
| `docs/study.html` | 학업 로드맵 — 학년별 과목, 2026/27 공식 학사일정, 1학년 커리큘럼, 시험 루틴 |
| `docs/graduation.html` | 졸업 설계 — 실습, 논문, 최종시험 |
| `docs/life.html` | 현지 생활 — 주거, 체류, 예산, 2026 실제 생활비, 학자금, 일정, 건강 |
| `docs/costs.html` | 비용 안내 및 계산기 (`docs/assets/costs.js`) |
| `docs/resources.html` | 참고 자료 모음 |
| `docs/404.html` | 사용자 정의 404 페이지 (절대 경로 기반) |

## 편의 기능

- **체크리스트 진행률** — 각 페이지의 `ul.checklist` 항목을 클릭(또는 Enter/Space)하면 완료 표시가 되고 목록 위에 `체크한 항목 n / m` 진행률이 표시됩니다. 상태는 브라우저 `localStorage`(`su-guide-checks-v1`)에 저장됩니다.
- **비용 계산기 입력값 유지** — `docs/assets/costs.js`가 입력값을 `localStorage`(`su-guide-cost-inputs-v1`)에 저장해 다시 열어도 그대로 복원하고, 최소/최대 역전·빈 값 같은 잘못된 입력을 보정합니다.
- **비용 계산 CSV 내보내기** — 현재 조건의 5년 요약·학년별·학기별·월별 계산 결과를 `semmelweis-5year-costs.csv`로 내려받습니다.
- **검색 노출 방지** — 모든 페이지에 `noindex,nofollow` 메타와 `docs/robots.txt`(`Disallow: /`)를 두었습니다.

## 접근 제한

이 사이트는 초대받은 사용자를 위한 정보 공간으로, 간단한 접속 코드 게이트를 사용합니다.

- 구현: `docs/assets/site.js`의 `initAuth()` / `unlock()`
- 설정: `docs/config/access.json`에 접속 코드의 **SHA-256 해시**만 저장 (평문 비밀번호는 저장하지 않음)
- 동작: 입력한 코드를 브라우저에서 SHA-256으로 해시한 뒤 `access.json`의 `digests` 배열(단일 `digest` 필드도 허용)에 포함되어 있으면 일치로 간주하고, 일치한 digest를 공통 키 `leemgs_pages_access_v1`(localStorage, 막힌 환경에서는 sessionStorage)에 기록합니다. leemgs.github.io의 다른 프로젝트 사이트와 같은 origin이라 한 번 입력하면 다시 입력하지 않아도 되며, `access.json`에서 해당 digest가 빠지면 허용이 자동으로 무효화됩니다.
- 설정 파일 경로는 `site.js` 위치 기준으로 계산하므로 `404.html` 같은 하위 경로에서도 동작합니다.
- 접속 코드는 2개를 둘 수 있으며(둘 다 유효), 초대받은 분께 따로 전달합니다.

> ⚠️ 정적 사이트의 간단한 접근 제한이며, 민감정보 보호 목적이 아닙니다. 해시가 클라이언트에 노출되므로 진짜 보안 경계로 사용하지 마세요.

### 접속 코드 변경 방법

1. 새 코드를 정합니다.
2. SHA-256 해시를 계산합니다.
   ```bash
   node -e "const c=require('crypto');console.log(c.createHash('sha256').update('새코드').digest('hex'))"
   ```
3. `docs/config/access.json`의 `digests` 배열 값을 교체하고 `version`을 올립니다.
   - 다만 GitHub Actions로 배포하면 이 파일은 빌드 때 다시 생성되므로(아래), 보통은 저장소 Variables만 바꾸면 됩니다.

### 빌드 시 자동 생성 (GitHub Actions)

`.github/workflows/deploy-pages.yml` 워크플로우가 `main`에 푸시될 때마다 (또는 수동 실행 시)
`docs/config/access.json`을 **자동으로 다시 생성**한 뒤 GitHub Pages로 배포합니다.

- 저장소 **Settings → Secrets and variables → Actions → Variables**에서
  `ACCESS_CODE_1`, `ACCESS_CODE_2` 변수를 설정하면 해당 값으로 해시가 생성됩니다.
- 변수를 설정하지 않으면 저장소에 커밋된 `docs/config/access.json`(해시만 들어 있음)을 그대로 사용합니다. 평문 코드는 저장소 어디에도 두지 않습니다.
- 즉, 코드를 바꾸고 싶으면 파일을 직접 수정할 필요 없이 저장소 Variables 값만 바꾸고
  `main`에 푸시(또는 워크플로우 수동 실행)하면 됩니다.
- GitHub Pages 배포 소스를 **Settings → Pages → Build and deployment → Source: GitHub Actions**로
  설정해야 이 워크플로우가 배포를 담당합니다.

## 디렉터리 구조

```
docs/
├── *.html                 페이지 (위 표 참고)
├── assets/
│   ├── site.js            내비게이션·푸터 렌더링, 접속 코드 게이트, 체크리스트 진행률, 모바일 메뉴
│   ├── costs.js           5년 유학비용 계산기 (costs.html 전용)
│   ├── styles.css         공통 스타일
│   └── favicon.svg, semmelweis-emblem.png
├── config/access.json     접속 코드 SHA-256 해시 (배포 시 재생성)
└── robots.txt             Disallow: /
.github/workflows/deploy-pages.yml   access.json 생성 후 docs/ 를 GitHub Pages로 배포
```

## 로컬 미리보기 / 점검

빌드 과정이나 패키지 의존성이 없는 정적 사이트입니다.

```bash
cd docs
python3 -m http.server 8000   # http://localhost:8000/ 접속
```

- 접속 코드 게이트는 `crypto.subtle`을 쓰므로 https 또는 localhost에서만 동작합니다.
- `404.html`은 `/semmelweis-pharm/…` 절대 경로를 쓰므로 GitHub Pages 배포 주소에서만 정상 표시됩니다.
- 체크리스트 저장 데이터 복구는 `node --test tests/checklists.test.js` 로 검증하며, 스크립트 문법은 `node --check docs/assets/site.js && node --check docs/assets/costs.js` 로 확인할 수 있습니다.

## 주의사항

이 사이트는 업로드된 안내 자료를 바탕으로 만든 **비공식 요약**입니다. 금액·기한·교육과정·체류 규정은 바뀔 수 있으므로, 실제 신청과 납부 전에는 반드시 대학 및 헝가리 관계 기관의 최신 공지를 확인하세요.

## 라이선스 / 기여

개인용 비공식 가이드 프로젝트입니다. 오탈자나 최신 정보 반영 제안은 이슈 또는 PR로 남겨주세요.
