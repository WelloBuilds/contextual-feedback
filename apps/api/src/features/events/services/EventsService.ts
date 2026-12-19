import { db } from '../../../db/index.js'
import { events } from '../../../models/event.model.js'
import type { Event } from '../../ingestion/types/eventType.js'

export default class EventsService {
	// ------------------------------------------------------------
	// MARK: Create Events
	// ------------------------------------------------------------
	public static async create(values: Event[]) {
		await db.insert(events).values(values)
	}
}
