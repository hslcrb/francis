# Cloudflare 배포 계획

요청 도메인: dev.francis.rhee.lfie. 연결 계정에서 rhee.life는 active, rhee.lfie는 조회되지 않았다. 따라서 목표 후보는 dev.francis.rhee.life로 문서화했다. 다른 도메인을 무단 등록하지 않는다.

현재 사이트는 Next.js static export 방식. Node 22 이상, 루트 기준:
- npm install
- npm --prefix site install
- npm test
- npm run build:site
- 산출물 site/out 확인

새 프로젝트의 배포 대상은 Cloudflare Workers Static Assets. Cloudflare 공식 cf CLI를 이용해 site/out 정적 자산을 업로드하고, 정상 빌드 및 HTTP 검증을 거친 뒤 사용자 계정의 활성 zone에 custom domain을 연결한다. 인증 정보는 저장소에 기록하지 않는다. 기존 DNS/Worker와 충돌 시 변경 금지. GitHub Actions는 추가하지 않는다.

로컬 npm 패키지 다운로드 불가 및 브라우저 스모크 시간 초과로 최초 배포는 보류. DNS나 Worker 설정을 변경하지 않았다. npm lockfile 및 빌드 산출물이 없는 상태에서 배포 완료라고 표시하지 않는다.
