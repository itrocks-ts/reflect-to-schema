import { Day }            from '@itrocks/precision'
import { Millisecond }    from '@itrocks/precision'
import { Minute }         from '@itrocks/precision'
import { Precision }      from '@itrocks/precision'
import { Store }          from '@itrocks/store'
import { storeOf }        from '@itrocks/store'
import assert             from 'node:assert/strict'
import { test }           from 'node:test'
import { ReflectToTable } from '../cjs/reflect-to-schema.js'
import { DateRecord }     from './date.fixture.mjs'

Store('date_record')(DateRecord)

test('optional and required Date properties are non-nullable with zero date defaults', () => {
	const columns = new ReflectToTable().convert(DateRecord).columns.filter(column => column.name !== 'id')
	assert.equal(columns.length, 2)
	for (const column of columns) {
		assert.equal(column.canBeNull, false)
		assert.equal(column.default, '0000-00-00')
	}
})

test('date columns use the maximum precision for their type and default', () => {
	Precision(Day, Millisecond)(DateRecord.prototype, 'optionalDate')
	Precision(Minute)(DateRecord.prototype, 'requiredDate')
	const columns = new ReflectToTable().convert(DateRecord).columns
	const precise = columns.find(column => column.name === storeOf(DateRecord, 'optionalDate'))
	const minutes = columns.find(column => column.name === storeOf(DateRecord, 'requiredDate'))
	assert.equal(precise.type.name, 'datetime')
	assert.equal(precise.type.precision, 3)
	assert.equal(precise.default, '0000-00-00 00:00:00.000')
	assert.equal(minutes.type.name, 'datetime')
	assert.equal(minutes.type.precision, undefined)
	assert.equal(minutes.default, '0000-00-00 00:00:00')
})

test('numeric precision does not turn a date into a datetime', () => {
	Precision(2)(DateRecord.prototype, 'requiredDate')
	const columns = new ReflectToTable().convert(DateRecord).columns
	const date    = columns.find(column => column.name === storeOf(DateRecord, 'requiredDate'))
	assert.equal(date.type.name, 'date')
	assert.equal(date.default, '0000-00-00')
})
