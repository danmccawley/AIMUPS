import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, Tooltip, CartesianGrid } from 'recharts';
import { Zap, Sun, Battery, Fuel, AlertTriangle, Clock, Activity, Cpu, Thermometer, TrendingUp, TrendingDown, Settings, Bell, Power, Gauge, Brain, Shield, BarChart3, Radio, Check, X, History, Target, RefreshCw } from 'lucide-react';

const COLORS = {
  grid: '#6366f1', solar: '#f59e0b', battery: '#10b981', generator: '#ef4444',
  dark: '#0f172a', surface: '#1e293b', surfaceLight: '#334155',
  text: '#f8fafc', textMuted: '#94a3b8', accent: '#3b82f6',
  success: '#22c55e', warning: '#eab308', danger: '#ef4444', info: '#06b6d4',
};

const generatePowerData = () => Array.from({ length: 24 }, (_, i) => {
  const solarMult = Math.max(0, Math.sin((i - 6) * Math.PI / 12));
  return {
    time: `${i.toString().padStart(2, '0')}:00`,
    grid: Math.floor(20 + Math.random() * 15 + (i > 18 || i < 6 ? 10 : 0)),
    solar: Math.floor(solarMult * (45 + Math.random() * 15)),
    battery: Math.floor(10 + Math.random() * 20 * (solarMult > 0.3 ? -1 : 1)),
    load: Math.floor(60 + Math.random() * 25 + (i >= 9 && i <= 17 ? 20 : 0)),
  };
});

const generateAgents = () => [
  { id: 'load-forecaster', name: 'Load Forecaster', status: 'active', confidence: 94, lastAction: '2min ago', decisions: 847, accuracy: 96.2, description: 'Predicts power demand using ML models', model: 'LSTM-v3.2' },
  { id: 'thermal-optimizer', name: 'Thermal Optimizer', status: 'active', confidence: 91, lastAction: '45sec ago', decisions: 1203, accuracy: 98.1, description: 'Manages cooling and airflow optimization', model: 'Gradient-v2.1' },
  { id: 'microgrid-dispatch', name: 'Microgrid Dispatch', status: 'active', confidence: 97, lastAction: '12sec ago', decisions: 2341, accuracy: 99.4, description: 'Orchestrates power source switching', model: 'RL-Dispatch-v4.0', pendingAction: { type: 'Generator Start', reason: 'Grid stability dropping below 95%' } },
  { id: 'anomaly-detector', name: 'Anomaly Detector', status: 'monitoring', confidence: 89, lastAction: '5min ago', decisions: 156, accuracy: 94.7, description: 'Detects unusual patterns and failures', model: 'IsolationForest-v1.8' },
  { id: 'capacity-planner', name: 'Capacity Planner', status: 'idle', confidence: 92, lastAction: '1hr ago', decisions: 23, accuracy: 97.8, description: 'Long-term capacity forecasting', model: 'Prophet-v2.0' },
  { id: 'solar-optimizer', name: 'Solar Optimizer', status: 'active', confidence: 88, lastAction: '30sec ago', decisions: 567, accuracy: 95.3, description: 'Maximizes solar harvest efficiency', model: 'MPPT-Neural-v1.5' },
];

const generateDecisionLog = () => [
  { id: 1, agent: 'Microgrid Dispatch', action: 'Increased grid intake by 5kW', time: '12sec ago', status: 'executed', confidence: 97 },
  { id: 2, agent: 'Thermal Optimizer', action: 'Adjusted CRAC unit 2 setpoint to 19°C', time: '45sec ago', status: 'executed', confidence: 91 },
  { id: 3, agent: 'Solar Optimizer', action: 'Rotated tracker array 2° west', time: '1min ago', status: 'executed', confidence: 88 },
  { id: 4, agent: 'Load Forecaster', action: 'Updated 4hr forecast: +12kW expected', time: '2min ago', status: 'advisory', confidence: 94 },
  { id: 5, agent: 'Anomaly Detector', action: 'Flagged UPS B voltage variance', time: '5min ago', status: 'monitoring', confidence: 89 },
];

const generateAnalytics = () => ({
  weekly: Array.from({ length: 7 }, (_, i) => ({ day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i], cost: 120 + Math.random() * 40, savings: 30 + Math.random() * 20 })),
  efficiency: Array.from({ length: 12 }, (_, i) => ({ month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i], pue: +(1.25 + Math.random() * 0.15).toFixed(2), target: 1.3 })),
  agentPerf: [{ name: 'Load Forecaster', accuracy: 96.2 }, { name: 'Thermal Optimizer', accuracy: 98.1 }, { name: 'Microgrid Dispatch', accuracy: 99.4 }, { name: 'Anomaly Detector', accuracy: 94.7 }, { name: 'Capacity Planner', accuracy: 97.8 }, { name: 'Solar Optimizer', accuracy: 95.3 }],
});

const StatusBadge = ({ status }) => {
  const s = { active: { bg: 'rgba(34,197,94,0.15)', color: '#22c55e', text: 'Active' }, monitoring: { bg: 'rgba(6,182,212,0.15)', color: '#06b6d4', text: 'Monitoring' }, idle: { bg: 'rgba(148,163,184,0.15)', color: '#94a3b8', text: 'Idle' }, executed: { bg: 'rgba(34,197,94,0.15)', color: '#22c55e', text: 'Executed' }, advisory: { bg: 'rgba(59,130,246,0.15)', color: '#3b82f6', text: 'Advisory' } }[status] || { bg: 'rgba(148,163,184,0.15)', color: '#94a3b8', text: status };
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '12px', backgroundColor: s.bg, color: s.color, fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}><span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: s.color, animation: status === 'active' ? 'pulse 2s infinite' : 'none' }} />{s.text}</span>;
};

const PowerCard = ({ icon: Icon, title, value, unit, pct, color, trend, sub }) => (
  <div style={{ background: `linear-gradient(135deg, ${COLORS.surface} 0%, ${COLORS.surfaceLight}22 100%)`, borderRadius: '16px', padding: '20px', border: `1px solid ${color}33`, position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', borderRadius: '50%', background: `radial-gradient(circle, ${color}15 0%, transparent 70%)` }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
      <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `linear-gradient(135deg, ${color}33 0%, ${color}11 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={22} color={color} /></div>
      {trend !== undefined && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: trend >= 0 ? COLORS.success : COLORS.danger, fontSize: '12px', fontWeight: '600' }}>{trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{Math.abs(trend)}%</div>}
    </div>
    <div style={{ color: COLORS.textMuted, fontSize: '13px', marginBottom: '4px' }}>{title}</div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}><span style={{ color: COLORS.text, fontSize: '28px', fontWeight: '700', fontFamily: "'JetBrains Mono', monospace" }}>{value}</span><span style={{ color: COLORS.textMuted, fontSize: '14px' }}>{unit}</span></div>
    {sub && <div style={{ color: COLORS.textMuted, fontSize: '11px', marginTop: '4px' }}>{sub}</div>}
    {pct !== undefined && <div style={{ marginTop: '12px' }}><div style={{ height: '4px', borderRadius: '2px', backgroundColor: `${color}22`, overflow: 'hidden' }}><div style={{ height: '100%', borderRadius: '2px', backgroundColor: color, width: `${Math.min(100, pct)}%`, transition: 'width 0.5s ease' }} /></div><div style={{ color: COLORS.textMuted, fontSize: '11px', marginTop: '4px' }}>{pct}% of capacity</div></div>}
  </div>
);

// OVERVIEW TAB
const OverviewTab = ({ metrics, powerData, agents, onApprove, onReject }) => {
  const mix = [{ name: 'Grid', value: metrics.gridPower, color: COLORS.grid }, { name: 'Solar', value: metrics.solarPower, color: COLORS.solar }, { name: 'Battery', value: metrics.batteryPower, color: COLORS.battery }, { name: 'Generator', value: metrics.generatorPower, color: COLORS.generator }].filter(e => e.value > 0);
  const total = mix.reduce((a, e) => a + e.value, 0);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div><h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><Power size={18} color={COLORS.accent} /> Power Sources</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <PowerCard icon={Zap} title="Grid Power" value={metrics.gridPower.toFixed(1)} unit="kW" pct={Math.round((metrics.gridPower / 50) * 100)} color={COLORS.grid} trend={-2.3} sub="Utility feed stable" />
            <PowerCard icon={Sun} title="Solar Array" value={metrics.solarPower.toFixed(1)} unit="kW" pct={Math.round((metrics.solarPower / 60) * 100)} color={COLORS.solar} trend={8.4} sub="Peak production" />
            <PowerCard icon={Battery} title="Battery Storage" value={metrics.batteryPower.toFixed(1)} unit="kW" pct={Math.round(metrics.batterySOC)} color={COLORS.battery} trend={1.2} sub={`${metrics.batterySOC.toFixed(0)}% SOC`} />
            <PowerCard icon={Fuel} title="Generator" value={metrics.generatorPower.toFixed(1)} unit="kW" pct={Math.round((metrics.generatorPower / 100) * 100)} color={COLORS.generator} sub={metrics.generatorPower > 0 ? "Running" : "Standby"} />
          </div>
        </div>
        <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>24-Hour Power Profile</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={powerData}>
              <defs><linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.grid} stopOpacity={0.3}/><stop offset="95%" stopColor={COLORS.grid} stopOpacity={0}/></linearGradient><linearGradient id="sG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.solar} stopOpacity={0.3}/><stop offset="95%" stopColor={COLORS.solar} stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="time" stroke={COLORS.textMuted} fontSize={10} tickLine={false} axisLine={false} /><YAxis stroke={COLORS.textMuted} fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: COLORS.dark, border: `1px solid ${COLORS.surfaceLight}`, borderRadius: '8px' }} />
              <Area type="monotone" dataKey="grid" stroke={COLORS.grid} fill="url(#gG)" strokeWidth={2} /><Area type="monotone" dataKey="solar" stroke={COLORS.solar} fill="url(#sG)" strokeWidth={2} />
              <Line type="monotone" dataKey="load" stroke={COLORS.text} strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px' }}>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Energy Mix</h3>
            <ResponsiveContainer width="100%" height={140}><PieChart><Pie data={mix} innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">{mix.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie></PieChart></ResponsiveContainer>
            <div style={{ marginTop: '12px' }}>{mix.map(s => <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: `1px solid ${COLORS.surfaceLight}` }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '2px', background: s.color }} /><span style={{ fontSize: '12px', color: COLORS.textMuted }}>{s.name}</span></div><span style={{ fontFamily: "'JetBrains Mono'", fontSize: '12px', fontWeight: '600' }}>{((s.value / total) * 100).toFixed(0)}%</span></div>)}</div>
          </div>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><Thermometer size={16} color={COLORS.info} /> Thermal Overview</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {[{ r: 'A1', t: 21.4 }, { r: 'A2', t: 22.8 }, { r: 'B1', t: 23.1 }, { r: 'B2', t: 20.9 }, { r: 'C1', t: 24.2 }, { r: 'C2', t: 22.1 }, { r: 'Ambient', t: 19.8 }, { r: 'Coolant', t: 16.2 }].map(x => <div key={x.r} style={{ background: COLORS.surfaceLight, borderRadius: '8px', padding: '10px', textAlign: 'center' }}><div style={{ fontSize: '10px', color: COLORS.textMuted, marginBottom: '4px' }}>{x.r}</div><div style={{ fontSize: '16px', fontWeight: '700', fontFamily: "'JetBrains Mono'", color: x.t > 23 ? COLORS.warning : COLORS.text }}>{x.t}°</div></div>)}
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}><h3 style={{ fontSize: '15px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}><Cpu size={16} color={COLORS.accent} /> AI Agents</h3><span style={{ fontSize: '11px', color: COLORS.textMuted }}>{agents.filter(a => a.status === 'active').length}/6 active</span></div>
          {agents.slice(0, 3).map(a => <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${COLORS.surfaceLight}` }}><div><div style={{ fontSize: '13px', fontWeight: '500', color: COLORS.text }}>{a.name}</div><div style={{ fontSize: '11px', color: COLORS.textMuted }}>{a.lastAction}</div></div><StatusBadge status={a.status} /></div>)}
          {agents[2].pendingAction && <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', background: `${COLORS.warning}11`, border: `1px solid ${COLORS.warning}33` }}><div style={{ color: COLORS.warning, fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>⚡ Pending: {agents[2].pendingAction.type}</div><div style={{ color: COLORS.textMuted, fontSize: '11px', marginBottom: '10px' }}>{agents[2].pendingAction.reason}</div><div style={{ display: 'flex', gap: '8px' }}><button onClick={onApprove} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', background: COLORS.success, color: 'white', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>Approve</button><button onClick={onReject} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: `1px solid ${COLORS.danger}`, background: 'transparent', color: COLORS.danger, fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>Reject</button></div></div>}
        </div>
        <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}`, flex: 1 }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertTriangle size={16} color={COLORS.warning} /> System Alerts</h3>
          {[{ sev: 'warning', msg: 'Grid voltage fluctuation (±3.2%)', time: '2min ago' }, { sev: 'info', msg: 'Solar exceeding forecast +12%', time: '15min ago' }, { sev: 'critical', msg: 'UPS bank B low threshold', time: '1hr ago', ack: true }].map((a, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: a.ack ? 'transparent' : `${({ critical: COLORS.danger, warning: COLORS.warning, info: COLORS.info })[a.sev]}11`, borderRadius: '8px', borderLeft: `3px solid ${({ critical: COLORS.danger, warning: COLORS.warning, info: COLORS.info })[a.sev]}`, opacity: a.ack ? 0.6 : 1, marginBottom: '8px' }}><AlertTriangle size={16} color={({ critical: COLORS.danger, warning: COLORS.warning, info: COLORS.info })[a.sev]} /><div style={{ flex: 1 }}><div style={{ color: COLORS.text, fontSize: '13px' }}>{a.msg}</div><div style={{ color: COLORS.textMuted, fontSize: '11px', marginTop: '2px' }}>{a.time}</div></div></div>)}
        </div>
      </div>
    </div>
  );
};

// AGENTS TAB
const AgentsTab = ({ agents, decisionLog, onApprove, onReject }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px' }}>
    <div><h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><Brain size={18} color={COLORS.accent} /> AI Agent Fleet</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        {agents.map(a => <div key={a.id} style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${COLORS.accent}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Brain size={20} color={COLORS.accent} /></div><div><div style={{ fontSize: '14px', fontWeight: '600', color: COLORS.text }}>{a.name}</div><div style={{ fontSize: '11px', color: COLORS.textMuted }}>{a.model}</div></div></div><StatusBadge status={a.status} /></div>
          <p style={{ fontSize: '12px', color: COLORS.textMuted, marginBottom: '16px', lineHeight: '1.5' }}>{a.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}><div style={{ textAlign: 'center' }}><div style={{ fontSize: '18px', fontWeight: '700', color: COLORS.text, fontFamily: "'JetBrains Mono'" }}>{a.confidence}%</div><div style={{ fontSize: '10px', color: COLORS.textMuted, textTransform: 'uppercase' }}>Confidence</div></div><div style={{ textAlign: 'center' }}><div style={{ fontSize: '18px', fontWeight: '700', color: COLORS.success, fontFamily: "'JetBrains Mono'" }}>{a.accuracy}%</div><div style={{ fontSize: '10px', color: COLORS.textMuted, textTransform: 'uppercase' }}>Accuracy</div></div><div style={{ textAlign: 'center' }}><div style={{ fontSize: '18px', fontWeight: '700', color: COLORS.info, fontFamily: "'JetBrains Mono'" }}>{a.decisions}</div><div style={{ fontSize: '10px', color: COLORS.textMuted, textTransform: 'uppercase' }}>Decisions</div></div></div>
          {a.pendingAction && <div style={{ marginTop: '16px', padding: '12px', borderRadius: '8px', background: `${COLORS.warning}15`, border: `1px solid ${COLORS.warning}33` }}><div style={{ color: COLORS.warning, fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>⚡ Pending Approval</div><div style={{ color: COLORS.text, fontSize: '13px', marginBottom: '4px' }}>{a.pendingAction.type}</div><div style={{ color: COLORS.textMuted, fontSize: '11px', marginBottom: '12px' }}>{a.pendingAction.reason}</div><div style={{ display: 'flex', gap: '8px' }}><button onClick={onApprove} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', background: COLORS.success, color: 'white', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><Check size={14} /> Approve</button><button onClick={onReject} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: `1px solid ${COLORS.danger}`, background: 'transparent', color: COLORS.danger, fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><X size={14} /> Reject</button></div></div>}
        </div>)}
      </div>
    </div>
    <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
      <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><History size={16} color={COLORS.info} /> Decision Log</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>{decisionLog.map(e => <div key={e.id} style={{ padding: '12px', background: COLORS.surfaceLight, borderRadius: '10px' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}><span style={{ fontSize: '12px', fontWeight: '600', color: COLORS.accent }}>{e.agent}</span><StatusBadge status={e.status} /></div><p style={{ fontSize: '13px', color: COLORS.text, marginBottom: '6px' }}>{e.action}</p><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ fontSize: '11px', color: COLORS.textMuted }}>{e.time}</span><span style={{ fontSize: '11px', color: COLORS.textMuted }}>Confidence: {e.confidence}%</span></div></div>)}</div>
    </div>
  </div>
);

// THERMAL TAB
const ThermalTab = () => {
  const racks = [{ id: 'A1', temp: 21.4, power: 12.3 }, { id: 'A2', temp: 22.8, power: 14.1 }, { id: 'A3', temp: 20.9, power: 11.8 }, { id: 'A4', temp: 23.5, power: 15.2 }, { id: 'B1', temp: 23.1, power: 13.7 }, { id: 'B2', temp: 20.9, power: 10.5 }, { id: 'B3', temp: 22.3, power: 12.9 }, { id: 'B4', temp: 24.2, power: 16.1 }, { id: 'C1', temp: 24.2, power: 15.8 }, { id: 'C2', temp: 22.1, power: 13.2 }, { id: 'C3', temp: 21.7, power: 12.1 }, { id: 'C4', temp: 23.8, power: 14.9 }];
  const heatColor = t => t < 21 ? '#22c55e' : t < 23 ? '#84cc16' : t < 24 ? '#eab308' : '#ef4444';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
        {[{ label: 'Avg Rack Temp', value: '22.4°C', icon: Thermometer, color: COLORS.info }, { label: 'Hottest Rack', value: 'C1 (24.2°C)', icon: AlertTriangle, color: COLORS.warning }, { label: 'Cooling Load', value: '28.4 kW', icon: RefreshCw, color: COLORS.accent }, { label: 'Ambient Temp', value: '19.8°C', icon: Thermometer, color: COLORS.success }, { label: 'PUE (Thermal)', value: '1.18', icon: Target, color: COLORS.success }].map(k => <div key={k.label} style={{ background: COLORS.surface, borderRadius: '12px', padding: '16px', border: `1px solid ${COLORS.surfaceLight}` }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}><k.icon size={16} color={k.color} /><span style={{ fontSize: '11px', color: COLORS.textMuted, textTransform: 'uppercase' }}>{k.label}</span></div><div style={{ fontSize: '20px', fontWeight: '700', color: COLORS.text, fontFamily: "'JetBrains Mono'" }}>{k.value}</div></div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '24px', border: `1px solid ${COLORS.surfaceLight}` }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>Rack Heatmap</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>{racks.map(r => <div key={r.id} style={{ background: `${heatColor(r.temp)}22`, borderRadius: '12px', padding: '16px', border: `2px solid ${heatColor(r.temp)}`, textAlign: 'center' }}><div style={{ fontSize: '14px', fontWeight: '700', color: COLORS.text, marginBottom: '8px' }}>Rack {r.id}</div><div style={{ fontSize: '28px', fontWeight: '700', color: heatColor(r.temp), fontFamily: "'JetBrains Mono'" }}>{r.temp}°</div><div style={{ fontSize: '11px', color: COLORS.textMuted, marginTop: '8px' }}>{r.power} kW</div></div>)}</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '20px' }}>{[{ t: '<21°C', c: '#22c55e', l: 'Optimal' }, { t: '21-23°C', c: '#84cc16', l: 'Normal' }, { t: '23-24°C', c: '#eab308', l: 'Elevated' }, { t: '>24°C', c: '#ef4444', l: 'Hot' }].map(x => <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '12px', height: '12px', borderRadius: '3px', background: x.c }} /><span style={{ fontSize: '11px', color: COLORS.textMuted }}>{x.t} ({x.l})</span></div>)}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>CRAC Units</h3>
            {[{ unit: 'CRAC-1', status: 'Running', setpoint: 18, actual: 17.8, load: 72 }, { unit: 'CRAC-2', status: 'Running', setpoint: 19, actual: 18.9, load: 68 }, { unit: 'CRAC-3', status: 'Standby', setpoint: 18, actual: '-', load: 0 }].map(c => <div key={c.unit} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: `1px solid ${COLORS.surfaceLight}` }}><div><div style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text }}>{c.unit}</div><div style={{ fontSize: '11px', color: COLORS.textMuted }}>Setpoint: {c.setpoint}°C</div></div><div style={{ textAlign: 'right' }}><div style={{ fontSize: '14px', fontWeight: '600', color: c.status === 'Running' ? COLORS.success : COLORS.textMuted, fontFamily: "'JetBrains Mono'" }}>{c.actual}°C</div><div style={{ fontSize: '11px', color: COLORS.textMuted }}>{c.load}% load</div></div></div>)}
          </div>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>AI Thermal Actions</h3>
            {[{ action: 'Reduced CRAC-2 fan speed 5%', time: '2min ago', savings: '0.3 kW' }, { action: 'Adjusted hot aisle containment', time: '15min ago', savings: '0.8 kW' }, { action: 'Pre-cooled for predicted spike', time: '1hr ago', savings: '1.2 kW' }].map((a, i) => <div key={i} style={{ padding: '10px 0', borderBottom: i < 2 ? `1px solid ${COLORS.surfaceLight}` : 'none' }}><div style={{ fontSize: '12px', color: COLORS.text }}>{a.action}</div><div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}><span style={{ fontSize: '11px', color: COLORS.textMuted }}>{a.time}</span><span style={{ fontSize: '11px', color: COLORS.success }}>Saved {a.savings}</span></div></div>)}
          </div>
        </div>
      </div>
    </div>
  );
};

// ANALYTICS TAB
const AnalyticsTab = ({ data }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
      {[{ label: 'Monthly Savings', value: '$4,280', trend: '+12%', color: COLORS.success }, { label: 'Renewable %', value: '67.4%', trend: '+5%', color: COLORS.solar }, { label: 'Avg PUE', value: '1.34', trend: '-3%', color: COLORS.info }, { label: 'AI Decisions', value: '5,137', trend: '+18%', color: COLORS.accent }].map(c => <div key={c.label} style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}><div style={{ fontSize: '12px', color: COLORS.textMuted, marginBottom: '8px', textTransform: 'uppercase' }}>{c.label}</div><div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}><span style={{ fontSize: '28px', fontWeight: '700', color: COLORS.text, fontFamily: "'JetBrains Mono'" }}>{c.value}</span><span style={{ fontSize: '12px', fontWeight: '600', color: c.color }}>{c.trend}</span></div></div>)}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Weekly Energy Cost & Savings</h3>
        <ResponsiveContainer width="100%" height={220}><BarChart data={data.weekly}><CartesianGrid strokeDasharray="3 3" stroke={COLORS.surfaceLight} /><XAxis dataKey="day" stroke={COLORS.textMuted} fontSize={11} /><YAxis stroke={COLORS.textMuted} fontSize={11} /><Tooltip contentStyle={{ background: COLORS.dark, border: `1px solid ${COLORS.surfaceLight}`, borderRadius: '8px' }} /><Bar dataKey="cost" fill={COLORS.accent} radius={[4, 4, 0, 0]} name="Cost ($)" /><Bar dataKey="savings" fill={COLORS.success} radius={[4, 4, 0, 0]} name="Savings ($)" /></BarChart></ResponsiveContainer>
      </div>
      <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>PUE Efficiency Trend</h3>
        <ResponsiveContainer width="100%" height={220}><LineChart data={data.efficiency}><CartesianGrid strokeDasharray="3 3" stroke={COLORS.surfaceLight} /><XAxis dataKey="month" stroke={COLORS.textMuted} fontSize={11} /><YAxis domain={[1.1, 1.5]} stroke={COLORS.textMuted} fontSize={11} /><Tooltip contentStyle={{ background: COLORS.dark, border: `1px solid ${COLORS.surfaceLight}`, borderRadius: '8px' }} /><Line type="monotone" dataKey="pue" stroke={COLORS.info} strokeWidth={3} dot={{ fill: COLORS.info, r: 4 }} name="Actual PUE" /><Line type="monotone" dataKey="target" stroke={COLORS.success} strokeWidth={2} strokeDasharray="5 5" dot={false} name="Target" /></LineChart></ResponsiveContainer>
      </div>
    </div>
    <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}>
      <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>AI Agent Performance</h3>
      <ResponsiveContainer width="100%" height={180}><BarChart data={data.agentPerf} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke={COLORS.surfaceLight} /><XAxis type="number" domain={[90, 100]} stroke={COLORS.textMuted} fontSize={11} /><YAxis type="category" dataKey="name" stroke={COLORS.textMuted} fontSize={11} width={120} /><Tooltip contentStyle={{ background: COLORS.dark, border: `1px solid ${COLORS.surfaceLight}`, borderRadius: '8px' }} /><Bar dataKey="accuracy" fill={COLORS.success} radius={[0, 4, 4, 0]} name="Accuracy %" /></BarChart></ResponsiveContainer>
    </div>
  </div>
);

// MAIN DASHBOARD
export default function AIMUPSDashboard() {
  const [powerData] = useState(generatePowerData);
  const [agents, setAgents] = useState(generateAgents);
  const [decisionLog] = useState(generateDecisionLog);
  const [analytics] = useState(generateAnalytics);
  const [time, setTime] = useState(new Date());
  const [tab, setTab] = useState('overview');
  const [notifs, setNotifs] = useState(3);
  const [metrics, setMetrics] = useState({ totalLoad: 87.4, gridPower: 32.1, solarPower: 41.8, batteryPower: 13.5, generatorPower: 0, batterySOC: 78, gridQuality: 94.2, pue: 1.34, uptime: 99.97 });

  useEffect(() => {
    const i = setInterval(() => {
      setTime(new Date());
      setMetrics(p => ({ ...p, totalLoad: +(p.totalLoad + (Math.random() - 0.5) * 2).toFixed(1), gridPower: +(p.gridPower + (Math.random() - 0.5)).toFixed(1), solarPower: +(p.solarPower + (Math.random() - 0.5) * 1.5).toFixed(1), batterySOC: Math.max(20, Math.min(100, p.batterySOC + (Math.random() - 0.48) * 0.5)), gridQuality: +(p.gridQuality + (Math.random() - 0.5) * 0.5).toFixed(1) }));
    }, 3000);
    return () => clearInterval(i);
  }, []);

  const onApprove = () => { setMetrics(p => ({ ...p, generatorPower: 15.2 })); setAgents(p => p.map(a => a.id === 'microgrid-dispatch' ? { ...a, pendingAction: null } : a)); setNotifs(p => Math.max(0, p - 1)); };
  const onReject = () => { setAgents(p => p.map(a => a.id === 'microgrid-dispatch' ? { ...a, pendingAction: null } : a)); setNotifs(p => Math.max(0, p - 1)); };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: COLORS.dark, color: COLORS.text, fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}*{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:8px}::-webkit-scrollbar-track{background:${COLORS.surface}}::-webkit-scrollbar-thumb{background:${COLORS.surfaceLight};border-radius:4px}`}</style>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: `1px solid ${COLORS.surfaceLight}`, background: `linear-gradient(180deg, ${COLORS.surface} 0%, ${COLORS.dark} 100%)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `linear-gradient(135deg, ${COLORS.accent} 0%, ${COLORS.info} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Zap size={22} color="white" /></div><div><h1 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.5px' }}>AIMUPS</h1><div style={{ fontSize: '11px', color: COLORS.textMuted, letterSpacing: '1px', textTransform: 'uppercase' }}>AI-Managed Power System</div></div></div>
        <nav style={{ display: 'flex', gap: '4px', background: COLORS.surface, borderRadius: '10px', padding: '4px' }}>{['overview', 'agents', 'thermal', 'analytics'].map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', background: tab === t ? COLORS.accent : 'transparent', color: tab === t ? 'white' : COLORS.textMuted, fontSize: '13px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}>{t}</button>)}</nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ textAlign: 'right' }}><div style={{ fontSize: '14px', fontWeight: '600', fontFamily: "'JetBrains Mono'" }}>{time.toLocaleTimeString()}</div><div style={{ fontSize: '11px', color: COLORS.textMuted }}>{time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div></div><button style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '10px', background: COLORS.surface, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={20} color={COLORS.textMuted} />{notifs > 0 && <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '18px', height: '18px', borderRadius: '9px', background: COLORS.danger, color: 'white', fontSize: '10px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{notifs}</span>}</button><button style={{ width: '40px', height: '40px', borderRadius: '10px', background: COLORS.surface, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Settings size={20} color={COLORS.textMuted} /></button></div>
      </header>
      <main style={{ padding: '24px', maxWidth: '1600px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: `linear-gradient(135deg, ${COLORS.accent}22 0%, ${COLORS.info}11 100%)`, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.accent}33` }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><div style={{ color: COLORS.textMuted, fontSize: '12px', marginBottom: '4px' }}>TOTAL LOAD</div><div style={{ fontSize: '32px', fontWeight: '700', fontFamily: "'JetBrains Mono'" }}>{metrics.totalLoad.toFixed(1)}<span style={{ fontSize: '16px', color: COLORS.textMuted, marginLeft: '4px' }}>kW</span></div></div><Activity size={32} color={COLORS.accent} style={{ opacity: 0.7 }} /></div></div>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${metrics.gridQuality < 95 ? COLORS.warning : COLORS.surfaceLight}33` }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><div style={{ color: COLORS.textMuted, fontSize: '12px', marginBottom: '4px' }}>GRID QUALITY</div><div style={{ fontSize: '32px', fontWeight: '700', fontFamily: "'JetBrains Mono'", color: metrics.gridQuality < 95 ? COLORS.warning : COLORS.success }}>{metrics.gridQuality.toFixed(1)}<span style={{ fontSize: '16px', color: COLORS.textMuted, marginLeft: '4px' }}>%</span></div></div><Gauge size={32} color={metrics.gridQuality < 95 ? COLORS.warning : COLORS.success} style={{ opacity: 0.7 }} /></div></div>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.surfaceLight}` }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><div style={{ color: COLORS.textMuted, fontSize: '12px', marginBottom: '4px' }}>PUE EFFICIENCY</div><div style={{ fontSize: '32px', fontWeight: '700', fontFamily: "'JetBrains Mono'" }}>{metrics.pue.toFixed(2)}</div></div><BarChart3 size={32} color={COLORS.info} style={{ opacity: 0.7 }} /></div></div>
          <div style={{ background: COLORS.surface, borderRadius: '16px', padding: '20px', border: `1px solid ${COLORS.success}33` }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><div style={{ color: COLORS.textMuted, fontSize: '12px', marginBottom: '4px' }}>UPTIME</div><div style={{ fontSize: '32px', fontWeight: '700', fontFamily: "'JetBrains Mono'", color: COLORS.success }}>{metrics.uptime}<span style={{ fontSize: '16px', color: COLORS.textMuted, marginLeft: '4px' }}>%</span></div></div><Shield size={32} color={COLORS.success} style={{ opacity: 0.7 }} /></div></div>
        </div>
        {tab === 'overview' && <OverviewTab metrics={metrics} powerData={powerData} agents={agents} onApprove={onApprove} onReject={onReject} />}
        {tab === 'agents' && <AgentsTab agents={agents} decisionLog={decisionLog} onApprove={onApprove} onReject={onReject} />}
        {tab === 'thermal' && <ThermalTab />}
        {tab === 'analytics' && <AnalyticsTab data={analytics} />}
        <div style={{ marginTop: '24px', padding: '16px 20px', background: COLORS.surface, borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: `1px solid ${COLORS.surfaceLight}` }}><div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Radio size={14} color={COLORS.success} /><span style={{ fontSize: '12px', color: COLORS.textMuted }}>All systems nominal</span></div><div style={{ fontSize: '12px', color: COLORS.textMuted }}>Last sync: <span style={{ fontFamily: "'JetBrains Mono'" }}>12ms ago</span></div></div><div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '11px', color: COLORS.textMuted }}><span>AIMUPS v1.1.0</span><span>•</span><span>Site: Nairobi-DC1</span><span>•</span><span style={{ color: COLORS.success }}>◉ Connected</span></div></div>
      </main>
    </div>
  );
}
