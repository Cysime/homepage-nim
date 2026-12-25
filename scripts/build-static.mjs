import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const apiDir = path.join(root, 'app', 'api')
const stashDir = path.join(root, '.api-static-stash')

const hasApi = fs.existsSync(apiDir)

try {
  if (hasApi) {
    fs.renameSync(apiDir, stashDir)
  }
  execSync('npx next build', {
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: 'true' },
  })
  console.log('\n✅ Pure static HTML exported to ./out (ready for Tencent Cloud SCF / COS / EdgeOne)')
} finally {
  if (fs.existsSync(stashDir)) {
    fs.renameSync(stashDir, apiDir)
  }
}
