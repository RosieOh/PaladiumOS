# PaladiumOS

브라우저에서 동작하는 Windows 스타일 웹 데스크톱 OS 시뮬레이터입니다. Next.js 16(App Router)과 React 19, Tailwind CSS 4로 만들었으며 별도의 백엔드 없이 모든 상태를 브라우저에서 처리합니다.

## 주요 기능

### 데스크톱 환경
- 로그인 화면 (비밀번호는 검증하지 않음), 배경화면 4종, 라이트/다크 테마, 12/24시간제 시계
- 바탕화면 아이콘, 드래그 선택 박스, 우클릭 컨텍스트 메뉴 (새 폴더/새 텍스트 파일/붙여넣기/개인 설정)
- 시작 메뉴, 작업 표시줄(실행 중인 창 표시, 시계 클릭 시 모두 최소화), 알림 토스트
- 창 관리: 드래그 이동, 우하단 리사이즈, 최소화/최대화/닫기, 화면 가장자리 스냅
- 단축키: `Alt+Tab`(창 전환기), `Ctrl/⌘+D`(모두 최소화), `Ctrl/⌘+E`(탐색기), `Ctrl/⌘+W`·`Alt+F4`(창 닫기)

### 내장 앱
| 앱 | 설명 |
|----|------|
| File Explorer | 폴더 이동/뒤로가기, 검색, 정렬(이름/유형), 그리드·리스트 보기, 다중 선택(Ctrl/Shift), 복사·잘라내기·붙여넣기, 이름 변경(`F2`), 삭제(`Delete`, 휴지통 이동) |
| Terminal | `help`, `clear`, `echo`, `date`, `whoami`, `ls`, `pwd`, `calc`, `color` 명령과 방향키 히스토리 (시뮬레이션) |
| Paint | 연필/사각형/원/지우개, 색상·선 굵기, 이미지 저장, 전체 지우기 |
| Calculator | 기본 사칙연산 계산기 |
| Edge (Browser) | iframe 기반 브라우저, 주소창, 뒤로/앞으로/새로고침 |
| Notepad | 텍스트 파일 편집, 파일 시스템에 자동 저장 |
| Settings | 배경화면, 테마, 24시간제 설정 (단일 인스턴스) |
| Photos | 이미지 뷰어 |

> 참고: Edge는 `X-Frame-Options` 등으로 임베딩을 막는 사이트는 표시할 수 없습니다.

## 시작하기

요구 사항: Node.js 20 이상

```bash
npm install     # 의존성 설치 (CI에서는 npm ci)
npm run dev     # 개발 서버 http://localhost:3000
npm run lint    # ESLint
npm run build   # 프로덕션 빌드
npm run start   # 빌드 결과 실행
```

## 프로젝트 구조

```
app/
├── page.tsx            # 데스크톱 셸 (창, 작업 표시줄, 메뉴 조합)
├── layout.tsx          # 루트 레이아웃 / 메타데이터
├── constants.tsx       # 앱 목록, 배경화면, 초기 파일 시스템
├── types.ts            # 공용 타입 (File, Window, Settings ...)
├── utils.ts            # ID 생성, 시간 포맷, localStorage 래퍼
├── hooks/              # useWindowManager, useFileSystem, useClipboard 등
└── components/         # 앱(Explorer, Terminal, Paint ...)과 UI 컴포넌트
```

## 데이터 저장 (localStorage)

서버나 DB는 없고 브라우저 `localStorage`에 저장됩니다.

| 키 | 내용 |
|----|------|
| `os_files_v2` | 가상 파일 시스템 (폴더/파일/이미지/웹 링크) |
| `os_settings_v2` | 배경화면, 테마, 시간 형식, 사용자 이름 |

- 브라우저 데이터를 지우면 초기 상태로 돌아갑니다.
- localStorage를 사용할 수 없거나 값이 손상된 경우 오류를 로깅하고 기본값으로 동작합니다.
- 열려 있는 창의 위치/크기는 저장하지 않습니다.

## 문서

- [IMPROVEMENTS.md](./IMPROVEMENTS.md): 코드 품질 개선 현황
- [FEATURE_ROADMAP.md](./FEATURE_ROADMAP.md): 기능 로드맵

## 라이선스

[MIT](./LICENSE)
