---
name: sailing-workflow
description: Manage Sailing Sim development, issue work, handoffs, branch integration and GitHub Pages releases. Use for requests like "where are we?", "work on #42", "merge it", "put it on preview" or "release the reviewed build".
---

# Sailing Sim workflow

Use [AGENTS.md](../../../AGENTS.md) for standing rules and [CONTRIBUTING.md](../../../CONTRIBUTING.md) for commands and recovery. Follow only the stages the owner requested. A status request, a merge, a preview and a production release are separate actions.

## Orient or resume

Start with `make status` and the last handoff. Use `gmake` on macOS with Homebrew Make. For a status-only request, use the [Git fallback](../../../CONTRIBUTING.md#git-fallback) if the tools are missing. Leave the checkout alone. When offline, use `make status OFFLINE=1` and label cached results.

[Read the report](../../../CONTRIBUTING.md#read-the-report) against the owner's actual question. **Main tests** follows the push to remote main. For feature or publication requests, verify the branch, commit and trigger of the corresponding Actions run. Report pending commits by destination and identify failures or unavailable checks. A successful status command alone says nothing about whether tests passed.

## Develop or integrate

- For a ticket, read the issue and comments before choosing a branch. Resume existing work when possible. For new work, follow [Develop a change](../../../CONTRIBUTING.md#develop-a-change). Run `make check` and relevant browser tests locally before merging. On a Mac, use the default GPU for routine checks and `GPU=0` to reproduce CI rendering. Run `make build` before committing app changes. Include testing gaps in the ticket handoff.
- For an approved merge, verify the intended branch tip and clean worktree. Follow [Integrate and retire](../../../CONTRIBUTING.md#integrate-and-retire-the-branch). If fast-forward fails, return to the feature branch to resolve divergence and retest. Use `make status BRIEF=1` to find the main push run. Verify it covers the merged commit and passed before retiring the branch or continuing to a requested preview. Routine pushes run logic only. Report local browser results separately and check the appropriate browser jobs for each destination.

## Publish or promote

- For preview, start clean at the tip of remote main. Run `make preview` once. It runs the full local suite and passes its SHA to GitHub. Record the local result, then verify the dispatched SHA, logic, browser smoke checks, publication and cleanup. Leave `tested_sha` blank for a manual preview with all eight browser groups. Leave `pages-source/<run-id>` to the workflow and verify its removal after publication.
- For production, require fresh owner approval for the reviewed preview SHA and a new version. Use the recorded SHA from review. Never substitute the current preview tip for the reviewed SHA. Follow [Promote to production](../../../CONTRIBUTING.md#promote-to-production).
- Dispatch only starts a run. Track that run in Actions. If the response is ambiguous, check for an existing run before trying again. After success, refresh the refs, verify the destination SHA and URL, and check the version tag for production. For partial publication, pause and use [recovery](../../../CONTRIBUTING.md#recover-a-release).

Finish with the [session handoff](../../../AGENTS.md#session-handoff). Record the next action and outstanding authorization so a new agent can continue without the chat.
