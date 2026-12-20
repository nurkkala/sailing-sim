# Local checks stay quick. Browser tests and publishing are explicit choices.
ifneq ($(firstword $(sort $(MAKE_VERSION) 4.3)),4.3)
$(error GNU Make 4.3+ required, found $(MAKE_VERSION). On macOS: brew install make, then run gmake, or put "$$(brew --prefix)/opt/make/libexec/gnubin" first on PATH)
endif

.DEFAULT_GOAL := help
.DELETE_ON_ERROR:

# --- Working on it
.PHONY: help
help: ## List these targets
	@awk -F ':.*## ' '/^# --- / {print "\n" substr($$0,7)} /^[a-z-]+:.*## / {printf "  %-12s %s\n", $$1, $$2}' Makefile

.PHONY: status
status: ## Refresh branches and show what awaits each site
	@git status -sb
	@git fetch --prune --tags origin || echo 'Fetch failed. Remote references are unverified.' >&2
	@git branch -avv
	@echo 'Awaiting preview'
	@git log --oneline origin/preview..origin/main
	@echo 'Awaiting production'
	@git log --oneline origin/production..origin/preview
	@echo 'Last Pages commit'
	@git log -1 --oneline origin/gh-pages

.PHONY: check unit
check: unit ## Run fast checks without a browser or network
	git diff --check HEAD
	test .agents/skills/sailing-workflow/SKILL.md -ef .claude/skills/sailing-workflow/SKILL.md

unit: ## Run logic tests
	KIND=unit npm test

.PHONY: dev build
dev: ## Start Vite with live reload
	npm run dev

build: ## Build the local Pages site in docs/
	npm run pages

# --- Setup and browser testing
.PHONY: setup test
setup: ## Install dependencies and Chromium in the active environment
	npm ci
	python3 -m pip install playwright
	python3 -m playwright install chromium

test: ## Run the full suite, including browser tests
	npm test

# --- Publishing from remote main
.PHONY: preview production guard-release
preview: ## Request a preview build in GitHub Actions
	gh workflow run test.yml --ref main -f destination=preview

# Compare against the SHA recorded during review, even if preview moved since then.
guard-release:
	@test -n "$$APPROVED_SHA" && printf '%s\n' "$$VERSION" | grep -Eq '^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$$' || \
	 { echo 'Use make production VERSION=v1.2.3 APPROVED_SHA=<full reviewed SHA>' >&2; exit 2; }
	@git fetch --tags origin refs/heads/preview:refs/remotes/origin/preview
	@test "$$APPROVED_SHA" = "$$(git rev-parse origin/preview)" || \
	 { echo 'The reviewed SHA does not match preview.' >&2; exit 1; }
	@if git show-ref --verify --quiet "refs/tags/$$VERSION"; then echo 'Version already exists.' >&2; exit 1; fi

production: guard-release ## Promote reviewed preview (VERSION=... APPROVED_SHA=...)
	gh workflow run test.yml --ref main -f destination=production \
	 -f approved_sha="$$APPROVED_SHA" -f version="$$VERSION"
