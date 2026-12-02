#!/bin/bash
# Runs the real-key evals; the reports, the log and the exit code are published either way.
mkdir -p eval-results
echo ok > eval-results/index.html
export NO_COLOR=1
( EVAL_ITEM_FILES=content/items/foundations-3/factors.yaml,content/items/foundations-3/begging.yaml,content/items/foundations-3/euclid.yaml,content/items/foundations-3/slippery-slope.yaml,content/capstones/foundations-3/mini-3.yaml npm run eval:grader ) > eval-results/log.txt 2>&1
echo $? > eval-results/exit.txt
