import { useEffect, useState } from 'react'

import {
  getNevizitate,
  totalZile,
} from './utils/destinatii.js'

import {
  getDestinatii,
  postDestinatie,
  patchVizitat,
  stergeDestinatie,
} from './api/destinatii.js'

import {
  citesteSesiune,
  scrieSesiune,
  stergeSesiune,
} from './sesiune.js'

import FormularDestinatie from './components/FormularDestinatie.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import Rezumat from './components/Rezumat.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'

import './App.css'

export default function App() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [eroareOperatie, setEroareOperatie] = useState(null)
  const [cautare, setCautare] = useState('')
  const [seTrimite, setSeTrimite] = useState(false)
  const [sesiune, setSesiune] = useState(citesteSesiune)

  useEffect(() => {
    async function incarcaDestinatii() {
      setIncarcare(true)

      try {
        const date = await getDestinatii()

        setDestinatii(date)
        setEroare(null)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarcaDestinatii()
  }, [])

  function explica(error) {
    if (error.message.includes('401')) {
      return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
    }

    return `Operația nu a reușit: ${error.message}`
  }

  function handleIntrare(token, email) {
    const sesiuneNoua = {
      rol: 'utilizator',
      email,
      token,
    }

    scrieSesiune(sesiuneNoua)
    setSesiune(sesiuneNoua)
    setEroareOperatie(null)
  }

  function handleVizitator() {
    const sesiuneNoua = {
      rol: 'vizitator',
    }

    scrieSesiune(sesiuneNoua)
    setSesiune(sesiuneNoua)
    setEroareOperatie(null)
  }

  function handleIesire() {
    stergeSesiune()
    setSesiune(null)
    setEroareOperatie(null)
  }

  async function handleToggle(id) {
    try {
      setEroareOperatie(null)

      const destinatie = destinatii.find((d) => d.id === id)

      const salvata = await patchVizitat(
        id,
        !destinatie.vizitat,
        sesiune.token
      )

      setDestinatii((curent) =>
        curent.map((d) =>
          d.id === id ? salvata : d
        )
      )
    } catch (error) {
      setEroareOperatie(explica(error))
    }
  }

  async function handleAdd(destinatieNoua) {
    setSeTrimite(true)
    setEroareOperatie(null)

    try {
      const salvata = await postDestinatie(
        destinatieNoua,
        sesiune.token
      )

      setDestinatii((curent) => [
        ...curent,
        salvata,
      ])
    } catch (error) {
      setEroareOperatie(explica(error))
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleSterge(id) {
    try {
      setEroareOperatie(null)

      await stergeDestinatie(
        id,
        sesiune.token
      )

      setDestinatii((curent) =>
        curent.filter((d) => d.id !== id)
      )
    } catch (error) {
      setEroareOperatie(explica(error))
    }
  }

  if (!sesiune) {
    return (
      <PaginaAutentificare
        onIntrare={handleIntrare}
        onVizitator={handleVizitator}
      />
    )
  }

  if (incarcare) {
    return (
      <main>
        <h1>City Explorer</h1>

        <p className="stare">
          Se încarcă destinațiile...
        </p>
      </main>
    )
  }

  if (eroare) {
    return (
      <main>
        <h1>City Explorer</h1>

        <p className="stare eroare">
          {eroare}
        </p>
      </main>
    )
  }

  const autentificat =
    sesiune.rol === 'utilizator'

  const nevizitate =
    getNevizitate(destinatii)

  const text =
    cautare.trim().toLowerCase()

  const afisate = destinatii.filter(
    (d) =>
      d.oras.toLowerCase().includes(text) ||
      d.tara.toLowerCase().includes(text)
  )

  return (
    <main>
      <h1>City Explorer</h1>

      <BaraCont
        sesiune={sesiune}
        onIesire={handleIesire}
      />

      <PanouStatistici />

      <p className="subtitlu">
        Descoperă orașe, planifică următoarea aventură și
        păstrează evidența locurilor pe care vrei să le vizitezi.
      </p>

      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />

      {autentificat ? (
        <FormularDestinatie
          onAdd={handleAdd}
          seTrimite={seTrimite}
        />
      ) : (
        <p className="doar-citire">
          Ești în modul vizitator. Lista poate fi consultată,
          dar destinațiile nu pot fi modificate.
        </p>
      )}

      {eroareOperatie && (
        <p className="stare eroare">
          {eroareOperatie}
        </p>
      )}

      <Cautare
        valoare={cautare}
        onChange={setCautare}
      />

      {destinatii.length === 0 ? (
        <p className="gol">
          Nu există nicio destinație.
        </p>
      ) : afisate.length === 0 ? (
        <p className="gol">
          Niciun rezultat pentru „{cautare}”.
        </p>
      ) : (
        <ListaDestinatii
          destinatii={afisate}
          onToggle={handleToggle}
          onSterge={handleSterge}
          autentificat={autentificat}
        />
      )}
    </main>
  )
}