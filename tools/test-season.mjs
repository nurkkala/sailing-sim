import assert from 'node:assert/strict'
import {season} from '../src/world/season.js'
const at=(md,lake='harriet')=>season(Date.parse('2026-'+md+'T17:00Z'),lake)
assert.deepEqual(at('07-15'),{spring:1,fall:0,bare:0})
assert.deepEqual(at('01-05'),{spring:0,fall:0,bare:0})
assert.ok(at('05-05').spring>0&&at('05-05').spring<1)
assert.ok(at('09-15').fall<at('10-01').fall)
assert.ok(at('09-15','apostles').fall>at('09-15').fall)
assert.equal(at('10-20').fall,1)
assert.equal(at('12-31').bare,1)
assert.deepEqual(at('09-23'),season(Date.parse('2026-09-24T04:30Z'),'harriet'))
