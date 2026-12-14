const API_URL = 'http://localhost:3000/api'

export async function inregistrare(email, parola) {
  const response = await fetch(`${API_URL}/auth/inregistrare`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      parola,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.eroare ?? 'Înregistrarea nu a reușit.')
  }

  return data
}

export async function autentificare(email, parola) {
  const response = await fetch(`${API_URL}/auth/autentificare`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      parola,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.eroare ?? 'Autentificarea nu a reușit.')
  }

  return data
}