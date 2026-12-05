# 아키텍처

core/resolver.ts: 모든 UI가 공유하는 순수 해석 함수. DEFAULT_ALIASES는 기본 12개. NFKC + case-fold + trim으로 키 정규화. 정확한 별칭을 우선하며, 도메인 패턴 및 한정 TLD로 호스트 교정. 웹 URL 검증 후 이동. 검색 폴백은 별도 adapter.

extension: MV3 worker, chrome.omnibox, chrome.storage.local, chrome.search.query. popup/options는 정적 HTML 및 TypeScript DOM UI. 별칭은 최대 500개, JSON 중복/형식 검증. import 크기 제한 2MB.
site: Next.js static export, Tailwind CSS, GSAP/ScrollTrigger, shared resolver. Demo는 해석 미리보기이며 검색어를 전송하지 않는다.
site/app/resolve: 실험적 선택형 검색 공급자. URL fragment, localStorage, 명시적으로 선택한 일반 검색 엔진, 사용자 활성화 이후만 이동. 확장 사전과 동기화 대신 JSON 가져오기. 실제 호환성 검증 전 기본 활성화 금지.

React-jQuery 계약: React는 wrapper와 React-owned sibling state만 관리. jQuery는 비어 있는 island의 자식만 생성·변경. typed CustomEvent를 통한 단방향 상태 전달. 이벤트 namespace, 비동기 취소 플래그, animation stop 및 unmount cleanup. React StrictMode와 함께 사용하도록 설계했으나 브라우저 테스트는 미완료. GSAP은 지정 영역에서만 context를 구성한다.
