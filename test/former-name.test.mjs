import assert             from 'node:assert/strict'
import { test }           from 'node:test'
import { FormerName }     from '@itrocks/former-name'
import { Store }          from '@itrocks/store'
import { ReflectToTable } from '../cjs/reflect-to-schema.js'
import { IndexedRecord }  from './unique.fixture.mjs'
import { RelatedRecord }  from './unique.fixture.mjs'

test('ReflectToTable adds the relation suffix to former column names', () => {
	Store('indexed_record')(IndexedRecord)
	Store('related_record')(RelatedRecord)
	FormerName('formerKey')(IndexedRecord.prototype, 'pairKey')
	FormerName('oldRelation', 'original_relation_id')(IndexedRecord.prototype, 'related')

	const columns = new ReflectToTable().convert(IndexedRecord).columns
	assert.deepEqual(columns.find(column => column.name === 'pair_key').formerNames, ['former_key'])
	assert.deepEqual(columns.find(column => column.name === 'related_id').formerNames, [
		'old_relation_id', 'original_relation_id_id', 'original_relation_id'
	])
})
