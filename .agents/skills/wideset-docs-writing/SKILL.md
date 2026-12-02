---
name: wideset-docs-writing
description: Rules for writing documentation prose that a reader can use and that does not sound generated — what a page is for, what belongs on it, how to word it. Use when writing or rewriting a docs page, a description or an example's caption, or when asked to make docs sound less like AI. Covers wording and content, not formatting.
license: Apache-2.0
metadata:
  internal: true
---

# Docs writing: say what the reader came for

A page reads as generated when it is correct and still tells the reader nothing they wanted. The
usual cause is writing from what the author knows instead of from what the reader is trying to
decide. Start every page from the reader's question.

## One reader, one question per page

Before writing, name the reader and their question in one line. If you cannot, the page has no
job yet.

| Page         | Reader                    | Their question                             |
| ------------ | ------------------------- | ------------------------------------------ |
| Introduction | has never used the thing  | What is this, and is it for me?            |
| Setup        | has decided, editor open  | What do I type, in what order?             |
| Guide        | is building, needs a rule | How does this work, and what can I change? |
| Reference    | knows what they look for  | What exactly is the name, type or value?   |

A true sentence that answers a different question moves to the page it belongs on, and this page
links there.

## Altitude

Introductions and section openers are about benefits and decisions: the overview. No code, no
identifiers, no file paths. A sentence that needs inline code is a detail, so state what it means
for the reader and link to the page that has it.

## Say the consequence

A feature is what was built. The reader wants what it does for them. Write the second.

- "The config file is optional" → "You can start without writing a config file."

If you cannot finish the sentence "…which means you…", the feature is not worth a line.

## Sound like a person wrote it

- Open with the thing itself. No "This page describes", no "Let's", no heading restated as the
  first sentence.
- Address the reader as "you". Use plain verbs: is, has, use, change.
- No slogans, and no adjectives any product could claim (powerful, seamless, modern, robust). A
  promotional claim stays only if a competitor could not use the sentence unchanged. Facts the
  reader needs to act stay, unique or not.
- No contrast with something nobody proposed ("not just X, but Y").
- After a bold label comes the benefit in one line, not the mechanism.
- No closing line that repeats the section, no groups of three for rhythm, no em dashes.

## Do not invent

Every claim comes from the source, the product or the person asking. No numbers, customer
stories or comparisons you cannot point to. When a sentence needs a fact you do not have, ask for
it or write the plainer sentence.

## Check before you finish

1. Read the first screen only. If it does not answer the page's question, the opening is wrong.
2. Delete each sentence in turn. If nothing is lost, leave it deleted.
3. Try every command and example as written.
4. Read it aloud. Rewrite whatever you would not say to a colleague.
