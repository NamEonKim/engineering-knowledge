# Vim 편집기: 입력·수정·저장·검색·단축키

[English](03-vim.md) · [터미널 명령어](01-command-reference.ko.md)

Vim은 modal editor다. Normal은 이동/편집 명령, Insert는 문자열 입력, Visual은 범위 선택, Command-line은 저장·종료·치환 등 Ex 명령이다. 먼저 `vimtutor`가 설치되어 있으면 실행한다. 최소 vi/BusyBox 및 Neovim은 옵션 차이가 있다. 이 가이드는 일반 Vim 참조이며 이번 작업에서 Vim 실행 테스트는 하지 않았다.

| Mode/task / 모드·작업 | Keys / 키 |
|---|---|
| Open file / 열기 | `vim file.txt` |
| Normal / 명령 | Esc |
| Insert before/after / 입력 | i / a |
| Insert start/end / 행 처음·끝 | I / A |
| New line below/above / 새 줄 | o / O |
| Replace char/replace mode / 치환 | r / R |
| Visual char/line/block / 선택 | v / V / Ctrl-v |
| Save / 저장 | :w Enter |
| Save as / 다른 이름 | :w new.txt |
| Quit / 종료 | :q |
| Save & quit / 저장 종료 | :wq or ZZ |
| Quit discard (destructive) / 저장 없이 종료 | :q! |
| Move / 이동 | h j k l |
| Word / 단어 | w b e |
| Line start/end / 행 | 0 ^ $ |
| First/last / 처음·끝 | gg G |
| Go line / 특정 행 | :42 |
| Page / 페이지 | Ctrl-f Ctrl-b |
| Half page / 반 페이지 | Ctrl-d Ctrl-u |
| Search forward/back / 검색 | /pattern Enter, ?pattern Enter |
| Next/previous / 다음·이전 | n N |
| Match brace / 괄호 | % |
| Delete char/word/line / 삭제 | x dw dd |
| Yank/copy / 복사 | yy yw, visual y |
| Paste / 붙여넣기 | p P |
| Undo/redo / 실행 취소·재실행 | u Ctrl-r |
| Repeat last action / 반복 | . |
| Change word/line / 변경 | cw cc |
| Indent / 들여쓰기 | >> or << (Normal mode) |
| Replace first per line / 치환 | :s/old/new/ |
| Replace all in file, confirm / 전체 확인 | :%s/old/new/gc |
| Line numbers / 줄 번호 | :set number |
| Clear search highlight / 검색 강조 제거 | :nohlsearch |
| Open another / 파일 전환 | :e other.txt |
| List buffers / 버퍼 | :ls, :b N |
| Horizontal/vertical split / 분할 | :split, :vsplit |
| Switch pane / 창 이동 | Ctrl-w w |
| Tab / 탭 | :tabnew, gt, gT |
| Enable syntax / 문법 강조 | :syntax on |
| Help / 도움말 | :help, :help normal-index |

## 첫 실습

1. `vim sample.txt` → i → 두 줄 작성 → Esc.
2. `gg`로 첫 줄, `yy` 복사, `p` 붙여넣기, `u` 취소.
3. `/문자열` 검색, `n` 다음, `:set number`.
4. `:%s/old/new/gc`에서 각 치환 확인 후 `:wq`.
5. 다시 열어 저장 확인. :q!는 변경을 버리므로 확인 후 사용.

## 운영 장애

E45 readonly, E212 write 오류는 경로·파일 권한·read-only mount·디스크·소유자 확인, 권한 우회 금지. E325 swap 경고는 다른 편집 프로세스와 복구 가능 변경을 확인하고 섣불리 swap 삭제하지 않는다. :recover는 복사본에서 검증하고 원본과 diff한다. CRLF는 :set fileformat? 확인, 필요시 승인 후 :set fileformat=unix; 인코딩은 :set fileencoding? 확인. 운영 config는 임시 파일·버전 관리·검증 명령·승인·rollback 절차로 편집한다. vim에서 secret를 편집 시 swap/backup/history에 남을 수 있으므로 조직의 secret manager를 사용한다.

[Vim quick reference](https://vimhelp.org/quickref.txt.html) · [Vim user manual](https://vimhelp.org/usr_toc.txt.html).
