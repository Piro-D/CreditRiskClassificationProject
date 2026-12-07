import React from 'react'
import './ExplanationSection.css'

export default function ExplanationSection() {
  return (
    <section className="container model-comparison" id="model-comparison" aria-labelledby="model-comparison-title" tabIndex={-1}>
      <h2 id="model-comparison-title">Model comparison</h2>
      <p className="model-summary">
        We tested five models on the same 300 applicants, including 90 high-risk and 210 low-risk cases.
        We compared overall accuracy, high-risk recall (the share of high-risk cases detected), and high-risk
        F1 (which balances recall and precision). Gradient Boosting had the highest accuracy and F1.
        Naive Bayes tied for the highest recall and flagged more low-risk applicants than Gradient Boosting.
      </p>

      <div className="model-interpretations">
        <article className="panel">
          <h3>Gradient Boosting</h3>
          <p className="model-role">Best overall performance</p>
          <p>
            Detected 61 of 90 high-risk applicants and flagged 40 of 210 low-risk applicants.
            This model offers a balance between catching risky cases and limiting false positives.
          </p>
        </article>

        <article className="panel">
          <h3>Naive Bayes</h3>
          <p className="model-role">Prioritizes high-risk detection</p>
          <p>
            Detected 73 of 90 high-risk applicants and flagged 73 of 210 low-risk applicants.
            It catches more high-risk cases at the cost of more false positives.
          </p>
        </article>
      </div>
    </section>
  )
}
