export type Pagination = { page: number; perPage: number }

/** Convert validated page parameters into query limit and offset values. */
export function pagination({ page, perPage }: Pagination) {
	return { limit: perPage, offset: (page - 1) * perPage }
}

/** Build a paginated result from the rows and the total matching count. */
export function paginationResult<T>(data: T[], total: number, params: Pagination) {
	const { page, perPage } = params
	return {
		data,
		meta: {
			total,
			page,
			perPage,
			lastPage: Math.max(1, Math.ceil(total / perPage)),
		},
	}
}

