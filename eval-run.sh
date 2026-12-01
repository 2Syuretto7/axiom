#!/bin/bash
# Runs the real-key evals; the reports, the log and the exit code are published either way.
mkdir -p eval-results
echo ok > eval-results/index.html
export NO_COLOR=1
( EVAL_ITEM_FILES=content/items/foundations-1/arguments.yaml,content/items/foundations-1/counting.yaml,content/items/foundations-1/even-odd.yaml,content/items/foundations-2/analogy.yaml,content/items/foundations-2/deduction.yaml,content/items/foundations-2/distributive.yaml,content/items/foundations-2/squares.yaml npm run eval:grader ) > eval-results/log.txt 2>&1
echo $? > eval-results/exit.txt
