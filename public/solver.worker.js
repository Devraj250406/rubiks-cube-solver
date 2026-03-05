// public/solver.worker.js
importScripts('https://cdnjs.cloudflare.com/ajax/libs/cubejs/1.3.1/cube.js');

// Initialize solver inside worker
self.Cube.initSolver();

self.onmessage = function(e) {
  const { facelets } = e.data;
  try {
    const cube = self.Cube.fromString(facelets);
    // solve() will now run in the background
    const solution = cube.solve(); 
    self.postMessage({ solution });
  } catch (error) {
    self.postMessage({ error: "Invalid cube state" });
  }
};