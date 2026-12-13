# Digital Graveyard

포기한 꿈과 끝내지 못한 프로젝트를 '무덤'으로 만들어 묻어 두고, 다른 사람이 방문해 추모 메시지를 남길 수 있는 온라인 추모 공간이다.

- 배포 주소: [https://minamlove.github.io/webproject/]
- 저장소: [https://github.com/minamlove/webproject]


## 시작하기

무덤을 둘러보는 건 로그인 없이 할 수 있으나 무덤을 만들거나 추모 메시지를 남기려면 계정이 필요하다.

1. 상단의 **Login / Sign Up**을 누른다.
2. 이메일, 비밀번호(6자 이상), 사용자 이름을 입력하고 **Sign Up**을 누른다.
3. 다음부터는 이메일과 비밀번호를 입력하고 **Login**을 누른다.

## 메뉴

| 메뉴 | 하는 일 |
|---|---|
| Explore | 모든 유저의 무덤을 볼 수 있다. |
| My Graveyard | 내가 만든 무덤만 모아 본다. (로그인 필요) |
| Bury | 새 무덤을 만든다. (로그인 필요) |
| 로고 (DIGITAL GRAVEYARD) | 처음 화면으로 돌아간다. |

## 사용 방법

**무덤 찾기**
카테고리 버튼(All Graves, Projects, Dreams, Ideas, Goals)을 누르거나, 검색창에 제목이나 키워드를 입력한다. 카드를 누르면 무덤 상세 화면이 열린다.

**무덤 만들기 (Bury)**

| 항목 | 설명 |
|---|---|
| 제목 | 무덤의 이름 |
| 카테고리 | Project(끝내지 못한 프로젝트), Dream(포기한 꿈), Idea(접어 둔 아이디어), Goal(이루지 못한 목표) |
| 설명 | 어떤 꿈이고, 왜 묻게 됐는지 |
| 묘비명 | 비석에 새길 한 줄. 목록 카드에 제목과 함께 보인다. |
| 묻힌 날짜 | 년, 월, 일을 선택한다. |
| 이미지 | 선택 사항. 큰 사진도 자동으로 작게 줄여서 저장된다. |

**추모 메시지 남기기**
무덤 상세 화면 아래에서 메시지를 입력할 수 있다.(300자까지). 내 무덤뿐 아니라 다른 사람의 무덤에도 남길 수 있다.

**수정과 삭제**
내가 만든 무덤을 열면 **무덤 수정**과 **무덤 삭제** 버튼이 있다. 오른쪽 위의 **닫기 ✕**를 누르면 목록으로 돌아간다.

## 알아 두기

- 배경 이미지는 접속한 시점의 날씨(맑음, 비, 그 외)에 따라 바뀐다.
- 무덤과 메시지에는 사용자 이름이 함께 표시된다. 가입할 때 사용자 이름을 비워 두면 이메일 앞부분이 이름으로 쓰인다.
- 무덤을 삭제하면 그 무덤에 남겨진 추모 메시지도 모두 사라지고 되돌릴 수 없다.
- 추모 메시지는 한 번 남기면 지울 수 없다.




## 사용 기술

| 구분 | 내용 |
|---|---|
| 화면 | HTML, CSS, JavaScript (프레임워크 없음) |
| 회원 인증과 데이터 저장 | Supabase (Auth, PostgreSQL) |
| 날씨 | Open-Meteo API (API 키 불필요) |
| 배포 | GitHub Pages |


## 폴더 구조

```
digital-graveyard/
  index.html     Explore, My Graveyard 목록
  create.html    무덤 생성, 수정
  grave.html     무덤 상세, 추모 메시지
  login.html     로그인, 회원가입
  style.css      공통 스타일
  script.js      전체 동작 코드
  setup.sql      Supabase 테이블과 보안 규칙
  images/        bg-sunny.jpg, bg-rainy.jpg, bg-cloudy.jpg
```


## 데이터 구조

- `graves`: id, user_id, author, title, category, description, epitaph, image, burial_date, created_at
- `comments`: id, grave_id, user_id, author, content, created_at
- 회원 정보는 Supabase Auth가 관리한다.
- Row Level Security로 조회는 누구나, 작성은 로그인한 회원만, 수정과 삭제는 작성자 본인만 가능하게 했다.




