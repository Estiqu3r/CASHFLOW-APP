'use client';

import React from 'react';
import { useGame } from '../context/GameContext';

export default function MovementsPanel() {
  const { movements } = useGame();

  const fmt = (n: number) =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const fmtTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800">📋 Historial de Movimientos</h2>
        <span className="text-xs text-slate-400">{movements.length} registros</span>
      </div>

      {movements.length === 0 ? (
        <p className="text-center text-slate-400 py-10 text-sm">Sin movimientos aún.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {movements.map(m => (
            <div key={m.id} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 transition-colors">
              {/* Indicador */}
              <div className={`w-2 h-2 rounded-full shrink-0 ${
                m.amount > 0 ? 'bg-green-500' : m.amount < 0 ? 'bg-red-500' : 'bg-slate-300'
              }`} />

              {/* Descripción */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 truncate">{m.description}</p>
                <p className="text-xs text-slate-400">{fmtTime(m.timestamp)}</p>
              </div>

              {/* Monto */}
              <div className="text-right shrink-0">
                {m.amount !== 0 && (
                  <p className={`text-sm font-semibold ${m.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {m.amount > 0 ? '+' : ''}{fmt(m.amount)}
                  </p>
                )}
                <p className="text-xs text-slate-400">{fmt(m.cashAfter)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}