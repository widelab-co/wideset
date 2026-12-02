---
name: wideset-docs-writing
description: How the prose on Wideset's documentation site (apps/docs) should read — what each kind of page is for, what belongs on it, and how to keep it from sounding generated. Use when writing or rewriting a guide or foundations page in apps/docs/src/content/docs, a component description, an example's JSDoc, or when asked to make the docs sound less like AI. Covers wording and content; formatting belongs to wideset-storybook-docs, examples to wideset-component-docs.
license: Apache-2.0
metadata:
  internal: true
  reference: apps/docs/src/content/docs/introduction.mdx
---

# Docs writing: say what the reader came for

A page reads as generated when it is correct and still tells the reader nothing they wanted. The
usual cause is writing from what we know (the conventions in `AGENTS.md`) instead of from what the
reader is trying to decide. Start every page from the reader's question.

## One reader, one question per page

Before writing, name the reader and the question in one line. If you cannot, the page has no job
yet.

| Page                      | Reader                         | Their question                                |
| ------------------------- | ------------------------------ | --------------------------------------------- |
| Introduction              | has never used Wideset         | What is this, and is it for me?               |
| Installation              | has decided, editor open       | What do I type, in what order?                |
| Theming, foundations      | is building and needs a rule   | How does this work, and what can I change?    |
| Working with AI           | sets up an assistant           | What do I give it?                            |
| A component's description | is choosing between components | When do I use this one, and when another?     |
| An example's JSDoc        | is looking at one example      | What does this show that the last one didn't? |

Everything on the page answers that question. A true sentence that answers a different one moves
to the page whose question it answers, and the first page links there.

## Altitude

Each page has a level of detail, and mixing levels is the most common fault.

- **Introduction and section openers** are about benefits and decisions. No class names, no JSX,
  no token names, no file paths, no prop names. If a sentence needs inline code to make its point,
  it is a detail: state the consequence for the reader and link to the page that has the detail.
- **Guides** are about steps. Commands and code are the content; explanation is one or two
  sentences around them, saying why a step exists or what it changed.
- **Reference** (tables, props, tokens) is generated or tabular. Do not narrate it.

Before:

> **Tokens.** Every visual value is a CSS variable, and every class carries `ws` (`p-ws-4`).

After, on the Introduction:

> Wideset's tokens have their own names, so they sit beside your Tailwind setup without changing
> it.

The `ws` prefix and `p-ws-4` are on Theming, where a reader is about to type them.

## Shape of an opener

The Introduction pages of shadcn/ui, Radix, Base UI, HeroUI, AlignUI, Untitled UI and Astryx
share one shape. Follow it for the Introduction and for any page that opens a section.

1. **One sentence that names the category and the job**: "An open-source React component library
   for…". A reader who stops here still knows what this is.
2. **Two or three sentences of facts**: what it is built on, the licence, who makes it. The stack
   is named once, in words, with no versions beyond the major.
3. **A position on a choice the reader already faces.** shadcn/ui and HeroUI both open on package
   or copied source, from opposite sides. Wideset's position is that it ships both.
4. **Three to six named ideas**, each a short label and one line, then a short section per idea
   under the same name. Two or three sentences each, no code.
5. **One next step.** A link to Installation, not a site map.

Keep it under about 400 words. Claims of scale or adoption appear only when there is a number
someone can check.

## Say the consequence

A feature is what we built. The reader wants what it does for them. Write the second and let the
first be the explanation, if it is needed at all.

- "Components expose their parts" → "You arrange a component's parts yourself, so a layout the
  designers did not foresee does not need a new prop."
- "The design file is the source of truth" → "What is designed in Figma can be built with the same
  components in React."

If you cannot finish the sentence "…which means you…", the feature is not worth a line on that
page.

## Sound like a person wrote it

- Open with the thing itself. No "This page describes", no "Let's", no heading restated as the
  first sentence.
- Address the reader as "you". Wideset is "Wideset" or "it", never "we" on reference pages.
- Plain verbs: is, has, use, change. Not "leverages", "exposes", "provides a way to".
- No slogans and no adjectives that any library could claim (beautiful, powerful, seamless,
  modern, robust). A claim stays only if a competitor could not copy the sentence unchanged.
- A bold-label list is fine for principles or links, when each label is a name the reader will
  meet again (a heading further down, a page). What follows the label is the benefit in one
  line, never the mechanism.
- No contrast with something nobody proposed ("not just a library, but…"). A contrast is fine
  when the reader really is weighing the other option (package or CLI).
- No em dashes, no closing line that repeats the section, no groups of three for rhythm.
- British spelling in prose (colour, behaviour), as in the rest of the site. Identifiers keep
  their own spelling.

## Do not invent

Every claim comes from the code, the specs, the README or the person asking. No numbers, customer
stories, performance claims or comparisons you cannot point to. When a sentence needs a fact you
do not have, ask for it or write the plainer sentence.

## Check before you finish

1. Read the first screen only. Does it answer the page's question? If not, the opening is wrong,
   whatever follows.
2. Delete each sentence in turn. If nothing is lost, leave it deleted.
3. On an Introduction or opener, search for backticks. Each one is a detail that probably belongs
   on another page.
4. Run the `humanizer` skill over the prose if it is installed; it catches sentence-level habits
   this list does not.
5. The `description` in the front matter is the page's subtitle and its line in `/llms.txt`: one
   plain sentence that stands alone.
6. `pnpm prettier`, then open the page on the docs site.

`apps/docs/src/content/docs/introduction.mdx` is the reference for an opener.
