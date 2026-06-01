'use client';

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Liabilities } from '../lib/types';
import { useNumericInput } from '../hooks/useNumericInput';

export default function EventActions() {
  const { 
    state, monthlyCashflow, updateCash, addChild, removeChild,
    takeBankLoan, payDebt, payCharity
  } = useGame();
  
  const [loanAmount, setLoanAmount] = useState<number>(1000);
  const expenseInput = useNumericInput();
  const [selectedDebt, setSelectedDebt] = useState<keyof Liabilities>('creditCard');
  const [clicked, setClicked] = useState<string | null>(null);

  if (!state || state.currentTrack !== 'RAT_RACE') return null;

  const { ratRace, cashInHand } = state;

  const flash = (key: string) => {
    setClicked(key);
    setTimeout(() => setClicked(null), 2000);
  };

  const btnClass = (key: string, base: string) =>
    `${base} transition-all duration-150 ${clicked === key ? 'scale-95 brightness-90 pointer-events-none' : ''}`;

  const debtNames: Record<keyof Liabilities, string> = {
    homeMortgage: 'Hipoteca de casa',
    schoolLoan: 'Préstamo escolar',
    carLoan: 'Préstamo de auto',
    creditCard: 'Tarjeta de crédito',
    retailDebt: 'Deuda menor',
    bankLoan: 'Préstamo Bancario',
    realEstateDebt: 'Deuda Bienes Raíces',
    businessDebt: 'Deuda Negocio',
  };

  const availableDebts = Object.entries(ratRace.liabilities).filter(
    ([_, v]) => (Number(v) || 0) > 0
  ) as [keyof Liabilities, number][];

  const effectiveDebt: keyof Liabilities =
    (Number(ratRace.liabilities[selectedDebt]) || 0) > 0
      ? selectedDebt
      : (availableDebts[0]?.[0] ?? 'creditCard');

  const effectiveDebtAmount = Number(ratRace.liabilities[effectiveDebt]) || 0;

  const handlePaycheck = () => {
    flash('paycheck');
    updateCash(monthlyCashflow, 'Día de Pago');
  };

  const handleManualExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (expenseInput.numeric > 0) {
      flash('expense');
      updateCash(-expenseInput.numeric, 'Gasto / Doodad');
      expenseInput.reset();
    }
  };

  const handleTakeLoan = () => {
    if (loanAmount > 0 && loanAmount % 1000 === 0) {
      flash('loan'); takeBankLoan(loanAmount);
    } else {
      alert('Los préstamos deben ser en múltiplos de $1,000');
    }
  };

  const handlePayDebt = () => {
    if (availableDebts.length === 0) { alert('¡No tienes deudas pendientes!'); return; }
    const amountToPay = effectiveDebt === 'bankLoan' ? 1000 : effectiveDebtAmount;
    if (cashInHand < amountToPay) { alert(`No tienes suficiente efectivo. Necesitas $${amountToPay.toLocaleString()}`); return; }
    flash('paydebt');
    payDebt(effectiveDebt, amountToPay);
  };

  const handleCharity = () => {
    flash('charity');
    payCharity();
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">
        Acciones del Turno
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Columna 1: Acciones rápidas */}
        <div className="space-y-3">

          {/* Hijos */}
          <div className="flex gap-2">
            <button 
              onClick={() => { flash('rmchild'); removeChild(); }}
              disabled={ratRace.childrenCount <= 0}
              className={btnClass('rmchild', 'w-12 shrink-0 bg-red-100 text-red-600 font-bold rounded-lg hover:bg-red-200 disabled:opacity-40 text-xl')}
            >−</button>
            <button 
              onClick={() => { flash('addchild'); addChild(); }}
              disabled={ratRace.childrenCount >= 3}
              className={btnClass('addchild', `flex-1 font-bold py-3 px-4 rounded-lg shadow text-sm sm:text-base ${
                ratRace.childrenCount >= 3 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-200'
              }`)}
            >
              Bebé ({ratRace.childrenCount}/3)
            </button>
          </div>

          {/* Doodads */}
          <form onSubmit={handleManualExpense} className="flex gap-2 p-3 bg-red-50 rounded-lg border border-red-100">
            <input 
              type="text"
              inputMode="numeric"
              value={expenseInput.display}
              onChange={expenseInput.onChange}
              placeholder="Gasto Doodad / Evento ($)" 
              className="flex-1 min-w-0 p-2 border border-slate-300 rounded focus:outline-none focus:border-red-400 text-slate-700 text-sm"
            />
            <button
              type="submit"
              className={btnClass('expense', 'shrink-0 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded font-medium text-sm')}
            >
              Pagar
            </button>
          </form>

          {/* Caridad */}
          <button
            onClick={handleCharity}
            className={btnClass('charity', 'w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg shadow flex justify-between items-center')}
          >
            <span className="text-sm sm:text-base">🙏 Pagar Caridad (10%)</span>
            <span className="text-sm sm:text-base shrink-0 ml-2 font-normal opacity-80">
              -${Math.floor((state.ratRace.income.salary + (state.ratRace.income.interest || 0) + (state.ratRace.income.dividends || 0) + (state.ratRace.income.realEstate || 0) + (state.ratRace.income.business || 0)) * 0.1).toLocaleString()}
            </span>
          </button>
        </div>

        {/* Columna 2: Banco y Deudas */}
        <div className="space-y-4">
          
          {/* Préstamo Bancario */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <h3 className="font-semibold text-slate-700 mb-3 text-sm sm:text-base">
              Solicitar Préstamo al Banco
            </h3>
            <div className="flex gap-2">
              <select 
                value={loanAmount} 
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="flex-1 min-w-0 p-2 border border-slate-300 rounded text-slate-700 bg-white text-sm"
              >
                <option value={1000}>$1,000</option>
                <option value={2000}>$2,000</option>
                <option value={3000}>$3,000</option>
                <option value={5000}>$5,000</option>
                <option value={10000}>$10,000</option>
              </select>
              <button 
                onClick={handleTakeLoan}
                className={btnClass('loan', 'shrink-0 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded font-medium text-sm')}
              >
                Pedir
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">*Suma 10% de interés mensual a tus gastos.</p>
          </div>

          {/* Cancelar Deuda */}
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h3 className="font-semibold text-slate-700 mb-3 text-sm sm:text-base">Cancelar Deuda</h3>
            {availableDebts.length === 0 ? (
              <p className="text-sm text-green-700 font-medium text-center py-2">🎉 ¡No tienes deudas pendientes!</p>
            ) : (
              <>
                <div className="flex gap-2">
                  <select 
                    value={effectiveDebt}
                    onChange={(e) => setSelectedDebt(e.target.value as keyof Liabilities)}
                    className="flex-1 min-w-0 p-2 border border-slate-300 rounded text-slate-700 bg-white text-sm"
                  >
                    {availableDebts.map(([key, value]) => (
                      <option key={key} value={key}>
                        {debtNames[key]} (${value.toLocaleString()})
                      </option>
                    ))}
                  </select>
                  <button 
                    onClick={handlePayDebt}
                    className={btnClass('paydebt', 'shrink-0 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium text-sm')}
                  >
                    Liquidar
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  {effectiveDebt === 'bankLoan'
                    ? '*Préstamo Bancario se cancela de a $1,000 por vez.'
                    : `*Se pagará el total: $${effectiveDebtAmount.toLocaleString()}`}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}