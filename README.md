# francis

*The web, in your words.*

사용자 언어를 웹 주소로 해석하는 로컬 우선 Chromium 확장프로그램과 Next.js 쇼케이스.

## 사용
Node.js 22 이상에서 `npm install` → `npm test` → Chrome의 `chrome://extensions`에서 개발자 모드를 켜고 `dist/extension`을 압축 해제된 확장프로그램으로 로드한다.
주소창 `f` + Space + `유튜브` 또는 팝업에서 별칭을 바로 입력한다.
별칭 추가·수정·삭제, JSON 가져오기·내보내기, 도메인 콤마 교정 및 검색 폴백을 제공한다.

Chrome은 일반 주소창 전체 입력을 확장프로그램에 전달하지 않는다. 무접두어 동작은 수동 검색 공급자 설정을 사용하는 별도 실험이며 검증 전에는 기본 기능으로 주장하지 않는다.

## 쇼케이스
`npm --prefix site install` 및 `npm --prefix site run dev`. 프로덕션 빌드는 `npm run build:site`.
목표 호스트: dev.francis.rhee.life (사용자 입력의 rhee.lfie 오타 추정, 실제 배포 여부는 DEVLOG.md 참조).

## 라이선스
Apache-2.0. 상업적 사용 및 기여 가능. 수익 독점이나 보장은 하지 않는다.
