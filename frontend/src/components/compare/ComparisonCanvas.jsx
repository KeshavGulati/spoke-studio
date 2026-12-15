import React, { useEffect, useRef } from "react";
import { drawComparison } from "../../utils/comparisonImages.js";

export default function ComparisonCanvas({ source, masks, opacity }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current && source) {
      drawComparison(canvasRef.current, source, masks, opacity);
    }
  }, [source, masks, opacity]);

  return (
    <div className="comparison-viewer">
      <div className="comparison-canvas-wrapper">
        <canvas ref={canvasRef} aria-label="Selected masks overlaid on the source frame" />
      </div>
      <div className="comparison-legend" aria-label="Mask colors">
        {masks.map((mask) => (
          <span key={mask.id}>
            <span
              className="comparison-swatch"
              style={{ backgroundColor: `rgb(${mask.color.join(",")})` }}
              aria-hidden="true"
            />
            {mask.name}
            {!mask.saved && <small>No saved mask</small>}
          </span>
        ))}
      </div>
    </div>
  );
}
