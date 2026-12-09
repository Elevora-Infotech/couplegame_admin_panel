import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, Ticket, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminRevenueApi } from '../api/adminRevenueApi';

export default function CouponsManagement() {
  const [coupons, setCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPct, setNewCouponPct] = useState(10);
  const [newCouponMaxUses, setNewCouponMaxUses] = useState('');
  const [newCouponExpiry, setNewCouponExpiry] = useState('');

  const fetchCoupons = useCallback(async () => {
    try {
      setCouponsLoading(true);
      const res = await adminRevenueApi.getCoupons();
      if (res.data?.status === 'success') {
        setCoupons(res.data.data.coupons || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load coupons');
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-500/30">
              <Ticket className="w-6 h-6 text-pink-400" />
            </div>
            Coupon Codes (10%–100%)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Create custom or auto-generated discount coupons (multiples of 10%), pause/activate, delete, and track usage reports.
          </p>
        </div>

        <button
          onClick={fetchCoupons}
          disabled={couponsLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 text-pink-400 ${couponsLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Coupon Report Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <div className="text-[11px] uppercase text-slate-400 font-semibold">Total Coupons</div>
          <div className="text-2xl font-bold text-white mt-1">{coupons.length}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-[11px] uppercase text-slate-400 font-semibold">Active Coupons</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {coupons.filter((c) => c.is_active).length}
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="text-[11px] uppercase text-slate-400 font-semibold">Total Redemptions</div>
          <div className="text-2xl font-bold text-pink-400 mt-1">
            {coupons.reduce((sum, c) => sum + Number(c.used_count || 0), 0)}
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="text-[11px] uppercase text-slate-400 font-semibold">Total Discount Given</div>
          <div className="text-2xl font-bold text-amber-400 mt-1">
            ₹{coupons.reduce((sum, c) => sum + Number(c.used_count || 0) * Number(c.savings || 0), 0)}
          </div>
        </div>
      </div>

      {/* Create Discount Coupon */}
      <div className="glass-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-pink-400" />
          Create Discount Coupon (10%–100% Multiples of 10)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <div className="flex gap-1.5 sm:col-span-2">
            <input
              type="text"
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
              placeholder="Custom code (e.g. LOVE50)"
              className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 uppercase"
            />
            <button
              type="button"
              onClick={() => {
                const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
                let rand = '';
                for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
                setNewCouponCode(`SSF${newCouponPct}_${rand}`);
              }}
              title="Auto-generate random code"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-pink-300 whitespace-nowrap"
            >
              🎲 Auto
            </button>
          </div>
          <select
            value={newCouponPct}
            onChange={(e) => setNewCouponPct(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-sm text-slate-200"
          >
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((pct) => (
              <option key={pct} value={pct}>
                {pct}% OFF (₹{pct >= 100 ? 0 : Math.round(299 * (1 - pct / 100))})
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={newCouponMaxUses}
            onChange={(e) => setNewCouponMaxUses(e.target.value)}
            placeholder="Max uses (optional)"
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500"
          />
          <button
            onClick={async () => {
              let finalCode = newCouponCode.trim().toUpperCase();
              if (!finalCode) {
                const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
                let rand = '';
                for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
                finalCode = `SSF${newCouponPct}_${rand}`;
              }
              try {
                await adminRevenueApi.createCoupon({
                  code: finalCode,
                  discount_percent: newCouponPct,
                  max_uses: newCouponMaxUses ? Number(newCouponMaxUses) : null,
                  expires_at: newCouponExpiry || null,
                });
                toast.success(`Coupon ${finalCode} created!`);
                setNewCouponCode('');
                setNewCouponMaxUses('');
                setNewCouponExpiry('');
                fetchCoupons();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Failed to create coupon');
              }
            }}
            className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-sm font-bold"
          >
            + Create Coupon
          </button>
        </div>
      </div>

      {/* Coupons Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Final Price</th>
                <th className="px-4 py-3">Product ID</th>
                <th className="px-4 py-3">Usage Report</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {couponsLoading ? (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-400">Loading coupons...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-400">No coupons created yet.</td></tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-mono font-bold text-pink-300">{c.code}</td>
                    <td className="px-4 py-3 font-semibold text-white">{c.discount_percent}% OFF</td>
                    <td className="px-4 py-3 font-bold text-emerald-400">₹{c.discounted_price}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{c.product_id}</td>
                    <td className="px-4 py-3 text-slate-300">
                      <span className="font-bold text-white">{c.used_count || 0}</span>
                      {c.max_uses ? ` / ${c.max_uses} uses` : ' uses'}
                      <div className="text-[10px] text-slate-500">
                        Saved ₹{Number(c.used_count || 0) * Number(c.savings || 0)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={async () => {
                          await adminRevenueApi.toggleCoupon(c.id, !c.is_active);
                          toast.success(c.is_active ? 'Coupon deactivated' : 'Coupon activated');
                          fetchCoupons();
                        }}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          c.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {c.is_active ? 'Active (Click to Pause)' : 'Deactivated (Click to Activate)'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={async () => {
                          await adminRevenueApi.deleteCoupon(c.id);
                          toast.success('Coupon deleted');
                          fetchCoupons();
                        }}
                        className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
