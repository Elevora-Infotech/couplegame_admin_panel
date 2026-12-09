import React, { useState, useEffect, useCallback } from 'react';
import { Shield, Edit2, CheckCircle2, XCircle, Loader2, RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminContentApi } from '../api/adminContentApi';

export default function DeflectCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [editingCard, setEditingCard] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchDeflectCards = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminContentApi.getDeflectCards();
      setCards(res.data?.data?.deflect_cards || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load deflect cards');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeflectCards();
  }, [fetchDeflectCards]);

  const handleToggle = async (card) => {
    try {
      setTogglingId(card.id);
      const nextActive = !card.is_active;
      await adminContentApi.toggleDeflectCard(card.id, { isActive: nextActive });
      toast.success(`"${card.name}" ${nextActive ? 'activated' : 'deactivated'}`);
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, is_active: nextActive } : c)));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setTogglingId(null);
    }
  };

  const openEdit = (card) => {
    setEditingCard(card);
    setEditName(card.name || '');
    setEditDesc(card.power_description || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editName.trim() || !editDesc.trim()) {
      toast.error('Card name and description are required');
      return;
    }
    try {
      setSaving(true);
      const res = await adminContentApi.updateDeflectCard(editingCard.id, {
        name: editName.trim(),
        power_description: editDesc.trim(),
      });
      const updated = res.data?.data;
      toast.success('Deflect card updated');
      setCards((prev) =>
        prev.map((c) =>
          c.id === editingCard.id
            ? { ...c, name: updated?.name || editName.trim(), power_description: updated?.power_description || editDesc.trim() }
            : c
        )
      );
      setEditingCard(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update deflect card');
    } finally {
      setSaving(false);
    }
  };

  const activeCount = cards.filter((c) => c.is_active).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30">
              <Shield className="w-6 h-6 text-indigo-400" />
            </div>
            Deflect Cards Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Activate/deactivate shields and edit their name & description. (Fixed system deck — add/delete disabled)
          </p>
        </div>

        <button
          onClick={fetchDeflectCards}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 text-indigo-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-slate-400 uppercase font-semibold">Total Deflect Cards</div>
          <div className="text-2xl font-bold text-white mt-1">{cards.length}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-slate-400 uppercase font-semibold">Active in Game</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{activeCount}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="text-xs text-slate-400 uppercase font-semibold">Deactivated</div>
          <div className="text-2xl font-bold text-rose-400 mt-1">{cards.length - activeCount}</div>
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                card.is_active
                  ? 'bg-slate-900 border-slate-700'
                  : 'bg-slate-900/50 border-slate-800 opacity-65'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-white text-base">{card.name}</h3>
                    <span className="inline-block mt-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {card.deflect_action}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                      card.is_active
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {card.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <p className="text-sm text-slate-300 mt-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800 leading-relaxed">
                  {card.power_description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => openEdit(card)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Name / Desc
                </button>
                <button
                  onClick={() => handleToggle(card)}
                  disabled={togglingId === card.id}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    card.is_active
                      ? 'bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white'
                      : 'bg-emerald-500/15 hover:bg-emerald-600 text-emerald-300 hover:text-white'
                  }`}
                >
                  {togglingId === card.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : card.is_active ? (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Activate
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-400" />
                Edit Deflect Card
              </h2>
              <button onClick={() => setEditingCard(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Card Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description (Power Text)</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  required
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none resize-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCard(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
