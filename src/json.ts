import { isAnyType }          from '@itrocks/class-type'
import type { Type }          from '@itrocks/class-type'
import { CollectionType }     from '@itrocks/property-type'
import { ReflectClass }       from '@itrocks/reflect'
import { ReflectProperty }    from '@itrocks/reflect'
import { Index }              from '@itrocks/schema'
import { IndexKey }           from '@itrocks/schema'
import { Type as SchemaType } from '@itrocks/schema'
import { JSON }               from '@itrocks/store'
import { storeFormatOf }      from '@itrocks/store'
import { storeOf }            from '@itrocks/store'
import { uniqueOf }           from '@itrocks/unique'

export function jsonDefault(type: SchemaType, value: unknown)
{
	return (type.name === 'json') ? undefined : value
}

export function jsonIndexes(property: ReflectProperty<any>, column: string): Index[] | undefined
{
	if (!jsonType(property)) return
	if (uniqueOf(property.class.type, property.name) !== false) {
		throw new TypeError('Declare @Unique on scalar JSON properties, not the complete JSON document')
	}
	const indexes = new Map<string, Index>()
	const walk    = (parent: ReflectProperty<any>, path: string[], parents: Set<Function>) =>
	{
		const collection = parent.type instanceof CollectionType
		const type       = collection
			? parent.collectionType.elementType.lead
			: parent.type.lead
		if (!isAnyType(type))  return
		if (parents.has(type)) return
		const nested = new Set(parents).add(type)
		const prefix = collection
			? [...path, '*']
			: path
		for (const child of new ReflectClass(type as Type<any>).properties) {
			const storage = storeOf(type as Type, child.name as never)
			if (storage === false) continue
			const key       = ((typeof storage === 'string') && storage) || String(child.name)
			const childPath = [...prefix, key]
			const childType = child.type.lead
			const scalar    =
				(childType === String)                              ? 'string' :
				(childType === Date)                                ? 'datetime' :
				(childType === Number)                              ? 'decimal' :
				((childType === Boolean) || (childType === BigInt)) ? 'integer' :
				undefined
			if (!scalar) {
				walk(child, childPath, nested)
				continue
			}
			const unique = uniqueOf(type as Type, child.name as never)
			if (unique === false) continue
			const name  = (column + '_' + (unique || childPath.join('_'))).replaceAll('*', 'items')
			let   index = indexes.get(name)
			if (!index) {
				index = new Index(name, [], { type: 'unique', unique: true })
				indexes.set(name, index)
			}
			const indexKey = new IndexKey(column)
			indexKey.json  = { path: childPath, type: scalar, array: childPath.includes('*') }
			index.keys.push(indexKey)
		}
	}
	walk(property, [], new Set())
	for (const index of indexes.values()) {
		if (index.keys.filter(key => key.json?.array).length > 1) {
			throw new TypeError('A JSON index can contain only one multi-valued key')
		}
	}
	return [...indexes.values()]
}

export function jsonType(property: ReflectProperty<any>)
{
	return (storeFormatOf(property.class.type, property.name) === JSON)
		? new SchemaType('json')
		: undefined
}
