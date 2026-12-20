"""Sailing Sim's one-shot Git, Actions and Pages report."""
import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import typer
from rich.console import Console
from rich.table import Table
from rich.text import Text

root = Path(__file__).resolve().parents[1]
sites = ('main', 'preview', 'production', 'gh-pages')


def run(*args, timeout=12):
 return subprocess.run(args, cwd=root, capture_output=True, text=True,
  errors='replace', check=True, timeout=timeout,
  env={**os.environ, 'GIT_TERMINAL_PROMPT':'0', 'GH_PROMPT_DISABLED':'1'}).stdout.rstrip('\n').replace('\x1b','')


def git(*args):
 return run('git', '--no-pager', *args)


def refs():
 # Keep the full IDs for matching Actions, even when the display is abbreviated.
 fmt = '%(refname)%09%(objectname)%09%(upstream:short)%09%(upstream:track)%09%(symref)'
 rows = git('for-each-ref', '--format='+fmt, 'refs/heads', 'refs/remotes')
 local, remote, tracking = {}, {}, {}
 for row in rows.splitlines():
  ref, sha, upstream, delta, symbolic = row.split('\t')
  if symbolic:
   continue
  if ref.startswith('refs/heads/'):
   name = ref.removeprefix('refs/heads/')
   local[name] = sha
   tracking[name] = (delta or 'In sync') if upstream=='origin/'+name else (upstream+' '+delta).strip()
  else:
   remote[ref.removeprefix('refs/remotes/')] = sha
 return local, remote, tracking


def github(*args):
 try:
  return json.loads(run('gh', *args, timeout=6))
 except (OSError, subprocess.SubprocessError, ValueError):
  return None


def main_tests(sha):
 # A feature push can share the SHA but skip every browser job.
 runs = github('run','list','--workflow','test.yml','--branch','main','--commit',sha,
  '--event','push','--limit','1','--json','databaseId')
 if not runs:
  return 'No push run found' if runs == [] else 'Unavailable', '', ''
 data = github('run','view',str(runs[0]['databaseId']),'--json','status,conclusion,jobs,url,headSha,headBranch')
 if not data or data['headSha'] != sha or data['headBranch'] != 'main':
  return 'Unverified', '', ''
 jobs = [j for j in data['jobs'] if j['name'].startswith('browser (')]
 failed = [j['name'] for j in data['jobs'] if j['conclusion'] in ('failure','timed_out')]
 details = []
 if jobs:
  passed = sum(j['conclusion']=='success' for j in jobs)
  details.append(f'{passed}/{len(jobs)} browser jobs passed')
 elif any(j['name']=='browser' and j['conclusion']=='skipped' for j in data['jobs']):
  details.append('Logic only')
 if failed:
  details.append('Failed: '+', '.join(failed))
 return (data['conclusion'] or data['status']).replace('_',' ').capitalize(), ' · '.join(details), data['url']


def pages_build(sha):
 build = github('api','repos/{owner}/{repo}/pages/builds/latest')
 if not build:
  return 'Unavailable'
 if build.get('commit') != sha:
  return 'Latest build differs from gh-pages'
 return build['status'].capitalize()


def grid(*columns):
 table = Table.grid(padding=(0,2))
 for name in columns:
  table.add_column(name,overflow='fold')
 if columns:
  table.show_header = True
  table.header_style = 'bold'
 return table


def section(console, title):
 console.print()
 console.rule(Text(title,'bold cyan'), style='cyan', align='left')


def show_branches(console, local, remote, tracking):
 table = grid('Branch','Local','Origin','Tracking')
 names = set(local) | {name[7:] for name in remote if name.startswith('origin/')}
 current = git('branch','--show-current')
 for name in sorted(names, key=lambda n: (sites.index(n) if n in sites else len(sites), n)):
  active = name == current
  table.add_row(('* ' if active else '  ')+name, local.get(name,'—')[:7],
   remote.get('origin/'+name,'—')[:7], tracking.get(name,''), style='bold cyan' if active else None)
 console.print(table)
 for name, sha in remote.items():
  if not name.startswith('origin/'):
   console.print(name, sha[:7])


def report(console, brief=False, offline=False):
 if not offline:
  try:
   git('fetch','--quiet','--prune','--tags','origin')
  except subprocess.SubprocessError:
   console.print('Fetch failed. Remote references are unverified.',style='bold yellow')
   offline = True
 local, remote, tracking = refs()
 main, preview, production, pages = (remote.get('origin/'+name) for name in sites)
 state = git('status','--porcelain=v1','--branch').splitlines()
 section(console, 'SAILING SIM  /  WORKING TREE')
 console.print(state[0].removeprefix('## '),style='bold')
 if len(state)==1:
  console.print('Clean', style='green')
 else:
  for change in state[1:]:
   console.print(change,style='yellow')
 if offline:
  console.print('Offline · cached Git references only',style='yellow')

 section(console,'TESTS & PAGES')
 summary = grid()
 for _ in range(4):
  summary.add_column(overflow='fold')
 url = ''
 test_result = page_result = 'Offline'
 details = ''
 if not offline:
  with ThreadPoolExecutor(max_workers=2) as pool:
   tests = pool.submit(main_tests,main) if main else None
   build = pool.submit(pages_build,pages) if pages else None
   if tests:
    test_result, details, url = tests.result()
   if build:
    page_result = build.result()

 if main:
  color = 'green' if test_result=='Success' else 'red' if test_result=='Failure' else 'yellow'
  summary.add_row('Main tests',main[:7],Text(test_result,'bold '+color),details)
 else:
  summary.add_row('Main tests','—','Missing origin/main')
 if pages:
  color = 'green' if page_result=='Built' else 'yellow'
  summary.add_row('Pages',pages[:7],Text(page_result,color),git('log','-1','--format=%ar',pages))
 else:
  summary.add_row('Pages','—','Missing origin/gh-pages')

 pending = []
 for destination, source, target in [('Preview',main,preview),('Production',preview,production)]:
  if not source or not target:
   summary.add_row(destination,'—','Missing source or destination ref')
   continue
  span = target+'..'+source
  count = int(git('rev-list','--count',span))
  label = f"{count} commit{'' if count==1 else 's'}"
  summary.add_row(destination,target[:7],label+' pending','from '+('main' if destination=='Preview' else 'preview'))
  pending.append((destination,span,label,count))
 console.print(summary)
 if url:
  console.print(url,style='underline')
 if brief:
  return
 if pages:
  console.print('Last Pages commit · '+git('log','-1','--format=%s',pages))
 section(console,'BRANCHES')
 show_branches(console,local,remote,tracking)
 for destination, span, label, count in pending:
  section(console,'AWAITING '+destination.upper()+'  ·  '+label)
  if not count:
   console.print('Up to date',style='green')
   continue
  table = grid()
  table.add_column(style='cyan', no_wrap=True)
  table.add_column(overflow='fold')
  for row in git('log','--format=%h%x09%s',span).splitlines():
   sha, _, subject = row.partition('\t')
   table.add_row(sha,subject)
  console.print(table)


def status(
 brief: bool = typer.Option(False,'--brief',help='Omit branch and commit lists.'),
 offline: bool = typer.Option(False,'--offline',help='Use cached refs and skip GitHub.'),
):
 """Show working changes, main tests and upcoming Sailing Sim releases."""
 plain = bool(os.getenv('NO_COLOR')) or not os.isatty(1)
 console = Console(markup=False, highlight=False, emoji=False, force_terminal=False if plain else None)
 try:
  report(console,brief,offline)
 except (OSError, subprocess.SubprocessError) as err:
  console.print('Status unavailable:',str(err),style='red')
  raise typer.Exit(1)


if __name__ == '__main__':
 typer.run(status)
