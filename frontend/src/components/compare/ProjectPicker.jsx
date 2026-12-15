import React from "react";

export default function ProjectPicker({ projects, selectedIds, onToggle, disabled }) {
  return (
    <fieldset className="compare-picker" disabled={disabled}>
      <legend>Mask sets to compare</legend>
      <p>Select at least two projects with matching image names and dimensions.</p>
      <div className="compare-project-grid">
        {projects.map((project) => (
          <label className="compare-project" key={project.id}>
            <input
              type="checkbox"
              checked={selectedIds.includes(project.id)}
              onChange={() => onToggle(project.id)}
            />
            <span>
              <strong>{project.name}</strong>
              <small>
                {project.count} frames · {project.annotated} saved masks
              </small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
