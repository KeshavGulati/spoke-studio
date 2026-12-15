import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProjectPicker from "../components/compare/ProjectPicker.jsx";
import ComparisonCanvas from "../components/compare/ComparisonCanvas.jsx";
import PairwiseScores from "../components/compare/PairwiseScores.jsx";
import { apiJSON, loadImageData } from "../utils/comparisonImages.js";
import { pairwiseIoU, toBinaryMask } from "../utils/maskComparison.js";
import { findCommonFrames } from "../utils/commonFrames.js";
import "./compare.css";

const MASK_COLORS = [
  [64, 235, 205],
  [255, 121, 94],
  [137, 151, 255],
  [255, 218, 133],
  [213, 126, 255],
  [98, 181, 255],
];

function frameUrl(projectId, index, mask = false) {
  return `/api/projects/${projectId}/frames/${index}${mask ? "/mask" : ""}`;
}

export default function ComparePage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [details, setDetails] = useState({});
  const [frameName, setFrameName] = useState("");
  const [source, setSource] = useState(null);
  const [masks, setMasks] = useState([]);
  const [opacity, setOpacity] = useState(0.45);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingComparison, setLoadingComparison] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const session = await apiJSON("/api/session");
        if (!session.user) {
          navigate("/login", { replace: true });
          return;
        }
        const projectList = await apiJSON("/api/projects");
        if (active) setProjects(projectList.filter((project) => project.count > 0));
      } catch (reason) {
        if (active) setError(reason.message);
      }
    }
    initialize();
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (selectedIds.length < 2) {
      setDetails({});
      setFrameName("");
      return;
    }

    let active = true;
    setLoadingDetails(true);
    setError("");
    Promise.all(
      selectedIds.map(async (id) => [id, await apiJSON(`/api/projects/${id}`)]),
    )
      .then((entries) => {
        if (active) setDetails(Object.fromEntries(entries));
      })
      .catch((reason) => {
        if (active) setError(reason.message);
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });
    return () => {
      active = false;
    };
  }, [selectedIds]);

  const selectedProjects = useMemo(
    () => selectedIds.map((id) => details[id]).filter(Boolean),
    [selectedIds, details],
  );

  const commonFrames = useMemo(() => {
    if (selectedProjects.length !== selectedIds.length || selectedProjects.length < 2) {
      return [];
    }
    return findCommonFrames(selectedProjects);
  }, [selectedProjects, selectedIds.length]);

  useEffect(() => {
    if (!commonFrames.some((frame) => frame.name === frameName)) {
      setFrameName(commonFrames[0]?.name || "");
    }
  }, [commonFrames, frameName]);

  useEffect(() => {
    if (
      !frameName ||
      selectedProjects.length < 2 ||
      !commonFrames.some((frame) => frame.name === frameName)
    ) {
      setSource(null);
      setMasks([]);
      return;
    }

    let active = true;
    setLoadingComparison(true);
    setError("");
    async function loadComparison() {
      try {
        const primary = selectedProjects[0];
        const primaryIndex = primary.frames.findIndex((frame) => frame.name === frameName);
        const [sourceImage, ...maskImages] = await Promise.all([
          loadImageData(frameUrl(primary.id, primaryIndex)),
          ...selectedProjects.map((project) => {
            const index = project.frames.findIndex((frame) => frame.name === frameName);
            return loadImageData(frameUrl(project.id, index, true));
          }),
        ]);
        const nextMasks = selectedProjects.map((project, index) => {
          const frame = project.frames.find((candidate) => candidate.name === frameName);
          return {
            id: project.id,
            name: project.name,
            saved: frame.saved,
            color: MASK_COLORS[index % MASK_COLORS.length],
            pixels: toBinaryMask(maskImages[index].data),
          };
        });
        if (active) {
          setSource(sourceImage);
          setMasks(nextMasks);
        }
      } catch (reason) {
        if (active) setError(reason.message);
      } finally {
        if (active) setLoadingComparison(false);
      }
    }
    loadComparison();
    return () => {
      active = false;
    };
  }, [frameName, selectedProjects, commonFrames]);

  const comparisons = useMemo(() => pairwiseIoU(masks), [masks]);

  function toggleProject(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selected) => selected !== id) : [...current, id],
    );
    setSource(null);
    setMasks([]);
    setDetails({});
  }

  return (
    <div className="compare-page">
      <div className="compare-content">
        <div className="compare-heading">
          <div>
            <h2>Compare mask sets</h2>
            <p>Overlay masks for the same source frame and inspect agreement between every pair.</p>
          </div>
          <span>{selectedIds.length} selected</span>
        </div>

        <ProjectPicker
          projects={projects}
          selectedIds={selectedIds}
          onToggle={toggleProject}
          disabled={loadingDetails}
        />

        {selectedIds.length < 2 && (
          <p className="compare-empty">Choose two or more projects to begin comparing masks.</p>
        )}
        {(loadingDetails || loadingComparison) && <p className="compare-loading">Loading comparison…</p>}
        {error && <p className="compare-error" role="alert">{error}</p>}
        {selectedProjects.length >= 2 && !loadingDetails && commonFrames.length === 0 && (
          <p className="compare-empty">These projects have no frames with matching names and dimensions.</p>
        )}

        {commonFrames.length > 0 && (
          <div className="comparison-controls">
            <label>
              Frame
              <select value={frameName} onChange={(event) => setFrameName(event.target.value)}>
                {commonFrames.map((frame) => (
                  <option value={frame.name} key={frame.name}>{frame.name}</option>
                ))}
              </select>
            </label>
            <label>
              Mask opacity <output>{Math.round(opacity * 100)}%</output>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(event) => setOpacity(Number(event.target.value))}
              />
            </label>
          </div>
        )}

        {source && !loadingComparison && (
          <>
            <ComparisonCanvas source={source} masks={masks} opacity={opacity} />
            <PairwiseScores comparisons={comparisons} />
          </>
        )}
      </div>
    </div>
  );
}
