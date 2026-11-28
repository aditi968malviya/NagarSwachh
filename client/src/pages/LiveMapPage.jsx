import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Map as MapIcon, Pause, Play, Plus } from 'lucide-react';
import { errMsg, get, post } from '../api';
import { useAsync } from '../hooks/useAsync';
import { usePoll } from '../hooks/usePoll';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Badge, Card, Empty, ErrorBox, PageHeader } from '../components/ui';
import LiveMap, { MapLegend, truckState } from '../components/LiveMap';
import { ACTIVE_REQUEST, REQUEST_STATUS, TRUCK_STATE } from '../utils/constants';
import { canControlSim } from '../utils/access';
import { timeAgo } from '../utils/format';

const STATE_ORDER = ['idle', 'to_job', 'collecting', 'returning', 'off'];
const STATUS_ORDER = { Open: 0, Dispatched: 1, 'In progress': 2, Resolved: 3, Cancelled: 4 };

export default function LiveMapPage() {
  const { user } = useAuth();
  const canControl = canControlSim(user.role);
  const { connected, liveSnapshot } = useSocket();
  const [params] = useSearchParams();
  const places = useAsync(() => get('/live/places'), []);
  const live = usePoll(() => get('/live'), connected ? 10000 : 1000);
  const [selected, setSelected] = useState(null);
  const [focus, setFocus] = useState(null);
  const [busy, setBusy] = useState(false);

  const liveData = (connected && liveSnapshot) ? liveSnapshot : live.data;
  const vehicles = liveData?.vehicles || [];
  const requests = liveData?.requests || [];
  const sim = liveData?.sim;

  const select = (r) => {
    setSelected(r._id);
    setFocus({ key: `${r._id}-${Date.now()}`, lat: r.lat, lng: r.lng });
  };

  // Deep link from the requests table: /map?focus=<requestId>
  const focusId = params.get('focus');
  useEffect(() => {
    if (!focusId || selected) return;
    const r = requests.find((x) => x._id === focusId);
    if (r) select(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId, requests.length]);

  const counts = useMemo(() => {
    const c = Object.fromEntries(STATE_ORDER.map((s) => [s, 0]));
    vehicles.forEach((v) => (c[truckState(v)] += 1));
    return c;
  }, [vehicles]);

  const list = useMemo(
    () => [...requests].filter((r) => r.status !== 'Cancelled').sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || new Date(b.reportedAt) - new Date(a.reportedAt)),
    [requests]
  );
  const active = list.filter((r) => ACTIVE_REQUEST.includes(r.status)).length;

  const control = async (body) => {
    setBusy(true);
    try {
      await post('/live/sim', body);
      live.refresh();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const addRandom = async () => {
    setBusy(true);
    try {
      await post('/live/sim/random');
      toast.success('New request added. Nearest free truck sent.');
      live.refresh();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader 
        icon={MapIcon} 
        title="Live Map" 
        subtitle="Trucks and citizen requests in real time. The nearest free truck is sent automatically."
      >
        <span className="row" style={{ gap: 8, fontSize: 14, background: 'var(--surface-2)', padding: '7px 16px', borderRadius: 24, border: '1px solid var(--border)' }}>
          <span className="state-dot" style={{ background: connected ? 'var(--good)' : 'var(--warning)', width: 8, height: 8, boxShadow: connected ? '0 0 8px var(--good)' : 'none' }} />
          <b>{connected ? 'WebSocket Live' : 'HTTP Polling'}</b>
        </span>
      </PageHeader>

      {live.error && <ErrorBox message={live.error} onRetry={live.refresh} />}

      <div className="map-layout">
        <div>
          <LiveMap vehicles={vehicles} requests={list} places={places.data} focus={focus} selectedId={selected} onSelectRequest={select} height={720} />
          <MapLegend />
        </div>

        <div className="stack">
          {canControl && sim && (
            <Card title="Simulation">
              <div className="row" style={{ gap: 12 }}>
                <button className={`btn ${sim.running ? '' : 'btn-primary'}`} style={{ flex: 1, height: 44, fontSize: 15 }} disabled={busy} onClick={() => control({ running: !sim.running })}>
                  {sim.running ? <Pause size={18} /> : <Play size={18} />}
                  {sim.running ? 'Pause' : 'Play'}
                </button>
                <div className="segmented" role="group" aria-label="Speed" style={{ padding: 4 }}>
                  {sim.speeds.map((s) => (
                    <button key={s} className={sim.speed === s ? 'on' : ''} style={{ padding: '8px 14px', fontSize: 13.5 }} onClick={() => control({ speed: s })} disabled={busy}>
                      {s}×
                    </button>
                  ))}
                </div>
              </div>
              <label className="row-between mt-2" style={{ cursor: 'pointer', padding: '6px 0' }}>
                <span>
                  <b style={{ display: 'block', fontSize: 15 }}>Random requests</b>
                  <span className="cell-sub" style={{ fontSize: 13 }}>Citizens report a new problem every few seconds</span>
                </span>
                <span className="switch">
                  <input type="checkbox" checked={sim.autoRequests} onChange={(e) => control({ autoRequests: e.target.checked })} disabled={busy} />
                  <span />
                </span>
              </label>
              <button className="btn mt-2" style={{ width: '100%', height: 44, fontSize: 14.5 }} onClick={addRandom} disabled={busy}>
                <Plus size={18} /> Add one request now
              </button>
            </Card>
          )}

          <Card title="Trucks" subtitle={`${vehicles.length} in total`}>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {STATE_ORDER.map((s) => (
                <div key={s} className="row" style={{ gap: 10 }}>
                  <span className="state-dot" style={{ background: `var(--tr-${s})`, width: 12, height: 12 }} />
                  <span className="text-2" style={{ flex: 1, fontSize: 14.5, fontWeight: 500 }}>
                    {TRUCK_STATE[s]}
                  </span>
                  <b className="num" style={{ fontSize: 20 }}>{counts[s]}</b>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Requests" subtitle={`${active} active`}>
            {list.length === 0 ? (
              <Empty title="No requests right now" />
            ) : (
              <div className="side-list">
                {list.map((r) => (
                  <button key={r._id} className={`side-item ${selected === r._id ? 'on' : ''}`} onClick={() => select(r)}>
                    <span className="state-dot" style={{ background: `var(--st-${{ Open: 'open', Dispatched: 'dispatched', 'In progress': 'progress', Resolved: 'done' }[r.status]})`, width: 11, height: 11 }} />
                    <span className="meta">
                      <b style={{ fontSize: 14.5 }}>
                        {r.type} · {r.ward?.name || '—'}
                      </b>
                      <small style={{ fontSize: 13 }}>
                        {r.code} · {timeAgo(r.reportedAt)}
                        {r.vehicle ? ` · ${r.vehicle.registrationNo}` : ''}
                      </small>
                    </span>
                    <Badge tone={REQUEST_STATUS[r.status].tone} icon={false}>
                      {REQUEST_STATUS[r.status].label}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
