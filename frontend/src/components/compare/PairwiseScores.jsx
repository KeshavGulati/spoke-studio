import React from "react";

export default function PairwiseScores({ comparisons }) {
  return (
    <section className="comparison-scores" aria-labelledby="pairwise-title">
      <h2 id="pairwise-title">Pairwise IoU scores</h2>
      <div className="comparison-table-wrapper">
        <table>
          <thead>
            <tr>
              <th>First mask</th>
              <th>Second mask</th>
              <th>Intersection</th>
              <th>Union</th>
              <th>IoU</th>
            </tr>
          </thead>
          <tbody>
            {comparisons.map((comparison) => (
              <tr key={`${comparison.firstId}-${comparison.secondId}`}>
                <td>{comparison.firstName}</td>
                <td>{comparison.secondName}</td>
                <td>{comparison.intersection.toLocaleString()}</td>
                <td>{comparison.union.toLocaleString()}</td>
                <td>
                  <strong>{(comparison.iou * 100).toFixed(2)}%</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
