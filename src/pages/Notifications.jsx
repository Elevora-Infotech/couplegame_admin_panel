import React, { useState, useEffect } from 'react';
import {
  Bell, Send, Clock, Edit2, CheckCircle2, XCircle, History, Loader2,
  Sliders, Megaphone, Sparkles, RotateCcw, Save
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminNotificationApi } from '../api/adminNotificationApi';

export default function Notifications() {
  const [activeTab, setActiveTab] = useState('templates');

  // Data
  const [stats, setStats] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [templateFilter, setTemplateFilter] = useState('ALL');
  const [scheduled, setScheduled] = useState([]);
  const [logs, setLogs] = useState([]);
  const [rules, setRules] = useState(null);
  const [savingRules, setSavingRules] = useState(false);
  const [loading, setLoading] = useState(true);

  // Manual Send State (Custom OR System Overall Notification)
  const [sysTitle, setSysTitle] = useState('');
  const [sysBody, setSysBody] = useState('');
  const [sysRoute, setSysRoute] = useState('Popup');
  const [sendingSystem, setSendingSystem] = useState(false);

  const [manualTitle, setManualTitle] = useState('');
  const [manualBody, setManualBody] = useState('');
  const [manualTarget, setManualTarget] = useState('all');
  const [manualUserId, setManualUserId] = useState('');
  const [manualRoute, setManualRoute] = useState('Popup');
  const [manualMode, setManualMode] = useState('custom'); // 'custom' | 'bundle_ending_soon'
  const [sendingManual, setSendingManual] = useState(false);
  const [lastDeliveryReport, setLastDeliveryReport] = useState(null);

  // Scheduled Send State
  const [schedTitle, setSchedTitle] = useState('');
  const [schedBody, setSchedBody] = useState('');
  const [schedTarget, setSchedTarget] = useState('all');
  const [schedUserId, setSchedUserId] = useState('');
  const [schedDate, setSchedDate] = useState('');
  const [scheduling, setScheduling] = useState(false);

  // Edit Template State
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, tempRes, schedRes, logRes, rulesRes] = await Promise.all([
        adminNotificationApi.getStats(),
        adminNotificationApi.getTemplates(),
        adminNotificationApi.getScheduled(),
        adminNotificationApi.getLogs(),
        adminNotificationApi.getRules().catch(() => null),
      ]);
      setStats(statsRes.data.stats);
      setTemplates(tempRes.data.templates || []);
      setScheduled(schedRes.data.scheduled || []);
      setLogs(logRes.data.logs || []);
      if (rulesRes?.data?.rules) setRules(rulesRes.data.rules);
    } catch (err) {
      toast.error('Failed to load notifications data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleTemplate = async (id, isEnabled) => {
    try {
      await adminNotificationApi.toggleTemplate(id, isEnabled);
      toast.success(`Template ${isEnabled ? 'enabled' : 'disabled'}`);
      setTemplates(templates.map(t => t.id === id ? { ...t, is_enabled: isEnabled } : t));
    } catch (err) {
      toast.error('Failed to toggle template');
    }
  };

  const handleUpdateTemplate = async (e) => {
    e.preventDefault();
    try {
      const res = await adminNotificationApi.updateTemplate(editingTemplate.id, { title: editTitle, body: editBody });
      toast.success('Template updated successfully');
      setTemplates(templates.map(t => t.id === editingTemplate.id ? { ...t, ...res.data.template } : t));
      setEditingTemplate(null);
    } catch (err) {
      toast.error('Failed to update template');
    }
  };

  const handleSendSystemOverall = async (e) => {
    e.preventDefault();
    if (!sysTitle.trim() || !sysBody.trim()) return toast.error('System notification title and message required');
    setSendingSystem(true);
    try {
      const res = await adminNotificationApi.sendManual({
        title: sysTitle.trim(),
        body: sysBody.trim(),
        mode: 'system_overall',
        route: sysRoute,
      });
      const r = res.data || {};
      setLastDeliveryReport({ label: 'System Overall Alert (All Phones)', ...r });
      toast.success(`System Alert sent to ${r.sent_count || 0} users (${r.push_delivered || 0} phone pushes)!`);
      setSysTitle('');
      setSysBody('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send system overall notification');
    } finally {
      setSendingSystem(false);
    }
  };

  const handleSendManual = async (e) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualBody.trim()) return toast.error('Title and body required');
    if (manualTarget === 'single' && !manualUserId.trim()) return toast.error('User ID required');

    setSendingManual(true);
    try {
      const payload = {
        title: manualTitle.trim(),
        body: manualBody.trim(),
        target_user_id: manualTarget === 'single' ? manualUserId.trim() : null,
        mode: manualMode,
        route: manualRoute,
      };
      const res = await adminNotificationApi.sendManual(payload);
      const r = res.data || {};
      setLastDeliveryReport({
        label: manualTarget === 'single' ? 'Custom Single User' : 'Custom All Users',
        ...r,
      });
      toast.success(`Sent to ${r.sent_count || 0} user(s) (${r.push_delivered || 0} phone pushes delivered)!`);
      setManualTitle('');
      setManualBody('');
      setManualUserId('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setSendingManual(false);
    }
  };

  const handleSaveRules = async (e) => {
    e.preventDefault();
    if (!rules) return;
    setSavingRules(true);
    try {
      const res = await adminNotificationApi.updateRules(rules);
      setRules(res.data.rules);
      toast.success('Timelines & Notification Rules synced with Backend!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update rules');
    } finally {
      setSavingRules(false);
    }
  };

  const handleResetRules = async () => {
    setSavingRules(true);
    try {
      const res = await adminNotificationApi.resetRules();
      setRules(res.data.rules);
      toast.success('Reset to Spec v3.0 Defaults');
    } catch (err) {
      toast.error('Failed to reset rules');
    } finally {
      setSavingRules(false);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!schedTitle || !schedBody || !schedDate) return toast.error('All fields required');

    setScheduling(true);
    try {
      const payload = {
        title: schedTitle,
        body: schedBody,
        target_type: schedTarget,
        target_user_id: schedTarget === 'single' ? schedUserId : null,
        scheduled_for: new Date(schedDate).toISOString(),
      };
      await adminNotificationApi.scheduleNotification(payload);
      toast.success('Notification scheduled');
      setSchedTitle(''); setSchedBody(''); setSchedDate(''); setSchedUserId('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule notification');
    } finally {
      setScheduling(false);
    }
  };

  const handleCancelScheduled = async (id) => {
    try {
      await adminNotificationApi.cancelScheduled(id);
      toast.success('Scheduled notification cancelled');
      setScheduled(scheduled.map(s => s.id === id ? { ...s, status: 'CANCELLED' } : s));
    } catch (err) {
      toast.error('Failed to cancel schedule');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  const categories = ['ALL', ...Array.from(new Set(templates.map(t => t.category || 'Other')))];
  const filteredTemplates = templateFilter === 'ALL'
    ? templates
    : templates.filter(t => (t.category || 'Other') === templateFilter);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium">Total Sent</p>
          <p className="text-3xl font-bold text-white mt-1">{stats?.total_sent || 0}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium">Pending Scheduled</p>
          <p className="text-3xl font-bold text-white mt-1">{stats?.pending_scheduled || 0}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium">Broadcasts Sent</p>
          <p className="text-3xl font-bold text-white mt-1">{stats?.total_broadcasts || 0}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium">Unread in App</p>
          <p className="text-3xl font-bold text-white mt-1">{stats?.total_unread || 0}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800">
        {[
          { id: 'templates', icon: Bell, label: `All Notification Types (${templates.length})` },
          { id: 'rules', icon: Sliders, label: '⚙️ Timelines & Engine Rules' },
          { id: 'manual', icon: Send, label: '📢 System Alert & Custom Send' },
          { id: 'scheduled', icon: Clock, label: 'Scheduled' },
          { id: 'logs', icon: History, label: 'History' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors ${
              activeTab === tab.id
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. Templates Tab (Spec v3.0 Complete Catalogue) */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setTemplateFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  templateFilter === cat
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredTemplates.map(t => (
              <div key={t.id} className={`p-5 rounded-2xl border transition-all ${t.is_enabled ? 'bg-slate-900 border-slate-700' : 'bg-slate-900/50 border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-start mb-3 gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-white">{t.title}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${t.tier === 'mergeable' ? 'bg-sky-500/20 text-sky-300' : 'bg-rose-500/20 text-rose-300'}`}>
                        {t.tier || 'solo'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">
                        {t.notif_class || 'active_play'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        → {t.route || 'Main'}
                      </span>
                      {t.is_retired && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">RETIRED</span>
                      )}
                      {!t.is_enabled && (
                        <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Disabled</span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-slate-500 mt-1">{t.type} · {t.category}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => { setEditingTemplate(t); setEditTitle(t.title); setEditBody(t.body); }} className="p-1.5 bg-slate-800 hover:bg-indigo-500 hover:text-white rounded-lg text-slate-400 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleToggleTemplate(t.id, !t.is_enabled)}
                      className={`p-1.5 rounded-lg transition-colors ${t.is_enabled ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white' : 'bg-slate-800 text-slate-400 hover:bg-emerald-500 hover:text-white'}`}
                    >
                      {t.is_enabled ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">{t.body}</p>
                {Array.isArray(t.phrases) && t.phrases.length > 1 && (
                  <p className="text-[11px] text-slate-500 mt-2">
                    🔄 Rotates across <span className="text-pink-400 font-semibold">{t.phrases.length}</span> Spec v3.0 phrases (never repeats back-to-back)
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Engine Timelines & Rules Tab (Synced Live with Backend) */}
      {activeTab === 'rules' && rules && (
        <form onSubmit={handleSaveRules} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Notification v3.0 Timelines, Quiet Hours & Daily Caps</h2>
              <p className="text-xs text-slate-400 mt-1">Yahan jo bhi timing, cap, ya duration edit karoge woh turant live backend scheduler & app push engine mein apply ho jayega.</p>
            </div>
            <button type="button" onClick={handleResetRules} disabled={savingRules} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Spec Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Caps & Bundling */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Volume Caps & Bundling</h3>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Unsolicited Max / Day</label>
                <input type="number" min={1} max={20} value={rules.unsolicited_daily_cap} onChange={(e) => setRules({ ...rules, unsolicited_daily_cap: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Special Milestone Max / Day</label>
                <input type="number" min={1} max={10} value={rules.milestone_special_daily_cap} onChange={(e) => setRules({ ...rules, milestone_special_daily_cap: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">User Cooldown (Minutes)</label>
                <input type="number" min={0} max={240} value={rules.user_cooldown_minutes} onChange={(e) => setRules({ ...rules, user_cooldown_minutes: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Bundling Buffer Window (Seconds, 60–90 rec.)</label>
                <input type="number" min={5} max={300} value={rules.bundling_window_seconds} onChange={(e) => setRules({ ...rules, bundling_window_seconds: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
            </div>

            {/* Quiet Hours & Daily Anchors */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pink-400">Quiet Hours & Daily Anchors</h3>
              <label className="flex items-center gap-2 text-sm text-white">
                <input type="checkbox" checked={rules.quiet_hours_enabled} onChange={(e) => setRules({ ...rules, quiet_hours_enabled: e.target.checked })} />
                Enable Quiet Hours (Hold non-critical)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Start Hour (0-23)</label>
                  <input type="number" min={0} max={23} value={rules.quiet_hours_start_hour} onChange={(e) => setRules({ ...rules, quiet_hours_start_hour: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Wake Hour (0-23)</label>
                  <input type="number" min={0} max={23} value={rules.quiet_hours_end_hour} onChange={(e) => setRules({ ...rules, quiet_hours_end_hour: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-white pt-1">
                <input type="checkbox" checked={rules.daily_love_fact_enabled} onChange={(e) => setRules({ ...rules, daily_love_fact_enabled: e.target.checked })} />
                Daily Love Fact (60-line cycle)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min={0} max={23} value={rules.daily_love_fact_hour} onChange={(e) => setRules({ ...rules, daily_love_fact_hour: Number(e.target.value) })} placeholder="Hour (12)" className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                <input type="number" min={0} max={59} value={rules.daily_love_fact_minute} onChange={(e) => setRules({ ...rules, daily_love_fact_minute: Number(e.target.value) })} placeholder="Min (30)" className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
              <label className="flex items-center gap-2 text-sm text-white pt-1">
                <input type="checkbox" checked={rules.evening_play_nudge_enabled} onChange={(e) => setRules({ ...rules, evening_play_nudge_enabled: e.target.checked })} />
                Evening Play Nudge
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min={0} max={23} value={rules.evening_play_nudge_hour} onChange={(e) => setRules({ ...rules, evening_play_nudge_hour: Number(e.target.value) })} placeholder="Hour (21)" className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                <input type="number" min={0} max={59} value={rules.evening_play_nudge_minute} onChange={(e) => setRules({ ...rules, evening_play_nudge_minute: Number(e.target.value) })} placeholder="Min (0)" className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
            </div>

            {/* Deadlines, Reminders & Inactivity */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Timers, Inactivity & Countdowns</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Card Accept (Hrs)</label>
                  <input type="number" min={1} max={168} value={rules.card_accept_window_hours} onChange={(e) => setRules({ ...rules, card_accept_window_hours: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Card Complete (Hrs)</label>
                  <input type="number" min={1} max={336} value={rules.card_complete_window_hours} onChange={(e) => setRules({ ...rules, card_complete_window_hours: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Reminder Max / Card</label>
                  <input type="number" min={1} max={10} value={rules.card_reminder_max_per_card} onChange={(e) => setRules({ ...rules, card_reminder_max_per_card: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Reminder Gap (Hrs)</label>
                  <input type="number" min={1} max={48} value={rules.card_reminder_gap_hours} onChange={(e) => setRules({ ...rules, card_reminder_gap_hours: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Inactivity Days (comma-separated, e.g. 1,3,7)</label>
                <input
                  type="text"
                  value={(rules.inactivity_days || [1, 3, 7]).join(',')}
                  onChange={(e) => {
                    const nums = e.target.value.split(',').map(v => Number(v.trim())).filter(n => n > 0);
                    if (nums.length) setRules({ ...rules, inactivity_days: nums });
                  }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Countdown Spacing Min (Minutes)</label>
                <input type="number" min={5} max={180} value={rules.countdown_min_spacing_minutes} onChange={(e) => setRules({ ...rules, countdown_min_spacing_minutes: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={savingRules} className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold flex items-center gap-2">
            {savingRules ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save & Sync All Notification Timelines Live
          </button>
        </form>
      )}

      {/* 3. Manual Send Tab: TWO Dedicated Options (System Overall Notification + Custom Notification to All/Single) */}
      {activeTab === 'manual' && (
        <div className="space-y-6">
          {lastDeliveryReport && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-sm text-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-bold">{lastDeliveryReport.label} Delivery Report:</span>{' '}
                In-App Saved: <b>{lastDeliveryReport.sent_count || 0}</b> · Phone Push Delivered: <b>{lastDeliveryReport.push_delivered || 0}</b>{' '}
                (FCM: {lastDeliveryReport.fcm_delivered || 0}, Expo: {lastDeliveryReport.expo_delivered || 0}, No Token: {lastDeliveryReport.no_token_count || 0})
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Option 1: System / Overall Notification to All Phones */}
            <div className="bg-slate-900 border border-rose-500/30 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-rose-400" />
                1. System Overall Notification (All Phones)
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                Direct overall system alert har user ke phone + app popup pe turant bhejta hai (Quiet hours, daily limits & mute filters bypass karke guaranteed delivery).
              </p>
              <form onSubmit={handleSendSystemOverall} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">System Alert Title</label>
                  <input type="text" value={sysTitle} onChange={(e) => setSysTitle(e.target.value)} required placeholder="e.g. Important Update / Maintenance Notice" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-rose-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">System Message</label>
                  <textarea value={sysBody} onChange={(e) => setSysBody(e.target.value)} required rows={4} placeholder="Write system-wide message for all users' phones..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none resize-none focus:border-rose-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Open Screen on Tap</label>
                  <select value={sysRoute} onChange={(e) => setSysRoute(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none">
                    <option value="Popup">Pop-up Modal inside App (Recommended)</option>
                    <option value="Main">Main Game Screen</option>
                    <option value="Store">Card Store</option>
                    <option value="Profile">Profile</option>
                  </select>
                </div>
                <button type="submit" disabled={sendingSystem} className="w-full py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                  {sendingSystem ? <Loader2 className="w-5 h-5 animate-spin" /> : <Megaphone className="w-5 h-5" />}
                  Send System Overall Notification to All Phones
                </button>
              </form>
            </div>

            {/* Option 2: Custom Notification (All People OR Single User) */}
            <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                2. Custom Notification Send (All People / Single User)
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                Custom campaign, promo, ya bundle alert sabhi users ya ek specific user ko bhejo — direct phone notification tray + app notification list dono mein guaranteed milega.
              </p>
              <form onSubmit={handleSendManual} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Send Type</label>
                    <select value={manualMode} onChange={(e) => setManualMode(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none">
                      <option value="custom">Custom Message</option>
                      <option value="bundle_ending_soon">Bundle Ending Soon (Promo)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Target Audience</label>
                    <select value={manualTarget} onChange={(e) => setManualTarget(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none">
                      <option value="all">All People (Everyone)</option>
                      <option value="single">Specific User (UUID)</option>
                    </select>
                  </div>
                </div>

                {manualTarget === 'single' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Target User ID (UUID)</label>
                    <input type="text" value={manualUserId} onChange={(e) => setManualUserId(e.target.value)} required placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono text-sm outline-none" />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Custom Title</label>
                  <input type="text" value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} required placeholder="e.g. Surprise Weekend Offer 💕" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Custom Message</label>
                  <textarea value={manualBody} onChange={(e) => setManualBody(e.target.value)} required rows={3} placeholder="Write custom notification text..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none resize-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Goes To (Tap Destination)</label>
                  <select value={manualRoute} onChange={(e) => setManualRoute(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white outline-none">
                    <option value="Popup">Pop-up inside App</option>
                    <option value="Main">Main Screen</option>
                    <option value="Store">Card Store</option>
                    <option value="History">History</option>
                    <option value="CoinToss">Coin Toss</option>
                    <option value="Profile">Profile</option>
                  </select>
                </div>
                <button type="submit" disabled={sendingManual} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                  {sendingManual ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  Send Custom Notification Now
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4">Edit Template: {editingTemplate.type}</h2>
            <form onSubmit={handleUpdateTemplate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Title</label>
                <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Default Body Text</label>
                <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} required rows={3} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none resize-none" />
              </div>
              {Array.isArray(editingTemplate.phrases) && editingTemplate.phrases.length > 1 && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-40 overflow-y-auto space-y-1">
                  <div className="text-[11px] font-bold text-pink-400 uppercase mb-1">Spec v3.0 Rotating Phrase Pool ({editingTemplate.phrases.length})</div>
                  {editingTemplate.phrases.map((ph, i) => (
                    <div key={i} className="text-xs text-slate-300">• {ph}</div>
                  ))}
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingTemplate(null)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-sm font-medium">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Scheduled Tab */}
      {activeTab === 'scheduled' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Clock className="w-5 h-5 text-emerald-400" /> Schedule Future Send</h2>
            <form onSubmit={handleSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Target</label>
                <select value={schedTarget} onChange={(e) => setSchedTarget(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white outline-none">
                  <option value="all">All Users</option>
                  <option value="single">Specific User</option>
                </select>
              </div>
              {schedTarget === 'single' && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">User ID</label>
                  <input type="text" value={schedUserId} onChange={(e) => setSchedUserId(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white outline-none font-mono text-sm" />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Title</label>
                <input type="text" value={schedTitle} onChange={(e) => setSchedTitle(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Body</label>
                <textarea value={schedBody} onChange={(e) => setSchedBody(e.target.value)} required rows={3} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white outline-none resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Schedule For (Local Time)</label>
                <input type="datetime-local" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white outline-none" />
              </div>
              <button type="submit" disabled={scheduling} className="w-full py-2.5 mt-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                {scheduling ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Schedule Push'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold text-white mb-4">Pending & Past Schedules</h2>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              {scheduled.length === 0 ? (
                <div className="p-8 text-center text-slate-500"><Clock className="w-12 h-12 mx-auto mb-3 opacity-20" /> No scheduled notifications found</div>
              ) : (
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/50 text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Message</th>
                      <th className="px-6 py-4 font-semibold">Scheduled For</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {scheduled.map(s => (
                      <tr key={s.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-white">{s.title}</p>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-1">{s.body}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{new Date(s.scheduled_for).toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                            s.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500' :
                            s.status === 'SENT' ? 'bg-emerald-500/10 text-emerald-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {s.status === 'PENDING' && (
                            <button onClick={() => handleCancelScheduled(s.id)} className="text-xs font-semibold text-red-400 hover:text-white hover:bg-red-500 px-3 py-1.5 rounded-lg transition-colors">
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Logs Tab */}
      {activeTab === 'logs' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No manual broadcasts sent yet</div>
          ) : (
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/50 text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Sent At</th>
                  <th className="px-6 py-4 font-semibold">Message</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Sent To</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-xs">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-white">{log.title}</p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{log.body}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full font-semibold">{log.type}</span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium">
                      {log.target_user_id ? <span className="font-mono text-slate-500">{log.target_user_id.substring(0, 8)}...</span> : <span className="text-emerald-400">{log.sent_count} users</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
