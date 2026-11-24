# Disclosure: who and what built this

## AI tools used

Everything in this folder up to the commit that adds this file was produced in one working
session of **Claude Code** (Anthropic's coding agent, desktop app), running the model
**Claude Fable 5.2** (model ID `claude-fable-5-2`), between 20 and 22 November 2026. The last
stage (the response to the review and the final documents) was done with **Claude Opus 5.5** in
the same session.

| What | Built by |
|---|---|
| Prior-work search (`PRIOR_WORK.md`) | Claude Fable 5.2, using web search and web-page fetching helpers started from the same session. Facts it read through a helper and did not check itself are marked in that file. |
| Simulator (`sim/`) | Claude Fable 5.2. Some structure was adapted from the owner's earlier project `neuron-firing` (`js/model.js`), which was also built with AI assistance. |
| Validation plan, thresholds, test cases (`VALIDATION_PLAN.md`, `validation/cases.json`) | Claude Fable 5.2. The owner was shown the plan and gave the go-ahead before any comparison was run. |
| NEURON reference scripts, judging, report and figures (`validation/`) | Claude Fable 5.2. |
| Choice of the three cells (`CELLS.md`) | Claude Fable 5.2, by the criteria in the plan plus two added criteria stated in that file. |
| The page (`index.html`, `app/`) | Claude Fable 5.2. |
| The attempt to break the validation (`review/`) | A separate AI agent started from the same session with no knowledge of the conversation, given only the project folder and the instruction to find a disagreement. It is not a human reviewer and not independent of the tool. Its first run made NEURON crash seven times on deliberately unusual files, which showed on the owner's screen; it was stopped, then resumed with every file screened and every NEURON run guarded, and no crash followed. |
| Fixes made in response to the review (`sim/`, `validation/judge.js`) | Claude Opus 5.5 (model ID `claude-opus-5-5`), in the same session after the owner switched models on 22–23 November 2026. |
| The written documents (`README.md`, `EXPLAINER.md`, `QUESTIONS.md`, `MODEL.md`, `DECISIONS.md`, `PROGRESS.md`, this file) | Claude Fable 5.2, revised by Claude Opus 5.5 after the review. |

Software the AI did not write and the results depend on: NEURON 9.0.2 (the reference), Node.js,
Python and numpy, Google Chrome (for the browser check), and the three reconstructions from
NeuroMorpho.Org.

## What that means for trusting it

- No human has yet checked the code line by line. The evidence that it is right is the
  validation: the comparisons with exact formulas, the comparisons with NEURON, the controls
  that show the comparisons can fail, and the fact that anyone can rerun all of it with one
  command.
- The same AI wrote the simulator, the tests and the judge. The safeguards against that were:
  the thresholds were committed before any comparison was run; the reference is an independent
  program (NEURON) that the AI did not write; failures are recorded and not hidden; and the
  commit history shows the order in which things happened.
- Statements in the documents that are estimates or guesses are labelled as such.

## The brief

The work followed a written brief pasted into the session by the owner on 20 November 2026. It
set the goal, the validation rules and the honesty rules (for example: thresholds fixed before
results, failures reported, no claims of priority).

## My part

*(Left for the owner to write: what you decided, what you checked yourself, what you changed,
and what you can and cannot vouch for.)*
