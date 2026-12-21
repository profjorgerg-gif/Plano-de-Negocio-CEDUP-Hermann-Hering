#!/bin/bash
cd /home/claude/build-tools
for s in capturar.py capturar2.py capturar3.py capturar4.py capturar5.py capturar6.py capturar7.py capturar8.py capturar9.py; do
  echo "=== $s $(date +%T)"
  timeout 900 python3 $s 2>&1 | grep -E "Error|error|Timeout|waiting for|line [0-9]+, in main" | head -6
done
echo "=== FIM $(date +%T)"
