import React from 'react'
import './ExplanationSection.css'

const modelPerformance = [
  { name: 'Gradient Boosting', accuracy: '77.0%', recall: '67.8%', f1: '63.9%' },
  { name: 'Logistic Regression', accuracy: '75.3%', recall: '68.9%', f1: '62.6%' },
  { name: 'Random Forest', accuracy: '70.0%', recall: '75.6%', f1: '60.2%' },
  { name: 'Naive Bayes', accuracy: '70.0%', recall: '81.1%', f1: '61.9%' },
  { name: 'K-Nearest Neighbors', accuracy: '65.0%', recall: '81.1%', f1: '58.2%' },
]


export default function ExplanationSection() {
  return (
    <section className="model-comparison" aria-labelledby="model-comparison-title">
      <h1 id="model-comparison-title">Model Comparison</h1>
      <p>
        We compared five classification models on the same 300 test applicants: 90 with bad credit risk and 210 with good credit risk. 
        The models being compared include Gradient Boosting, Logistic Regression, Random Forest, Naive Bayes, and K-Nearest Neighbors.
        We evaluate these models based on the model accuracy, bad-class recall, and f1-class recall. 
        Bad-class recall is especially important to measure how well the model is able to correctly label actual bad risk cases.
        These results are for the selected settings used in this app.
      </p>

      <div className="model-table-wrap">
        <table>
          <thead>
            <tr><th scope="col">Model</th><th scope="col">Accuracy</th><th scope="col">Recall (bad)</th><th scope="col">F1 (bad)</th></tr>
          </thead>
          <tbody>
            {modelPerformance.map(({ name, accuracy, recall, f1 }) => (
              <tr key={name}><th scope="row">{name}</th><td>{accuracy}</td><td>{recall}</td><td>{f1}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>
        Based on these results, the performance of 2 models are worth highlighting.
      </p>
      

      <div className="model-interpretations">

        <article className="panel">
          <span className="best-label">Best overall model</span>
          <h3>Gradient Boosting</h3>
          <p>
            Best for balanced predictive performance, with the highest accuracy and bad-risk F1 among the selected models. 
            It detected 61 of 90 risky applicants and flagged 40 of 210 low-risk applicants as risky.
          </p>
        </article>

        <article className="panel">
          <span className="best-label">Best conservative model</span>
          <h3>Naive Bayes</h3>
          <p>
            Best when avoiding risky loans matters more than rejecting low-risk applicants. 
            It detected 73 of 90 risky applicants, but also flagged 73 of 210 low-risk applicants. 
          </p>
        </article>

      </div>

      <div className="business-objectives">
        <p>
          The 'best' model for bad credit classification depends on what the business objective is for the credit provider.
        </p>
        <ul>
          <li>
            If the objective is a balance between detecting risk applicants and accepting low-risk applicants,
            then <strong>Gradient Boosting</strong> is better.
          </li>
          <li>
            If the objective is to minimize risk of approving any bad-risk loans,
            then <strong>Naive Bayes</strong> is the better model. But it will more likely reject low-risk loans as well.
          </li>
        </ul>
      </div>
    </section>
  )
}
