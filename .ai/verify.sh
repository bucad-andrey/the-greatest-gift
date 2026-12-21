set -eu
npm ci
npx tsc --noEmit
npm run lint
npm run build
node --experimental-strip-types --test tests/*.test.mjs
