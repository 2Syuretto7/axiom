#!/bin/bash
# Runs the real-key evals; the reports, the log and the exit code are published either way.
mkdir -p eval-results
echo ok > eval-results/index.html
export NO_COLOR=1
( npm run eval:grader; g=$?; npm run eval:tutor; t=$?; echo "grader $g, tutor $t"; [ $g -eq 0 ] && [ $t -eq 0 ] ) > eval-results/log.txt 2>&1
echo $? > eval-results/exit.txt
