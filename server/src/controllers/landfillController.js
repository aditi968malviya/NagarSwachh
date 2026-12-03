import Landfill from '../models/Landfill.js';
import LandfillEntry from '../models/LandfillEntry.js';
import { ah, httpError, rangeFromQuery } from '../utils/utils.js';
import { landfillStats } from '../services/statsService.js';

export const list = ah(async (req, res) => {
  const { start, end, days } = rangeFromQuery(req.query, 30);
  res.json(await landfillStats(start, end, days));
});

export const getEntries = ah(async (req, res) => {
  const { start, end } = rangeFromQuery(req.query, 60);
  const entries = await LandfillEntry.find({ landfill: req.params.id, date: { $gte: start, $lte: end } })
    .sort({ date: -1, createdAt: -1 })
    .populate('sourceWard', 'name code')
    .populate('vehicle', 'registrationNo')
    .populate('recordedBy', 'name');
  res.json(entries);
});

export const createEntry = ah(async (req, res) => {
  const landfill = await Landfill.findById(req.params.id);
  if (!landfill) throw httpError(404, 'Landfill not found');
  if (landfill.status === 'Closed') throw httpError(400, 'This landfill is closed and cannot accept waste');
  const { date, tonnes, wasteType, vehicle, sourceWard, notes } = req.body || {};
  const entry = await LandfillEntry.create({
    landfill: landfill._id,
    date,
    tonnes,
    wasteType,
    vehicle: vehicle || undefined,
    sourceWard: sourceWard || undefined,
    notes,
    recordedBy: req.user._id,
  });
  res.status(201).json(entry);
});

export const deleteEntry = ah(async (req, res) => {
  const entry = await LandfillEntry.findByIdAndDelete(req.params.entryId);
  if (!entry) throw httpError(404, 'Entry not found');
  res.json({ message: 'Entry deleted', id: entry._id });
});

export const crudOptions = {
  beforeDelete: async (doc) => {
    await LandfillEntry.deleteMany({ landfill: doc._id });
  },
};
