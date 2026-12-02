import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

async function request(path, options) {
  const response = await fetch(path, options)
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The prediction server is unavailable.')
  }
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'The prediction server is unavailable.')
  return data
}

function Mark({ kind = 'chart' }) {
  return <span className={`mark mark--${kind}`} aria-hidden="true"><i /><i /><i /></span>
}

function Field({ field, value, onChange }) {
  const id = `field-${field.key}`
  const props = { id, name: field.key, value: value ?? '', required: true,
    onChange: (event) => onChange(field.key, event.target.value) }

  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      {field.options ? (
        <div className="select-wrap">
          <select {...props} title={field.options.find((option) => option.value === value)?.label}>
            <option value="" disabled>Select an option</option>
            {field.options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      ) : (
        <input {...props} type="number" min="1" max={Number.MAX_SAFE_INTEGER} step="1"
          placeholder={{ amount: 'e.g. 3,200', duration: 'e.g. 18', age: 'e.g. 34' }[field.key]}
          aria-describedby={field.hint ? `${id}-hint` : undefined} />
      )}
      {field.hint && <small id={`${id}-hint`}>{field.hint}</small>}
    </div>
  )
}

function Risk({ result }) {
  return <span className={`risk risk--${result.risk}`}>{result.risk === 'bad' ? 'Bad risk' : 'Good risk'}</span>
}

const percentage = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

function Results({ schema, predictions, busy, headingRef }) {
  const best = schema.models.find(({ id }) => id === schema.best_model)
  const bestResult = predictions?.[best.id]

  return (
    <aside className="results panel" aria-labelledby="results-title" aria-busy={busy}>
      <div className="results-heading">
        <div className="section-icon"><Mark /></div>
        <div>
          <h2 id="results-title" ref={headingRef} tabIndex={-1}>Prediction results</h2>
          <p>Compare the five trained models.</p>
        </div>
      </div>

      <div className="best-card">
        <span className="best-label"><span aria-hidden="true">✦</span> Best model</span>
        <h3>{best.name}</h3>
        {bestResult ? (
          <div className="best-result">
            <Risk result={bestResult} />
            <div className="probability">
              <span>Estimated bad risk</span>
              <strong>{percentage.format(bestResult.bad_probability)}</strong>
            </div>
          </div>
        ) : (
          <div className="awaiting"><Mark kind="pulse" /><span>{busy ? 'Calculating predictions…' : 'Awaiting prediction'}</span></div>
        )}
      </div>

      <div className="other-results">
        <div className="comparison-labels"><h3>Other models</h3><span>Estimated bad risk</span></div>
        <ul>
          {schema.models.filter(({ id }) => id !== best.id).map(({ id, name }) => {
            const result = predictions?.[id]
            return (
              <li key={id}>
                <div className="comparison-model"><span>{name}</span>{result && <Risk result={result} />}</div>
                <span className={result ? 'result-value' : 'muted'}>
                  {result ? percentage.format(result.bad_probability) : '—'}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="results-note">Each model uses its own cutoff to classify good or bad credit risk.</p>
    </aside>
  )
}

function Assessment({ schema }) {
  const [values, setValues] = useState({})
  const [predictions, setPredictions] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const headingRef = useRef(null)
  const fields = schema.groups.flatMap(({ fields }) => fields)
  const completed = fields.filter(({ key }) => values[key] !== undefined && values[key] !== '').length

  useEffect(() => {
    if (predictions && headingRef.current) {
      headingRef.current.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 900px)').matches) {
        headingRef.current.closest('aside').scrollIntoView({ block: 'start' })
      }
    }
  }, [predictions])

  function edit(nextValues) {
    setValues(nextValues)
    setPredictions(null)
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    setPredictions(null)
    try {
      const payload = Object.fromEntries(fields.map(({ key, options }) => [key, options ? values[key] : Number(values[key])]))
      const { predictions: results } = await request('/api/predict', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      })
      setPredictions(Object.fromEntries(results.map((result) => [result.id, result])))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="workspace-grid">
      <form className="panel form-panel" onSubmit={submit}>
        <div className="form-heading">
          <div>
            <h2>Application details</h2>
            <p>{completed} of {fields.length} fields completed</p>
          </div>
          <button className="button button--secondary" type="button" disabled={busy}
            onClick={() => edit(Object.fromEntries(Object.entries(schema.example).map(([key, value]) => [key, String(value)])))}>
            Load example
          </button>
        </div>

        {schema.groups.map((group) => (
          <fieldset className="field-group" key={group.title} disabled={busy} aria-labelledby={`heading-${group.icon}`}>
            <h3 id={`heading-${group.icon}`}><span className="section-icon"><Mark kind={group.icon} /></span>{group.title}</h3>
            <div className="fields">
              {group.fields.map((field) => (
                <Field key={field.key} field={field} value={values[field.key]}
                  onChange={(key, value) => edit({ ...values, [key]: value })} />
              ))}
            </div>
          </fieldset>
        ))}

        <div className="form-footer">
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions">
            <button className="button button--primary" disabled={busy} type="submit">
              <Mark kind="pulse" />{busy ? 'Calculating…' : 'Predict credit risk'}
            </button>
            <button className="button button--secondary" disabled={busy || completed === 0} type="button"
              onClick={() => edit({})}>Clear form</button>
          </div>
        </div>
      </form>
      <Results schema={schema} predictions={predictions} busy={busy} headingRef={headingRef} />
    </div>
  )
}

function App() {
  const [schema, setSchema] = useState(null)
  const [error, setError] = useState('')

  async function loadSchema() {
    setError('')
    try {
      setSchema(await request('/api/schema'))
    } catch {
      setError('Unable to connect to the local prediction server. Start the server and try again.')
    }
  }

  useEffect(() => { loadSchema() }, [])

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand"><span className="brand-icon"><Mark /></span>Credit Risk</div>
          <span className="dataset">South German Credit dataset</span>
        </div>
      </header>
      <main className="container">
        <div className="intro">
          <h1>Credit risk assessment</h1>
          <p>Enter the applicant’s details to predict credit risk across five models.</p>
        </div>
        {schema ? <Assessment schema={schema} /> : (
          <div className="panel loading-panel">
            {error ? <><p className="error" role="alert">{error}</p><button className="button button--secondary" onClick={loadSchema}>Try again</button></>
              : <p role="status">Loading application form…</p>}
          </div>
        )}
        <footer>Data mining project <span aria-hidden="true">·</span> <a href="https://doi.org/10.24432/c5qg88">Dataset documentation</a></footer>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
