'use client';

import { useGame } from '@/context/GameContext';
import ProfessionSelector from '@/components/ProfessionSelector';
import FinancialStatement from '@/components/FinancialStatement';
import EventActions from '@/components/EventActions';
import DealsPanel from '@/components/DealsPanel';
import FastTrackPanel from '@/components/FastTrackBoard';

export default function Home() {
  const { state, isFinancialFreedom, switchToFastTrack, resetGame, undo, canUndo } = useGame();

  if (!state) {
    return <ProfessionSelector />;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Cabecera */}
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{state.profession?.name}</h1>
            <p className="text-sm text-slate-500">
              Fase: {state.currentTrack === 'RAT_RACE' ? 'Carrera de Ratas' : 'Vía Rápida'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={undo}
              disabled={!canUndo}
              className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ↩ Deshacer
            </button>
            <button 
              onClick={resetGame}
              className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors font-medium text-sm"
            >
              Abandonar Partida
            </button>
          </div>
        </div>

        {/* Fase: Carrera de Ratas */}
        {state.currentTrack === 'RAT_RACE' && (
          <div className="space-y-6">
            <FinancialStatement />
            <EventActions />
            <DealsPanel />
            
            {isFinancialFreedom && (
              <div className="bg-yellow-500 p-6 rounded-xl text-center shadow-lg animate-pulse">
                <h2 className="text-white font-bold text-xl">¡Libertad Financiera Alcanzada!</h2>
                <button 
                  onClick={switchToFastTrack}
                  className="mt-4 bg-white text-yellow-600 font-bold py-2 px-6 rounded-lg hover:bg-gray-100"
                >
                  Saltar a la Vía Rápida
                </button>
              </div>
            )}
          </div>
        )}

        {/* Fase: Vía Rápida */}
        {state.currentTrack === 'FAST_TRACK' && (
          <FastTrackPanel />
        )}
        
      </div>
    </main>
  );
}