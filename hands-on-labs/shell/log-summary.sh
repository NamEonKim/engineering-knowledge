#!/usr/bin/env bash
# Disposable log summary: format UTC_TIMESTAMP LEVEL SERVICE; no secrets.
set -euo pipefail
umask 077
if [[ $# != 2 ]]; then printf 'usage: %s INPUT OUTPUT\n' "$0" >&2; exit 64; fi
input=$1
output=$2
[[ -f "$input" && -r "$input" && ! -L "$output" ]] || { printf 'invalid input/output\n' >&2; exit 66; }
[[ ! "$input" -ef "$output" ]] || { printf 'input and output coincide\n' >&2; exit 64; }
dir=$(dirname -- "$output")
[[ -d "$dir" && -w "$dir" ]] || { printf 'output directory unavailable\n' >&2; exit 73; }
lock="$output.lock"
mkdir -- "$lock" || { printf 'output locked\n' >&2; exit 75; }
tmp=''
cleanup() { if [[ -n "$tmp" ]]; then rm -f -- "$tmp"; fi; rmdir -- "$lock"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
tmp=$(mktemp "$dir/.log-summary.XXXXXX")
LC_ALL=C awk '
NF!=3 || $1 !~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T[0-9][0-9]:[0-9][0-9]:[0-9][0-9]Z$/ ||
$2 !~ /^(INFO|WARN|ERROR)$/ || $3 !~ /^[A-Za-z0-9_.-]+$/ {
  bad=1; next
}
{ counts[$2 " " $3]++ }
END {
 if (bad) exit 65
 for (key in counts) print key, counts[key]
}' "$input" | LC_ALL=C sort > "$tmp"
mv -f -- "$tmp" "$output"
tmp=''
printf 'summary saved: %s\n' "$output"
