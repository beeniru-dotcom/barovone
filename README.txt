바로보네 (BAROVONE) 정적 웹사이트 소스 패키지
================================================

폴더 구조:
- index.html          : 메인 HTML 문서
- css/style.css       : 전체 스타일시트
- js/app.js           : JSON 데이터를 fetch()로 불러와 렌더링하는 JavaScript
- json/banners.json   : 이벤트 배너, 히어로 슬라이드, 동네서점 데이터
- json/books.json     : 오늘의 책, 베스트셀러 1~10위, 새로나온책 데이터
- json/community.json : 북 큐레이션, 바로서재, 북 아카이브, 카드스토리, 공지사항
- img/*.png, *.svg    : 실제 도서 표지, 이벤트, 서점 전경, 아카이브, 카드스토리 이미지

실행 방법 (중요):
브라우저 보안 정책상 file:// 로 직접 열면 fetch('./json/...')가 차단됩니다.
VS Code Live Server 또는 터미널에서 아래 명령으로 열어주세요:
  npx serve .
  또는 python3 -m http.server 8000
