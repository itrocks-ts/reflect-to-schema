import { File }          from '@itrocks/class-file'
import { fileURLToPath } from 'node:url'

export class DateRecord
{
	optionalDate = undefined
	requiredDate = undefined
}
File(fileURLToPath(import.meta.url))(DateRecord)
