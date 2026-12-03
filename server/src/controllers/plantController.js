import RecyclingPlant from '../models/RecyclingPlant.js';
import PlantLog from '../models/PlantLog.js';
import { ah, httpError, rangeFromQuery } from '../utils/utils.js';
import { plantStats } from '../services/statsService.js';

export const list = ah(async (req, res) => {
  const { start, end } = rangeFromQuery(req.query, 30);
  res.json(await plantStats(start, end));
});

export const getLogs = ah(async (req, res) => {
  const { start, end } = rangeFromQuery(req.query, 60);
  const logs = await PlantLog.find({ plant: req.params.id, date: { $gte: start, $lte: end } })
    .sort({ date: -1 })
    .populate('recordedBy', 'name');
  res.json(logs);
});

export const createLog = ah(async (req, res) => {
  const plant = await RecyclingPlant.findById(req.params.id);
  if (!plant) throw httpError(404, 'Plant not found');
  const b = req.body || {};
  // Blank form fields arrive as '' and fall back to derived values.
  const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));
  const input = num(b.inputTonnes) ?? 0;
  const processed = num(b.processedTonnes) ?? input;
  const rejects = num(b.rejectTonnes) ?? 0;
  const log = await PlantLog.create({
    plant: plant._id,
    date: b.date,
    inputTonnes: input,
    processedTonnes: processed,
    recoveredTonnes: num(b.recoveredTonnes) ?? Math.max(0, processed - rejects),
    rejectTonnes: rejects,
    downtimeHours: num(b.downtimeHours) ?? 0,
    energyKwh: num(b.energyKwh) ?? 0,
    notes: b.notes,
    recordedBy: req.user._id,
  });
  res.status(201).json(log);
});

export const deleteLog = ah(async (req, res) => {
  const log = await PlantLog.findByIdAndDelete(req.params.logId);
  if (!log) throw httpError(404, 'Log not found');
  res.json({ message: 'Log deleted', id: log._id });
});

export const crudOptions = {
  beforeDelete: async (doc) => {
    await PlantLog.deleteMany({ plant: doc._id });
  },
};
