"""Exercise the report against real local refs without contacting GitHub."""
import io
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import status
from rich.console import Console


class StatusTests(unittest.TestCase):
 def setUp(self):
  tmp = tempfile.TemporaryDirectory()
  self.addCleanup(tmp.cleanup)
  repo = patch.object(status,'root',Path(tmp.name))
  repo.start()
  self.addCleanup(repo.stop)
  self.git('init','-q','-b','main')
  self.git('commit','--allow-empty','-m','First')
  for name in status.sites:
   self.git('update-ref','refs/remotes/origin/'+name,'HEAD')
  self.git('symbolic-ref','refs/remotes/origin/HEAD','refs/remotes/origin/main')

 def git(self,*args):
  return status.git('-c','user.name=Test','-c','user.email=test@example.org',
   '-c','commit.gpgsign=false',*args)

 def render(self,brief=False,offline=True,width=80):
  buf = io.StringIO()
  status.report(Console(file=buf,width=width,markup=False,highlight=False,
   emoji=False,force_terminal=False),brief,offline)
  return buf.getvalue()

 def test_offline(self):
  with patch.object(status,'github',side_effect=AssertionError):
   text = self.render()
  self.assertIn('Clean',text)
  self.assertIn('Offline',text)
  self.assertNotIn('origin/HEAD',text)
  self.assertNotIn('\033',text)
  self.assertEqual(text.count('Up to date'),2)
  self.assertNotIn('BRANCHES',self.render(brief=True))

 def test_ranges_and_literal_output(self):
  self.git('commit','--allow-empty','-m','[bold]Test[/bold]')
  self.git('update-ref','refs/remotes/origin/preview','HEAD')
  self.git('commit','--allow-empty','-m','Test preview')
  self.git('update-ref','refs/remotes/origin/main','HEAD')
  (status.root/'unsaved').touch()
  text = self.render()
  self.assertIn('?? unsaved',text)
  self.assertIn('AWAITING PREVIEW  ·  1 commit',text)
  self.assertIn('Test preview',text.split('AWAITING PRODUCTION')[0])
  self.assertIn('[bold]Test[/bold]',text.split('AWAITING PRODUCTION')[1])
  self.assertLessEqual(max(map(len,self.render(width=44).splitlines())),44)

 def test_fetch_failure(self):
  self.git('remote','add','origin',str(status.root/'missing'))
  self.git('update-ref','-d','refs/remotes/origin/preview')
  with patch.object(status,'github',side_effect=AssertionError):
   text = self.render(offline=False)
  self.assertIn('unverified',text)
  self.assertIn('Missing source',text)
  self.assertNotIn('Up to date',text)

 def test_exact_run(self):
  jobs = [dict(name='browser (1)',conclusion='success'),dict(name='browser (2)',conclusion='failure')]
  run = dict(headBranch='main',headSha='abc',jobs=jobs,conclusion='failure',url='run-url')
  with patch.object(status,'github',side_effect=[[{'databaseId':42}],run]):
   result, details, url = status.main_tests('abc')
  self.assertEqual((result,url),('Failure','run-url'))
  self.assertIn('1/2 browser jobs passed',details)
  self.assertIn('Failed: browser (2)',details)
  for key, value in [('headBranch','feature/other'),('headSha','xyz')]:
   with patch.object(status,'github',side_effect=[[{'databaseId':42}],{**run,key:value}]):
    self.assertEqual(status.main_tests('abc')[0],'Unverified')

 def test_logic_only_push(self):
  jobs = [dict(name='logic',conclusion='success'),dict(name='browser',conclusion='skipped')]
  run = dict(headBranch='main',headSha='abc',jobs=jobs,conclusion='success',url='run-url')
  with patch.object(status,'github',side_effect=[[{'databaseId':42}],run]):
   self.assertEqual(status.main_tests('abc'),('Success','Logic only','run-url'))

 def test_missing_gh_and_stale_pages(self):
  with patch.object(subprocess,'run',side_effect=FileNotFoundError):
   self.assertEqual(status.main_tests('abc')[0],'Unavailable')
   self.assertEqual(status.pages_build('abc'),'Unavailable')
  with patch.object(status,'github',return_value={'commit':'old','status':'built'}):
   self.assertIn('differs',status.pages_build('new'))
   self.assertEqual(status.pages_build('old'),'Built')
