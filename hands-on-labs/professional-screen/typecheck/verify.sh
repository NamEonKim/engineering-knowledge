#!/usr/bin/env bash
set -euo pipefail
lab="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp "$lab/typecheck/package.json" "$lab/typecheck/package-lock.json" "$work/"
cd "$work"
npm ci --no-audit --no-fund
mkdir -p src/features/orders src/shared/api src/shared/styles
cp "$lab"/{screenApi.ts,report-client.ts,orders-ts.ts,events-ts.ts,advanced-react.ts,advanced-vue.ts,advanced-angular.ts,advanced-orders.html,ReportButton.tsx,ReportButton.vue,report-button.component.ts} .
cp "$lab/screenApi.ts" src/shared/api/
cp "$lab/grid.css" src/shared/styles/
cp "$lab"/{Orders.tsx,Orders.vue,orders.component.ts} src/features/orders/
./node_modules/.bin/tsc --noEmit --strict --jsx react-jsx --moduleResolution bundler --module esnext --target ES2022 --skipLibCheck --experimentalDecorators --lib ES2022,DOM,DOM.Iterable screenApi.ts report-client.ts orders-ts.ts events-ts.ts advanced-react.ts advanced-vue.ts advanced-angular.ts ReportButton.tsx report-button.component.ts src/features/orders/Orders.tsx src/features/orders/orders.component.ts
./node_modules/.bin/vue-tsc --noEmit --strict --jsx preserve --moduleResolution bundler --module esnext --target ES2022 --skipLibCheck --lib ES2022,DOM,DOM.Iterable ReportButton.vue src/features/orders/Orders.vue

# Compile Angular templates too, rather than only checking component classes.
cat > tsconfig.angular.json <<'JSON'
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "experimentalDecorators": true,
    "skipLibCheck": true,
    "noEmit": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"]
  },
  "angularCompilerOptions": { "strictTemplates": true },
  "files": ["advanced-angular.ts", "report-button.component.ts", "src/features/orders/orders.component.ts"]
}
JSON
./node_modules/.bin/ngc -p tsconfig.angular.json

if [[ "${RUN_BROWSER_TESTS:-0}" == "1" ]]; then
  if [[ "${INSTALL_CHROMIUM:-0}" == "1" ]]; then
    ./node_modules/.bin/playwright install --with-deps chromium
  fi
  cp "$lab/typecheck/browser-test.mjs" .
  LAB_DIR="$lab" node browser-test.mjs
fi
