# francis 개발기

## 2026-12-05 · v0.1.0 MVP

### 01 · 사용자 문제 및 UX
주소 대신 별칭을 사용하는 브라우징. 유튜브, 유튜, youtube,com, 네이버를 핵심 사례로 정의했다. 정확한 별칭과 호스트 교정, 검색 문장 폴백, 위험 스킴 차단을 분리. Omnibox의 키워드 제약을 인정하고 f + Space를 기본 흐름으로 선택. 무접두어 기능은 별도 opt-in 실험으로 분리. docs/UX.md에서 21st.dev 컴포넌트 조회 및 참고 사실을 기록했다.

### 02 · 엔진 및 확장
TypeScript 순수 resolver를 확장과 사이트가 공유한다. chrome.storage.local, omnibox API 및 search API로 최소 권한 구현. popup/options UI, 별칭 CRUD, import/export, 4개 PNG 아이콘, manifest v3.
정확한 별칭 및 추천을 분리했다. 검색 중 콤마를 모두 교정하지 않고 hostname만 교정하도록 설계. UI 검토에서 마우스로 선택한 추천이 키보드 선택에 의해 바뀌지 않도록 수정하고 ArrowUp의 첫 선택을 마지막 항목으로 변경했다.

### 03 · 쇼케이스와 실험
Next.js 정적 export, Tailwind, GSAP 스크롤 등장 모션, 인터랙티브 해석 데모, React × jQuery island 실험. jQuery의 DOM을 독립 영역에 격리하고 CustomEvent로 React state만 업데이트하는 설계. 사용자 수동 선택형 검색 공급자 페이지는 fragment 기반. npm 패키지 설치 및 정적 빌드 확인 전에는 실행 검증으로 간주하지 않는다.

### 04 · 실제 검증
- npm test (TypeScript build + Node test): 32 passed, 0 failed. 로컬 컨테이너에서 실행했고 UI 키보드 선택 수정 후 다시 통과.
- Chromium/Playwright: headless 및 xvfb 실행이 시간 초과되어 스모크 테스트 통과를 주장하지 않는다. tests/browser-smoke.py 제공.
- Next.js: npm offline install에 필요한 @tailwindcss/postcss 캐시가 없고 외부 레지스트리 접근이 제한돼 의존성 설치/전체 빌드 미실행.
- Chrome 실제 주소창, 검색 공급자 템플릿 호환성, GSAP/jQuery hydration 및 시각 검증: 미완료.
- Cloudflare: rhee.life 활성 zone 확인. rhee.lfie 미조회. DNS·배포 미실행.
- Chrome Web Store 제출: 미실행.

### 05 · 협업 및 상용화
공개 저장소 hslcrb/francis. Apache-2.0 전문, 기여 지침 및 보안 정책. 상업적 이용은 가능하지만 경쟁사의 상업 이용도 허용되며 수익 독점은 보장하지 않는다. 수익 모델은 별도 호스팅 서비스·지원·동기화 등을 검토한다.

### 06 · 소단위 안정화
- 3d92e37: 명시적 HTTP(S) 주소의 호스트 구두점 교정, 경로·쿼리 속 @ 보존, 비정상 스킴과 빈 사용자정보 구문 차단. 임의 유니코드 호환문자의 도메인 자동 치환을 제한.
- 9d13a34: 회귀 테스트 11개 추가. 로컬 npm test 43/43 통과.
- cca6170: 초기 저장소 로딩 중 수정 금지, 저장·이동 중 중복 실행 방지, 저장 전 최신 사전 비교, 비동기 로딩 순서 보호, 한글 IME 조합 중 Enter 처리 개선. 로컬 npm test 재실행 43/43 통과.
- 각 변경을 개별 파일 단위로 순차 커밋. 해당 세 파일의 GitHub blob SHA와 로컬 파일 해시 일치 확인.
- 다중 창의 읽기·쓰기 사이 경쟁 조건은 완전한 원자적 잠금으로 해결하지 않았음. 실제 Chrome에서 IME 및 동시 편집의 브라우저 검증은 미완료. Next.js 빌드와 Cloudflare 배포도 미완료. PR #1은 draft 유지.

### 07 · 확장 연동 및 설치 패키지
- ce4b981: Chrome 모의 API로 현재 탭, 전경·배경 탭, 일반 검색 전달, 위험 입력 차단, 별칭 저장·검증 등 9개 연동 테스트 추가.
- 248bdea: 확장 빌드 산출물에 Apache-2.0 LICENSE 포함. 원본과 바이트 단위 비교 성공.
- 로컬 npm test 재실행 결과 52/52 통과, 실패 0. 실제 브라우저 E2E 테스트가 아닌 TypeScript 빌드·단위·모의 API 검증임.
- dist/extension을 ZIP으로 압축하여 14개 파일, 19,113바이트 확인. ZIP CRC, manifest 이름, 서비스워커·팝업·설정 페이지·아이콘 경로, LICENSE 존재 검증 성공. 실제 Chrome 설치 동작 및 스토어 제출은 미완료. 생성한 ZIP은 이번 대화의 다운로드용 산출물이며 저장소 릴리스에 게시하지 않았다.

### 08 · main 통합 및 Cloudflare Pages 자동 배포
- PR #1을 merge commit으로 병합하여 기존 작업 이력을 보존했다.
- Workers Builds API 토큰 발급 권한 제한으로 동일 목적을 지원하는 Git 연동 Cloudflare Pages 프로젝트 francis를 생성했다. main 커밋 자동 배포 활성화, preview 자동 배포 비활성화, Node 22, npm run build:production, site/out, 빌드 캐싱 활성화 설정을 API로 확인했다.
- 연결 계정의 활성 rhee.life zone에 dev.francis.rhee.life를 커스텀 도메인으로 추가했다. 인증서 및 DNS 검증 완료 여부는 아직 미확인이다.
- scripts/package-extension.mjs: 외부 의존성 없이 ZIP과 SHA-256을 생성하고 Next.js public/downloads에 배치한다. 기존 설치 패키지를 압축 해제한 디렉터리에서 실행하여 14개 파일, CRC 및 sha256sum 검사를 통과했다. 생성 파일은 Git에서 제외한다. 패키징 테스트와 최신 소스 전체 빌드 검증은 구분한다.
- package.json의 build:production은 확장 빌드·테스트 → ZIP·체크섬 생성 → 사이트 의존성 설치 → Next.js 정적 export를 수행한다. 하나라도 실패하면 배포가 진행되지 않는다. 쇼케이스 설치 영역에 ZIP·체크섬 링크를 추가했다.
- 공식 GitHub Release 및 asset 게시 API는 현재 연결에서 제공되지 않는다. GitHub Release 등록은 미완료이며 Pages 다운로드와 구분한다. 실제 최초 배포 상태는 병합 후 확인한다. Chromium 스모크 검증은 미완료.

### 09 · 최초 main 자동 배포 검증
- PR #2를 merge commit `776bda31649a33fbdf3c1e749a7b20643884341b`로 병합. Cloudflare가 해당 main 커밋을 자동 감지했다.
- Pages 배포 `43b950ae-f94a-4543-b0af-30d625adbc71`: 2026-12-05 20:19:21 KST 성공. clone/build/deploy 전체 단계 success.
- 실제 Cloudflare 로그: 테스트 52 pass / 0 fail, ZIP 14개 파일 및 19,121바이트 생성, Next.js 16.5.0 정적 페이지 4개 생성, 정적 자산 32개 업로드 성공. workspace root 경고는 비차단 상태로 기록한다.
- 배포 URL: https://43b950ae.francis-b9z.pages.dev ; 프로젝트 URL: https://francis-b9z.pages.dev . 실제 브라우저 스모크 검증은 별개이며 미완료.
- dev.francis.rhee.life CNAME → francis-b9z.pages.dev (proxied) 등록 및 조회 확인. 커스텀 도메인 검증 상태는 마지막 조회 기준 pending으로, TLS 활성화를 완료로 처리하지 않는다.
- Pages 다운로드 패키지는 빌드 로그에서 생성 성공. 공식 GitHub Releases 등록 및 ZIP asset 게시 권한/도구는 여전히 미확보. 이전 대화의 ZIP은 별도 다운로드 가능하다. 버전 v0.1.0의 정식 릴리즈로 가장해서 표시하지 않는다.
