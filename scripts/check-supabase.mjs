import { createClient } from '@supabase/supabase-js'
import { existsSync } from 'node:fs'

if (existsSync('.env.local')) {
  process.loadEnvFile('.env.local')
}

const url = process.env.VITE_SUPABASE_URL?.trim() ?? ''
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? ''

console.log(`URL_CONFIGURED: ${url ? 'yes' : 'no'}`)
console.log(`KEY_CONFIGURED: ${key ? 'yes' : 'no'}`)
if (url) {
  console.log(`URL_VALUE: ${url}`)
}

if (!url || !key) {
  console.log('SDK_COMMUNICATION: not_run')
  console.log(
    'DETAIL: Falta la publishable key en .env.local. No se inventó ninguna credencial y no se consultó PostgREST.',
  )
  process.exit(2)
}

const supabase = createClient(url, key)
const { data, error } = await supabase
  .from('__encontraloose_connection_probe__')
  .select('*')
  .limit(1)

if (!error) {
  console.log('SDK_COMMUNICATION: unexpected_empty_error')
  console.log(`ROW_COUNT: ${data?.length ?? 0}`)
  process.exit(1)
}

const message = `${error.message} ${error.code ?? ''} ${error.details ?? ''}`
const reachedApi =
  error.code === 'PGRST205' ||
  error.code === '42P01' ||
  /could not find the table/i.test(message) ||
  /schema cache/i.test(message) ||
  /does not exist/i.test(message)

if (reachedApi) {
  console.log('SDK_COMMUNICATION: ok')
  console.log(`CODE: ${error.code ?? ''}`)
  console.log(
    'DETAIL: El SDK llegó a PostgREST. La tabla de prueba no existe y no se creó ninguna tabla.',
  )
  process.exit(0)
}

console.log('SDK_COMMUNICATION: failed')
console.log(`CODE: ${error.code ?? ''}`)
console.log(`DETAIL: ${error.message}`)
process.exit(1)
