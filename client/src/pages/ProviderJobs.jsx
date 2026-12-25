import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { usePolling } from '../hooks/usePolling';
import { Badge, Empty, PageTitle } from '../components/ui';
import { fmt, fmtPakistan, rs } from '../constants';

const NEXT = { Accepted: 'On the way', 'On the way': 'In Progress', 'In Progress': 'Completed' };
const LABEL = { 'On the way': "I'm on the way", 'In Progress': 'Start work', Completed: 'Mark completed' };

export default function ProviderJobs() {
  const [tab, setTab] = useState('open');
  const [jobs, setJobs] = useState([]);
  const [prof, setProf] = useState(undefined);
  const [err, setErr] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const load = useCallback(() => api.get(`/bookings${tab === 'open' ? '?scope=open' : ''}`).then((r) => {
    setJobs(r.data.bookings);
    setNow(Date.now());
    setErr('');
  }).catch((e) => setErr(errMsg(e))), [tab]);
  useEffect(() => { api.get('/providers/me').then((r) => setProf(r.data.provider)); }, []);
  useEffect(() => { load(); }, [load]);
  usePolling(load, 15000);
  useEffect(() => {
    const nextStart = jobs
      .filter((job) => ['Accepted', 'On the way'].includes(job.status))
      .map((job) => new Date(job.scheduledAt).getTime())
      .filter((scheduledAt) => scheduledAt > now)
      .sort((a, b) => a - b)[0];
    if (!nextStart) return undefined;
    const timer = window.setTimeout(() => setNow(Date.now()), nextStart - now);
    return () => window.clearTimeout(timer);
  }, [jobs, now]);

  const act = async (id, status) => {
    setErr('');
    try { await api.patch(`/bookings/${id}/status`, { status }); if (status === 'Accepted') setTab('mine'); else load(); }
    catch (e) { setErr(errMsg(e)); load(); }
  };
  const verified = prof?.status === 'verified';
  return (
    <>
      <PageTitle sub="Open jobs and status changes refresh automatically every 15 seconds.">Jobs</PageTitle>
      {prof !== undefined && !verified && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {prof ? `Your profile is ${prof.status}.` : 'You have not applied yet.'} You can accept jobs after verification. <Link className="font-semibold underline" to="/provider/profile">Open profile</Link>
        </p>
      )}
      <div className="mb-4 flex gap-2">
        {[['open', 'Open jobs'], ['mine', 'My jobs']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`btn ${tab === k ? 'bg-brand text-white' : 'border border-slate-300 bg-white'}`}>{l}</button>)}
      </div>
      {err && <p className="err mb-3" role="alert">{err}</p>}
      {jobs.length === 0 ? <Empty>{tab === 'open' ? 'No open jobs right now. We will alert you when one arrives.' : 'You have no assigned jobs yet.'}</Empty> : (
        <div className="space-y-3">{jobs.map((j) => {
          const waitingForStart = ['Accepted', 'On the way'].includes(j.status) && new Date(j.scheduledAt).getTime() > now;
          return (
          <div key={j._id} className="card flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-semibold">{j.serviceName} <span className="text-sm font-normal text-slate-500">{j.trackingNo}</span></p>
              <p className="text-sm text-slate-600">{j.area} · {fmt(j.scheduledAt)} · {rs(j.price)}</p>
              <p className="text-xs text-slate-500">{j.address}</p></div>
            <div className="flex items-center gap-2"><Badge text={j.status} /><Badge text={j.paymentStatus} />
              <Link className="btn-ghost" to={`/bookings/${j._id}`}>Details</Link>
              {j.status === 'Requested' && verified && <button className="btn-primary" onClick={() => act(j._id, 'Accepted')}>Accept job</button>}
              {NEXT[j.status] && <button className="btn-primary" disabled={waitingForStart} onClick={() => act(j._id, NEXT[j.status])}>{waitingForStart ? `Available at ${fmtPakistan(j.scheduledAt)}` : LABEL[NEXT[j.status]]}</button>}</div>
            {waitingForStart && <p className="w-full text-xs text-amber-700">Work updates unlock at the appointment time (Pakistan time).</p>}
          </div>);
        })}</div>
      )}
    </>
  );
}
