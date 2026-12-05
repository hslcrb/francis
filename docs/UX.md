# francis UX · 2026-12-05

## 문제 및 설계 원칙
사용자가 주소가 아니라 사이트 이름을 기억하고 있다는 관찰에서 출발. 검색어를 무조건 이동으로 처리하면 오동작하므로 정확히 등록된 별칭과 명시적인 도메인만 실행하고, 일반 문장은 기존 검색 엔진에 맡긴다. 브라우저 검색 기록이나 웹사이트 콘텐츠를 읽을 필요가 없다.

## 입력 상태
- 빈 입력: 도움말 및 추천.
- 정확한 별칭: 목적지 전체 URL을 미리 표시.
- 구두점 오류: 호스트 부분의 콤마·전각 구두점만 교정, path/query/hash 보존.
- 부분 입력: 추천만 표시하고 자동 이동 금지.
- 알 수 없는 일반 문장: 기본 검색.
- 위험하거나 지원하지 않는 스킴: 차단 및 메시지.
- 설정: 등록·수정·삭제·JSON 가져오기·내보내기·기본값 복원.

## 21st.dev 참조
- [Adobe Command Palette](https://21st.dev/@adobe/components/tailwind-commandpalette): 소스 조회 완료. 검색 중심 대화상자, keyboard navigation 및 접근성 패턴 참고.
- [PrequelUI Animate Command Palette](https://21st.dev/@infiniterraetincelle/components/command-palette): 검색 결과와 키 이동, 포커스, active-row 패턴 참고.
- [Project Showcase](https://21st.dev/@jatin-yadav05/components/project-showcase): 간결한 목록 중심 시각적 위계 참고.
- 원본 라이선스 및 전체 의존성의 적합성은 아직 검증하지 않았다. 본 MVP는 소스 자체 복제 없이 패턴을 독자 구현했다.

## 시각 시스템
남청 #101b38, 청색 #b0c4ff, 아이보리 #f3f0e8. 명조 헤드라인, 모노스페이스 메타데이터, 직각 경계선, 하드 섀도, 원형 궤도 그래픽. 단순한 구조 위에 입력·추천·복사·스크롤·호버 모션을 부여한다. 시스템 서체 fallback, 모바일 1열, 포커스 링, reduced motion 지원. 시각 검증 미완료.

## Chrome 제약
[chrome.omnibox](https://developer.chrome.com/docs/extensions/reference/api/omnibox)는 등록한 키워드에 진입한 이후 입력을 받는다. f + Space 방식은 안정적인 기본 경로로 설계. 접두어 없이 일반 주소창을 쓰는 실험은 사용자가 직접 검색 공급자 템플릿을 지정하는 /resolve/ 경로이며, 실제 Chrome 템플릿 동작과 배포 환경은 검증 필요.
