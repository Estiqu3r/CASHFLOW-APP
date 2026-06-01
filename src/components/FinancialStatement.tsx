'use client';

import React, { useState } from 'react';
import { useGame, AdjustPatch } from '../context/GameContext';

export default function FinancialStatement() {
  const { state, totalIncome, totalExpenses, monthlyCashflow, isFinancialFreedom, switchToFastTrack, updateCash, adjustState } = useGame();
  const [paycheckClicked, setPaycheckClicked] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const [patch, setPatch] = useState<AdjustPatch | null>(null);

  if (!state || state.currentTrack !== 'RAT_RACE') return null;

  const { ratRace, cashInHand } = state;
  const { income, expenses, liabilities } = ratRace;

  const fmt = (n: number) =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const handlePaycheck = () => {
    setPaycheckClicked(true);
    updateCash(monthlyCashflow, 'Día de Pago');
    setTimeout(() => setPaycheckClicked(false), 2000);
  };

  const openAdjust = () => {
    setPatch({
      cashInHand,
      salary: income.salary,
      interest: income.interest,
      dividends: income.dividends,
      realEstate: income.realEstate,
      business: income.business,
      taxes: expenses.taxes,
      homeMortgage: expenses.homeMortgage,
      schoolLoan: expenses.schoolLoan,
      carLoan: expenses.carLoan,
      creditCard: expenses.creditCard,
      retailPayment: expenses.retailPayment,
      otherExpenses: expenses.otherExpenses,
      bankLoanInterest: expenses.bankLoanInterest,
    });
    setShowAdjust(true);
  };

  const handleAdjustConfirm = () => {
    if (patch) { adjustState(patch); setShowAdjust(false); }
  };

  const numInput = (label: string, key: keyof AdjustPatch) => (
    <div className="flex justify-between items-center gap-2">
      <span className="text-sm text-slate-600 shrink-0">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        value={patch?.[key] ?? 0}
        onChange={e => setPatch(p => p ? { ...p, [key]: Number(e.target.value) } : p)}
        className="w-32 p-1 border border-slate-300 rounded text-sm text-right text-slate-700"
      />
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

      {/* Banner libertad financiera */}
      {isFinancialFreedom && (
        <div className="bg-yellow-500 p-4 text-center flex flex-col sm:flex-row justify-between items-center gap-3 px-6">
          <p className="text-white font-bold text-lg">🎉 ¡Libertad Financiera Alcanzada!</p>
          <button
            onClick={switchToFastTrack}
            className="bg-white text-yellow-600 font-bold py-2 px-5 rounded-lg hover:bg-yellow-50 transition-colors shrink-0"
          >
            Saltar a la Vía Rápida →
          </button>
        </div>
      )}

      {/* Cabecera: Cash + Flujo + Paycheck */}
      <div className="bg-slate-800 text-white p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div>
            <h2 className="text-sm text-slate-400">Efectivo en Mano</h2>
            <p className="text-3xl font-bold text-green-400">{fmt(cashInHand)}</p>
          </div>
          <div className="text-left md:text-right border-t md:border-t-0 md:border-l border-slate-600 pt-3 md:pt-0 md:pl-6 w-full md:w-auto">
            <h2 className="text-sm text-slate-400">Flujo de Caja Mensual</h2>
            <p className={`text-3xl font-bold ${monthlyCashflow >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
              {fmt(monthlyCashflow)}
            </p>
          </div>
        </div>
        <button
          onClick={handlePaycheck}
          disabled={paycheckClicked}
          className={`w-full font-bold py-3 px-4 rounded-lg flex justify-between items-center transition-all duration-150
            ${paycheckClicked ? 'scale-95 brightness-90 bg-blue-500 pointer-events-none' : 'bg-blue-600 hover:bg-blue-700'}
          `}
        >
          <span>💰 Pasar por "Día de Pago"</span>
          <span className="font-normal opacity-90">
            {monthlyCashflow >= 0 ? '+' : ''}{fmt(monthlyCashflow)}
          </span>
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Ingresos y Gastos */}
        <div className="space-y-6">
          <section>
            <h3 className="text-xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">Ingresos</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Salario:</span><span>{fmt(income.salary)}</span></div>
              <div className="flex justify-between"><span>Intereses:</span><span>{fmt(income.interest)}</span></div>
              <div className="flex justify-between"><span>Dividendos:</span><span>{fmt(income.dividends)}</span></div>
              <div className="flex justify-between"><span>Bienes Raíces:</span><span className={income.realEstate < 0 ? 'text-red-500' : ''}>{fmt(income.realEstate)}</span></div>
              <div className="flex justify-between"><span>Negocios:</span><span>{fmt(income.business)}</span></div>
              <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Ingreso Total:</span><span>{fmt(totalIncome)}</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">Gastos</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Impuestos:</span><span>{fmt(expenses.taxes)}</span></div>
              <div className="flex justify-between"><span>Hipoteca de casa:</span><span>{fmt(expenses.homeMortgage)}</span></div>
              <div className="flex justify-between"><span>Préstamo escolar:</span><span>{fmt(expenses.schoolLoan)}</span></div>
              <div className="flex justify-between"><span>Préstamo de auto:</span><span>{fmt(expenses.carLoan)}</span></div>
              <div className="flex justify-between"><span>Tarjeta de crédito:</span><span>{fmt(expenses.creditCard)}</span></div>
              <div className="flex justify-between"><span>Pagos menores:</span><span>{fmt(expenses.retailPayment)}</span></div>
              <div className="flex justify-between"><span>Otros gastos:</span><span>{fmt(expenses.otherExpenses)}</span></div>
              <div className="flex justify-between text-red-500 font-medium">
                <span>Gastos por niños ({ratRace.childrenCount}):</span><span>{fmt(expenses.childExpenses)}</span>
              </div>
              <div className="flex justify-between text-red-500 font-medium">
                <span>Interés Préstamo Bancario:</span><span>{fmt(expenses.bankLoanInterest)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Gastos Totales:</span><span>{fmt(totalExpenses)}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Deudas + Info + Cuadre */}
        <div className="space-y-6">
          <section>
            <h3 className="text-xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">Obligaciones (Deudas)</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Hipoteca de casa:</span><span>{fmt(liabilities.homeMortgage)}</span></div>
              <div className="flex justify-between"><span>Préstamo escolar:</span><span>{fmt(liabilities.schoolLoan)}</span></div>
              <div className="flex justify-between"><span>Préstamo de auto:</span><span>{fmt(liabilities.carLoan)}</span></div>
              <div className="flex justify-between"><span>Tarjeta de crédito:</span><span>{fmt(liabilities.creditCard)}</span></div>
              <div className="flex justify-between"><span>Deuda menor:</span><span>{fmt(liabilities.retailDebt)}</span></div>
              <div className="flex justify-between text-red-500 font-bold pt-2 border-t border-slate-100">
                <span>Préstamo Bancario:</span><span>{fmt(liabilities.bankLoan)}</span>
              </div>
            </div>
          </section>

          <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 border border-blue-100">
            <p><strong>Objetivo:</strong> Ingreso Pasivo mayor a Gastos Totales ({fmt(totalExpenses)}).</p>
            <p className="mt-1">Ingreso Pasivo Actual: <strong>{fmt(totalIncome - income.salary)}</strong></p>
          </div>

          {/* Botón cuadre */}
          <button
            onClick={openAdjust}
            className="w-full bg-amber-100 text-amber-800 border border-amber-300 font-semibold py-2 px-4 rounded-lg hover:bg-amber-200 transition-colors text-sm"
          >
            ⚖️ Cuadrar Estado Financiero
          </button>
        </div>
      </div>

      {/* Modal Cuadre */}
      {showAdjust && patch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-1">⚖️ Cuadrar Estado Financiero</h2>
              <p className="text-xs text-slate-500 mb-4">Edita los valores para que coincidan con tus billetes físicos.</p>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Efectivo</p>
                  <div className="space-y-2">{numInput('Efectivo en mano', 'cashInHand')}</div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Ingresos Mensuales</p>
                  <div className="space-y-2">
                    {numInput('Salario', 'salary')}
                    {numInput('Intereses', 'interest')}
                    {numInput('Dividendos', 'dividends')}
                    {numInput('Bienes Raíces', 'realEstate')}
                    {numInput('Negocios', 'business')}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Gastos Mensuales</p>
                  <div className="space-y-2">
                    {numInput('Impuestos', 'taxes')}
                    {numInput('Hipoteca casa', 'homeMortgage')}
                    {numInput('Préstamo escolar', 'schoolLoan')}
                    {numInput('Préstamo auto', 'carLoan')}
                    {numInput('Tarjeta crédito', 'creditCard')}
                    {numInput('Pagos menores', 'retailPayment')}
                    {numInput('Otros gastos', 'otherExpenses')}
                    {numInput('Interés banco', 'bankLoanInterest')}
                  </div>
                </div>
              </div>

              {/* Preview flujo */}
              <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Nuevo flujo mensual:</span>
                  <span className={`font-bold ${
                    ((patch.salary + patch.interest + patch.dividends + patch.realEstate + patch.business) -
                    (patch.taxes + patch.homeMortgage + patch.schoolLoan + patch.carLoan + patch.creditCard + patch.retailPayment + patch.otherExpenses + patch.bankLoanInterest)) >= 0
                    ? 'text-blue-600' : 'text-red-600'
                  }`}>
                    {fmt((patch.salary + patch.interest + patch.dividends + patch.realEstate + patch.business) -
                    (patch.taxes + patch.homeMortgage + patch.schoolLoan + patch.carLoan + patch.creditCard + patch.retailPayment + patch.otherExpenses + patch.bankLoanInterest))}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 mt-1">
                  <span>Diferencia de efectivo:</span>
                  <span className={`font-bold ${patch.cashInHand - cashInHand >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {patch.cashInHand - cashInHand >= 0 ? '+' : ''}{fmt(patch.cashInHand - cashInHand)}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => setShowAdjust(false)}
                  className="flex-1 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 font-medium text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAdjustConfirm}
                  className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm"
                >
                  Confirmar Cuadre
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}