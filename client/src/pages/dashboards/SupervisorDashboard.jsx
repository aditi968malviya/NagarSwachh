import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Home,
  MapPin,
  Megaphone,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
  ShieldCheck,
  Truck,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { get } from '../../api';
import { useAsync } from '../../hooks/useAsync';
import { usePoll } from '../../hooks/usePoll';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { Badge, Card, Empty, ErrorBox, PageSkeleton, Progress, RangeTabs, StatCard } from '../../components/ui';
import { StreamAreaChart, StreamLegend } from '../../components/charts';
import { fmtNum, fmtPct, rateTone, timeAgo } from '../../utils/format';

export default function SupervisorDashboard() {
  const { user } = useAuth();
  const { connected } = useSocket();
  const [days, setDays] = useState(30);

  // Scoped strictly to the supervisor's assigned wards and operators via real database relationships
  const { data, loading, error, reload } = useAsync(
    () => get('/analytics/supervisor-overview', { days }),
    [days]
  );

  // Poll live requests for fast dispatch status updates
  const liveReq = usePoll(() => get('/requests', { status: 'active', limit: 20 }), 4000);

  return (
    <>
      <div className="toolbar">
        <div className="row" style={{ gap: 10, alignItems: 'center' }}>
          <UserCog size={20} style={{ color: 'var(--brand)' }} />
          <span className="text-2" style={{ fontWeight: 650, fontSize: 13.5 }}>Supervisor Zonal Operations Desk</span>
          <span className="cell-sub">· Assigned Wards Only</span>
          {connected && (
            <span
              className="row"
              style={{
                gap: 6,
                fontSize: 11.5,
                background: 'var(--brand-soft)',
                color: 'var(--brand-strong)',
                padding: '3px 10px',
                borderRadius: 14,
                fontWeight: 600,
              }}
            >
              <span className="state-dot" style={{ background: 'var(--good)', width: 7, height: 7 }} />
              Live WS
            </span>
          )}
        </div>
        <div className="row" style={{ gap: 10 }}>
          <RangeTabs value={days} onChange={setDays} />
          <button
            className="icon-btn bordered"
            onClick={() => {
              reload();
              liveReq.refresh();
            }}
            aria-label="Refresh"
            title="Refresh"
          >
            <RefreshCw size={18} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data && loading && <PageSkeleton />}
      {data && (
        <SupervisorDashboardBody
          data={data}
          user={user}
          days={days}
        />
      )}
    </>
  );
}

function SupervisorDashboardBody({ data, user, days }) {
  const {
    counts = {},
    assignedTotals = {},
    dailyTrend = [],
    assignedWards = [],
    assignedOperators = [],
    vehicles = [],
    pendingComplaints = [],
  } = data;

  const totalAssignedWaste = assignedTotals.total || 0;
  const avgDailyWaste = days > 0 ? (totalAssignedWaste / days) : 0;
  const segregationRate = assignedTotals.segregationRate || 0;

  return (
    <div className="stack">
      {/* Supervisor Hero Banner */}
      <section className="hero">
        <div>
          <h1>
            Operations Command · {user?.name}
          </h1>
          <p>
            Field oversight for assigned wards ({assignedWards.map((w) => w.code || w.name).join(', ') || 'Assigned Zone'}).{' '}
            Active vehicles under supervision: <b>{counts.activeVehicles || 0} / {counts.assignedVehicles || 0} on route</b>.
          </p>
          <div className="hero-actions">
            <Link to="/map" className="btn btn-hero">
              <MapPin size={18} /> Live Fleet Map
            </Link>
            <Link to="/requests" className="btn btn-hero-ghost">
              <Megaphone size={18} /> Pending Complaints ({counts.pendingComplaints || 0})
            </Link>
            <Link to="/segregation?new=1" className="btn btn-hero-ghost">
              <Plus size={18} /> Record Collection
            </Link>
          </div>
        </div>

        <div className="hero-score" style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="score-title" style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Assigned Incidents
            </div>
            <div className="row" style={{ gap: 16 }}>
              <div>
                <b style={{ color: '#F4FAF5', fontSize: 20, display: 'block' }}>{counts.pendingComplaints || 0}</b>
                <span style={{ fontSize: 11.5, color: 'var(--brand-soft)' }}>Pending</span>
              </div>
              <div>
                <b style={{ color: '#86BFA0', fontSize: 20, display: 'block' }}>{counts.activeVehicles || 0}</b>
                <span style={{ fontSize: 11.5, color: 'var(--brand-soft)' }}>On Duty</span>
              </div>
              <div>
                <b style={{ color: '#F4FAF5', fontSize: 20, display: 'block' }}>{counts.assignedOperators || 0}</b>
                <span style={{ fontSize: 11.5, color: 'var(--brand-soft)' }}>Operators</span>
              </div>
            </div>
            <div style={{ color: '#C4DEC9', fontSize: 11.5 }}>Real-time field operations in your assigned wards.</div>
          </div>
        </div>
      </section>

      {/* Scoped Supervisor Primary KPI Cards */}
      <div className="grid grid-3">
        <div className="card card-pad">
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
              <Users size={20} />
            </span>
            <div>
              <div className="cell-sub" style={{ fontWeight: 600 }}>Total Assigned Users</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{counts.totalAssignedUsers || 0}</div>
            </div>
          </div>
          <div className="cell-sub" style={{ marginTop: 8 }}>
            {counts.assignedOperators || 0} field operators + {counts.assignedVehicles || 0} assigned drivers
          </div>
        </div>

        <div className="card card-pad">
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
              <MapPin size={20} />
            </span>
            <div>
              <div className="cell-sub" style={{ fontWeight: 600 }}>Assigned Wards</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{counts.assignedWards || 0}</div>
            </div>
          </div>
          <div className="cell-sub" style={{ marginTop: 8 }}>
            {assignedWards.map((w) => w.name).join(', ') || 'No wards assigned'}
          </div>
        </div>

        <div className="card card-pad">
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
              <Truck size={20} />
            </span>
            <div>
              <div className="cell-sub" style={{ fontWeight: 600 }}>Vehicles under Supervision</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{counts.assignedVehicles || 0}</div>
            </div>
          </div>
          <div className="cell-sub" style={{ marginTop: 8 }}>
            {counts.activeVehicles || 0} Active · {counts.maintVehicles || 0} Maintenance · {counts.idleVehicles || 0} Idle
          </div>
        </div>
      </div>

      {/* Collection Stats for Assigned Wards */}
      <div className="grid grid-4">
        <StatCard
          label="Assigned Waste Collected"
          hint="Total waste collected by operators in your assigned wards."
          icon={Scale}
          value={fmtNum(totalAssignedWaste, 1)}
          unit="tonnes"
          foot={`${fmtNum(avgDailyWaste, 1)} tonnes/day`}
        />
        <StatCard
          label="Segregation Rate"
          hint="Waste separated at source in assigned wards."
          icon={Recycle}
          value={fmtNum(segregationRate, 1)}
          unit="%"
          foot={segregationRate >= 80 ? 'Meeting 80% target' : `${fmtNum(80 - segregationRate, 1)}% below target`}
        />
        <StatCard
          label="Assigned Trips Completed"
          hint="Total vehicle trips logged in assigned wards."
          icon={Truck}
          value={fmtNum(assignedTotals.trips || 0, 0)}
          unit="trips"
          foot="Collection route trips"
        />
        <StatCard
          label="Pending Citizen Complaints"
          hint="Unresolved citizen service requests in your wards."
          icon={Megaphone}
          value={fmtNum(counts.pendingComplaints || 0, 0)}
          unit="issues"
          foot="Requires field action"
        />
      </div>

      {/* Assigned Operators Performance & Ward Performance */}
      <div className="grid grid-1-1">
        {/* Operator Performance Table */}
        <Card
          title="Assigned Operator Performance"
          subtitle="Field data collection & tonnage logged by operators under your supervision"
        >
          {assignedOperators.length === 0 ? (
            <Empty icon={Users} title="No operators assigned" message="No operators have logged collections in your wards yet." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Operator Name</th>
                    <th>Contact</th>
                    <th>Collected (t)</th>
                    <th>Trips</th>
                    <th>Segregation</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedOperators.map((op) => (
                    <tr key={op._id}>
                      <td className="cell-main">
                        <b>{op.name}</b>
                        <div className="cell-sub">{op.department || 'Sanitation'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 12 }}>{op.email}</div>
                        <div className="cell-sub">{op.phone || '—'}</div>
                      </td>
                      <td><b>{fmtNum(op.totalTonnes, 1)}</b></td>
                      <td>{op.trips}</td>
                      <td>
                        <div style={{ minWidth: 90 }}>
                          <span style={{ fontWeight: 600, fontSize: 11 }}>{fmtPct(op.segregationRate, 0)}</span>
                          <Progress value={op.segregationRate} tone={rateTone(op.segregationRate)} label="Operator segregation" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Assigned Ward Performance Table */}
        <Card
          title="Assigned Ward Performance"
          subtitle="Segregation rates and collection volume for wards under your supervision"
          actions={
            <Link to="/wards" className="btn btn-sm btn-ghost">
              Ward Details <ArrowRight size={14} />
            </Link>
          }
        >
          {assignedWards.length === 0 ? (
            <Empty icon={MapPin} title="No wards assigned" message="Please contact an Administrator to assign wards to your account." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ward</th>
                    <th>Zone</th>
                    <th>Total (t)</th>
                    <th>Segregation</th>
                    <th>Target</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedWards.map((w) => {
                    const rate = w.stats?.segregationRate || w.segregationRate || 0;
                    const totalT = w.stats?.totalTonnes || w.totalTonnes || 0;
                    const target = w.targetSegregation || w.target || 80;
                    const met = rate >= target;
                    return (
                      <tr key={w._id}>
                        <td className="cell-main">
                          <b>{w.name}</b>
                          <div className="cell-sub">{w.code}</div>
                        </td>
                        <td>{w.zone}</td>
                        <td><b>{fmtNum(totalT, 1)}</b></td>
                        <td>
                          <div style={{ minWidth: 100 }}>
                            <div className="row-between" style={{ fontSize: 11, marginBottom: 3 }}>
                              <b>{fmtPct(rate, 0)}</b>
                              <span className="cell-sub">{target}% target</span>
                            </div>
                            <Progress value={rate} tone={rateTone(rate)} label={`${w.name} segregation`} />
                          </div>
                        </td>
                        <td>{target}%</td>
                        <td>
                          <Badge tone={met ? 'good' : 'warning'}>
                            {met ? 'On Target' : 'Lagging'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Daily Collection Stats for Assigned Wards */}
      {dailyTrend.length > 0 && (
        <Card
          title="Daily Collection Trend (Assigned Area)"
          subtitle="Tonnage collected daily across your assigned wards"
          actions={<StreamLegend />}
        >
          <StreamAreaChart data={dailyTrend} height="chart-box" />
        </Card>
      )}

      {/* Vehicles Under Supervision & Pending Complaints */}
      <div className="grid grid-1-1">
        {/* Vehicles under Supervision */}
        <Card
          title="Vehicles Under Supervision"
          subtitle={`${vehicles.length} trucks allocated to your assigned wards`}
          actions={
            <Link to="/fleet" className="btn btn-sm btn-ghost">
              All Fleet <ArrowRight size={14} />
            </Link>
          }
        >
          {vehicles.length === 0 ? (
            <Empty icon={Truck} title="No vehicles assigned" message="No trucks currently assigned to your wards." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Registration</th>
                    <th>Type</th>
                    <th>Ward</th>
                    <th>Driver</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.slice(0, 6).map((v) => (
                    <tr key={v._id}>
                      <td className="cell-main">
                        <b>{v.registrationNo}</b>
                      </td>
                      <td>{v.type}</td>
                      <td>{v.ward?.name || v.ward?.code || '—'}</td>
                      <td>{v.driverName || '—'}</td>
                      <td>
                        <Badge tone={v.status === 'Active' ? 'good' : v.status === 'Maintenance' ? 'critical' : 'neutral'}>
                          {v.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Pending Citizen Complaints */}
        <Card
          title="Pending Citizen Complaints"
          subtitle={`${pendingComplaints.length} active issues reported in your wards`}
          actions={
            <Link to="/requests" className="btn btn-sm btn-ghost">
              Complaints Queue <ArrowRight size={14} />
            </Link>
          }
        >
          {pendingComplaints.length === 0 ? (
            <Empty icon={CheckCircle2} title="No pending complaints" message="All citizen grievances in your assigned wards have been resolved." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Type</th>
                    <th>Ward</th>
                    <th>Reported</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {pendingComplaints.slice(0, 6).map((r) => (
                    <tr key={r._id}>
                      <td className="cell-main nowrap">{r.code}</td>
                      <td>
                        <b>{r.type}</b>
                        {r.description && <div className="cell-sub truncate" style={{ maxWidth: 160 }}>{r.description}</div>}
                      </td>
                      <td>{r.ward?.name || '—'}</td>
                      <td className="cell-sub nowrap">{timeAgo(r.reportedAt)}</td>
                      <td>
                        <Badge tone={r.status === 'Open' ? 'rose' : r.status === 'Dispatched' ? 'amber' : 'blue'}>
                          {r.status}
                        </Badge>
                      </td>
                      <td>
                        <Link to={`/map?focus=${r._id}`} className="btn btn-xs btn-ghost" title="Locate on Map">
                          <MapPin size={13} /> Track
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
    </div>
  );
}
