# Vim editor: editing, saving, search and shortcuts

[Korean](03-vim.ko.md) · [Terminal commands](01-command-reference.md)

Vim is modal: Normal navigation/editing, Insert text, Visual selection, Command-line Ex commands. Start with `vimtutor` if installed. Minimal vi/BusyBox and Neovim differ. General Vim reference, not execution-tested here.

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

## First exercise

1. `vim sample.txt` → i → type two lines → Esc.
2. `gg` first line, `yy` copy, `p` paste, `u` undo.
3. `/pattern` search, `n` next, `:set number`.
4. `:%s/old/new/gc` confirm each match, then `:wq`.
5. Reopen and verify; :q! discards edits, use only knowingly.

## Operational issues

E45 readonly/E212 write errors: check path, permissions, readonly mount, disk and owner; don't bypass rights. E325 swap alert: check parallel editors and recoverable edits, never delete swap blindly. Use :recover on copy and compare diff. Check :set fileformat? for CRLF, use :set fileformat=unix only on approved conversion; :set fileencoding? for encoding. Edit production config with temporary file, version control, validation, approval and rollback. Use secret management; swap/backup/history may retain sensitive edits.

[Vim quick reference](https://vimhelp.org/quickref.txt.html) · [Vim user manual](https://vimhelp.org/usr_toc.txt.html).
