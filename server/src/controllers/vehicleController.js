import Vehicle from '../models/Vehicle.js';
import { ah, rangeFromQuery } from '../utils/utils.js';
import { vehicleStats } from '../services/statsService.js';

export const list = ah(async (req, res) => {
  // Operators only need the vehicle list for entry forms, not fleet performance.
  if (req.user.role === 'operator') {
    return res.json(await Vehicle.find().select('registrationNo type ward status').populate('ward', 'name code').sort('registrationNo').lean());
  }
  const { start, end } = rangeFromQuery(req.query, 30);
  res.json(await vehicleStats(start, end));
});

export const crudOptions = {
  populate: 'ward',
};
