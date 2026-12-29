import { Type as TargetType } from '@itrocks/class-type'
import { formerNameOf }       from '@itrocks/former-name'
import { ReflectClass }       from '@itrocks/reflect'
import { ReflectProperty }    from '@itrocks/reflect'
import { toColumn }           from '@itrocks/rename'
import { Column }             from '@itrocks/schema'
import { Type }               from '@itrocks/schema'
import { storeOf }            from '@itrocks/store'
import { jsonDefault }        from './json'
import { ToType }             from './to-type'

export class ToColumn
{

	toType = new ToType()

	convertMultiple<T extends object = object>(type: TargetType<T>): Column[]
	{
		const columns = [new Column('id', this.idType(), { autoIncrement: true })]
		for (const property of new ReflectClass(type).properties) {
			const column = this.convertProperty(property)
			if (!column) continue
			columns.push(column)
		}
		return columns
	}

	convertProperty<T extends object>(property: ReflectProperty<T>): Column | undefined
	{
		const storage = storeOf(property.class.type, property.name)
		if (storage === false) return
		const propertyType = this.toType.convert<T>(property)
		const relation     = this.toType.isId(property, propertyType)
		const suffix       = relation ? '_id' : ''
		const type         = relation
			? this.idType()
			: propertyType
		const formerNames = formerNameOf(property.class.type, property.name).flatMap(propertyName =>
		{
			const name = toColumn(propertyName)
			// Also accept a former SQL column name supplied explicitly for a relation.
			return (relation && name.endsWith(suffix))
				? [name + suffix, name]
				: [name + suffix]
		})

		const date         = type && ['date', 'datetime'].includes(type.name)
		const emptyDefault =
			property.type.optional    ? null :
			(type?.name === 'string') ? '' :
			undefined
		const emptyDate =
			(type?.name === 'date')  ? '0000-00-00' :
			(date && type.precision) ? ('0000-00-00 00:00:00.' + '0'.repeat(type.precision)) :
			'0000-00-00 00:00:00'
		return type
			? new Column(storage + suffix, type, {
				canBeNull: date ? false : property.type.optional,
				default:   jsonDefault(type, property.defaultValue ?? (date ? emptyDate : emptyDefault)),
				formerNames
			})
			: undefined
	}

	idType()
	{
		return new Type('integer', { maxValue: 2e9, signed: false, zeroFill: false })
	}

}
