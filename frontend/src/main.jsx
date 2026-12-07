import './styles.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import logo from '../Logo.svg'
import creditPhoto from './CreditImage.hero.jpg'
import ExplanationSection from './ExplanationSection'
import ComparisonSection from './ComparisonSection'

function App() {
  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero-photo"
          src={creditPhoto}
          alt="Two people exchanging banknotes across a desk"
          width="1800"
          height="1201"
          fetchPriority="high"
        />

        <div className="hero-bar">

          <div className="brand-pill">
            <img src={logo} alt="" width="23" height="23" />
            <span>Credit Risk Classification</span>
          </div>

          <nav className="hero-nav" aria-label="Jump to section">
            <a href="#model-comparison" aria-label="Model comparison" title="Model comparison">
              <span className="hero-info-icon" aria-hidden="true">i</span>
            </a>

            <a href="#assessment" aria-label="Application form" title="Application form">
              <span aria-hidden="true">✎</span>
            </a>

          </nav>

        </div>

        <div className="container hero-content">

          <div className="hero-copy">
            <h1 id="hero-title">Credit Risk Classification</h1>
            <p>Comparing the performances of five different models trained on the south german credit dataset to assess the credit risk of loan applicants.</p>
            <ul className="hero-members" aria-label="Group members">
              <li>Jason Nicholas Rahardjo - 2802411411</li>
              <li>Bryan Vincent - 2802557232</li>
              <li>Yohannes Adrian - 2802404721</li>
              <li>Georgius Brandon - 2802407465</li>
              <li>Duard Elbert - 2820405642</li>
            </ul>
          </div>

        </div>

      </section>

      <ExplanationSection />

      <ComparisonSection />

    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
