import { getServerPin, readJsonBody, verifyPin } from './_lib/redis.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    const { isCustom } = getServerPin()
    return res.status(200).json({ ok: true, isCustomPin: isCustom })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body = await readJsonBody(req)
    const valid = verifyPin(body?.pin)
    if (!valid) {
      return res.status(401).json({ ok: false, error: 'Неверный PIN-код' })
    }
    return res.status(200).json({ ok: true })
  } catch {
    return res.status(400).json({ ok: false, error: 'Некорректный запрос' })
  }
}
