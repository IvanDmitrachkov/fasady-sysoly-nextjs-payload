const { spawnSync } = require('node:child_process')
const { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } = require('node:fs')
const { createRequire } = require('node:module')
const { dirname, join, resolve } = require('node:path')
const { DatabaseSync } = require('node:sqlite')

const releaseRoot = resolve(__dirname, '..')
const requireFromNext = createRequire(require.resolve('next/package.json'))
const { loadEnvConfig } = requireFromNext('@next/env')

function readMigrationHistory(databasePath) {
  if (!existsSync(databasePath)) return []

  const database = new DatabaseSync(databasePath, { readOnly: true })
  try {
    database.exec('PRAGMA busy_timeout = 10000')
    const table = database.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'payload_migrations'").get()
    return table ? database.prepare('SELECT name, batch FROM payload_migrations').all() : []
  } finally {
    database.close()
  }
}

function deployMigrations(appRoot) {
  loadEnvConfig(appRoot, false)
  if (!process.env.PAYLOAD_SECRET) {
    throw new Error('Set PAYLOAD_SECRET in the application .env.production.local before deploying.')
  }

  const dataDir = resolve(appRoot, process.env.DATA_DIR || 'data')
  const databasePath = join(dataDir, 'payload.db')
  const migrationDir = join(releaseRoot, 'src/migrations')
  const names = readdirSync(migrationDir)
    .filter((name) => name.endsWith('.ts') && name !== 'index.ts')
    .map((name) => name.slice(0, -3))
  const history = readMigrationHistory(databasePath)

  for (const { name, batch } of history) {
    if (batch === -1) throw new Error('This database was updated in Payload dev mode. Review it before migrating.')
    if (!names.includes(name)) throw new Error(`The release is missing applied migration ${name}.`)

    const deployedFile = join(appRoot, 'src/migrations', `${name}.ts`)
    if (existsSync(deployedFile) && !readFileSync(deployedFile).equals(readFileSync(join(migrationDir, `${name}.ts`)))) {
      throw new Error(`Migration ${name} is already applied. Add a new migration instead of editing it.`)
    }
  }

  const pending = names.filter((name) => !history.some((entry) => entry.name === name))
  if (!pending.length) {
    console.log('No pending Payload migrations.')
    return
  }

  if (existsSync(databasePath)) {
    const backupsDir = join(dirname(appRoot), 'shared', 'backups')
    mkdirSync(backupsDir, { recursive: true, mode: 0o700 })
    const backupPath = join(mkdtempSync(join(backupsDir, 'payload-')), 'payload.db')
    const database = new DatabaseSync(databasePath, { readOnly: true })
    try {
      database.exec('PRAGMA busy_timeout = 10000')
      database.prepare('VACUUM INTO ?').run(backupPath)
    } finally {
      database.close()
    }
    console.log(`SQLite backup: ${backupPath}`)
  }

  const result = spawnSync(process.execPath, ['node_modules/payload/bin.js', 'migrate'], {
    cwd: releaseRoot,
    env: { ...process.env, NODE_ENV: 'production', DATA_DIR: dataDir },
    stdio: ['ignore', 'inherit', 'inherit'],
    timeout: 300_000,
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('Payload migration failed. Deployment stopped.')

  const applied = readMigrationHistory(databasePath)
  if (pending.some((name) => !applied.some((entry) => entry.name === name))) {
    throw new Error('Payload did not record every pending migration. Deployment stopped.')
  }
}

try {
  if (!process.argv[2]) throw new Error('Pass the absolute directory of the deployed application.')
  deployMigrations(process.argv[2])
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
