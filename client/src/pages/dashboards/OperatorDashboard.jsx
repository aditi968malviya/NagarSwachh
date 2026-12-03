import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Factory,
  FileSpreadsheet,
  MapPin,
  Mountain,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  User,
} from 'lucide-react';
import { get } from '../../api';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { Badge, Card, Empty, ErrorBox, PageSkeleton, StatCard } from '../../components/ui';
import { fmtDate, fmtNum, fmtPct, rateTone, todayInput } from '../../utils/format';

export default function OperatorDashboard() {
  const { user } = useAuth();
  const today = todayInput();

  // Load today's collections and active lookups
  const { data, loading, error, reload } = useAsync(
    () =>
      Promise.all([
        get('/collections', { from: today, to: today, limit: 15 }),
        get('/vehicles'),
        get('/wards'),
      ]),
    [today]
  );

  const [todayCollections, vehicles = [], wards = []] = data || [];
  const entries = todayCollections?.items || [];
  const summary = todayCollections?.summary || { total: 0, wet: 0, dry: 0, mixed: 0, segregationRate: 0, trips: 0 };

  const hour = new Date().getHours();
  const currentShift = hour >= 6 && hour < 14 ? 'Morning Shift' : hour >= 14 && hour < 22 ? 'Afternoon Shift' : 'Night Shift';

  return (
    <>
      <div className="toolbar">
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          <FileSpreadsheet size={18} style={{ color: 'var(--brand)' }} />
          <span className="text-2" style={{ fontWeight: 600 }}>Field Operator Workstation</span>
          <span className="cell-sub">· {currentShift}</span>
        </div>
        <div className="row">
          <button className="icon-btn bordered" onClick={reload} aria-label="Refresh" title="Refresh">
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data && loading && <PageSkeleton />}
      {data && (
        <div className="stack">
          {/* Operator Action Header */}
          <section className="hero">
            <div>
              <h1>
                Welcome, {user?.name}
              </h1>
              <p>
                Field data entry console. Active Shift: <b>{currentShift}</b> · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}.
              </p>
              <div className="hero-actions">
                <Link to="/segregation?new=1" className="btn btn-hero">
                  <Plus size={16} /> Record Collection
                </Link>
                <Link to="/map" className="btn btn-hero-ghost">
                  <MapPin size={16} /> Live Map
                </Link>
                <Link to="/requests" className="btn btn-hero-ghost">
                  <Truck size={16} /> Citizen Incidents
                </Link>
              </div>
            </div>

            <div className="hero-score" style={{ borderLeft: '1px solid rgba(255,255,255,0.12)', paddingLeft: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="score-title" style={{ fontSize: 11.5, textTransform: 'uppercase' }}>Today's Tonnage Logged</span>
                <b style={{ fontSize: 24, color: '#fff' }}>{fmtNum(summary.total, 1)} <span style={{ fontSize: 13, fontWeight: 500 }}>tonnes</span></b>
                <span style={{ fontSize: 12, color: '#a1a1aa' }}>{summary.trips || entries.length} collection trips recorded today</span>
              </div>
            </div>
          </section>

          {/* Quick Action Station Cards */}
          <div className="grid grid-3">
            <Link to="/segregation?new=1" className="card card-pad row" style={{ gap: 14, textDecoration: 'none', color: 'inherit', transition: 'transform 0.15s, box-shadow 0.15s', cursor: 'pointer' }}>
              <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                <Recycle size={22} />
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>Record Ward Collection</div>
                <div className="cell-sub">Enter weighbridge wet/dry breakdown per vehicle trip</div>
              </div>
              <Plus size={18} style={{ color: 'var(--brand)' }} />
            </Link>

            <Link to="/plants" className="card card-pad row" style={{ gap: 14, textDecoration: 'none', color: 'inherit', transition: 'transform 0.15s, box-shadow 0.15s', cursor: 'pointer' }}>
              <span className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#2563eb' }}>
                <Factory size={22} />
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>Log Plant Processing</div>
                <div className="cell-sub">Record daily input, recovery, and downtime for recycling units</div>
              </div>
              <ArrowRight size={18} style={{ color: 'var(--text-muted)' }} />
            </Link>

            <Link to="/landfills" className="card card-pad row" style={{ gap: 14, textDecoration: 'none', color: 'inherit', transition: 'transform 0.15s, box-shadow 0.15s', cursor: 'pointer' }}>
              <span className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#d97706' }}>
                <Mountain size={22} />
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>Record Landfill Inflow</div>
                <div className="cell-sub">Log tipping tickets and rejected inert waste disposal</div>
              </div>
              <ArrowRight size={18} style={{ color: 'var(--text-muted)' }} />
            </Link>
          </div>

          {/* Today's Shift Metrics */}
          <div className="grid grid-4">
            <StatCard
              label="Today's Total Waste"
              hint="Sum of waste weighed at all transfer stations today."
              icon={Scale}
              tone="blue"
              value={fmtNum(summary.total, 1)}
              unit="tonnes"
              foot={`${summary.trips || entries.length} vehicle trips`}
            />
            <StatCard
              label="Wet Waste (Organic)"
              hint="Food, vegetable, and kitchen waste collected."
              icon={Recycle}
              tone="emerald"
              value={fmtNum(summary.wet, 1)}
              unit="tonnes"
              foot="Sent to Composting / Bio-CNG"
            />
            <StatCard
              label="Dry Waste (Recyclable)"
              hint="Paper, plastic, metal, and glass collected."
              icon={Factory}
              tone="violet"
              value={fmtNum(summary.dry, 1)}
              unit="tonnes"
              foot="Sent to Material Recovery"
            />
            <StatCard
              label="Today's Segregation"
              hint="Ratio of separated waste vs mixed garbage."
              icon={Scale}
              tone="amber"
              value={fmtNum(summary.segregationRate, 1)}
              unit="%"
              foot={summary.segregationRate >= 80 ? 'Target achieved' : 'Target is 80%'}
            />
          </div>

          {/* Recent Collections Table & Active Vehicles Directory */}
          <div className="grid grid-2-1">
            <Card
              title="Recent Shift Collection Records"
              subtitle="Entries recorded today by transfer station staff"
              actions={
                <Link to="/segregation" className="btn btn-sm btn-ghost">
                  View All Records <ArrowRight size={14} />
                </Link>
              }
            >
              {entries.length === 0 ? (
                <Empty title="No entries logged today" message="Click 'Record Collection' to log your first load of the shift." />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Time / Date</th>
                        <th>Ward</th>
                        <th>Vehicle</th>
                        <th>Wet (t)</th>
                        <th>Dry (t)</th>
                        <th>Mixed (t)</th>
                        <th>Total (t)</th>
                        <th>Segregation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.slice(0, 7).map((c) => (
                        <tr key={c._id}>
                          <td className="cell-sub nowrap">{fmtDate(c.date)}</td>
                          <td className="cell-main">
                            <b>{c.ward?.name}</b>
                            <div className="cell-sub">{c.ward?.code}</div>
                          </td>
                          <td>
                            <b>{c.vehicle?.registrationNo || '—'}</b>
                            <div className="cell-sub">{c.vehicle?.type}</div>
                          </td>
                          <td>{fmtNum(c.wet, 1)}</td>
                          <td>{fmtNum(c.dry, 1)}</td>
                          <td>{fmtNum(c.mixed, 1)}</td>
                          <td><b>{fmtNum(c.total, 1)}</b></td>
                          <td>
                            <Badge tone={rateTone(c.segregationRate)}>
                              {fmtPct(c.segregationRate, 0)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card title="Active Vehicle Registry" subtitle="Operational trucks available for logging">
              <div className="stack" style={{ gap: 10, maxHeight: 380, overflowY: 'auto' }}>
                {vehicles.filter((v) => v.status === 'Active').slice(0, 8).map((v) => (
                  <div key={v._id} className="row-between" style={{ padding: '8px 10px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                        <Truck size={14} style={{ color: 'var(--brand)' }} />
                        <b>{v.registrationNo}</b>
                        <Badge tone="good">{v.type}</Badge>
                      </div>
                      <div className="cell-sub">
                        Cap: {v.capacityTonnes}t · {v.ward?.name || 'Unassigned'}
                      </div>
                    </div>
                    <span className="state-dot" style={{ background: 'var(--good)' }} title="Active" />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
