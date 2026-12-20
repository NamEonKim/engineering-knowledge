# Linux, Unix and Windows terminal command reference

[Korean](01-command-reference.ko.md) · [Shell/batch](02-shell-batch.md) · [Vim](03-vim.md)

## Start here

A shell interprets commands; a terminal provides I/O. POSIX sh, Bash and zsh differ from Windows CMD and PowerShell, notably in pipelines. Linux GNU/BusyBox and macOS/BSD/commercial Unix (AIX/Solaris) differ in options. Check Windows PowerShell 5.1 (.NET Framework) versus PowerShell 7 (pwsh, cross-platform), privileges, execution policy and CRLF/UTF-8. Consult target man/Get-Help before production use.

## Command cross-reference / 명령어 비교

| Task / 작업 | Linux / Unix shell | PowerShell | Windows CMD |
|---|---|---|---|
| Current directory / 현재 위치 | `pwd` | `Get-Location` | `cd` |
| List / 목록 | `ls -lah` | `Get-ChildItem -Force` | `dir /a` |
| Change / 이동 | `cd "path"` | `Set-Location -LiteralPath 'path'` | `cd /d "path"` |
| Create directory / 폴더 | `mkdir -p demo` | `New-Item -ItemType Directory -Path demo` | `mkdir demo` |
| Read / 읽기 | `cat file.txt`, `less file.txt` | `Get-Content -LiteralPath file.txt` | `type file.txt`, `more file.txt` |
| Write/overwrite / 덮어쓰기 | `printf '%s\n' hello > file.txt` | `Set-Content -LiteralPath file.txt -Value hello -Encoding utf8` | `echo hello>file.txt` |
| Append / 추가 | `printf '%s\n' world >> file.txt` | `Add-Content -LiteralPath file.txt -Value world` | `echo world>>file.txt` |
| Copy / 복사 | `cp -i source destination` | `Copy-Item -LiteralPath source -Destination destination -WhatIf` | `copy /-y source destination` |
| Move / 이동 | `mv -i source destination` | `Move-Item -LiteralPath source -Destination destination -WhatIf` | `move /-y source destination` |
| Delete / 삭제 (preview/confirm) | `rm -i file` | `Remove-Item -LiteralPath file -WhatIf` | `del /p file` |
| Search files / 파일 검색 | `find . -type f -name '*.log'` | `Get-ChildItem -Recurse -File -Filter *.log` | `dir /s /b *.log` |
| Search text / 내용 검색 | `grep -n 'ERROR' app.log` | `Select-String -Path app.log -Pattern ERROR` | `findstr /n ERROR app.log` |
| Last lines / 끝 로그 | `tail -n 100 app.log` | `Get-Content app.log -Tail 100` | `more app.log` (no tail equivalent) |
| Live log / 실시간 | `tail -f app.log` | `Get-Content app.log -Tail 100 -Wait` | use PowerShell from CMD |
| Count / 개수 | `wc -l file` | `(Get-Content file).Count` | `find /v /c "" file` |
| Sort / 정렬 | `sort file` | `Get-Content file \| Sort-Object` | `sort file` |
| Environment / 환경 | `env`, `export MODE=dev` | `Get-ChildItem Env:`, `$env:MODE='dev'` | `set`, `set "MODE=dev"` |
| Exit status / 종료 상태 | `echo $?` | `$LASTEXITCODE` (native), `$?` (success) | `echo %ERRORLEVEL%` |
| Processes / 프로세스 | `ps -ef`, `top` | `Get-Process` | `tasklist` |
| Disk / 저장공간 | `df -h`, `du -sh path` | `Get-PSDrive -PSProvider FileSystem` | `dir` (free bytes) |
| Network / 네트워크 | `ip addr` (Linux), `ifconfig` (legacy/BSD) | `Get-NetIPConfiguration` (Windows) | `ipconfig /all` |
| Routes / 경로 | `ip route` (Linux), `netstat -rn` (Unix) | `Get-NetRoute` | `route print` |
| DNS / 이름 조회 | `dig HOST`, `nslookup HOST` | `Resolve-DnsName HOST` (Windows) | `nslookup HOST` |
| Socket / 포트 | `ss -lntp` (Linux), `lsof -nP -iTCP -sTCP:LISTEN` | `Get-NetTCPConnection -State Listen` | `netstat -ano` |
| HTTP / 요청 | `curl -I https://HOST` | `Invoke-WebRequest -Method Head -Uri https://HOST` | `curl.exe -I https://HOST` (if installed) |
| Services / 서비스 | `systemctl status UNIT` (systemd Linux) | `Get-Service` (Windows) | `sc query` |
| Permissions / 권한 | `ls -l`, `id`, `chmod u+x file` | `Get-Acl file` | `icacls file` |
| Identity / 사용자 | `whoami`, `id` | `whoami.exe` (Windows) | `whoami` |
| Hash / 무결성 | `sha256sum file` (GNU), `shasum -a 256 file` (macOS) | `Get-FileHash file -Algorithm SHA256` | `certutil -hashfile file SHA256` |
| Help / 도움말 | `man command`, `command --help` (GNU) | `Get-Help Get-Content -Full` | `help`, `dir /?` |

PowerShell examples use a local/demo directory. -WhatIf previews without applying. CMD quoting varies by command; no unconditional delete example. The listed commands can be unavailable on minimal systems or restricted by permissions; verify installed tools first.
## Logs, processes and file diagnosis

```bash
# GNU/Linux examples; scope to approved logs
tail -n 100 app.log
grep -nE 'ERROR|WARN' app.log
awk '{print $1,$2}' app.log
sed -n '1,20p' app.log
find . -type f -name '*.log' -print
journalctl -u UNIT --since '10 minutes ago' --no-pager
systemctl status UNIT
ps -ef
df -h
```

journalctl requires systemd Linux. macOS uses Console/log show and launchctl; other Unix systems use syslog and their service manager. tail -F tracks rotation on supported GNU/BSD versions. grep exit 1 means no match, not an execution error. Compose awk fields, sed stream edits, sort/uniq, cut, tr, tee and xargs. For spaces/newlines in paths use supported GNU/BSD find -print0/xargs -0 or POSIX find -exec ... {} +. GNU/BSD sed -i, date and stat options vary; review separate output before edits.

```powershell
Get-Content -LiteralPath .\app.log -Tail 100 -Wait
Select-String -LiteralPath .\app.log -Pattern 'ERROR|WARN'
Get-WinEvent -FilterHashtable @{LogName='System';StartTime=(Get-Date).AddMinutes(-10)} |
  Select-Object -First 20 TimeCreated,Id,LevelDisplayName,Message
Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
```

PowerShell pipes objects; Format-Table is display-only. CMD uses text streams. Windows Event Log requires channel and permissions; use Get-WinEvent. Redact credentials/PII, use UTC windows and correlation ID.

## Operational safety and failure response

Permission denied: inspect owner/ACL/executable/read-only filesystem; no blanket sudo/chmod 777. Full disk: df/du, open deleted files (authorized Linux lsof) and retention; don't blindly delete logs. DNS/TLS: inspect resolver, chain and routes, never disable verification. Port collision: verify PID and service ownership before changing. Avoid kill -9/Stop-Process -Force as the first action; consider graceful shutdown and integrity. Separate sandbox lab from production actions.

Official references / 공식 참고: [POSIX Shell](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html), [GNU coreutils](https://www.gnu.org/software/coreutils/manual/), [PowerShell](https://learn.microsoft.com/en-us/powershell/), [Windows commands](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands).
