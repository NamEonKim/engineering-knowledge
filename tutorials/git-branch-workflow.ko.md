# Git 브랜치 워크플로 가이드

이 가이드는 저장소 복제, 로컬 브랜치 설정, 안전한 작업, 리뷰 준비를 설명합니다. 모든 `<placeholder>`를 실제 값으로 바꾸고 꺾쇠괄호는 입력하지 마세요. 예를 들어 `<branch-name>`을 `feature/login`으로 바꿉니다. 예시는 원격 이름 `origin`, 기준 브랜치 `main`을 사용하므로 다르면 저장소의 실제 이름을 사용하세요.

## 1. 저장소 복제

회사나 저장소 호스팅 페이지에서 저장소 URL을 확인합니다. 조직의 접근 설정에 따라 HTTPS 또는 SSH를 선택합니다.

```bash
git clone https://github.com/<organization>/<repository>.git
```

```bash
git clone git@github.com:<organization>/<repository>.git
```

`<organization>`과 `<repository>`를 소유자/조직명과 저장소명으로 바꿉니다. HTTPS는 로그인이나 자격 증명 관리자가 필요할 수 있고 SSH는 호스트에 등록된 SSH 키가 필요합니다. 조직이 다른 호스트명/URL 형식을 사용할 수 있습니다.

복제로 생성된 디렉터리로 이동하고 원격과 작업 트리 상태를 확인합니다.

```bash
cd <repository>
git remote -v
git status --short --branch
```

다른 로컬 디렉터리 이름을 원하면 `git clone <url> <directory-name>` 마지막 인자로 전달하고 그 디렉터리로 `cd`합니다. `git remote -v`에서 `origin` 아래 복제 URL을 확인합니다. 원격 이름이 다르면 아래 명령의 `origin` 대신 실제 이름을 사용합니다.

## 2. 브랜치 설정

### 회사에서 원격 브랜치를 이미 만든 경우

최신 원격 브랜치 정보를 가져온 뒤 제공된 원격 추적 브랜치를 추적하는 로컬 브랜치를 만듭니다.

```bash
git fetch --prune origin
git switch --track origin/<branch-name>
```

`git switch --track`은 로컬 브랜치를 만들고 원격 추적 브랜치와 연결합니다. 같은 이름의 로컬 브랜치가 이미 있으면 다시 만들지 말고 전환한 뒤 추적 관계를 확인합니다.

```bash
git switch <branch-name>
git branch -vv
```

`git branch -vv` 항목에 `[origin/<branch-name>]`가 표시되면 업스트림이 설정된 것입니다. 업스트림이 없다면 명시적으로 설정합니다.

```bash
git branch --set-upstream-to=origin/<branch-name> <branch-name>
```

### 새 브랜치를 만드는 경우

팀에 기준 브랜치와 이름 규칙을 먼저 확인합니다. 커밋되지 않은 변경이 손실되지 않는지 확인하고 원격 상태를 가져옵니다. 로컬 기준 브랜치를 fast-forward만 허용해 갱신하고 작업 브랜치를 만듭니다.

```bash
git status --short
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c feature/<short-task-name>
git push -u origin feature/<short-task-name>
```

팀이 다른 기준 브랜치를 쓰면 `main`을 바꾸고 `<short-task-name>`을 `feature/login`처럼 간결한 설명으로 교체합니다. `git pull --ff-only`는 병합 커밋 없이 가능한 경우에만 로컬 기준 브랜치를 전진시키며 이력이 갈라졌으면 중단합니다. 미커밋 작업은 먼저 커밋하거나 `git stash push -m "<work description>"`처럼 보관 후 `git stash pop`으로 복원합니다. 무엇이 삭제될지 확인하지 않고 reset, clean, 강제 브랜치 전환을 하지 마세요.

`git push -u`는 새 브랜치를 게시하고 업스트림을 설정합니다. 이후 `git push`와 `git pull`은 보통 설정된 업스트림을 자동 사용합니다.

## 3. 브랜치 전환과 상태 확인

```bash
git branch --show-current
git status --short --branch
git branch -vv
git fetch origin
git status -sb
git log --oneline --decorate --graph -10
```

`git status`는 현재 브랜치와 추적/수정/미추적 파일을 보여줍니다. `git fetch` 후 `git status -sb`의 `ahead`/`behind`는 로컬 브랜치와 설정된 원격 추적 브랜치를 비교합니다. 마지막 fetch 이후 원격이 갱신된 경우 이 비교가 최신이 아닐 수 있습니다. Fetch는 원격 추적 정보를 갱신하지만 현재 브랜치에 병합하거나 작업 파일을 갱신하지는 않습니다.

브랜치 전환 전 현재 변경을 커밋하거나 stash 등으로 보존합니다. Git은 변경 사항과 대상 브랜치 간 충돌 여부에 따라 변경을 유지하며 전환을 허용할 수 있지만, 전환을 작업 보존 방법으로 믿지 마세요.

```bash
git switch <branch-name>
```

## 4. 변경 검토, 커밋, 푸시

변경을 확인하고 포함할 파일만 stage합니다.

```bash
git status
git diff
git diff --check
git add <file-path>
git diff --cached
git commit -m "<short change summary>"
git status --short --branch
```

검토한 모든 변경을 의도적으로 포함할 때만 `git add -A`를 사용합니다. 커밋 전 토큰, 비밀번호, 개인 설정 같은 비밀이 stage되지 않았는지 확인합니다.

```bash
git push -u origin <branch-name>  # 첫 푸시 또는 업스트림 미설정 시
git push                          # 업스트림 설정 후
```

`main`, `develop`처럼 보호되거나 공유되는 기준 브랜치에 직접 푸시하지 않습니다. 작업 브랜치를 푸시하고 팀 PR(풀 리퀘스트)/MR(머지 리퀘스트) 검토 절차를 사용합니다. `git push --force`는 원격 커밋을 덮어쓸 수 있으므로 공유 브랜치에서 사용하지 않습니다. 개인 브랜치에서도 먼저 팀 정책을 확인합니다. 이력을 다시 쓰는 것이 필요하고 허용된 경우 일반 `--force`보다 `--force-with-lease`를 우선합니다.

## 5. 기준 브랜치에서 갱신하고 병합

작업 브랜치에 최신 기준 브랜치를 가져오려면 먼저 fetch한 다음 작업 브랜치로 전환합니다.

```bash
git fetch origin
git switch <branch-name>
```

팀이 작업 브랜치 갱신에 병합 커밋을 사용한다면:

```bash
git merge origin/main
```

팀이 rebase를 허용하고 다른 사람이 해당 브랜치에 의존하지 않는 경우 커밋을 기준 브랜치 위로 다시 적용할 수 있습니다.

```bash
git rebase origin/main
```

충돌이 발생하면 영향을 받은 파일을 해결하고 확인합니다. 병합에서는 해결 파일을 `git add <file-path>`로 stage하고 `git commit`으로 병합을 완료합니다. Rebase에서는 해결 파일을 stage한 뒤 `git rebase --continue`를 실행합니다. 작업 전 상태로 돌아가려면 각각 `git merge --abort` 또는 `git rebase --abort`를 사용하되 중단 전에 작업 트리 상태를 확인합니다.

리뷰와 필요한 검사가 끝난 뒤 팀이 승인한 PR/MR 절차로 병합합니다. 브랜치 보호나 필수 리뷰를 우회하기 위해 로컬 병합을 사용하지 않습니다. 병합 권한, 승인, 병합 방식은 저장소 설정과 팀 정책에 따라 다릅니다.

## 6. 변경 롤백/취소

작업이 미커밋, 로컬 커밋, 게시된 상태 중 어디에 있는지에 따라 올바른 롤백 방법이 다릅니다. 실행 전에 `git status`와 `git log --oneline --decorate -5`로 현재 브랜치와 대상 커밋을 확인합니다. 보존할 작업은 커밋하거나 stash합니다.

### 미커밋 변경

파일 수정은 유지하고 stage만 해제합니다.

```bash
git restore --staged <file-path>
```

파일의 미커밋 수정을 버립니다.

```bash
git restore <file-path>
```

두 번째 명령은 파일의 미커밋 변경을 버려 되돌리기 어려울 수 있습니다. `git restore`는 미추적 파일을 제거하지 않습니다. `git clean`은 미추적 파일을 삭제할 수 있으므로 먼저 `git clean -n`으로 대상을 미리 확인하고 안전하다고 확인된 경우가 아니면 진행하지 않습니다.

### 아직 게시하지 않은 마지막 커밋

커밋은 제거하되 변경을 stage 상태로 보존합니다.

```bash
git reset --soft HEAD~1
```

커밋은 제거하고 작업 트리의 변경을 unstaged 상태로 보존합니다.

```bash
git reset HEAD~1
```

`git reset --hard HEAD~1`은 커밋과 작업 트리 변경 모두를 버릴 수 있습니다. 영향을 받는 모든 항목이 폐기 가능하거나 백업되었는지 확인하지 않았다면 피하세요.

### 이미 푸시했거나 공유한 커밋

게시된 커밋을 지우려고 공유 브랜치를 reset하고 강제 푸시하지 마세요. 새 커밋으로 변경을 되돌립니다.

```bash
git log --oneline
git revert <commit-id>
git push
```

병합 커밋을 revert하려면 유지할 부모를 골라야 합니다. 부모를 확인하고 팀과 의도한 결과를 합의합니다. `-m 1`은 첫 번째 부모를 유지합니다.

```bash
git show --no-patch --pretty=raw <merge-commit-id>
git revert -m 1 <merge-commit-id>
git push
```

Revert 커밋은 프로젝트 이력에 남고 원 변경을 다시 적용할 때 추가 작업이 필요할 수 있습니다. 공유/운영 롤백에는 팀 PR/MR과 배포 절차를 따릅니다.

## 7. 작업 증거 보관

다른 사람이 작업을 확인할 수 있도록 유용한 명령 출력과 변경 요약을 관련 이슈나 PR/MR에 기록합니다.

```bash
git status --short --branch
git branch -vv
git log --oneline --decorate -10
git diff --stat origin/main...HEAD
git diff --check
git show --stat --oneline HEAD
```

기준/작업 브랜치명, 변경 요약, 관련 커밋/PR/MR 링크, 실행한 검사와 결과, 남은 위험/후속 작업을 포함합니다. 공유 전에 캡처한 출력에 비밀이나 민감 경로가 있는지 확인합니다.

## 8. 코드 리뷰 체크리스트

- [ ] 저장소, 작업 브랜치, 기준 브랜치를 확인했습니다.
- [ ] `git status`와 수정/미추적 파일을 확인했고 의도하지 않은 파일이나 민감 파일이 포함되지 않았습니다.
- [ ] `git diff` 또는 `git diff origin/main...HEAD`로 전체 변경을 검토했습니다.
- [ ] `git diff --check`가 통과했고 프로젝트에 필요한 테스트/검사를 실행했습니다.
- [ ] 커밋 메시지와 PR/MR 설명에 목적, 영향, 검증 결과가 있습니다.
- [ ] 공유 기준 브랜치에 직접 푸시하지 않았고 필수 리뷰/승인 절차를 따랐습니다.
- [ ] 롤백이 필요했다면 게시된 커밋에 `revert`를 사용하고 영향을 확인했습니다.

리뷰 전에 원격 최신 정보를 가져오고 `main`이 해당 저장소의 올바른 기준인지 확인합니다. `...` 비교는 브랜치 공통 조상 이후의 변경을 표시합니다.

```bash
git fetch origin
git diff --check origin/main...HEAD
git diff --stat origin/main...HEAD
git diff origin/main...HEAD
```

PR/MR 인터페이스, 필수 검사, 리뷰 규칙, 병합 방법은 저장소별로 다릅니다. 이 가이드는 일반 Git 동작을 설명하며 조직 정책을 대체하지 않습니다.

## 9. Copilot에서 GitHub MCP 설정

GitHub MCP는 MCP가 활성화된 클라이언트에서 지원되는 GitHub 도구를 사용할 수 있게 합니다. 설정은 Copilot 제품, 클라이언트, 조직 정책에 따라 다릅니다. 저장소가 해당 저장소에 적용되는 MCP 설정을 제공할 수도 있습니다. 다른 클라이언트의 설정 예를 그대로 복사하거나 사용할 MCP 서버의 URL, 명령, 패키지명, 자격 증명 필드를 추측하지 마세요. 정확한 클라이언트와 서버의 설정 안내를 사용합니다.

1. Copilot 클라이언트에서 GitHub MCP가 이미 제공되는지 확인합니다. 저장소/조직이 MCP 서버 설정을 제공한다면 활성화 전에 문서화된 출처와 적용 범위를 검토합니다.
2. 개인 서버가 필요하면 Copilot 클라이언트의 MCP/설치 서버 설정을 열어 GitHub MCP 서버를 찾거나, 클라이언트별 공식 설정 절차로 추가하고 사용할 GitHub 계정/호스트를 선택합니다.
3. 클라이언트 또는 지원되는 로그인 흐름에서 인증합니다. 액세스 토큰, 비밀번호, 개인 키를 프롬프트, 소스 파일, 커밋, 이 가이드에 넣지 않습니다. 요청 작업에 필요한 접근만 허용합니다.
4. 저장소 정의 MCP 서버는 클라이언트가 문서화한 저장소/프로젝트 맞춤 설정을 사용합니다. 특히 낯선 브랜치에서 온 설정은 신뢰하거나 활성화하기 전에 검토합니다.
5. 서버 연결이 성공했고 예상 GitHub 도구가 제공되는지 확인합니다. 로그인/권한/조직 정책이 접근을 막으면 클라이언트의 지원 설정을 쓰거나 관리자에게 문의합니다. 승인되지 않은 토큰으로 제한을 우회하지 않습니다.

전역/개인 서버 설치와 저장소 제공 설정은 다릅니다. 전자는 보통 사용자 클라이언트 설정에서 관리하고, 후자는 저장소에 연결되어 명시적 승인이 필요할 수 있습니다. 이름, UI 레이블, 설정 형식, 인증 절차는 클라이언트 버전과 호스트마다 다릅니다. 사용하는 Copilot 클라이언트의 최신 공식 안내를 따르고 개인 자격 증명을 커밋하거나 저장소 설정만으로 인증이 된다고 가정하지 않습니다.

## 10. Copilot 코드 리뷰 요청 및 처리

코드 리뷰는 추가 검토 수단이지 변경 내용을 이해하거나 테스트를 실행하거나 필수 사람 리뷰를 따르는 일을 대체하지 않습니다. 작업 브랜치의 범위가 분명한 diff를 검토하고 의도한 동작을 판단하기에 충분한 맥락을 제공합니다.

1. 브랜치가 의도한 기준에 맞춰 최신이고 diff가 검토 대상 작업만 포함하는지 확인합니다. 목표, 요구사항, 영향 영역, 기대 동작, 중요한 제약을 설명합니다.
2. Copilot에게 특정 PR/diff에서 수정 가능한 버그, 회귀, 누락된 경계 사례, 테스트 공백을 검토하도록 요청합니다. 기준 브랜치와 유지되어야 할 동작을 지정하고 파일/줄 참조, 영향, 간결한 근거를 요청합니다. 리뷰가 목적이면 무제한 재작성은 요청하지 않습니다.
3. 실제 코드/요구사항과 대조해 각 발견을 평가합니다. 관련 호출 경로와 테스트를 살피거나 재현해 확정 결함, 제안, 오탐, 의도적 절충을 구분합니다. 리뷰가 제안했다는 이유만으로 적용하지 않습니다.
4. 수락한 항목은 작업 브랜치에서 집중적으로 수정하고 적절한 테스트를 추가/갱신한 뒤 diff를 확인하고 프로젝트 관련 검사를 실행합니다. 거부/연기 항목은 유용하면 PR 토론/리뷰 기록에 이유를 남깁니다.
5. 큰 변경 후 리뷰/대상 검사를 다시 실행하고 저장소의 정상 PR/MR 승인 절차를 사용합니다. Copilot 리뷰를 사람 리뷰어나 브랜치 보호 요건을 만족하는 승인으로 취급하지 않습니다.

리뷰 범위를 제한합니다. 혼합된 대규모 변경보다 작고 명확한 설명이 있는 변경이 검증하기 쉽습니다. 리뷰 중 브랜치가 바뀌면 diff를 갱신하고 발견 사항이 여전히 적용되는지 확인한 뒤 조치합니다.

## 11. 안전한 리팩터링

리팩터링은 외부에서 관찰되는 동작을 의도적으로 바꾸지 않고 코드 구조를 변경합니다. 작업을 전용 브랜치에 두고 비교/되돌리기 쉽게 만듭니다.

1. 유지할 동작, 리팩터링 경계, 명시적 비목표를 정합니다. 기존 테스트, 호출자, 문서화된 계약을 확인하고 동작이 불명확하면 코드 변경 전에 합의합니다.
2. 기준선을 만듭니다. 작업 트리와 관련 diff를 확인하고 편집 전 집중 테스트/검사를 실행해 기존 실패가 새 회귀로 오인되지 않도록 기록합니다.
3. 작고 일관된 구조 변경을 한 번에 하나씩 합니다. 사용자가 명시적으로 승인하지 않는 한 인터페이스/동작을 보존합니다. 포매팅, 의존성 업그레이드, 무관한 정리를 섞지 않습니다.
4. 단계마다 diff를 확인하고 관련 테스트를 실행합니다. 완료 후 필요한 더 넓은 테스트, 린터, 타입 검사, 빌드를 실행합니다. 실패하면 조용히 수용/감추지 말고 리팩터링으로 인한 것인지 확인합니다.
5. 최종 diff를 기준 브랜치와 비교해 우발 파일/동작 변경을 확인하고 집중 Copilot/사람 리뷰를 요청합니다. 검증된 리팩터링을 명확한 메시지로 커밋합니다. 작업 브랜치를 푸시하고 정상 PR/MR 절차를 따릅니다.

변경이 동작을 바꾸면 그 사실을 문서화하고 동작 보존 리팩터링이라고 제시하는 대신 새 동작의 테스트를 추가합니다. 작은 커밋과 깨끗한 검토 diff는 큰 혼합 변경보다 롤백하기 쉽습니다.


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** merge conflict·잘못된 브랜치 push

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | git status, git branch --show-current, git remote -v 확인 |
| 개발/통합·운영 진단 | git diff, git log --oneline --graph --all, conflict markers 확인 |
| 장애 시 완화·복구 | 작업 백업 후 충돌 해결 또는 merge --abort; 공유 브랜치 force push 금지 |
| 종료 및 검수 | 테스트·PR diff·원본 보존·head SHA 확인 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../reference-architectures/02-enterprise-adoption-delivery.ko.md)
