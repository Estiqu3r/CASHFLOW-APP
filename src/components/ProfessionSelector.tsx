'use client';

import React from 'react';
import { useGame } from '../context/GameContext';
import professionsData from '../lib/professions.json';
import { Profession } from '../lib/types';

const professions: Profession[] = professionsData as Profession[];

export default function ProfessionSelector() {
  const { startGame } = useGame();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">CASHFLOW 101</h1>
          <p className="text-slate-600">Selecciona tu profesión para iniciar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {professions.map((prof) => (
            <button
              key={prof.name}
              onClick={() => startGame(prof)}
              className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 hover:ring-1 hover:ring-blue-500 transition-all text-left group"
            >
              <h2 className="text-2xl font-bold text-slate-800 group-hover:text-blue-600 mb-4">
                {prof.name}
              </h2>
              
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Salario Inicial:</span>
                  <span className="font-semibold text-green-600">${prof.startingSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ahorros (Cash Inicial):</span>
                  <span className="font-semibold text-slate-900">${prof.startingSavings.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gasto por hijo:</span>
                  <span className="font-semibold text-red-500">${prof.perChildExpense.toLocaleString()}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}