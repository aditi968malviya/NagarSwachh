import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BatteryCharging,
  CheckCircle2,
  Clock,
  HelpCircle,
  Home,
  Leaf,
  MapPin,
  Megaphone,
  Plus,
  Recycle,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import { get } from '../../api';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { Badge, Card, Empty, ErrorBox, PageSkeleton, StatCard } from '../../components/ui';
import { ACTIVE_REQUEST, REQUEST_STATUS } from '../../utils/constants';
import { timeAgo } from '../../utils/format';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { data: requests = [], loading, error, reload } = useAsync(() => get('/requests', { limit: 10 }), []);

  const active = requests.filter((r) => ACTIVE_REQUEST.includes(r.status));
  const resolved = requests.filter((r) => r.status === 'Resolved');

  return (
    <>
      <div className="toolbar">
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          <Leaf size={18} style={{ color: 'var(--good)' }} />
          <span className="text-2" style={{ fontWeight: 600 }}>Citizen Green Hub</span>
          <span className="cell-sub">· NagarSwach Citizen Portal</span>
        </div>
        <div className="row">
          <Link to="/my-requests" className="btn btn-sm btn-primary">
            <Plus size={15} /> Report New Issue
          </Link>
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {!requests && loading && <PageSkeleton />}
      {requests && (
        <div className="stack">
          {/* Citizen Welcome Banner */}
          <section className="hero">
            <div>
              <div className="row" style={{ gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, color: '#ecfdf5' }}>
                  NagarSwach Resident Pass
                </span>
              </div>
              <h1 style={{ color: '#fff' }}>
                Hello, {user?.name?.split(' ')[0]}!
              </h1>
              <p style={{ color: '#d1fae5' }}>
                Together we keep our city clean and green. Report unattended waste, track municipal collection trucks in real-time, and separate your household waste.
              </p>
              <div className="hero-actions">
                <Link to="/my-requests" className="btn" style={{ background: '#fff', color: '#065f46', fontWeight: 600 }}>
                  <Plus size={16} /> Report Waste Problem
                </Link>
                <Link to="/my-requests" className="btn btn-hero-ghost">
                  <Megaphone size={16} /> My Grievances ({requests.length})
                </Link>
              </div>
            </div>

            <div className="hero-score" style={{ borderLeft: '1px solid rgba(255,255,255,0.18)', paddingLeft: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', textAlign: 'center' }}>
                <Award size={32} style={{ color: '#fef08a' }} />
                <b style={{ color: '#fff', fontSize: 15 }}>Neighborhood Eco-Guardian</b>
                <span style={{ fontSize: 12, color: '#a7f3d0' }}>
                  {resolved.length} issues resolved through your reports
                </span>
              </div>
            </div>
          </section>

          {/* Citizen Eco-Stats */}
          <div className="grid grid-3">
            <StatCard
              label="Reports Submitted"
              hint="Total waste problems reported in your area."
              icon={Megaphone}
              tone="blue"
              value={requests.length}
              unit="reports"
              foot={`${active.length} active right now`}
            />
            <StatCard
              label="Resolved Complaints"
              hint="Complaints cleaned up by municipal trucks."
              icon={CheckCircle2}
              tone="emerald"
              value={resolved.length}
              unit="cleared"
              foot="100% verified by municipal dispatch"
            />
            <StatCard
              label="Community Cleanliness Score"
              hint="Your neighborhood impact rating."
              icon={Sparkles}
              tone="violet"
              value="Level 3"
              foot="Top 15% contributing residents"
            />
          </div>

          {/* Active Grievance Live Status Tracker */}
          {active.length > 0 && (
            <Card title="Active Incident Tracker" subtitle="Live updates on your reported issues">
              <div className="stack" style={{ gap: 12 }}>
                {active.map((r) => (
                  <div key={r._id} className="card card-pad" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-strong)' }}>
                    <div className="row-between">
                      <div className="row" style={{ gap: 10, alignItems: 'center' }}>
                        <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                          <Truck size={18} />
                        </span>
                        <div>
                          <b style={{ fontSize: 13.5 }}>{r.type} · {r.code}</b>
                          <div className="cell-sub">{r.landmark || r.ward?.name || 'Marked location'} · Reported {timeAgo(r.reportedAt)}</div>
                        </div>
                      </div>
                      <Badge tone={REQUEST_STATUS[r.status]?.tone || 'blue'}>
                        {REQUEST_STATUS[r.status]?.label || r.status}
                      </Badge>
                    </div>

                    <div className="row-between mt-2 pt-2" style={{ borderTop: '1px solid var(--border)', fontSize: 12 }}>
                      <span>
                        {r.vehicle ? (
                          <span className="row" style={{ gap: 6, color: 'var(--brand)' }}>
                            <Truck size={15} /> Assigned Truck: <b>{r.vehicle.registrationNo}</b>
                          </span>
                        ) : (
                          <span className="cell-sub">Assigning nearest available municipal vehicle...</span>
                        )}
                      </span>
                      <Link to="/my-requests" className="btn btn-xs btn-primary">
                        <MapPin size={13} /> Track Truck on Live Map
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Household Waste Segregation Guide */}
          <Card
            title="Household Waste Segregation Guide"
            subtitle="Proper sorting at source helps the city achieve zero-landfill goals"
          >
            <div className="grid grid-4" style={{ gap: 16 }}>
              {/* Green Bin: Wet */}
              <div className="card card-pad" style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                <div className="row" style={{ gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#10b981' }} />
                  <b style={{ color: '#047857' }}>Green Bin: Wet Waste</b>
                </div>
                <div className="cell-sub" style={{ fontSize: 12, lineHeight: 1.5 }}>
                  <b>What goes here:</b>
                  <ul style={{ paddingLeft: 18, marginTop: 4 }}>
                    <li>Kitchen & fruit scraps</li>
                    <li>Cooked leftover food</li>
                    <li>Egg shells, tea bags</li>
                    <li>Garden dry/wet leaves</li>
                  </ul>
                  <div className="mt-2" style={{ color: '#059669', fontSize: 11.5, fontWeight: 600 }}>
                    Processed into compost & Bio-CNG
                  </div>
                </div>
              </div>

              {/* Blue Bin: Dry */}
              <div className="card card-pad" style={{ background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.25)' }}>
                <div className="row" style={{ gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#3b82f6' }} />
                  <b style={{ color: '#1d4ed8' }}>Blue Bin: Dry Waste</b>
                </div>
                <div className="cell-sub" style={{ fontSize: 12, lineHeight: 1.5 }}>
                  <b>What goes here:</b>
                  <ul style={{ paddingLeft: 18, marginTop: 4 }}>
                    <li>Plastic bottles & covers</li>
                    <li>Paper, newspapers, books</li>
                    <li>Cardboard cartons</li>
                    <li>Metal tins & glass containers</li>
                  </ul>
                  <div className="mt-2" style={{ color: '#2563eb', fontSize: 11.5, fontWeight: 600 }}>
                    Sorted at Material Recovery Facilities
                  </div>
                </div>
              </div>

              {/* Red Bin: Hazardous */}
              <div className="card card-pad" style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.25)' }}>
                <div className="row" style={{ gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#ef4444' }} />
                  <b style={{ color: '#b91c1c' }}>Red Bin: Domestic Hazard</b>
                </div>
                <div className="cell-sub" style={{ fontSize: 12, lineHeight: 1.5 }}>
                  <b>What goes here:</b>
                  <ul style={{ paddingLeft: 18, marginTop: 4 }}>
                    <li>Expired medicines & syringes</li>
                    <li>Paint cans & chemicals</li>
                    <li>Sanitary pads & diapers</li>
                    <li>Tube lights & insect sprays</li>
                  </ul>
                  <div className="mt-2" style={{ color: '#dc2626', fontSize: 11.5, fontWeight: 600 }}>
                    Safely incinerated under medical norms
                  </div>
                </div>
              </div>

              {/* Purple Bin: E-Waste */}
              <div className="card card-pad" style={{ background: 'rgba(168, 85, 247, 0.05)', border: '1px solid rgba(168, 85, 247, 0.25)' }}>
                <div className="row" style={{ gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#a855f7' }} />
                  <b style={{ color: '#7e22ce' }}>Purple: E-Waste</b>
                </div>
                <div className="cell-sub" style={{ fontSize: 12, lineHeight: 1.5 }}>
                  <b>What goes here:</b>
                  <ul style={{ paddingLeft: 18, marginTop: 4 }}>
                    <li>Alkaline / Li-ion batteries</li>
                    <li>Chargers, wires & cables</li>
                    <li>Old smartphones & laptops</li>
                    <li>Broken electronic toys</li>
                  </ul>
                  <div className="mt-2" style={{ color: '#9333ea', fontSize: 11.5, fontWeight: 600 }}>
                    Dismantled for precious metals
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Grievances List */}
          <Card
            title="My Reported Complaints"
            subtitle="History of your submitted requests"
            actions={
              <Link to="/my-requests" className="btn btn-sm btn-ghost">
                View on Map <ArrowRight size={14} />
              </Link>
            }
          >
            {requests.length === 0 ? (
              <Empty
                icon={Megaphone}
                title="No reports filed yet"
                message="Spot an overflowing bin or garbage issue? Click 'Report Waste Issue' above."
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Problem Type</th>
                      <th>Area / Landmark</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {requests.slice(0, 5).map((r) => (
                      <tr key={r._id}>
                        <td className="cell-main nowrap">{r.code}</td>
                        <td>
                          <b>{r.type}</b>
                          {r.description && <div className="cell-sub truncate" style={{ maxWidth: 220 }}>{r.description}</div>}
                        </td>
                        <td>{r.landmark || r.ward?.name || '—'}</td>
                        <td className="cell-sub nowrap">{timeAgo(r.reportedAt)}</td>
                        <td>
                          <Badge tone={REQUEST_STATUS[r.status]?.tone || 'neutral'}>
                            {REQUEST_STATUS[r.status]?.label || r.status}
                          </Badge>
                        </td>
                        <td>
                          <Link to="/my-requests" className="btn btn-xs btn-ghost">
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
