#!/usr/bin/env bash
# Full check: type-check, library build, Storybook build, every compare record re-run → out/final/<batch>.log, coverage report.
set -u
cd "$(dirname "$0")/.."
mkdir -p out/final
npx tsc -p . --noEmit > out/final/tsc.log 2>&1; echo "tsc exit $?" | tee out/final/summary.txt
npx vite build > out/final/lib-build.log 2>&1; echo "lib build exit $?" | tee -a out/final/summary.txt
npx storybook build -o storybook-static --quiet > out/final/sb-build.log 2>&1; echo "storybook build exit $?" | tee -a out/final/summary.txt
for j in docs/compare/batch-*.json; do
  b=$(basename "$j" .json)
  python3 -I scripts/recompare.py "$j" --static storybook-static -j 3 > "out/final/$b.log" 2>&1
  echo "$b: $(tail -1 out/final/$b.log)" | tee -a out/final/summary.txt
done
python3 -I scripts/coverage.py >> out/final/summary.txt
