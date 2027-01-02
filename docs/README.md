# semmelweis-pharm docs

> 이 폴더는 **세멜바이즈 대학교 약학대학 비공식 한국어 가이드 사이트**(GitHub Pages)입니다. 입학 → 학업 → 졸업 → 현지 생활 → 비용을 페이지 8개로 나눠 안내하고, 비용 계산기와 체크리스트 진행률을 브라우저 안에서 제공합니다.

> [!IMPORTANT]
> 업로드된 안내 자료를 바탕으로 만든 **비공식 요약**입니다. 금액·기한·교육과정·체류 규정은 바뀔 수 있으니 신청·납부 전에 대학과 관계 기관의 최신 공지를 확인하세요(루트 README "주의사항").

## 한눈에 보기

| 항목 | 값 | 근거 |
|---|---|---|
| HTML 페이지 | **8개** (홈 1 · 안내 6 · 404 1) | `docs/*.html` |
| 과정 범위 | 5년 10학기 | `index.html` 소개, 루트 README "구성" |
| JS 모듈 | 3개 — `site.js`(공통), `costs.js`(계산기), `cost-viz.js`(연도별 막대) | `docs/assets/` |
| 브라우저 저장 | 체크리스트 `su-guide-checks-v1`, 계산기 입력 `su-guide-cost-inputs-v1` (`localStorage`) | 루트 README "편의 기능" |
| 배포 | `deploy-pages.yml` — `main` 푸시 시 `access.json` 재생성 후 Pages 배포 | `.github/workflows/deploy-pages.yml` |
| 최근 갱신 | 2026-12-25 | 루트 README "최근 갱신" |
| 접근 | 접속 코드 게이트 — 코드가 아니라 **SHA-256 해시만** 저장 | `config/access.json`, `assets/site.js` |
| 검색 노출 | 모든 페이지 `noindex,nofollow` + `robots.txt` `Disallow: /` | 루트 README "편의 기능" |

## 과정 지도

```mermaid
flowchart LR
    A["🎓 admission.html<br/>입학 준비"] --> S["📚 study.html<br/>공부 전략 · 학사일정"]
    S --> G["🏁 graduation.html<br/>실습 · 논문 · 최종시험"]
    L["🏠 life.html<br/>부다페스트 생활"] -.-> S
    C["💶 costs.html<br/>유학비용 · 계산기"] -.-> A
    C -.-> L
    R["🔗 resources.html<br/>공식 링크"] -.-> A
    R -.-> S
    H["index.html<br/>5년 10학기 한눈에"] --> A
    H --> L
    H --> C
```

## 페이지 맵

| 페이지 파일 | `<title>` | 주요 섹션 (`<h2>`) | JS |
|---|---|---|---|
| `index.html` | Semmelweis Pharm Guide | 입학에서 졸업까지 · 10학기를 잇는 하나의 지도 · 2026학년도 진행 기록 | `site.js` |
| `admission.html` | 입학 준비 | 등록 준비 경로 · 납부 기준 · 입학 시험과 제출 서류 · 해외송금 전 확인 · 환불과 등록 연기 · 대면 등록 준비물 | `site.js` |
| `study.html` | 공부 전략 | 학년별 초점 · 2026/27 공식 학사일정 · 1학년 공식 커리큘럼 · 한 주를 운영하는 4단계 · 시험기간 전에 끝낼 것 | `site.js` |
| `graduation.html` | 졸업 준비 | 완주를 위한 세 축 · 논문 일정 역산하기 · 실습 기록 · 졸업 이후 진로 | `site.js` |
| `life.html` | 부다페스트 생활 | 집을 보기 전 기준 · 90일을 넘는 체류 준비 · 예산은 고정·변동·비상으로 · 2026 가을학기 생활비 패턴 | `site.js` |
| `costs.html` | 유학비용 | 비용 계획의 세 층 · 가정으로 다시 계산 · 학년·연도별 자금 계획 · 학기별 확보 목표 · 월별 60개월 생활자금 | `site.js`, `costs.js`, `cost-viz.js` |
| `resources.html` | 공식 링크 | 공식 정보 확인 경로 · 학사 · 주요 캠퍼스 · 체류와 주거 · 한국 귀국과 면허 | `site.js` |
| `404.html` | 페이지를 찾을 수 없음 | 사용자 정의 404 (절대 경로 `/semmelweis-pharm/…`) | `site.js` |

> [!NOTE]
> 모든 페이지의 `<h1>`은 같은 문구이고, 페이지 내용은 `<title>`과 `<h2>`로 구분됩니다. 실제 금액·납부 기록은 이 허브에 옮기지 않았으니 각 페이지에서 확인하세요.

## 데이터 흐름

```mermaid
flowchart LR
    subgraph CI["🤖 deploy-pages.yml (main 푸시 · 수동)"]
        VARS["저장소 Variables<br/>ACCESS_CODE_1 · ACCESS_CODE_2"]
        GEN["node 스크립트<br/>SHA-256 해시 생성"]
        UP["upload-pages-artifact<br/>path: docs"]
        VARS --> GEN
        GEN -->|"변수가 없으면 커밋된 파일 유지"| ACC
        ACC --> UP
    end
    ACC[("config/access.json<br/>digests 해시만")]
    UP --> PAGES["🌐 GitHub Pages"]
    subgraph BROWSER["🖥️ 브라우저"]
        SITE["assets/site.js<br/>메뉴 · 푸터 · 게이트 · 체크리스트"]
        COST["assets/costs.js<br/>5년 비용 계산 · CSV"]
        VIZ["assets/cost-viz.js<br/>표시된 연간 범위 → 막대"]
        LS[("localStorage")]
    end
    PAGES --> SITE
    SITE -->|"fetch"| ACC
    SITE <--> LS
    COST <--> LS
    COST -->|"yearly-body 표"| VIZ
```

## 기능 카드

| | 기능 | 하는 일 | 근거 |
|---|---|---|---|
| ✅ | 체크리스트 진행률 | `ul.checklist` 항목 클릭(Enter/Space) → 완료 표시, `체크한 항목 n / m` | `site.js`, 루트 README |
| 🧮 | 비용 계산기 | 가정 입력 → 5년 요약·학년별·학기별·월별 계산, 잘못된 입력 보정, 입력값 복원 | `costs.js` |
| 📊 | 연도별 비용 막대 | 계산기가 표시한 연간 범위만 읽어 막대로 표시(입력·저장소 접근 없음) | `cost-viz.js` 머리 주석 |
| 📥 | CSV 내보내기 | 현재 조건 결과를 `semmelweis-5year-costs.csv`로 저장 | 루트 README |
| 📱 | 모바일 메뉴 | 공통 내비게이션·푸터 렌더링 | `site.js` |
| 🔒 | 접속 코드 게이트 | 입력 코드를 SHA-256으로 해시해 `digests`와 비교, 같은 origin 사이트와 허용 공유 | 루트 README "접근 제한" |

> [!WARNING]
> 정적 사이트의 간단한 접근 제한이며 민감정보 보호 수단이 아닙니다. `crypto.subtle`을 쓰므로 https 또는 localhost에서만 동작합니다(루트 README).

## 어떻게 갱신하나

1. 페이지 내용은 `docs/*.html`을 직접 고칩니다(빌드 단계 없음).
2. 로컬 확인: `cd docs && python3 -m http.server 8000` → <http://localhost:8000/>. `404.html`은 배포 주소에서만 정상 표시됩니다.
3. 점검: `node --test tests/checklists.test.js`, `node --check docs/assets/site.js && node --check docs/assets/costs.js`.
4. `main`에 푸시하면 `deploy-pages.yml`이 배포합니다(Settings → Pages → Source: **GitHub Actions** 필요).
5. **접속 코드 변경**: 저장소 Variables `ACCESS_CODE_1`/`ACCESS_CODE_2`만 바꾸고 푸시(또는 수동 실행)하면 빌드 때 해시가 다시 만들어집니다. 평문 코드는 저장소에 두지 않습니다.

## 어디서부터 읽을까

1. **진학 준비** → `index.html` → `admission.html` → `costs.html`.
2. **재학 중** → `study.html` → `life.html` → `resources.html`.
3. **졸업 앞두고** → `graduation.html`.
4. **사이트를 고치려면** → `assets/site.js` → `assets/costs.js` → `tests/checklists.test.js`.

## 폴더 구조

```text
docs/
├── README.md               ← 이 허브 문서
├── index.html · admission.html · study.html · graduation.html
├── life.html · costs.html · resources.html · 404.html
├── assets/
│   ├── site.js             ← 내비게이션 · 푸터 · 접속 코드 게이트 · 체크리스트 · 모바일 메뉴
│   ├── costs.js            ← 5년 유학비용 계산기 (costs.html 전용)
│   ├── cost-viz.js         ← 연도별 비용 막대
│   ├── styles.css          ← 공통 스타일
│   └── favicon.svg
├── config/access.json      ← 접속 코드 SHA-256 해시 (배포 시 재생성)
└── robots.txt              ← Disallow: /
```
