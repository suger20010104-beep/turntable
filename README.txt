작은 방 · 같이 듣기 — Cloudflare Pages + D1 버전

이 버전은 Firebase를 사용하지 않습니다. 기존 화면과 방 테마/캐릭터/유튜브 재생/채팅 기능을 유지하면서 Cloudflare Pages Functions가 D1에 방 정보를 저장하고 참여자끼리 주기적으로 동기화합니다.

[1. D1 데이터베이스 테이블 만들기 — 한 번만]

1) Cloudflare 대시보드에서 Workers & Pages > D1 SQL Database > turntable-sol 을 엽니다.
2) SQL 콘솔(SQL 탭)을 엽니다.
3) 이 폴더의 schema.sql 전체 내용을 붙여넣고 실행(Run)합니다.
4) rooms, room_members, room_messages 테이블이 만들어졌는지 확인합니다.

[2. GitHub 저장소에 파일 올리기]

1) 기존 turntable-sol GitHub 저장소의 파일을 이 압축 파일 내용으로 교체합니다.
2) index.html, app.js, style.css, _headers, functions 폴더, schema.sql, assets 폴더가 저장소 최상위에 있어야 합니다.
3) functions 폴더를 다른 폴더 안에 넣지 마세요. 반드시 저장소 루트에 있어야 합니다.
4) config.js와 database.rules.json은 더 이상 필요하지 않습니다.

[3. Cloudflare Pages에서 D1 바인딩 연결 — 필수]

1) Cloudflare 대시보드 > Workers & Pages > 기존 Pages 프로젝트를 엽니다.
2) Settings > Functions로 이동합니다.
3) D1 database bindings 항목에서 Add binding을 누릅니다.
4) Variable name(변수 이름)에 정확히 DB 를 입력합니다.
5) D1 database에서 turntable-sol 을 선택합니다.
6) Save를 누릅니다.
7) GitHub에 새 커밋을 올려 Pages를 다시 배포하거나, Deployments에서 최신 배포를 재시도합니다.

중요: 데이터베이스 이름은 turntable-sol이고 Database ID는 fdc1eab2-7e32-4cb2-b175-cc276905bd7e입니다. 코드에서 사용하는 바인딩 변수명은 DB입니다.

[4. 테스트]

1) 배포된 pages.dev 주소를 열고 캐릭터와 닉네임을 설정합니다.
2) 새 방 만들기 > 방 테마 선택을 누릅니다.
3) 방 코드/링크를 친구에게 전달합니다.
4) 친구는 링크를 열거나 방 코드를 입력해 입장합니다.
5) 두 기기에서 캐릭터 이동, 채팅, 곡 추가, 재생/일시정지/다음 곡이 함께 반영되는지 확인합니다.

[동작 방식 및 참고]

- 방 인원은 최대 5명입니다.
- 참여자는 약 5초마다 접속 상태를 갱신하고, 방 상태와 채팅은 약 1.2초 간격으로 확인합니다. 따라서 Firebase Realtime Database처럼 즉시 반영되는 방식이 아니라 짧은 동기화 지연이 있을 수 있습니다.
- 나가기 버튼을 누르면 참여자 정보가 삭제됩니다. 브라우저를 강제로 닫은 경우에는 약 25초 후 비활성 참여자가 자동 정리됩니다.
- Cloudflare Pages Functions는 같은 Pages 프로젝트 안에서 /api 경로를 처리합니다. 별도 Worker 주소나 Firebase 설정은 필요하지 않습니다.
- 유튜브 재생은 브라우저 자동재생 제한, YouTube 임베드 정책, 네트워크 상태의 영향을 받을 수 있습니다.
- 공개적으로 운영할 경우 악성 요청 방지와 추가 보안 제한을 별도로 검토하는 것이 좋습니다.
