import type { Binary } from '@itrocks/property-type'

export class BinaryRecord
{
	bytes?: Binary
	name = ''
}

export class CaseCollision
{
	first  = ''
	second = ''
}

export class IndexedRecord
{
	pairKey   = ''
	related   = new RelatedRecord()
	sourceKey = ''
	tenantKey = ''
}

export class PrimaryCollision
{
	value = ''
}

export class RelatedRecord
{
	code = ''
}

export class RelationCollision
{
	related = new RelatedRecord()
	value   = ''
}

export class RepresentativeCollision
{
	value = ''
}
