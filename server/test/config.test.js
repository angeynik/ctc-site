import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadConfig } from '../src/config.js'

test('ispmanager: SOCKET и INSTANCE_HOST важнее HOST', () => {
  const c = loadConfig({ SOCKET: '/var/www/u/data/nodejs/0.sock', INSTANCE_HOST: '127.0.0.5', HOST: '0.0.0.0', PORT: '10001' })
  assert.equal(c.socket, '/var/www/u/data/nodejs/0.sock')
  assert.equal(c.host, '127.0.0.5')
  assert.equal(c.port, 10001)
  assert.equal(loadConfig({}).host, '127.0.0.1')
})

test('права на сокет: по умолчанию 660, можно переопределить', () => {
  assert.equal(loadConfig({}).socketMode, 0o660)
  assert.equal(loadConfig({ SOCKET_MODE: '666' }).socketMode, 0o666)
})
