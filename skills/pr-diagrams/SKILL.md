---
name: pr-diagrams
description: Draws a before and after pair of plain-English, black-and-white Excalidraw diagrams for a pull request and puts them in its description. Use when asked for a diagram, a before/after, or "show what this PR does", and when opening a PR that changes how something behaves. Triggers on "add a diagram to the PR", "before and after", "excalidraw", "/pr-diagrams".
---

# PR diagrams

Show what a pull request changes with two simple drawings that anyone can follow. `examples/before.png` and `examples/after.png` show the format. Look at both before you draw. Paths here are relative to this skill's folder.

## What goes in them

- Two diagrams in the same format, titled `Before: ...` and `After: ...`. Each title says what happens, in words someone outside the code would use.
- Follow one real case with its real numbers, such as a "Log in" button clicked 1,000 times. Get the numbers from the data or the code.
- Leave out function names, file names and jargon. Those belong in the PR text.
- Every arrow is something the code does. It is easy to draw one that implies a link that isn't there, such as one table feeding another, so check each against the code before and after the change.
- Under the drawing, a few short lines say what it means, including any case that still behaves the old way.
- Black on white, with Excalidraw's own font. No colors, cards or themed HTML.

Skip the diagrams for a change with no behavior to show, such as a rename or a version bump.

## Draw

Write `before.mjs` and `after.mjs` in a scratch folder, not in the repo. Each exports a function that gets the shapes and returns them:

```js
export default ({ title, box, question, arrow, note }) => [
  title("After: show the saved result, refresh behind it"),
  box(40, 110, 220, 90, "Open a\nreport"), // x, y, width, height, text
  arrow([265, 155], [415, 155], "read"), // from, to, optional label
  question(420, 60, 320, 190, "Is anything\nsaved?"), // a diamond
  note(40, 300, "Saved results never expire."),
]
```

Text does not wrap, so break lines with `\n`. Leave 5px between an arrow and the box it touches. Keep it under about 1,250px wide, or GitHub shrinks the text too far.

```bash
node <skill folder>/scripts/render.mjs before.mjs after.mjs
```

This writes a `.png` and an editable `.excalidraw` file next to each one. It needs Node 22 or later, Google Chrome and a network connection. Set `CHROME_PATH` if Chrome is somewhere unusual. Open both PNGs and check that no text overflows a box or touches a line.

## Put them in the PR

`gh` uploads the images. Run it from the repo root, and make each path in the body match its `--attach` path exactly, or the images land at the end instead. Copy the PNGs into a temporary folder in the repo, and delete it afterwards.

```markdown
**Before**

![Before: every click is checked against every rule](./.context/before.png)

**After**

![After: the same text is checked once, then remembered](./.context/after.png)
```

```bash
gh pr edit <number> --body-file body.md --attach ./.context/before.png --attach ./.context/after.png
```

They go right after the opening summary. For a PR that is already open, start from its current body so nothing else is lost. Then read the body back and check that both images point to `github.com/user-attachments`.
