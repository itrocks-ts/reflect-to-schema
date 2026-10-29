import assert             from 'node:assert/strict'
import { test }           from 'node:test'
import { Store }          from '@itrocks/store'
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
