import { Type as TargetType } from '@itrocks/class-type'
import { formerNameOf }       from '@itrocks/former-name'
import { ReflectClass }       from '@itrocks/reflect'
import { ReflectProperty }    from '@itrocks/reflect'
import { toColumn }           from '@itrocks/rename'
import { Column }             from '@itrocks/schema'
import { Type }               from '@itrocks/schema'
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
		const propertyType = this.toType.convert<T>(property)
		const relation     = this.toType.isId(property, propertyType)
		const suffix       = relation ? '_id'         : ''
		const type         = relation ? this.idType() : propertyType
		const formerNames  = formerNameOf(property.class.type, property.name).flatMap(propertyName => {
			const name = toColumn(propertyName)
			// Also accept a former SQL column name supplied explicitly for a relation.
			return (relation && name.endsWith(suffix))
				? [name + suffix, name]
				: [name + suffix]
		})

		const date      = type && ['date', 'datetime'].includes(type.name)
		const emptyDate = (type?.name === 'date') ? '0000-00-00' : '0000-00-00 00:00:00'
		return type
			? new Column(toColumn(property.name) + suffix, type, {
				canBeNull:   date ? false : property.type.optional,
				default:     property.defaultValue ?? (date ? emptyDate : (property.type.optional ? null : undefined)),
				formerNames
			})
			: undefined
	}

	idType()
	{
		return new Type('integer', { maxValue: 2e9, signed: false, zeroFill: false })
	}

}
