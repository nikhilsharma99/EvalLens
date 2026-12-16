# Frequently asked questions

## Why does Replay score so well?
It copies expected text. Use it to validate the workflow. Use actual model outputs for quality claims.

## Why did a good paraphrase fail?
Lexical overlap can be low despite equivalent meaning. Inspect the evidence, then enter a human verdict.

## Where is my data?
SQLite stores records locally in lens.db unless DB is configured. Browser storage holds theme and weights. Back up both before changing machines.

## What if Gemini fails?
Check credentials and model availability, media size and account limits. Wait before retrying a rate limit. Use Manual for offline work. Previous completed runs stay saved.

## Why does the library stop after 25 rows?
Use Next under the table. Filtering returns to page one. Export uses the full filtered selection.

## Why is the page missing?
Build dist with setup.ps1. Use the loopback address and check whether another process owns port 8060.
