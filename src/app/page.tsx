'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import ProfessionSelector from '@/components/ProfessionSelector';
import FinancialStatement from '@/components/FinancialStatement';
import EventActions from '@/components/EventActions';
import DealsPanel from '@/components/DealsPanel';
import FastTrackPanel from '@/components/FastTrackBoard';
import MovementsPanel from '@/components/MovementsPanel';

export default function Home() {
  const { state, resetGame, undo, canUndo } = useGame();
  const [view, setView] = useState<'game' | 'movements'>('game');

  if (!state) return <ProfessionSelector />;

  const handleAbandon = () => {
    if (window.confirm('¿Abandonar la partida?')) {
      if (window.confirm('¿Seguro? Se perderá todo el progreso.')) {
        resetGame();
      }
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Cabecera */}
        <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{state.profession?.name}</h1>
            <p className="text-sm text-slate-500">
              Fase: {state.currentTrack === 'RAT_RACE' ? 'Carrera de Ratas' : 'Vía Rápida'}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {/* Toggle vista */}
            <button
              onClick={() => setView(v => v === 'game' ? 'movements' : 'game')}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium text-sm"
            >
              {view === 'game' ? '📋 Movimientos' : '🎮 Juego'}
            </button>
            <button
              onClick={undo}
              disabled={!canUndo}
              className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ↩ Deshacer
            </button>
            <button
              onClick={handleAbandon}
              className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors font-medium text-sm"
            >
              Abandonar
            </button>
          </div>
        </div>

        {/* Vista movimientos */}
        {view === 'movements' && <MovementsPanel />}

        {/* Vista juego */}
        {view === 'game' && (
          <>
            {state.currentTrack === 'RAT_RACE' && (
              <div className="space-y-6">
                <FinancialStatement />
                <EventActions />
                <DealsPanel />
              </div>
            )}
            {state.currentTrack === 'FAST_TRACK' && <FastTrackPanel />}
          </>
        )}

      </div>
    </main>
  );
}