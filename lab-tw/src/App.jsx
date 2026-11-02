import { useState } from 'react'

import { destinatii as destinatiiInitiale } from './data/destinatii.js'

import {
  getNevizitate,
  totalZile,
  marcheazaVizitat,
  adaugaDestinatie,
  stergeDestinatie,
} from './utils/destinatii.js'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import Rezumat from './components/Rezumat.jsx'

import './App.css'

export default function App() {
  const [destinatii, setDestinatii] = useState(destinatiiInitiale)

  const nevizitate = getNevizitate(destinatii)

  function handleToggle(id) {
  setDestinatii((curent) =>
    marcheazaVizitat(curent, id)
  )
}
function handleAdd(destinatieNoua) {
  setDestinatii((curent) =>
    adaugaDestinatie(curent, destinatieNoua)
  )
}
function handleDelete(id) {
  setDestinatii((curent) =>
    stergeDestinatie(curent, id)
  )
}
  return (
    <main>
      <h1>City Explorer</h1>
      <p className="subtitlu">
  Descoperă orașe, planifică următoarea aventură și păstrează evidența locurilor pe care vrei să le vizitezi.
</p>

      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />
      <FormularDestinatie onAdd={handleAdd} />
      <ListaDestinatii
  destinatii={destinatii}
  onToggle={handleToggle}
  onDelete={handleDelete}
/>
    </main>
  )
}