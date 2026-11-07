// components/StatCard.jsx

export default function StatCard({ icon, value, label }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
      {/* Cek dulu, kalau icon ada isinya, baru render div-nya */}
      {icon && <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-lg text-indigo-400">{icon}</div>}

      {/* mt-5 ini bakal nempel ke atas kalau icon gak ada */}
      <div className={`font-display text-3xl text-white ${icon ? 'mt-5' : 'mt-0'}`}>{value}</div>
      <p className="mt-1 text-xs uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}
