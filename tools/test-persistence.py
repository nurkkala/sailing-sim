"""Check that settings and the sail in progress survive a reload, and that bad or missing storage is harmless."""
import json, math, os, re, sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=os.environ.get('BASE_URL','http://localhost:3000/')
settingsKey='sailing-sim:v1:settings'
def sailKey(lake,boat):return 'sailing-sim:v1:sail:'+lake+':'+boat
ready="document.querySelector('#pressure').textContent.includes('inHg')"
resumed="document.querySelector('#status').textContent==='Resumed your last sail'"

class Sail:
    """One browser profile, so each group of checks starts with empty storage."""
    def __init__(self,browser,script=None):
        self.context=browser.new_context(viewport={'width':900,'height':700})
        if script:self.context.add_init_script(script)
        self.page=self.context.new_page()
        self.page.set_default_timeout(90000)
        self.errors=[]
        self.page.on('pageerror',lambda e:(self.errors.append(str(e)),print('Error',e)))
        self.page.on('dialog',lambda d:d.accept())
    def el(self,id):return self.page.locator('#'+id)
    def js(self,code):return self.page.evaluate(code)
    def open(self,query):
        assert self.page.goto(url+query).ok
        self.page.wait_for_function(ready)
    def reload(self):
        self.page.reload()
        self.page.wait_for_function(ready)
    def notice(self):
        # The notice is written on the first frame, the same one that fills the instruments.
        return self.js(resumed)
    def chart(self,on=True):
        if self.el('chart').is_visible()!=on:self.page.keyboard.press('m')
        self.el('chart').wait_for(state='visible' if on else 'hidden')
    def where(self):
        """Position, heading and route as the chart plotter reports them. Opening the chart pauses the sail."""
        self.chart()
        lat,lon=map(float,re.match(r'([\d.]+)° N · ([\d.]+)° W',self.el('boatCoords').text_content()).groups())
        return {'lat':lat,'lon':lon,'course':self.el('course').text_content(),'route':self.el('routeCount').text_content()}
    def stored(self,key):return self.js('localStorage.getItem(%s)'%json.dumps(key))
    def setting(self,id,value):
        self.el('settings').click()
        self.el('tabSail' if id=='rate' else 'tabWeather').click()
        self.el(id).select_option(value)
        self.el('close').click()
    def close(self):
        assert not self.errors,self.errors
        self.context.close()

def minutes(text):
    h,m,half=re.match(r'(\d+):(\d+):\d{2} (AM|PM)',text).groups()
    return (int(h)%12+(12 if half=='PM' else 0))*60+int(m)
def apart(p,q):return math.hypot(p['lat']-q['lat'],(p['lon']-q['lon'])*.68)
def near(p,q):return apart(p,q)<.0005
def at_start(sail,start):
    here=sail.where()
    return near(here,start) and here['course']==start['course'] and here['route']=='Tap water to add a waypoint'

def voyage(browser,lake,boat,otherBoat,otherLake,fast):
    query='?lake='+lake+'&boat='+boat
    s=Sail(browser)
    s.open(query)
    assert not s.notice()
    start=s.where()
    s.chart(False)
    auto=s.el('auto').is_checked()
    weather=s.el('scenario').input_value()
    print(lake,boat,'start',start,'auto',auto,'weather',weather)

    # Sail away from the start under a faster passage speed, turning first.
    s.setting('rate',fast)
    # Turn by heading, not by time, so a fast machine does not swing the bow into the wind.
    s.page.keyboard.down('d')
    s.page.wait_for_function("Math.abs(parseInt(document.querySelector('#course').textContent)-%d)>=15"%int(start['course'][:-1]))
    s.page.keyboard.up('d')
    # A slow machine runs the simulation behind the clock, so allow plenty of tries. It stops as soon as she is far enough.
    for attempt in range(36):
        s.page.wait_for_timeout(5000)
        here=s.where()
        s.chart(False)
        if apart(here,start)>.0015 and here['course']!=start['course']:break
    else:raise AssertionError('The boat did not sail far enough: %s'%here)
    s.chart()
    for rx,ry in [(.5,.5),(.54,.62),(.42,.45),(.6,.4),(.45,.35),(.35,.6),(.65,.7),(.3,.3)]:
        r=s.el('chart').bounding_box()
        s.page.mouse.click(r['x']+r['width']*rx,r['y']+r['height']*ry)
        if s.el('routeCount').text_content()=='2 waypoints':break
    assert s.el('routeCount').text_content()=='2 waypoints',s.el('leg').text_content()
    s.chart(False)
    s.el('settings').click()
    s.page.locator('#tabSail').click()
    s.el('rate').select_option('1')
    s.page.locator('#tabWeather').click()
    s.el('wxSetting').select_option('fog')
    s.page.locator('#tabSail').click()
    s.el('auto').set_checked(not auto)
    s.el('close').click()
    before=s.where()
    clock=s.el('clock').text_content()
    s.reload()
    assert s.notice(),s.el('status').text_content()
    after=s.where()
    print(' saved',before,'\n restored',after,'notice shown')
    assert near(before,after) and before['course']==after['course'] and after['route']=='2 waypoints',(before,after)
    assert not near(after,start)
    assert s.el('auto').is_checked()!=auto
    assert s.el('scenario').input_value()=='fog' and s.el('wxSetting').input_value()=='fog'
    assert s.el('rate').input_value()=='1'
    # The simulated clock carries on from where it stopped.
    resumedClock=s.el('clock').text_content()
    assert 0<=minutes(resumedClock)-minutes(clock)<=3,(clock,resumedClock)
    s.chart(False)
    s.page.wait_for_function('!('+resumed+')')
    print(' settings restored: auto',not auto,'weather fog; sim clock',clock,'->',resumedClock,'; notice cleared')

    s.setting('clockMode','now')

    # A trim key unticks automatic trim without a change event. It must still be remembered.
    s.el('settings').click();s.page.locator('#tabSail').click();s.el('auto').set_checked(True);s.el('close').click()
    s.page.keyboard.press('w')
    assert not s.el('auto').is_checked()
    s.reload()
    assert s.notice() and not s.el('auto').is_checked()
    assert s.el('clockMode').input_value()=='now' and s.el('dateTime').is_disabled()
    print(' automatic trim unticked by a trim key stayed off; real-time clock mode kept')

    # A link's weather wins for that visit and does not replace the stored choice.
    s.open(query+'&weather=storm')
    assert s.el('scenario').input_value()=='storm' and s.notice()
    s.open(query)
    assert s.el('scenario').input_value()=='fog'
    print(' ?weather=storm won over stored fog, and fog returned without it')

    # Other boats, other lakes and the showcase view start from their own places.
    for other in ['?lake='+lake+'&boat='+otherBoat,'?lake='+otherLake,query+'&view=shore']:
        s.open(other)
        assert not s.notice(),other
        here=s.where()
        assert s.el('routeCount').text_content()=='Tap water to add a waypoint',other
        if 'view' in other:assert near(here,start) and here['course']==start['course'],(other,here)
        s.chart(False)
        s.page.wait_for_timeout(1500)
        print(' no sail picked up by',other,here)
    s.open(query)
    assert s.notice()
    again=s.where()
    assert near(again,after) and again['route']=='2 waypoints',again
    s.chart(False)
    print(' original sail still resumed afterwards',again)

    # Restart sail: nothing to resume after a reload.
    assert s.stored(sailKey(lake,boat))
    s.page.keyboard.press(' ')
    s.page.locator('#break .reset').click()
    s.page.wait_for_timeout(300)
    assert s.stored(sailKey(lake,boat)) is None
    s.reload()
    assert not s.notice() and at_start(s,start)
    print(' Restart sail then reload: fresh start',s.where())

    # Restart here: build up a sail again, then restart from the chart plotter.
    def underway():
        s.chart()
        r=s.el('chart').bounding_box()
        for rx,ry in [(.5,.5),(.54,.62),(.42,.45),(.6,.4)]:
            s.page.mouse.click(r['x']+r['width']*rx,r['y']+r['height']*ry)
            if s.el('routeCount').text_content()!='Tap water to add a waypoint':break
        assert s.el('routeCount').text_content()=='1 waypoint',s.el('leg').text_content()
        s.chart(False)
        # Closing the chart saves, a moment after the dialog disappears.
        s.page.wait_for_function('localStorage.getItem(%s)!==null'%json.dumps(sailKey(lake,boat)))
    underway()
    s.reload()
    assert s.notice()
    s.chart()
    s.el('go').click()
    s.page.wait_for_timeout(300)
    assert s.stored(sailKey(lake,boat)) is None
    s.reload()
    assert not s.notice() and at_start(s,start)
    print(' Restart here then reload: fresh start')

    # Start new sail for the same lake and boat.
    underway()
    s.el('settings').click()
    s.page.locator('#tabBoat').click()
    with s.page.expect_navigation():s.el('launch').click()
    s.page.wait_for_function(ready)
    assert not s.notice() and at_start(s,start)
    assert s.el('scenario').input_value()=='fog'
    print(' Start new sail: fresh start at',s.page.url)
    # The address now matches the launch settings, so this launch is a plain reload.
    underway()
    s.el('settings').click()
    s.page.locator('#tabBoat').click()
    address=s.page.url
    with s.page.expect_navigation():s.el('launch').click()
    s.page.wait_for_function(ready)
    assert s.page.url==address and not s.notice() and at_start(s,start)
    print(' Start new sail with an unchanged address: fresh start')
    s.close()

def wind_settings(browser):
    s=Sail(browser)
    s.open('?lake=dowling&boat=sloop&weather=clear')
    for force,knots,direction in [('0','0','180'),('5','19','0')]:
        s.el('settings').click()
        s.page.locator('#tabWeather').click()
        s.el('beaufort').select_option(force)
        s.el('direction').fill(direction)
        s.el('close').click()
        s.reload()
        assert s.el('direction').input_value()==direction
        assert s.el('strength').input_value()==knots
        assert s.el('beaufort').input_value()==force
        if force=='0':assert s.el('wind').text_content()=='0.0'
    # The chosen force also outlives a restart, which discards the saved sail, and a change of boat on the same lake.
    s.el('pause').click()
    s.page.locator('#break .reset').click()
    assert s.el('beaufort').input_value()=='5'
    s.reload()
    assert s.el('strength').input_value()=='19' and s.el('beaufort').input_value()=='5'
    s.open('?lake=dowling&boat=sunfish&weather=clear')
    assert s.el('strength').input_value()=='19' and s.el('beaufort').input_value()=='5'
    s.page.wait_for_function("+document.querySelector('#wind').textContent>12")
    # Another lake keeps its own wind.
    s.open('?lake=harriet&boat=sloop&weather=clear')
    assert s.el('strength').input_value()=='9',s.el('strength').input_value()
    s.close()
    print('Calm, Beaufort force and wind direction survived reloads, a restart and a change of boat')

def passage_speed(browser):
    s=Sail(browser)
    s.open('?lake=apostles')
    s.setting('rate','60')
    s.open('?lake=harriet')
    assert s.el('rate').input_value()=='5' and s.el('rate').locator('option').count()==2
    s.page.wait_for_timeout(1000)
    s.open('?lake=apostles')
    assert s.el('rate').input_value()=='60'
    print('Passage speed 60× shows as 5× on Lake Harriet and is still 60× back on Superior')
    s.close()

garbage=[
 ('not JSON',{settingsKey:'{oops',sailKey('apostles','cutter'):'<html>',sailKey('dowling','sloop'):''}),
 ('wrong types',{settingsKey:'{"auto":"yes","rate":"999","weather":"hurricane","clock":5}',
  sailKey('apostles','cutter'):'{"x":"12","z":null,"a":1e999,"track":"none"}',sailKey('dowling','sloop'):'[1,2,3]'}),
 ('ashore, out of bounds and broken shapes',{settingsKey:'null',
  sailKey('apostles','cutter'):json.dumps({'x':99000,'z':99000,'a':10,'speed':3,'simTime':60,'epoch':1.78e12,'locationId':0,'trims':[30,30,30],'waypoints':[],'track':[990000,990000],'fix':None}),
  sailKey('dowling','sloop'):json.dumps({'x':0,'z':0,'a':400,'speed':-3,'simTime':60,'epoch':1.78e12,'locationId':77,'trims':[30,30],'waypoints':[[1,2]],'track':[1,'x'],'fix':{'x':1}})}),
 ('on Madeline Island and a bad track',{settingsKey:'"text"',
  sailKey('apostles','cutter'):json.dumps({'x':2105,'z':29570,'a':10,'speed':3,'simTime':60,'epoch':1.78e12,'locationId':0,'trims':[30,30,30],'waypoints':[],'track':[21050,295700],'fix':None}),
  sailKey('dowling','sloop'):json.dumps({'x':0,'z':0,'a':40,'speed':3,'simTime':60,'epoch':1.78e12,'locationId':0,'trims':[30,30,30],'waypoints':[],'track':[0,0,1.5,None],'fix':None})}),
]
def corrupt(browser):
    for name,values in garbage:
        # Planted before the app's own scripts run, on the first visit only.
        s=Sail(browser,'if(!sessionStorage.planted){sessionStorage.planted=1;for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v)}'%json.dumps(values))
        for query,key in [('?lake=apostles',sailKey('apostles','cutter')),('?lake=dowling',sailKey('dowling','sloop'))]:
            s.open(query)
            assert not s.notice()
            assert s.el('scenario').input_value()=='showers' and s.el('rate').input_value()=='1'
            assert s.stored(key)!=values[key]
            fresh=s.where()
            assert fresh['route']=='Tap water to add a waypoint'
            s.chart(False)
            s.page.keyboard.down('a');s.page.wait_for_timeout(1500);s.page.keyboard.up('a')
        print('Garbage ('+name+') ignored and discarded')
        s.close()

blocked=[
 ('Storage methods throw',"for(const k of ['getItem','setItem','removeItem'])Storage.prototype[k]=()=>{throw new DOMException('blocked','SecurityError')}"),
 ('localStorage itself throws',"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})"),
 ('localStorage is missing',"Object.defineProperty(window,'localStorage',{value:undefined})"),
]
def unavailable(browser):
    for name,script in blocked:
        s=Sail(browser,script)
        for query in ['?lake=apostles','?lake=harriet&boat=sunfish']:
            s.open(query)
            start=s.where()
            s.chart(False)
            s.setting('wxSetting','clear')
            s.page.keyboard.down('d');s.page.wait_for_timeout(2500);s.page.keyboard.up('d')
            s.page.wait_for_timeout(5000)
            s.chart()
            r=s.el('chart').bounding_box()
            s.page.mouse.click(r['x']+r['width']*.5,r['y']+r['height']*.5)
            here=s.where()
            assert here['course']!=start['course'],here
            s.chart(False)
            s.page.keyboard.press(' ')
            s.page.locator('#break .reset').click()
            s.reload()
            assert not s.notice() and at_start(s,start)
            assert s.el('scenario').input_value()=='showers'
        print(name+': loads, sails, restarts and reloads with no page errors')
        s.close()

with sync_playwright() as p:
    browser=chromium(p)
    wanted=sys.argv[1:] or ['apostles','harriet','wind','speed','corrupt','unavailable']
    if 'apostles' in wanted:voyage(browser,'apostles','cutter','sloop','dowling','20')
    if 'harriet' in wanted:voyage(browser,'harriet','sloop','sunfish','apostles','5')
    if 'wind' in wanted:wind_settings(browser)
    if 'speed' in wanted:passage_speed(browser)
    if 'corrupt' in wanted:corrupt(browser)
    if 'unavailable' in wanted:unavailable(browser)
    browser.close()
print('Persistence checks passed')
