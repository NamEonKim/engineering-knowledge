# Shell Script·PowerShell·CMD 배치 프로그램 개발

[English](02-shell-batch.md) · [명령어 사전](01-command-reference.ko.md) · [Vim](03-vim.ko.md)

## 단계별 실무

VS Code 또는 Vim에서 .sh/.ps1/.cmd 파일을 작성하고 OS에 맞게 LF/CRLF와 인코딩을 확인한다. Bash는 `bash script.sh argument` 또는 `chmod u+x script.sh && ./script.sh argument` (shebang 사용). POSIX sh는 Bash 전용 배열, [[ ]], pipefail을 사용하지 않는다. set -e는 모든 문맥의 오류를 잡지 못하므로 명시적으로 검사하고 pipefail은 Bash에서만 사용한다. quote를 빼면 word splitting/glob이 실행될 수 있다. 외부 입력을 eval에 전달하지 않는다. 로그·작업 데이터는 stdout, 진단은 stderr, 실패는 nonzero exit로 반환한다.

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

## 스케줄·병렬 실행·로그·장애

cron 예시(절대 경로, 승인 환경): `0 2 * * * /bin/bash /approved/job.sh /approved/in.log /approved/out.txt >> /approved/job.log 2>&1`. cron은 환경/PATH/CWD/시간대가 대화형 shell과 다르다. systemd timer는 unit·timer·journal, Windows Task Scheduler는 실행 identity·Start in·exit code·history를 확인한다. 배치는 데이터 입력 계약, 중복 실행 방지(공유 lock는 환경에 맞게 설계), idempotency·checkpoint, timeout, 원자적 output replacement(동일 filesystem), rollback, 최소 권한, 로그 rotation, 알림, 재실행 검수 필요. SIGKILL/호스트 crash 시 trap이 실행되지 않으므로 stale lock 및 임시 파일 복구 절차를 책임자 승인 하에 설계한다.

## 실제 실습

```bash
python -m unittest discover -s hands-on-labs -p 'test_shell_batch.py' -v
bash -n hands-on-labs/shell/log-summary.sh
```

[배치 프로그램](../hands-on-labs/shell/log-summary.sh)은 임시 로그를 읽고 ERROR/WARN/INFO·서비스별 집계를 atomic replace로 저장한다. 테스트는 공백 포함 경로·재실행·잘못된 입력에서 기존 파일 유지·경합 lock 거부까지 검사한다. regex는 타임스탬프 형식만 검사하며 달력 유효성 검증은 운영 입력 계약에서 추가한다. 로컬 GNU/Bash에서 검증; PowerShell, CMD, 모든 Unix 명령은 참조 예시로 직접 실행하지 않았다. 신뢰할 수 없는 공유 디렉터리나 운영 로그에 스크립트를 그대로 적용하지 않는다.

Official / 공식 참고: [Bash](https://www.gnu.org/software/bash/manual/), [PowerShell pipelines](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines), [CMD setlocal](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/setlocal).
