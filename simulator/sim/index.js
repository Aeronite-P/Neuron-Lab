// Node entry point: loads every file of the simulator and returns the shared NV object.
// (A browser page or Web Worker loads the same files with <script> / importScripts instead.)
const NV = require('./nv.js');
require('./swc.js'); require('./geometry.js'); require('./hh.js'); require('./cell.js'); require('./solver.js');
module.exports = NV;
