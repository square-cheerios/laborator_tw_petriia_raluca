import { useState } from 'react'

export default function FormularDestinatie({
  onAdd,
  seTrimite,
}) {
  const [valori, setValori] = useState({
    oras: '',
    tara: '',
    zile: '',
  })

  const [erori, setErori] = useState({})

  function handleChange(event) {
    const { name, value } = event.target

    setValori((curent) => ({
      ...curent,
      [name]: value,
    }))
  }

  function valideaza(valori) {
    const eroriNoi = {}

    if (valori.oras.trim().length < 2) {
      eroriNoi.oras = 'Orașul are cel puțin două caractere.'
    }

    if (valori.tara.trim() === '') {
      eroriNoi.tara = 'Țara este obligatorie.'
    }

    const zileNumar = Number(valori.zile)

    if (
      valori.zile === '' ||
      Number.isNaN(zileNumar) ||
      zileNumar < 1 ||
      zileNumar > 30
    ) {
      eroriNoi.zile = 'Numărul de zile este între 1 și 30.'
    }

    return eroriNoi
  }

  function handleSubmit(event) {
    event.preventDefault()

    const eroriNoi = valideaza(valori)
    setErori(eroriNoi)

    if (Object.keys(eroriNoi).length > 0) {
      return
    }

    onAdd({
      oras: valori.oras.trim(),
      tara: valori.tara.trim(),
      zile: Number(valori.zile),
      vizitat: false,
    })

    setValori({
      oras: '',
      tara: '',
      zile: '',
    })

    setErori({})
  }

  return (
    <form
      className="formular"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="camp">
        <input
          name="oras"
          type="text"
          placeholder="Oraș"
          value={valori.oras}
          onChange={handleChange}
          className={erori.oras ? 'invalid' : ''}
        />

        {erori.oras && (
          <p className="eroare-camp">
            {erori.oras}
          </p>
        )}
      </div>

      <div className="camp">
        <input
          name="tara"
          type="text"
          placeholder="Țară"
          value={valori.tara}
          onChange={handleChange}
          className={erori.tara ? 'invalid' : ''}
        />

        {erori.tara && (
          <p className="eroare-camp">
            {erori.tara}
          </p>
        )}
      </div>

      <div className="camp">
        <input
          name="zile"
          type="number"
          placeholder="Zile"
          value={valori.zile}
          onChange={handleChange}
          className={erori.zile ? 'invalid' : ''}
        />

        {erori.zile && (
          <p className="eroare-camp">
            {erori.zile}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={seTrimite}
      >
        {seTrimite ? 'Se trimite...' : 'Adaugă'}
      </button>
    </form>
  )
}