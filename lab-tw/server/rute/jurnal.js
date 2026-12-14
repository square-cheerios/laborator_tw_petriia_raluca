import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/raport', async (req, res) => {
  try {
    const metoda = req.query.metoda ?? ''

    let sql = `
      SELECT
        metoda,
        cale,
        COUNT(*) AS cereri,
        ROUND(AVG(durata_ms), 1) AS medie_ms
      FROM jurnal
    `

    const valori = []

if (metoda !== '') {
  sql += ' WHERE metoda = ?'
  valori.push(metoda)
}

    sql += `
      GROUP BY metoda, cale
      ORDER BY cereri DESC
      LIMIT 10
    `

    console.log(sql)

    const [randuri] = await pool.query(sql, valori)

    res.json(
      randuri.map((r) => ({
        ...r,
        medie_ms: Number(r.medie_ms),
      }))
    )
  } catch (error) {
    console.error(error)

    res.status(500).json({
      eroare: 'Eroare de server.',
    })
  }
})

export default router