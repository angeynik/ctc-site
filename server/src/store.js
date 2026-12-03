import { mkdir, appendFile, readFile, writeFile, rename } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

/**
 * Файловое хранилище:
 *  leads.jsonl   — архив всех заявок (одна JSON-строка на заявку);
 *  pending.json  — заявки, ещё не доставленные в Telegram;
 *  bot-state.json — offset long polling.
 */
export async function createStore(dir) {
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const files = {
    leads: join(dir, 'leads.jsonl'),
    pending: join(dir, 'pending.json'),
    bot: join(dir, 'bot-state.json'),
  }

  async function readJson(file, fallback) {
    try { return JSON.parse(await readFile(file, 'utf8')) } catch (e) {
      if (e.code === 'ENOENT') return fallback
      throw e
    }
  }
  async function writeJson(file, data) {
    const tmp = `${file}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify(data, null, 2), { mode: 0o600 })
    await rename(tmp, file)
  }

  let pending = await readJson(files.pending, [])
  // Последовательная запись очереди, чтобы параллельные заявки не затирали друг друга.
  let chain = Promise.resolve()
  const savePending = () => (chain = chain.then(() => writeJson(files.pending, pending)))

  return {
    async addLead(lead) {
      const record = { id: randomUUID(), createdAt: new Date().toISOString(), ...lead }
      await appendFile(files.leads, JSON.stringify(record) + '\n', { mode: 0o600 })
      pending.push(record)
      await savePending()
      return record
    },
    pendingLeads() { return [...pending] },
    async updatePending(id, patch) {
      pending = pending.map((l) => (l.id === id ? { ...l, ...patch } : l))
      await savePending()
    },
    async markDelivered(id) {
      pending = pending.filter((l) => l.id !== id)
      await savePending()
    },
    async getBotOffset() { return (await readJson(files.bot, {})).offset || 0 },
    async setBotOffset(offset) { await writeJson(files.bot, { offset }) },
  }
}
