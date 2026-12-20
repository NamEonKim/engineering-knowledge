# Linux·Unix·Windows 터미널 실무 명령어

[English](01-command-reference.md) · [Shell/배치](02-shell-batch.ko.md) · [Vim](03-vim.ko.md)

## 시작하기

쉘은 명령 해석기이고, 터미널은 입출력 인터페이스다. Unix 계열의 POSIX sh, Bash, zsh와 Windows CMD/PowerShell은 서로 문법과 파이프의 데이터 모델이 다르다. Linux는 배포판과 GNU/BusyBox 도구 차이, macOS/BSD/상용 Unix(AIX/Solaris 등)는 옵션 차이가 있다. Windows PowerShell 5.1(.NET Framework)과 PowerShell 7(pwsh, cross-platform) 차이, 관리자 권한, execution policy, 인코딩(CRLF/UTF-8)을 확인한다. 실제 운영 사용 전 대상 OS에서 man/Get-Help를 조회한다.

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
## 로그·프로세스·파일 진단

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

journalctl은 systemd 기반 Linux 전용이다. macOS는 Console/log show와 launchctl, 기타 Unix는 syslog, 서비스 매니저를 확인한다. tail -F는 GNU/BSD에서 rotation 추적 시 유용하며 지원 버전 확인. grep exit 1은 매치 없음(실행 오류와 다름). awk 필드 분리, sed는 stream 편집, sort/uniq, cut, tr, tee, xargs를 조합한다. 파일명 공백/개행은 GNU/BSD find -print0 및 xargs -0(지원 확인), POSIX는 find -exec ... {} + 방식. GNU/BSD sed -i·date·stat 옵션이 다르므로 원본 변경 전에 별도 출력 확인.

```powershell
Get-Content -LiteralPath .\app.log -Tail 100 -Wait
Select-String -LiteralPath .\app.log -Pattern 'ERROR|WARN'
Get-WinEvent -FilterHashtable @{LogName='System';StartTime=(Get-Date).AddMinutes(-10)} |
  Select-Object -First 20 TimeCreated,Id,LevelDisplayName,Message
Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
```

PowerShell pipeline은 객체를 전달하며 Format-Table은 출력용이다. CMD는 텍스트 파이프다. Windows event log는 권한·채널을 확인하고 PowerShell Get-WinEvent를 이용한다. 로그 출력에 credential/PII가 들어가지 않도록 redaction, UTC 범위와 correlation ID 사용.

## 운영 안전 및 장애

Permission denied는 owner/ACL/실행 권한/파일 시스템 read-only 검토; sudo/chmod 777을 일괄 적용하지 않는다. 디스크 full은 df/du, 열린 삭제 파일(권한 있는 Linux lsof)과 보존 정책을 확인; 로그 무단 삭제 금지. DNS/TLS 장애는 resolver, 인증서 및 경로 확인; 검증 비활성화 금지. 포트 충돌은 PID/서비스 소유권 확인 후 승인 변경. kill -9/Stop-Process -Force를 첫 조치로 사용하지 말고 정상 종료와 데이터 일관성을 검토한다. 로컬 샌드박스 실습과 운영 조치를 구분한다.

Official references / 공식 참고: [POSIX Shell](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html), [GNU coreutils](https://www.gnu.org/software/coreutils/manual/), [PowerShell](https://learn.microsoft.com/en-us/powershell/), [Windows commands](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands).
