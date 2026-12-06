import './styles.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import Header from './Header'
import ExplanationSection from './ExplanationSection'
import ComparisonSection from './ComparisonSection'

function App() {
  return (
    <>
      <Header />
      <main className="container">
        <ExplanationSection />


        <hr className="section-divider" />

        
        <ComparisonSection />
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
