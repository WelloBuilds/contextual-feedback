import router from '@adonisjs/core/services/router'

router.get('/health', ({ response }) => {
	return response.json({ status: 'ok' })
})
