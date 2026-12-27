import assert from 'node:assert/strict'
import {lakeClock} from '../src/sim/ship-clock.js'

const july=Date.parse('2026-07-18T20:00:00Z')
const clock=lakeClock('apostles')
assert.equal(clock.epoch(''),july)
assert.deepEqual(clock.read(july+14035),{time:'3:00:14 PM',date:'Jul 18, 2026',zone:'CT',seconds:10814})
for(const lake of ['apostles','dowling','harriet','portage']){
 const {epoch,read,localTime}=lakeClock(lake)
 const eastern=lake==='portage'
 assert.equal(epoch('2026-07-18T15:00'),july-(eastern?3600000:0))
 assert.equal(read(july).zone,eastern?'ET':'CT')
 assert.equal(localTime(july),eastern?'4:00 PM':'3:00 PM')
 assert.equal(epoch('2026-01-01T12:00'),Date.parse(eastern?'2026-01-01T17:00Z':'2026-01-01T18:00Z'))
 const midnight=read(epoch('2026-12-31T23:59')+60000)
 assert.equal(midnight.time,'12:00:00 AM')
 assert.equal(midnight.date,'Jan 1, 2027')
 assert.equal(midnight.seconds,0)
 assert.equal(read(epoch('2026-03-08T01:59')+60000).time,'3:00:00 AM')
 assert.equal(read(epoch('2026-11-01T01:59')+60000).time,'1:00:00 AM')
 assert.equal(read(epoch('2026-07-18T12:30')).seconds,1800)
}
console.log('Lake clocks agree across time zones, noon, midnight and daylight saving changes')
