import {
  STATE_KEY,
  getRedisConfig,
  getServerPin,
  readJsonBody,
  redisCommand,
  verifyPin,
} from './_lib/redis.js'

const MAX_PAYLOAD_BYTES = 4 * 1024 * 1024 // 4 MB

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  const { configured } = getRedisConfig()
  const { isCustom } = getServerPin()

  if (req.method === 'GET') {
    if (!configured) {
      return res.status(200).json({
        configured: false,
        isCustomPin: isCustom,
        data: null,
      })
    }

    try {
      const raw = await redisCommand(['GET', STATE_KEY])
      const data = raw ? JSON.parse(raw) : null
      return res.status(200).json({
        configured: true,
        isCustomPin: isCustom,
        data,
      })
    } catch (err) {
      console.error('GET /api/shops failed:', err)
      return res.status(502).json({
        configured: true,
        error: 'Не удалось загрузить меню из базы',
      })
    }
  }

  if (req.method === 'POST') {
    const pin = req.headers['x-admin-pin']
    if (!verifyPin(pin)) {
      return res.status(401).json({ error: 'Неверный PIN-код' })
    }

    if (!configured) {
      return res.status(503).json({
        error: 'База Upstash Redis ещё не подключена в Vercel Storage',
      })
    }

    try {
      const body = await readJsonBody(req)
      if (!body || typeof body !== 'object' || !body.shops || typeof body.shops !== 'object') {
        return res.status(400).json({ error: 'Некорректные данные меню' })
      }

      const payload = {
        shops: body.shops,
        defaultShopId: body.defaultShopId,
        updatedAt: new Date().toISOString(),
      }
      const serialized = JSON.stringify(payload)

      if (Buffer.byteLength(serialized, 'utf8') > MAX_PAYLOAD_BYTES) {
        return res.status(413).json({
          error: 'Слишком большой размер данных. Используйте ссылки на фото вместо загрузки больших картинок.',
        })
      }

      await redisCommand(['SET', STATE_KEY, serialized])
      return res.status(200).json({ ok: true, updatedAt: payload.updatedAt })
    } catch (err) {
      console.error('POST /api/shops failed:', err)
      return res.status(502).json({ error: 'Ошибка сохранения в базу' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
