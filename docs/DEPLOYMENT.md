# Cloudflare 자동 배포

2026-12-05: Workers Builds의 토큰 권한 제한으로 Git 연동 Cloudflare Pages를 채택했다. 기존 Next.js 정적 export를 유지하며 GitHub Actions는 사용하지 않는다.

- 프로젝트: francis
- GitHub: hslcrb/francis
- 프로덕션 브랜치: main
- 프로덕션 커밋 자동 배포: 활성화
- 미리보기 자동 배포: 비활성화
- 빌드 루트: 저장소 루트
- Node.js: 22 (로컬 최소 22.2.0)
- 빌드 명령: `npm run build:production`
- 출력: `site/out`
- 빌드 캐싱: 활성화
- 커스텀 도메인: dev.francis.rhee.life (원래 요청의 rhee.lfie는 연결 계정에서 확인되지 않아 활성 zone rhee.life 사용)

## 빌드 및 배포

`npm install` 후 `npm run build:production`을 실행한다. 확장 프로그램 빌드와 테스트가 성공해야 ZIP 및 SHA-256을 만들고, 사이트 의존성 설치와 Next.js 정적 빌드로 진행한다. 생성 파일은 Git에 커밋하지 않는다. main 병합 시 Pages가 동일 명령으로 자동 빌드한다.

다운로드 경로: `/downloads/francis-0.1.0.zip`, `/downloads/francis-0.1.0.zip.sha256`.

## 검증 및 제한

이전 설치 패키지로 새 패키징 스크립트를 실행하여 ZIP 압축 검사와 SHA-256 검사를 통과했다. 최초 Pages 프로덕션 배포 및 커스텀 도메인 활성화는 별도 확인 대상이다. Chrome 설치 스모크 테스트는 미완료. 현재 GitHub 연결의 Releases 생성 및 바이너리 첨부 기능이 없어 공식 GitHub Release 게시 여부와 Pages 다운로드 제공 여부를 구분한다. 토큰과 기타 인증 정보는 저장소에 기록하지 않는다.
