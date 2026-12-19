import router from '@adonisjs/core/services/router'
import server from '@adonisjs/core/services/server'

server.errorHandler(() => import('../src/core/errors/handler.js'))
server.use([() => import('@adonisjs/cors/cors_middleware')])

router.use([() => import('@adonisjs/core/bodyparser_middleware')])
