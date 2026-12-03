import { ah, rangeFromQuery } from '../utils/utils.js';
import {
  getOverviewData,
  getSupervisorOverviewData,
  getAlertsData,
  getReportData,
} from '../services/analyticsService.js';

export const getOverview = ah(async (req, res) => {
  const { start, end, days } = rangeFromQuery(req.query, 30);
  const data = await getOverviewData({ start, end, days, zone: req.query.zone });
  res.json(data);
});

export const getSupervisorOverview = ah(async (req, res) => {
  const { start, end, days } = rangeFromQuery(req.query, 30);
  const data = await getSupervisorOverviewData({ start, end, days, user: req.user });
  res.json(data);
});

export const getAlerts = ah(async (req, res) => {
  const { start, end, days } = rangeFromQuery(req.query, 30);
  const data = await getAlertsData({ start, end, days });
  res.json(data);
});

export const getReport = ah(async (req, res) => {
  const { start, end, days } = rangeFromQuery(req.query, 90);
  const data = await getReportData({ start, end, days });
  res.json(data);
});
