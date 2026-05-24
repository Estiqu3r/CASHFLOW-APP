

'use client';

import React from 'react';
import { useGame } from '../context/GameContext';

export default function FinancialStatement() {
  const { state, totalIncome, totalExpenses, monthlyCashflow } = useGame();

  if (!state || state.currentTrack !== 'RAT_RACE') return null;

  const { ratRace, cashInHand } = state;
  const { income, expenses, liabilities } = ratRace;

  // Función de ayuda para formatear moneda
  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Cabecera de Flujo de Caja (El dato más importante) */}
      <div className="bg-slate-800 text-white p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-lg text-slate-300">Efectivo en Mano (Cash)</h2>
          <p className="text-3xl font-bold text-green-400">{formatCurrency(cashInHand)}</p>
        </div>
        <div className="text-right border-l border-slate-600 pl-6">
          <h2 className="text-lg text-slate-300">Flujo de Caja Mensual (Paycheck)</h2>
          <p className="text-3xl font-bold text-blue-400">{formatCurrency(monthlyCashflow)}</p>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Columna Izquierda: Ingresos y Gastos */}
        <div className="space-y-6">
          {/* Ingresos */}
          <section>
            <h3 className="text-xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">Ingresos</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Salario:</span> <span>{formatCurrency(income.salary)}</span></div>
              <div className="flex justify-between"><span>Intereses:</span> <span>{formatCurrency(income.interest)}</span></div>
              <div className="flex justify-between"><span>Dividendos:</span> <span>{formatCurrency(income.dividends)}</span></div>
              <div className="flex justify-between"><span>Bienes Raíces:</span> <span>{formatCurrency(income.realEstate)}</span></div>
              <div className="flex justify-between"><span>Negocios:</span> <span>{formatCurrency(income.business)}</span></div>
              <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Ingreso Total:</span> <span>{formatCurrency(totalIncome)}</span>
              </div>
            </div>
          </section>

          {/* Gastos */}
          <section>
            <h3 className="text-xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">Gastos</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Impuestos:</span> <span>{formatCurrency(expenses.taxes)}</span></div>
              <div className="flex justify-between"><span>Hipoteca de casa:</span> <span>{formatCurrency(expenses.homeMortgage)}</span></div>
              <div className="flex justify-between"><span>Préstamo escolar:</span> <span>{formatCurrency(expenses.schoolLoan)}</span></div>
              <div className="flex justify-between"><span>Préstamo de auto:</span> <span>{formatCurrency(expenses.carLoan)}</span></div>
              <div className="flex justify-between"><span>Tarjeta de crédito:</span> <span>{formatCurrency(expenses.creditCard)}</span></div>
              <div className="flex justify-between"><span>Pagos menores:</span> <span>{formatCurrency(expenses.retailPayment)}</span></div>
              <div className="flex justify-between"><span>Otros gastos:</span> <span>{formatCurrency(expenses.otherExpenses)}</span></div>
              <div className="flex justify-between text-red-500 font-medium">
                <span>Gastos por niños ({ratRace.childrenCount}):</span> <span>{formatCurrency(expenses.childExpenses)}</span>
              </div>
              <div className="flex justify-between text-red-500 font-medium">
                <span>Interés Préstamo Bancario:</span> <span>{formatCurrency(expenses.bankLoanInterest)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Gastos Totales:</span> <span>{formatCurrency(totalExpenses)}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Columna Derecha: Pasivos (Deudas) */}
        <div className="space-y-6">
          <section>
            <h3 className="text-xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">Obligaciones (Deudas)</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Hipoteca de casa:</span> <span>{formatCurrency(liabilities.homeMortgage)}</span></div>
              <div className="flex justify-between"><span>Préstamo escolar:</span> <span>{formatCurrency(liabilities.schoolLoan)}</span></div>
              <div className="flex justify-between"><span>Préstamo de auto:</span> <span>{formatCurrency(liabilities.carLoan)}</span></div>
              <div className="flex justify-between"><span>Tarjeta de crédito:</span> <span>{formatCurrency(liabilities.creditCard)}</span></div>
              <div className="flex justify-between"><span>Deuda menor:</span> <span>{formatCurrency(liabilities.retailDebt)}</span></div>
              <div className="flex justify-between text-red-500 font-bold pt-2 border-t border-slate-100">
                <span>Préstamo Bancario:</span> <span>{formatCurrency(liabilities.bankLoan)}</span>
              </div>
            </div>
          </section>

          {/* Información extra de la profesión */}
          <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 border border-blue-100">
            <p><strong>Objetivo de la Carrera de Ratas:</strong> Construir tu Ingreso Pasivo para que sea mayor a tus Gastos Totales ({formatCurrency(totalExpenses)}).</p>
            <p className="mt-2">Ingreso Pasivo Actual: <strong>{formatCurrency(totalIncome - income.salary)}</strong></p>
          </div>
        </div>

      </div>
    </div>
  );
}
