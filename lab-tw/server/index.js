import { jurnal } from './jurnal.js'
import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import statistici from './rute/statistici.js'
import jurnalRouter from './rute/jurnal.js'
import auth from './rute/auth.js'
import { cereToken } from './autentificare.js'

const app = express()

app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

app.use(jurnal)
app.use(cors())
app.use(express.json())

app.get('/api/destinatii', async (req, res) => {
  try {
    const [randuri] = await pool.query(
      'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id'
    )

    res.json(
      randuri.map((d) => ({
        ...d,
        id: String(d.id),
        vizitat: Boolean(d.vizitat),
      }))
    )
  } catch (error) {
    console.error(error)

    res.status(500).json({
      eroare: 'Eroare de server.',
    })
  }
})

app.post('/api/destinatii', cereToken, async (req, res) => {
  try {
    const { oras, tara, zile } = req.body

    if (
      typeof oras !== 'string' ||
      oras.trim() === '' ||
      typeof tara !== 'string' ||
      tara.trim() === '' ||
      !Number.isInteger(zile) ||
      zile < 1 ||
      zile > 30
    ) {
      return res.status(400).json({
        eroare: 'Date invalide.',
      })
    }

    const orasCurat = oras.trim()
    const taraCurata = tara.trim()

    const [rezultat] = await pool.query(
      `INSERT INTO destinatii
       (oras, tara, zile, vizitat)
       VALUES (?, ?, ?, ?)`,
      [orasCurat, taraCurata, zile, false]
    )

    res.status(201).json({
      id: String(rezultat.insertId),
      oras: orasCurat,
      tara: taraCurata,
      zile,
      vizitat: false,
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      eroare: 'Eroare de server.',
    })
  }
})

app.patch('/api/destinatii/:id', cereToken, async (req, res) => {
  try {
    const id = req.params.id
    const { vizitat } = req.body

    const [rezultat] = await pool.query(
      'UPDATE destinatii SET vizitat = ? WHERE id = ?',
      [vizitat, id]
    )

    if (rezultat.affectedRows === 0) {
      return res.status(404).json({
        eroare: 'Destinația nu există.',
      })
    }

    const [randuri] = await pool.query(
      'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
      [id]
    )

    const destinatie = randuri[0]

    res.json({
      ...destinatie,
      id: String(destinatie.id),
      vizitat: Boolean(destinatie.vizitat),
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      eroare: 'Eroare de server.',
    })
  }
})

app.delete('/api/destinatii/:id', cereToken, async (req, res) => {
  try {
    const id = req.params.id

    const [rezultat] = await pool.query(
      'DELETE FROM destinatii WHERE id = ?',
      [id]
    )

    if (rezultat.affectedRows === 0) {
      return res.status(404).json({
        eroare: 'Destinația nu există.',
      })
    }

    res.status(204).end()
  } catch (error) {
    console.error(error)

    res.status(500).json({
      eroare: 'Eroare de server.',
    })
  }
})

app.all('/api/ecou/:id', (req, res) => {
  res.json({
    params: req.params,
    query: req.query,
    body: req.body,
  })
})

app.get('/api/destinatii/caut', async (req, res) => {
  try {
    const oras = req.query.oras ?? ''

    const [randuri] = await pool.query(
      `SELECT id, oras, tara, zile, vizitat
       FROM destinatii
       WHERE oras = ?`,
      [oras]
    )

    res.json(
      randuri.map((d) => ({
        ...d,
        id: String(d.id),
        vizitat: Boolean(d.vizitat),
      }))
    )
  } catch (error) {
    console.error(error)

    res.status(500).json({
      eroare: 'Eroare de server.',
    })
  }
})

app.use('/api/statistici', statistici)
app.use('/api/jurnal', jurnalRouter)
app.use('/api/auth', auth)

const PORT = Number(process.env.PORT) || 3000

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`)
})