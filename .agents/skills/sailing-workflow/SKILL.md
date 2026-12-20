---
name: sailing-workflow
description: Manage Sailing Sim development, issue work, handoffs, branch integration and GitHub Pages releases. Use for requests like "where are we?", "work on #42", "merge it", "put it on preview" or "release the reviewed build".
---

# Sailing Sim workflow

Use [AGENTS.md](../../../AGENTS.md) for standing rules and [CONTRIBUTING.md](../../../CONTRIBUTING.md) for commands and recovery. Follow only the stages the owner requested. A status request, a merge, a preview and a production release are separate actions.

## Orient or resume

Start with `make status` and the last handoff. If the checkout predates the Makefile, use the Git commands in the guide. Match Actions runs to the specific branch and commit. For a status request, summarize outstanding work, the commits awaiting each destination and any failed or pending checks. Leave the checkout alone.

## Develop or integrate

- For a ticket, read the issue and comments before choosing a branch. Resume existing work when possible. For new work, follow [Develop a change](../../../CONTRIBUTING.md#develop-a-change). Run `make check` and relevant browser tests. Run `make build` before committing app changes. Include testing gaps in the ticket handoff.
- For an approved merge, verify the intended branch tip and clean worktree. Follow [Integrate and retire](../../../CONTRIBUTING.md#integrate-and-retire-the-branch). If fast-forward fails, return to the feature branch to resolve divergence and retest. Check the exact main push run before retiring the branch or continuing to a requested preview.

## Publish or promote

- For preview, confirm the intended commit is the tip of remote main. Run `make preview` once. Verify the run's source SHA against the intended commit.
- For production, require fresh owner approval for the reviewed preview SHA and a new version. Use the recorded SHA from review. Never substitute the current preview tip for the reviewed SHA. Follow [Promote to production](../../../CONTRIBUTING.md#promote-to-production).
- Dispatch only starts a run. Track that run in Actions. If the response is ambiguous, check for an existing run before trying again. After success, refresh the refs, verify the destination SHA and URL, and check the version tag for production. For partial publication, pause and use [recovery](../../../CONTRIBUTING.md#recover-a-release).

Finish with the [session handoff](../../../AGENTS.md#session-handoff). Record the next action and outstanding authorization so a new agent can continue without the chat.
