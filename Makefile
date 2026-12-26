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
status: | require-status ## Show branches, tests and releases (BRIEF=1, OFFLINE=1)
	@$(status_python) tools/status.py $(if $(filter 1,$(BRIEF)),--brief) $(if $(filter 1,$(OFFLINE)),--offline)

# Isolate the report from the Python environment used by the browser tests.
status_python := .status-venv/bin/python
.PHONY: setup-status
setup-status: ## Install the status report dependencies only
	python3 -m venv .status-venv
	$(status_python) -m pip install -r tools/status-requirements.txt

.PHONY: require-status
require-status:
	@$(status_python) -c "import rich, typer" 2>/dev/null || { echo 'Run $(MAKE) setup-status first.' >&2; exit 1; }

.PHONY: check unit
check: unit | require-status ## Run fast checks without a browser or network
	$(status_python) -m unittest discover -s tools -p test_status.py
	git diff --check HEAD
	test .agents/skills/sailing-workflow/SKILL.md -ef .claude/skills/sailing-workflow/SKILL.md

unit: ## Run logic tests
	KIND=unit npm test

.PHONY: dev build offline
dev: ## Start Vite with live reload
	npm run dev

build: ## Build the local Pages site in docs/
	npm run pages

offline: ## Refresh dist/Sailing-Adventures.html for the same browser tab
	npm run offline -- dist/Sailing-Adventures.html

# --- Setup and browser testing
.PHONY: setup test
setup: setup-status ## Install dependencies and Chromium in the active environment
	npm ci
	python3 -m pip install playwright
	python3 -m playwright install chromium

test: ## Run simulator tests (Mac GPU, up to 8 workers, JOBS=1 for serial, GPU=0 for CPU)
	npm test

# --- Publishing from remote main
.PHONY: preview production guard-release
preview: ## Test remote main locally, then request preview with GitHub smoke checks
	bash tools/request-preview.sh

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
