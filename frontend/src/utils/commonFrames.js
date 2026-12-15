function hasMatchingFrame(project, frame) {
  return project.frames.some(
    (candidate) =>
      candidate.name === frame.name &&
      candidate.width === frame.width &&
      candidate.height === frame.height,
  );
}

export function findCommonFrames(projects) {
  if (projects.length < 2) return [];
  const [primary, ...others] = projects;
  return primary.frames.filter((frame) =>
    others.every((project) => hasMatchingFrame(project, frame)),
  );
}
