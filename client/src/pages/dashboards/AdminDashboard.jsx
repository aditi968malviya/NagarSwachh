import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Factory,
  FileText,
  Home,
  Leaf,
  MapPin,
  Mountain,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  UserCog,
  Users,
} from 'lucide-react';
import { get } from '../../api';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Badge, Card, Empty, ErrorBox, Gauge, PageSkeleton, Progress, RangeTabs, StatCard } from '../../components/ui';
import { CompositionDonut, RankBarChart, StreamAreaChart, StreamLegend } from '../../components/charts';
import { capacityTone, fmtNum, fmtPct } from '../../utils/format';
import { LEVEL_LABEL } from '../../utils/constants';

const MODULE_LINK = {
  landfills: '/landfills',
  plants: '/plants',
  wards: '/wards',
  fleet: '/fleet',
  segregation: '/segregation',
  requests: '/requests',
};

export default function AdminDashboard() {
  const [days, setDays] = useState(30);
  const { data, loading, error, reload } = useAsync(() => get('/analytics/overview', { days }), [days]);

  return (
    <>
      <div className="toolbar">
        <div className="row" style={{ gap: 10, alignItems: 'center' }}>
          <ShieldCheck size={20} style={{ color: 'var(--brand)' }} />
          <span className="text-2" style={{ fontWeight: 650, fontSize: 13.5 }}>Executive Administration Overview</span>
          <span className="cell-sub">· Last {days} days</span>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <RangeTabs value={days} onChange={setDays} />
          <button className="icon-btn bordered" onClick={reload} aria-label="Refresh" title="Refresh">
            <RefreshCw size={18} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data && loading && <PageSkeleton />}
      {data && <AdminDashboardBody data={data} days={days} />}
    </>
  );
}

function AdminDashboardBody({ data, days }) {
  const { user, canRecord } = useAuth();
  const { chart } = useTheme();
  const { kpis, trend, composition, wards, landfills, alerts, userStats } = data;
  const green = chart.series[0];

  const smooth = (vals) => {
    const w = vals.length > 14 ? 5 : 1;
    return vals.slice(w - 1).map((_, i) => vals.slice(i, i + w).reduce((a, b) => a + b, 0) / w);
  };
  const spark = (fn) => smooth(trend.map(fn));
  const landfillShare = Math.max(0, 100 - kpis.diversionRate);

  // Environmental impact estimates
  const co2AvoidedTonnes = Math.round(kpis.recoveredTonnes * 1.82);
  const landfillVolumeSavedM3 = Math.round(kpis.recoveredTonnes * 1.25);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const onTarget = kpis.segregationRate >= 80;

  return (
    <div className="stack">
      {/* Executive Hero */}
      <section className="hero">
        <div>
          <h1>
            {greet}, {user?.name?.split(' ')[0]}
          </h1>
          <p>
            Municipal Solid Waste Management oversight. City average collection: <b>{fmtNum(kpis.avgDailyCollected, 0)} t/day</b>.
          </p>
          <div className="hero-actions">
            {canRecord && (
              <Link to="/segregation?new=1" className="btn btn-hero">
                <Plus size={18} /> Add collection
              </Link>
            )}
            <Link to="/users" className="btn btn-hero-ghost">
              <Users size={18} /> Manage Users
            </Link>
            <Link to="/fleet" className="btn btn-hero-ghost">
              <Truck size={18} /> Manage Fleet
            </Link>
            <Link to="/wards" className="btn btn-hero-ghost">
              <MapPin size={18} /> Manage Wards
            </Link>
            <Link to="/reports" className="btn btn-hero-ghost">
              <FileText size={18} /> Export Reports
            </Link>
          </div>
        </div>

        <div className="hero-score">
          <Gauge
            value={kpis.segregationRate}
            size={124}
            stroke={12}
            color="#86BFA0"
            track="rgba(255,255,255,0.12)"
            label={`${fmtNum(kpis.segregationRate, 0)}%`}
          />
          <div className="score-lines">
            <div className="score-title">City Segregation</div>
            <div style={{ color: '#fff', fontSize: 13.5, fontWeight: 600 }}>
              {onTarget ? 'Meeting National Goal' : `${fmtNum(80 - kpis.segregationRate, 1)}% under target`}
            </div>
            <div style={{ color: '#C4DEC9', fontSize: 12 }}>Standard threshold is 80% segregated at source.</div>
          </div>
        </div>
      </section>

      {/* Municipal Administration Overview Registry */}
      <div className="card card-pad">
        <div className="card-head" style={{ marginBottom: 14 }}>
          <div>
            <h3>Municipal City Overview & Registry</h3>
            <span className="cell-sub">City-wide stakeholders, registered accounts, infrastructure, and total waste scale</span>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Link to="/users" className="btn btn-sm btn-ghost">
              <Users size={14} /> Users ({userStats?.totalUsers || 0})
            </Link>
            <Link to="/fleet" className="btn btn-sm btn-ghost">
              <Truck size={14} /> Fleet ({userStats?.totalVehicles || kpis.totalVehicles || 0})
            </Link>
            <Link to="/wards" className="btn btn-sm btn-ghost">
              <MapPin size={14} /> Wards ({userStats?.totalWards || wards.length || 0})
            </Link>
            <Link to="/reports" className="btn btn-sm btn-ghost">
              <FileText size={14} /> Reports
            </Link>
          </div>
        </div>
        <div className="grid grid-4" style={{ gap: 12 }}>
          <div className="mini-stat" style={{ background: 'var(--brand-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={14} style={{ color: 'var(--brand-strong)' }} /> Total Registered Users
            </span>
            <div className="value" style={{ color: 'var(--text)' }}>{fmtNum(userStats?.totalUsers || 0, 0)}</div>
            <span className="foot">All registered municipal accounts</span>
          </div>

          <div className="mini-stat" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <UserCog size={14} style={{ color: 'var(--brand)' }} /> Total Supervisors
            </span>
            <div className="value" style={{ color: 'var(--text)' }}>{fmtNum(userStats?.supervisors || 0, 0)}</div>
            <span className="foot">Zonal management overseers</span>
          </div>

          <div className="mini-stat" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={14} style={{ color: 'var(--brand)' }} /> Total Operators
            </span>
            <div className="value" style={{ color: 'var(--text)' }}>{fmtNum(userStats?.operators || 0, 0)}</div>
            <span className="foot">Field collection & logging staff</span>
          </div>

          <div className="mini-stat" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Home size={14} style={{ color: 'var(--brand)' }} /> Total Citizens
            </span>
            <div className="value" style={{ color: 'var(--text)' }}>{fmtNum(userStats?.citizens || 0, 0)}</div>
            <span className="foot">Registered resident citizens</span>
          </div>

          <div className="mini-stat" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Truck size={14} style={{ color: 'var(--brand)' }} /> Total Vehicles
            </span>
            <div className="value" style={{ color: 'var(--text)' }}>{fmtNum(userStats?.totalVehicles || kpis.totalVehicles || 0, 0)}</div>
            <span className="foot">{kpis.activeVehicles} on active route</span>
          </div>

          <div className="mini-stat" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} style={{ color: 'var(--brand)' }} /> Total Wards
            </span>
            <div className="value" style={{ color: 'var(--text)' }}>{fmtNum(userStats?.totalWards || wards.length || 0, 0)}</div>
            <span className="foot">Municipal administrative wards</span>
          </div>

          <div className="mini-stat" style={{ gridColumn: 'span 2', background: 'var(--brand-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Scale size={14} style={{ color: 'var(--brand-strong)' }} /> Total Waste Collected
            </span>
            <div className="value" style={{ color: 'var(--brand-strong)', fontSize: 20 }}>
              {fmtNum(kpis.totalCollected, 1)} <span style={{ fontSize: 13, fontWeight: 500 }}>tonnes</span>
            </div>
            <span className="foot">Overall municipal collection across all wards</span>
          </div>
        </div>
      </div>

      {/* Environmental Impact Showcase */}
      <div className="grid grid-3">
        <div className="card card-pad row" style={{ gap: 14 }}>
          <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
            <Leaf size={22} />
          </span>
          <div>
            <div className="cell-sub" style={{ fontWeight: 600, color: 'var(--brand-strong)' }}>CO₂ Emissions Prevented</div>
            <div style={{ fontSize: 18, fontWeight: 700, margin: '2px 0' }}>{fmtNum(co2AvoidedTonnes, 0)} <span style={{ fontSize: 12, fontWeight: 500 }}>t CO₂e</span></div>
            <div className="cell-sub">Equivalent to planting ~{fmtNum(co2AvoidedTonnes * 16, 0)} trees</div>
          </div>
        </div>

        <div className="card card-pad row" style={{ gap: 14 }}>
          <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
            <Sparkles size={22} />
          </span>
          <div>
            <div className="cell-sub" style={{ fontWeight: 600, color: 'var(--brand-strong)' }}>Landfill Volume Saved</div>
            <div style={{ fontSize: 18, fontWeight: 700, margin: '2px 0' }}>{fmtNum(landfillVolumeSavedM3, 0)} <span style={{ fontSize: 12, fontWeight: 500 }}>m³</span></div>
            <div className="cell-sub">Through material recovery & composting</div>
          </div>
        </div>

        <div className="card card-pad row" style={{ gap: 14 }}>
          <span className="stat-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
            <Recycle size={22} />
          </span>
          <div>
            <div className="cell-sub" style={{ fontWeight: 600, color: 'var(--brand-strong)' }}>Diversion Rate</div>
            <div style={{ fontSize: 18, fontWeight: 700, margin: '2px 0' }}>{fmtNum(kpis.diversionRate, 1)}%</div>
            <div className="cell-sub">Waste diverted away from open dumping</div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-4">
        <StatCard
          label="Waste collected"
          hint="Total waste picked up from all wards."
          icon={Scale}
          value={fmtNum(kpis.totalCollected, 0)}
          unit="tonnes"
          delta={kpis.collectedChange}
          goodWhen="neutral"
          spark={spark((d) => d.total)}
          sparkColor={green}
          foot={`${fmtNum(kpis.avgDailyCollected, 0)} tonnes a day`}
        />
        <StatCard
          label="Segregated"
          hint="Waste separated into wet, dry and hazardous at source."
          icon={Recycle}
          value={fmtNum(kpis.segregationRate, 1)}
          unit="%"
          delta={kpis.segregationChange}
          deltaUnit=" pts"
          spark={spark((d) => d.segregationRate)}
          sparkColor={green}
          foot="Target 80%"
        />
        <StatCard
          label="Recycled & Processed"
          hint="Material recovered via Composting, RDF, Biogas, and MRF."
          icon={Factory}
          value={fmtNum(kpis.recyclingRate, 1)}
          unit="%"
          delta={kpis.recyclingChange}
          deltaUnit=" pts"
          spark={spark((d) => d.recyclingRate)}
          sparkColor={green}
          foot={`${fmtNum(kpis.recoveredTonnes, 0)} tonnes total`}
        />
        <StatCard
          label="Sent to landfill"
          hint="Non-recyclable waste deposited at landfill facilities."
          icon={Mountain}
          value={fmtNum(landfillShare, 1)}
          unit="%"
          delta={kpis.diversionChange === null ? null : -kpis.diversionChange}
          deltaUnit=" pts"
          goodWhen="down"
          spark={spark((d) => (d.total ? 100 - d.diversionRate : 0))}
          sparkColor={green}
          foot={`${fmtNum(kpis.landfilledTonnes, 0)} tonnes`}
        />
      </div>

      {/* Trend & Composition */}
      <div className="grid grid-2-1">
        <Card title="Waste Collected per Day" subtitle="In metric tonnes" actions={<StreamLegend />}>
          <StreamAreaChart data={trend} height="chart-box lg" />
        </Card>
        <Card title="Municipal Stream Breakdown">
          <CompositionDonut data={composition} size={190} />
        </Card>
      </div>

      {/* Waste Flow & Alerts */}
      <div className="grid grid-1-1">
        <Card title="Where the waste goes">
          {[
            { label: 'Collected', value: kpis.totalCollected || 0, color: chart.series[0], icon: Scale },
            { label: 'Separated at source', value: (kpis.totalCollected || 0) - (composition.find((c) => c.key === 'mixed')?.value || 0), color: chart.series[2], icon: Recycle },
            { label: 'Recycled & Recovered', value: kpis.recoveredTonnes, color: chart.series[4] || '#86BFA0', icon: Factory },
            { label: 'Deposited in Landfill', value: kpis.landfilledTonnes, color: chart.series[1], icon: Trash2 },
          ].map((s) => {
            const share = kpis.totalCollected ? (s.value / kpis.totalCollected) * 100 : 0;
            return (
              <div className="flow-step" key={s.label}>
                <div className="flow-head">
                  <span className="flow-dot" style={{ background: s.color }}>
                    <s.icon size={16} />
                  </span>
                  <div className="meta">
                    <b>{s.label}</b>
                  </div>
                  <div className="flow-val">
                    <b>{fmtNum(s.value, 0)} t</b>
                    <small>{fmtPct(share, 0)}</small>
                  </div>
                </div>
                <div className="flow-bar">
                  <span style={{ width: `${Math.min(100, share)}%`, background: s.color }} />
                </div>
              </div>
            );
          })}
        </Card>

        <Card title="Executive Alerts & Issues">
          {alerts.length === 0 ? (
            <Empty icon={BellRing} title="All clear" message="No municipal issues requiring attention." />
          ) : (
            alerts.map((a, i) => (
              <Link to={MODULE_LINK[a.module] || '/'} className="alert-item" key={i} style={{ color: 'inherit' }}>
                <span className={`alert-icon ${a.level}`}>
                  <BellRing size={16} />
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <b>{a.title}</b>
                  <p>{a.message}</p>
                </div>
                <Badge tone={a.level}>{LEVEL_LABEL[a.level]}</Badge>
              </Link>
            ))
          )}
        </Card>
      </div>

      {/* Ward Ranking & Landfill Space */}
      <div className="grid grid-1-1">
        <Card
          title="Segregation by Ward"
          subtitle="Dashed line = 80% standard target"
          actions={
            <Link to="/wards" className="btn btn-sm btn-ghost">
              All wards <ArrowRight size={14} />
            </Link>
          }
        >
          <RankBarChart
            data={wards.map((w) => ({ ...w, label: w.name }))}
            labelKey="label"
            valueKey="segregationRate"
            valueLabel="Segregated"
            target={80}
          />
        </Card>

        <Card
          title="Landfill Depletion & Capacity"
          actions={
            <Link to="/landfills" className="btn btn-sm btn-ghost">
              All landfills <ArrowRight size={14} />
            </Link>
          }
        >
          {landfills.map((l) => (
            <div className="meter-row" key={l._id}>
              <div style={{ minWidth: 0 }}>
                <div className="meter-name">{l.name}</div>
                <div className="meter-sub">
                  {l.estimatedLifeYears !== null ? `~${fmtNum(l.estimatedLifeYears, 0)} years remaining` : 'Closed / Remediation'}
                </div>
              </div>
              <b className="num">{fmtPct(l.utilization, 0)} full</b>
              <Progress value={l.utilization} tone={capacityTone(l.utilization)} label={`${l.name} capacity`} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
