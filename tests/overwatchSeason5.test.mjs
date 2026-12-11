import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

test('The current hero catalog includes Hudson and matches the default player roles', async t => {
  // OWBT source uses Vite-resolved extensionless imports, as its existing workflow tests do.
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, logLevel: 'error' })
  t.after(() => server.close())
  const { OW_HEROES, OW_HERO_BY_ID, OW_HEROES_BY_ROLE } = await server.ssrLoadModule('/src/data/overwatch/heroes.js')
  const { OW_DATA_VERSION } = await server.ssrLoadModule('/src/data/overwatch/version.js')
  const { createDefaultPlayers } = await server.ssrLoadModule('/src/project/defaults/defaultParticipants.js')
  assert.equal(OW_HEROES.length, 55)
  assert.equal(OW_HERO_BY_ID.sombra.role, 'support')
  assert.equal(OW_HERO_BY_ID.doctrine.role, 'support')
  const hudson = OW_HERO_BY_ID.hudson
  assert.ok(OW_HEROES_BY_ROLE.damage.includes(hudson))
  assert.equal(hudson.icon, '/heroes/damage/hudson.png')
  assert.equal(hudson.rosterIcon, '/roster/damage/hudson.png')
  assert.equal(OW_DATA_VERSION, 'owbt-2026.12-season6')
  for (const player of createDefaultPlayers()) {
    for (const heroId of player.primaryHeroes) {
      assert.equal(OW_HERO_BY_ID[heroId]?.role, player.role, player.id + ': ' + heroId)
    }
  }
})
