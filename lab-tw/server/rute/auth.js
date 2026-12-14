import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

router.post('/inregistrare', async (req, res, next) => {
  const { email, parola } = req.body

  if (
    typeof email !== 'string' ||
    !email.includes('@')
  ) {
    return res.status(400).json({
      eroare: 'Email invalid.',
    })
  }

  if (
    typeof parola !== 'string' ||
    parola.length < 8
  ) {
    return res.status(400).json({
      eroare: 'Parola trebuie să aibă cel puțin 8 caractere.',
    })
  }

  try {
    const parolaHash = await bcrypt.hash(parola, 10)

    const [rezultat] = await pool.query(
      `INSERT INTO utilizatori
       (email, parola_hash)
       VALUES (?, ?)`,
      [email.trim(), parolaHash]
    )

    res.status(201).json({
      id: String(rezultat.insertId),
      email: email.trim(),
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        eroare: 'Există deja un cont cu acest email.',
      })
    }

    next(error)
  }
})

router.post('/autentificare', async (req, res, next) => {
  const { email, parola } = req.body

  try {
    const [randuri] = await pool.query(
      `SELECT id, email, parola_hash
       FROM utilizatori
       WHERE email = ?`,
      [email]
    )

    const utilizator = randuri[0]

    if (!utilizator) {
      return res.status(401).json({
        eroare: 'Email sau parolă greșite.',
      })
    }

    const parolaCorecta = await bcrypt.compare(
      parola,
      utilizator.parola_hash
    )

    if (!parolaCorecta) {
      return res.status(401).json({
        eroare: 'Email sau parolă greșite.',
      })
    }

    const token = jwt.sign(
      {
        sub: String(utilizator.id),
        email: utilizator.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '2h',
      }
    )

    res.json({
      token,
      email: utilizator.email,
    })
  } catch (error) {
    next(error)
  }
})

export default router