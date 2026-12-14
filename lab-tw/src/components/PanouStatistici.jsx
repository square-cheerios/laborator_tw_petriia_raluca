import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    async function incarcaStatistici() {
      setIncarcare(true)

      try {
        const date = await getStatistici(prag, tara)

        setStatistici(date)
        setEroare(null)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarcaStatistici()
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <div className="filtre-statistici">
        <label>
          Cel puțin
          <input
            type="number"
            min="1"
            value={prag}
            onChange={(event) =>
              setPrag(event.target.value)
            }
          />
          zile
        </label>

        <label>
          Țara
          <input
            type="text"
            placeholder="Toate țările"
            value={tara}
            onChange={(event) =>
              setTara(event.target.value)
            }
          />
        </label>
      </div>

      {incarcare && (
        <p className="stare">
          Se încarcă statisticile...
        </p>
      )}

      {eroare && (
        <p className="stare eroare">
          {eroare}
        </p>
      )}

      {!incarcare && !eroare && statistici && (
        <ul>
          <li>
            Destinații: {statistici.destinatii}
          </li>

          <li>
            Total zile: {statistici.zile}
          </li>

          <li>
            Media: {statistici.medie} zile
          </li>
        </ul>
      )}
    </section>
  )
}