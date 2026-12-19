const { createServer } = require('node:http')
const next = require('next')

process.env.NODE_ENV ??= 'production'
const app = next({ dev: false })
const handleRequest = app.getRequestHandler()

function fail(error) {
  console.error(error)
  process.exitCode = 1
}

app.prepare().then(() => {
  createServer(handleRequest)
    .on('error', fail)
    .listen(Number(process.env.PORT ?? 3000), process.env.HOST)
}).catch(fail)
