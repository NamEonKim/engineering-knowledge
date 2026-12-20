# Shell scripts, PowerShell and CMD batch development

[Korean](02-shell-batch.ko.md) · [Commands](01-command-reference.md) · [Vim](03-vim.md)

## Workflow

Write .sh/.ps1/.cmd in VS Code or Vim, verify LF/CRLF and encoding. Use `bash script.sh argument` or `chmod u+x script.sh && ./script.sh argument` with shebang. POSIX sh lacks Bash arrays, [[ ]] and pipefail. set -e has contextual exceptions; explicitly check status; pipefail is Bash-specific here. Unquoted expansion causes word splitting/globbing. Never eval external input. Write data to stdout, diagnostics to stderr and failures to nonzero exit.

## Bash / POSIX sh

```bash
#!/usr/bin/env bash
set -euo pipefail
name=${1:-world}
printf 'hello %s\n' "$name"
for file in "$@"; do
  if [[ -f "$file" ]]; then printf '%s\n' "$file"; fi
done
while IFS= read -r line || [[ -n "$line" ]]; do
  printf '%s\n' "$line"
done < input.txt
```

```sh
#!/bin/sh
# POSIX variant; no [[ ]], arrays or pipefail
set -eu
if [ "$#" -ne 1 ]; then printf '%s\n' 'usage: script FILE' >&2; exit 64; fi
while IFS= read -r line || [ -n "$line" ]; do
  printf '%s\n' "$line"
done < "$1"
```

| Syntax / 문법 | Meaning / 의미 |
|---|---|
| `$0 $1 "$@" $#` | script, first arg, all separate args, count / 스크립트·인자·개수 |
| `${v:-default}` | default if unset or empty / 기본값 |
| `$(command)` | command substitution / 명령 결과 |
| `$((n+1))` | integer arithmetic / 정수 계산 |
| `if ...; then ...; fi` | condition / 조건 |
| `for ...; do ...; done`, `while` | loop / 반복 |
| `case ... in ... esac` | branch / 분기 |
| `function_name() { ...; }` | function / 함수 |
| `>`, `>>`, `2>`, `2>&1`, `<` | overwrite, append, stderr, merge, stdin |
| `cmd1 && cmd2`, `cmd1 || cmd2` | success/failure branch / 성공·실패 |
| `command1 \| command2` | text pipeline / 텍스트 파이프 |
| `trap ... EXIT` (Bash) | cleanup / 종료 정리 |

## PowerShell (.ps1)

```powershell
param([Parameter(Mandatory)][string]$InputPath,
      [Parameter(Mandatory)][string]$OutputPath)
$ErrorActionPreference = 'Stop'
try {
    if ((Resolve-Path -LiteralPath $InputPath).Path -eq [IO.Path]::GetFullPath($OutputPath)) {
        throw 'Input and output must differ'
    }
    $result = Get-Content -LiteralPath $InputPath |
        Where-Object { $_ -match 'ERROR' }
    # Local lab only: Set-Content replaces output; production needs temp+atomic replace
    Set-Content -LiteralPath $OutputPath -Value @($result) -Encoding utf8
    exit 0
} catch {
    Write-Error -ErrorAction Continue $_
    exit 1
}
```

`pwsh -NoProfile -File .\\collect.ps1 -InputPath .\\app.log -OutputPath .\\errors.txt` (PowerShell 7); `powershell.exe -NoProfile -File ...` (Windows PowerShell). Respect existing execution policy/signing; do not disable policy to run downloads. `$ErrorActionPreference='Stop'` does not universally convert native nonzero exit codes to exceptions: check `$LASTEXITCODE` immediately. Encoding utf8 differs in Windows PowerShell 5.1 (BOM) and modern PowerShell. Native process output and CSV/JSON use explicit encoding.

## CMD (.bat / .cmd)

```bat
@echo off
setlocal EnableExtensions DisableDelayedExpansion
if "%~2"=="" (
  echo Usage: collect.cmd INPUT OUTPUT 1>&2
  exit /b 64
)
if /I "%~f1"=="%~f2" exit /b 64
if not exist "%~1" exit /b 66
rem Local demonstration: output overwritten, FINDSTR code 1 means no match.
findstr /n /c:"ERROR" "%~1" > "%~2"
if errorlevel 2 exit /b 1
exit /b 0
```

`collect.cmd "app log.txt" "errors.txt"`; `%~1` strips argument quotes, `%~f1` expands full path. `if errorlevel N` matches >=N, test higher first. `for %%F in (*.log) do ...` inside batch, single %F interactively. Delayed expansion changes handling of ! and percent expansion inside blocks; prefer PowerShell for object processing and structured errors.

## Scheduling, concurrency, logs and failure handling

Cron example (absolute paths, approved environment): `0 2 * * * /bin/bash /approved/job.sh /approved/in.log /approved/out.txt >> /approved/job.log 2>&1`. Cron environment/PATH/CWD/timezone differ from interactive shells. For systemd timers inspect unit/timer/journal; Windows Task Scheduler identity, Start in, exit code and history. Specify input contract, duplicate-run prevention (lock design appropriate for the filesystem), idempotency/checkpoint, timeout, atomic output replace on same filesystem, rollback, least privilege, log rotation, alerting and replay acceptance. Traps do not run on SIGKILL/host crash: design approved stale-lock/temp recovery.

## Runnable lab

```bash
python -m unittest discover -s hands-on-labs -p 'test_shell_batch.py' -v
bash -n hands-on-labs/shell/log-summary.sh
```

[Batch script](../hands-on-labs/shell/log-summary.sh) reads disposable logs, aggregates ERROR/WARN/INFO by service and atomically replaces output. Tests cover spaces in paths, replay, preserving old output on malformed input, and rejecting competing lock. Regex validates timestamp shape, not full calendar validity. Actual local GNU/Bash; PowerShell, CMD and every Unix command are unexecuted references. Do not apply blindly to untrusted shared directories or production logs.

Official / 공식 참고: [Bash](https://www.gnu.org/software/bash/manual/), [PowerShell pipelines](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines), [CMD setlocal](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/setlocal).
