#!/bin/sh
# Збирає тексти трьох рівнів одночасно → tools/voice/out/texts-*.json
cd "$(dirname "$0")/../.." || exit 1
pids=''
for level in easy normal hard; do npx vitest run -c tools/voice/vitest.config.js -t "$level" > "/tmp/voice-$level.log" 2>&1 & pids="$pids $!"; done
code=0
for pid in $pids; do wait "$pid" || code=1; done
[ $code = 0 ] || tail -n 30 /tmp/voice-*.log
exit $code
