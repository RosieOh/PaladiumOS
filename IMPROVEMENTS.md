# 프로젝트 개선 현황 리포트

초기 분석에서 제기된 항목을 현재 코드 기준으로 다시 점검한 결과입니다. (`npm run lint`: 에러 0, 경고 5 / `npm run build` 통과)

## ✅ 완료된 항목

| 항목 | 해결 내용 |
|------|-----------|
| 중복 `constants.ts` | 삭제, `constants.tsx`만 사용 |
| localStorage 에러 처리 | `utils.ts`의 `getLocalStorage`/`setLocalStorage`가 try/catch로 감싸 기본값으로 폴백 |
| `Window.data`의 `any` | `WindowData` 인터페이스로 타입 지정 (`Taskbar`의 `onAppClick`도 `WindowData`로 정리) |
| `page.tsx` 비대화 | 444줄 → 약 290줄. `useSettings`, `useClock`, `useNotifications`, `useSelectionBox`, `useGlobalShortcuts`, `useDesktopContextMenu` 훅과 `WindowContent`, `AltTabSwitcher` 컴포넌트로 분리 |
| `Explorer.tsx` 비대화 | 554줄 → 약 290줄. `components/explorer/`(Sidebar, Toolbar, SelectionBar, FileItem, FileTable, FileIcon)와 `useSortedFiles` 훅으로 분리 |
| WindowFrame 위치 동기화 | 내부 position/size 상태를 제거하고 `window` prop(window manager 상태)을 단일 소스로 사용 |
| 커스텀 훅 분리 | `useWindowManager`, `useFileSystem`, `useClipboard` 외 위 훅들 |
| 성능 | `useCallback`/`useMemo`/`React.memo` 적용 |
| `substr` 사용 | `generateId`에서 `slice`로 교체 |
| `createNewFile` 타입 | `'folder' \| 'file'` 리터럴 타입 |
| 기능 완성도 | F2 이름 변경(초기값 포함), Explorer 삭제(`Delete`, 휴지통), 윈도우 리사이즈, Properties 모달(`FileProperties`), Browser 뒤로/앞으로, 로딩 스피너 |
| Notepad `initialContent` 반영 | 변경 시(편집 중이 아니면) content 갱신 |
| 렌더 중 부수효과 | `useFileSystem`의 localStorage 저장을 상태 업데이터 밖 `useEffect`로 이동, `useWindowManager`의 z-index 카운터를 `useRef`로 변경 |
| React 19 린트 에러 | Calculator(선언 전 사용), Notepad/Notification(effect 내 setState), `useWindowManager`(선언 전 사용) 수정 |
| Browser 보안 | iframe `sandbox`에서 `allow-same-origin` 제거 (`allow-scripts`와 동시 사용 시 샌드박스 무력화), 임베딩 불가 안내 및 "새 탭에서 열기" 링크 추가 |
| CI | GitHub Actions에서 `npm ci` / `lint` / `build` 실행 |

## 🔲 남은 개선 사항

1. **테마 미적용**: `settings.theme` 값과 `handleThemeToggle`이 있으나 Settings UI에 연결되지 않았고 스타일에도 반영되지 않음
2. **정렬 옵션 `date`/`size`**: 파일에 날짜/크기 메타데이터가 없어 이름 정렬로 대체 중
3. **잘라내기+붙여넣기**: 원본을 이동하지 않고 복사 후 원본을 휴지통으로 보냄 (`page.tsx`의 `handlePaste`)
4. **Terminal `calc`**: `Function`으로 식을 평가함 → 안전한 파서로 교체 필요 (현재는 사용자 본인 브라우저 내 실행)
5. **ESLint 경고 5건**: 미사용 변수/props (`Explorer`의 `clipboardFiles`, `SettingsApp`의 `handleThemeToggle`, `StartMenu`의 `apps`, `Taskbar`의 `onSettingsClick`, `Terminal`의 `e`), `PhotoViewer`의 `<img>`
6. **접근성(A11y)**: 일부 `aria-label`은 있으나 포커스 관리, 키보드 내비게이션, 창 전환 시 포커스 이동은 부족
7. **하드코딩된 값**: 창 기본 크기, 작업 표시줄 높이(48px), z-index 등 상수화 필요
8. **테스트 부재**: 단위/통합 테스트 없음
9. **Notepad 비저장 표시 / 창 위치 저장**: 닫았다 열면 위치 초기화

## 다음 단계 제안

1. 테마 적용 및 Settings 연결 (1~2시간)
2. 파일 메타데이터(생성/수정일, 크기) 추가 후 정렬 구현
3. 이동(cut) 의미 수정 및 단위 테스트 도입
4. ESLint 경고 정리
