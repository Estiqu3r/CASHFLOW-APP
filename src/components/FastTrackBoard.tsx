'use client';

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useNumericInput } from '../hooks/useNumericInput';

export default function FastTrackPanel() {
  const {
    state, isWinner,
    collectCashflowDay, buyFastTrackBusiness, buyDream, triggerFastTrackEvent,
    resetGame,
  } = useGame();

  const [bizName, setBizName] = useState('');
  const bizCostInput = useNumericInput();
  const bizCfInput   = useNumericInput();
  const dreamCostInput = useNumericInput();

  if (!state || state.currentTrack !== 'FAST_TRACK') return null;

  const { fastTrack, cashInHand } = state;
  const startingIncome = fastTrack.targetIncome - 50000;
  const gained = fastTrack.cashflowDayIncome - startingIncome;
  const progress = Math.min(100, Math.max(0, (gained / 50000) * 100));

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);

  const handleBuyBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    buyFastTrackBusiness(bizName, bizCostInput.numeric, bizCfInput.numeric);
    setBizName(''); bizCostInput.reset(); bizCfInput.reset();
  };

  const handleBuyDream = (e: React.FormEvent) => {
    e.preventDefault();
    buyDream(dreamCostInput.numeric);
    dreamCostInput.reset();
  };

  // ── Pantalla de victoria ──────────────────────────────────────────
  if (isWinner) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 p-8">
        <div className="text-8xl">🏆</div>
        <h1 className="text-4xl font-bold text-yellow-600">¡GANASTE!</h1>
        <p className="text-xl text-slate-600 max-w-md">
          {fastTrack.dreamPurchased
            ? '¡Compraste tu Sueño y saliste victorioso de la Vía Rápida!'
            : `¡Alcanzaste ${formatCurrency(fastTrack.cashflowDayIncome)} de Ingreso Día CASHFLOW!`}
        </p>
        <p className="text-slate-500 text-sm">Efectivo final en mano: <strong>{formatCurrency(cashInHand)}</strong></p>
        <button onClick={resetGame} className="mt-4 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-xl text-lg shadow-lg transition-colors">
          Jugar de Nuevo
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6">

      {/* Header con métricas clave */}
      <div className="bg-yellow-900 text-white p-6 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-yellow-300 text-sm uppercase tracking-wide">Efectivo en Mano</p>
          <p className="text-3xl font-bold text-green-400">{formatCurrency(cashInHand)}</p>
        </div>
        <div>
          <p className="text-yellow-300 text-sm uppercase tracking-wide">Ingreso Día CASHFLOW</p>
          <p className="text-3xl font-bold text-white">{formatCurrency(fastTrack.cashflowDayIncome)}</p>
        </div>
        <div>
          <p className="text-yellow-300 text-sm uppercase tracking-wide">Objetivo</p>
          <p className="text-3xl font-bold text-yellow-300">{formatCurrency(fastTrack.targetIncome)}</p>
          <p className="text-xs text-yellow-500 mt-1">(Ingreso inicial + $50,000)</p>
        </div>
      </div>

      {/* Barra de progreso hacia $50k adicionales */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between text-sm text-slate-600 mb-2">
          <span className="font-medium">Progreso hacia +$50,000 en Negocios</span>
          <span className="font-bold text-yellow-700">{formatCurrency(gained)} / $50,000</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-4 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-1 text-right">{Math.round(progress)}% completado</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Cobrar Día CASHFLOW */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-1 border-b pb-2">💰 Día CASHFLOW</h2>
          <p className="text-sm text-slate-500 mb-4">
            Cada vez que aterrices o pases por el espacio <strong>CASHFLOW Day</strong>, cobras tu ingreso del banco.
          </p>
          <button
            onClick={collectCashflowDay}
            className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition-colors shadow"
          >
            Cobrar {formatCurrency(fastTrack.cashflowDayIncome)}
          </button>
        </div>

        {/* Comprar Negocio - Espacio Verde */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200">
          <h2 className="text-lg font-bold text-slate-800 mb-1 border-b border-green-200 pb-2">
            🟩 Comprar Negocio <span className="text-sm font-normal text-green-600">(Espacio Verde)</span>
          </h2>
          <p className="text-sm text-slate-500 mb-3">
            Compra el negocio al contado. Su flujo mensual se suma a tu Ingreso Día CASHFLOW.
          </p>
          <form onSubmit={handleBuyBusiness} className="space-y-3">
            <input
              type="text" required placeholder="Nombre del Negocio"
              value={bizName} onChange={e => setBizName(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700"
            />
            <div className="flex gap-2">
              <input
                type="text" inputMode="numeric" required placeholder="Costo ($)"
                value={bizCostInput.display} onChange={bizCostInput.onChange}
                className="w-1/2 p-2 border rounded text-sm text-slate-700"
              />
              <input
                type="text" inputMode="numeric" required placeholder="Flujo Mensual (+ $)"
                value={bizCfInput.display} onChange={bizCfInput.onChange}
                className="w-1/2 p-2 border rounded text-sm text-slate-700"
              />
            </div>
            <button type="submit" className="w-full bg-green-700 text-white py-2 rounded font-medium hover:bg-green-800 transition-colors">
              Registrar Compra
            </button>
          </form>

          {fastTrack.purchasedBusinesses.length > 0 && (
            <div className="mt-4 text-xs text-slate-500 border-t pt-3">
              <p className="font-semibold text-slate-600 mb-1">Negocios adquiridos:</p>
              <ul className="space-y-0.5">
                {fastTrack.purchasedBusinesses.map((b, i) => (
                  <li key={i}>• {b}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Comprar Sueño - Espacio Rosa */}
        <div className="bg-pink-50 p-6 rounded-xl shadow-sm border border-pink-200">
          <h2 className="text-lg font-bold text-pink-800 mb-1 border-b border-pink-200 pb-2">
            🌟 Comprar el Sueño <span className="text-sm font-normal text-pink-500">(Espacio Rosa)</span>
          </h2>
          <p className="text-sm text-pink-700 mb-4">
            Si aterrizas sobre tu Sueño y tienes el efectivo, ¡págalo y ganas el juego!
          </p>
          <form onSubmit={handleBuyDream} className="space-y-3">
            <input
              type="text" inputMode="numeric" required placeholder="Costo del Sueño ($)"
              value={dreamCostInput.display} onChange={dreamCostInput.onChange}
              className="w-full p-2 border rounded text-sm text-slate-700"
            />
            <button
              type="submit"
              className="w-full bg-pink-600 text-white py-3 rounded-lg font-bold hover:bg-pink-700 transition-colors shadow"
            >
              🏆 ¡Comprar Sueño y Ganar!
            </button>
          </form>
        </div>

        {/* Eventos del tablero */}
        <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-200">
          <h2 className="text-lg font-bold text-red-800 mb-1 border-b border-red-200 pb-2">⚠️ Eventos del Tablero</h2>
          <p className="text-sm text-red-600 mb-4">Aplica el evento según la casilla donde caíste.</p>
          <div className="space-y-3">

            <div className="bg-white rounded-lg p-3 border border-orange-200">
              <p className="text-xs text-slate-500 mb-2">
                <strong>📋 Tax Audit</strong> — Pagas la mitad de tu efectivo en impuestos.
              </p>
              <button
                onClick={() => window.confirm(`¿Tax Audit? Pagarás ${formatCurrency(Math.floor(cashInHand / 2))}.`) && triggerFastTrackEvent('taxAudit')}
                className="w-full bg-orange-500 text-white py-2 rounded font-medium hover:bg-orange-600 text-sm transition-colors"
              >
                Aplicar Tax Audit (pagar {formatCurrency(Math.floor(cashInHand / 2))})
              </button>
            </div>

            <div className="bg-white rounded-lg p-3 border border-red-200">
              <p className="text-xs text-slate-500 mb-2">
                <strong>⚖️ Lawsuit</strong> — Un pleito te cuesta la mitad de tu efectivo.
              </p>
              <button
                onClick={() => window.confirm(`¿Lawsuit? Pagarás ${formatCurrency(Math.floor(cashInHand / 2))}.`) && triggerFastTrackEvent('lawsuit')}
                className="w-full bg-red-500 text-white py-2 rounded font-medium hover:bg-red-600 text-sm transition-colors"
              >
                Aplicar Lawsuit (pagar {formatCurrency(Math.floor(cashInHand / 2))})
              </button>
            </div>

            <div className="bg-white rounded-lg p-3 border border-red-300">
              <p className="text-xs text-slate-500 mb-2">
                <strong>💔 Divorce</strong> — Pierdes todo el efectivo en mano.
              </p>
              <button
                onClick={() => window.confirm('¿Divorcio? Perderás TODO tu efectivo en mano.') && triggerFastTrackEvent('divorce')}
                className="w-full bg-red-800 text-white py-2 rounded font-medium hover:bg-red-900 text-sm transition-colors"
              >
                Aplicar Divorce (perder {formatCurrency(cashInHand)})
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}