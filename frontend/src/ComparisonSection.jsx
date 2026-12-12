import React, { useEffect, useRef, useState } from 'react'
import './ComparisonSection.css'

async function request(path, options) {
  const response = await fetch(path, options)
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The prediction server is unavailable.')
  }
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'The prediction server is unavailable.')
  return data
}

function getSchema() {
  return request('/api/schema')
}

function predictCreditRisk(application) {
  return request('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(application),
  })
}

const percentage = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

const modelObjectives = [
  {
    id: 'gradient_boosting',
    label: 'Best overall model',
    description: 'Best overall predictive performance.',
  },
  {
    id: 'naive_bayes',
    label: 'Best conservative model',
    description: 'Prioritizes avoiding risky loans.',
  },
]



export default function ComparisonSection() {
  const [schema, setSchema] = useState(null)
  const [error, setError] = useState('')

  async function loadSchema() {
    setError('')
    try {
      setSchema(await getSchema())
    } catch {
      setError('Unable to connect to the local prediction server. Start the server and try again.')
    }
  }

  useEffect(() => { loadSchema() }, [])

  return (
    <section className="assessment-section" id="assessment" aria-labelledby="assessment-title" tabIndex={-1}>
      <div className="container">
        <div className="intro">
          <h2 id="assessment-title">Credit risk assessment</h2>
          <p>Enter the applicant’s details to predict credit risk across five models.</p>
        </div>
        {schema ? <Assessment schema={schema} /> : (
          <div className="panel loading-panel">
            {error ? (
              <>
                <p className="error" role="alert">{error}</p>
                <button className="button button--secondary" onClick={loadSchema}>Try again</button>
              </>
            ) : (
              <p role="status">Loading application form…</p>
            )}
          </div>
        )}
      </div>
    </section>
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

  function edit(nextValues) {
    setValues(nextValues)
    setPredictions(null)
    setError('')
  }

  function updateField(key, value) {
    edit({ ...values, [key]: value })
  }

  function loadExample() {
    edit(Object.fromEntries(Object.entries(schema.example).map(([key, value]) => [key, String(value)])))
  }

  function clear() {
    edit({})
  }

  async function predict() {
    if (busy) return
    setBusy(true)
    setError('')
    setPredictions(null)
    try {
      const application = Object.fromEntries(fields.map(({ key, options }) => [
        key, options ? values[key] : Number(values[key]),
      ]))
      const { predictions: results } = await predictCreditRisk(application)
      setPredictions(Object.fromEntries(results.map((result) => [result.id, result])))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (predictions && headingRef.current) {
      headingRef.current.focus({ preventScroll: true })
    }
  }, [predictions])

  function submit(event) {
    event.preventDefault()
    predict()
  }

  return (
    <div className="workspace-grid">
      <ApplicationForm
        groups={schema.groups}
        values={values}
        completed={completed}
        busy={busy}
        error={error}
        onSubmit={submit}
        onFieldChange={updateField}
        onLoadExample={loadExample}
        onClear={clear}
      />
      <PredictionResults models={schema.models} predictions={predictions} busy={busy} headingRef={headingRef} />
    </div>
  )
}

function ApplicationForm({
  groups, values, completed, busy, error, onSubmit, onFieldChange, onLoadExample, onClear,
}) {
  const fieldCount = groups.reduce((total, group) => total + group.fields.length, 0)

  return (
    <form className="panel" onSubmit={onSubmit}>
      <div className="form-heading">
        <div>
          <h2>Application details</h2>
          <p>{completed} of {fieldCount} fields completed</p>
        </div>
        <button className="button button--secondary" type="button" disabled={busy}
          onClick={onLoadExample}>
          Load example
        </button>
      </div>

      {groups.map((group) => (
        <fieldset className="field-group" key={group.title} disabled={busy} aria-labelledby={`heading-${group.icon}`}>
          <h3 id={`heading-${group.icon}`}>{group.title}</h3>
          <div className="fields">
            {group.fields.map((field) => (
              <FormField key={field.key} field={field} value={values[field.key]}
                onChange={onFieldChange} />
            ))}
          </div>
        </fieldset>
      ))}

      <div className="form-footer">
        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="button button--primary" disabled={busy} type="submit">
            {busy ? 'Calculating…' : 'Predict credit risk'}
          </button>
          <button className="button button--secondary" disabled={busy || completed === 0} type="button"
            onClick={onClear}>Clear form</button>
        </div>
      </div>
    </form>
  )
}

function FormField({ field, value, onChange }) {
  const id = `field-${field.key}`
  const props = {
    id,
    name: field.key,
    value: value ?? '',
    required: true,
    onChange: (event) => onChange(field.key, event.target.value),
  }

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
        placeholder={{ amount: 'e.g. 48540800 (Rp48,540,800)', duration: 'e.g. 18', age: 'e.g. 34' }[field.key]}
        aria-describedby={field.hint ? `${id}-hint` : undefined} />
      )}
      {field.hint && <small id={`${id}-hint`}>{field.hint}</small>}
    </div>
  )
}

function PredictionResults({ models, predictions, busy, headingRef }) {
  const featuredModels = modelObjectives.map((objective) => ({
    ...models.find(({ id }) => id === objective.id),
    ...objective,
  }))
  const otherModels = models.filter(({ id }) => !modelObjectives.some((objective) => objective.id === id))

  return (
    <aside className="results panel" aria-labelledby="results-title" aria-busy={busy}>
      <div className="results-heading">
        <div>
          <h2 id="results-title" ref={headingRef} tabIndex={-1}>Prediction results</h2>
          <p>Compare the five trained models.</p>
        </div>
      </div>

      {featuredModels.map(({ id, name, label, description }) => {
        const result = predictions?.[id]
        return (
          <div className="best-card" key={id}>
            <span className="best-label">{label}</span>
            <h3>{name}</h3>
            <p className="model-objective">{description}</p>
            {result ? (
              <div className="best-result">
                <RiskBadge result={result} />
                <div className="probability">
                  <span>Estimated bad risk</span>
                  <strong>{percentage.format(result.bad_probability)}</strong>
                </div>
              </div>
            ) : (
              <div className="awaiting"><span>{busy ? 'Calculating predictions…' : 'Awaiting prediction'}</span></div>
            )}
          </div>
        )
      })}

      <div className="other-results">
        <div className="comparison-labels"><h3>Other models</h3><span>Estimated bad risk</span></div>
        <ul>
          {otherModels.map(({ id, name }) => {
            const result = predictions?.[id]
            return (
              <li key={id}>
                <div className="comparison-model"><span>{name}</span>{result && <RiskBadge result={result} />}</div>
                <span className={result ? 'result-value' : 'muted'}>
                  {result ? percentage.format(result.bad_probability) : '—'}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}

function RiskBadge({ result }) {
  return (
    <span className={`risk risk--${result.risk}`}>
      {result.risk === 'bad' ? 'Bad risk' : 'Good risk'}
    </span>
  )
}

