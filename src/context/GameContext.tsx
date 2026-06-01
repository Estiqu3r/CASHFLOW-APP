'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GameState, Profession, Liabilities, Expenses, StockPosition } from '../lib/types';

export interface Movement {
  id: string;
  timestamp: number;
  description: string;
  amount: number;
  cashAfter: number;
}

export interface AdjustPatch {
  cashInHand: number;
  salary: number;
  interest: number;
  dividends: number;
  realEstate: number;
  business: number;
  taxes: number;
  homeMortgage: number;
  schoolLoan: number;
  carLoan: number;
  creditCard: number;
  retailPayment: number;
  otherExpenses: number;
  bankLoanInterest: number;
}

interface GameContextType {
  state: GameState | null;
  totalIncome: number;
  totalExpenses: number;
  monthlyCashflow: number;
  isFinancialFreedom: boolean;
  isWinner: boolean;
  movements: Movement[];
  startGame: (profession: Profession) => void;
  updateCash: (amount: number, description?: string) => void;
  addChild: () => void;
  removeChild: () => void;
  takeBankLoan: (amount: number) => void;
  payDebt: (liabilityType: keyof Liabilities, amount: number) => void;
  buyAsset: (downPayment: number, liability: number, cashflow: number, type: 'realEstate' | 'business' | 'dividends') => void;
  sellAsset: (cashReceived: number, liabilityCleared: number, cashflowLost: number, type: 'realEstate' | 'business' | 'dividends') => void;
  triggerDownsized: () => void;
  switchToFastTrack: () => void;
  buyStock: (symbol: string, shares: number, costPerShare: number, monthlyDividend: number) => void;
  sellStock: (stockIndex: number, sellPricePerShare: number) => void;
  updateStockShares: (stockIndex: number, newShares: number) => void;
  collectCashflowDay: () => void;
  buyFastTrackBusiness: (name: string, cost: number, monthlyCashflow: number) => void;
  buyDream: (cost: number) => void;
  triggerFastTrackEvent: (event: 'taxAudit' | 'lawsuit' | 'divorce') => void;
  resetGame: () => void;
  undo: () => void;
  canUndo: boolean;
  payCharity: () => void;
  adjustState: (patch: AdjustPatch) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const liabilityToExpenseMap: Record<keyof Liabilities, keyof Expenses | null> = {
  homeMortgage: 'homeMortgage',
  schoolLoan: 'schoolLoan',
  carLoan: 'carLoan',
  creditCard: 'creditCard',
  retailDebt: 'retailPayment',
  bankLoan: 'bankLoanInterest',
  realEstateDebt: null,
  businessDebt: null,
};

const sanitizeNumbers = (obj: Record<string, any>): Record<string, any> => {
  const result: Record<string, any> = {};
  for (const key in obj) {
    const val = obj[key];
    result[key] = (typeof val === 'number' && isNaN(val)) || val === null || val === undefined ? 0 : val;
  }
  return result;
};

const sanitizeState = (parsed: any): GameState => {
  if (parsed?.ratRace) {
    parsed.ratRace.liabilities = sanitizeNumbers(parsed.ratRace.liabilities ?? {});
    parsed.ratRace.expenses = sanitizeNumbers(parsed.ratRace.expenses ?? {});
    parsed.ratRace.income = sanitizeNumbers(parsed.ratRace.income ?? {});
    parsed.ratRace.liabilities.bankLoan = parsed.ratRace.liabilities.bankLoan ?? 0;
    parsed.ratRace.liabilities.realEstateDebt = parsed.ratRace.liabilities.realEstateDebt ?? 0;
    parsed.ratRace.liabilities.businessDebt = parsed.ratRace.liabilities.businessDebt ?? 0;
    parsed.ratRace.expenses.bankLoanInterest = parsed.ratRace.expenses.bankLoanInterest ?? 0;
    parsed.ratRace.stocks = parsed.ratRace.stocks ?? [];
  }
  if (parsed?.fastTrack) {
    parsed.fastTrack.cashflowDayIncome = Number(parsed.fastTrack.cashflowDayIncome) || 0;
    parsed.fastTrack.targetIncome = Number(parsed.fastTrack.targetIncome) || 0;
    parsed.fastTrack.purchasedBusinesses = parsed.fastTrack.purchasedBusinesses ?? [];
    parsed.fastTrack.selectedDream = parsed.fastTrack.selectedDream ?? '';
    parsed.fastTrack.dreamPurchased = parsed.fastTrack.dreamPurchased ?? false;
  }
  return parsed as GameState;
};

const mkId = () => Math.random().toString(36).slice(2);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<GameState | null>(null);
  const [undoStack, setUndoStack] = useState<GameState[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // ─── PERSISTENCIA ────────────────────────────────────────────────
  useEffect(() => {
    try {
      const savedState = localStorage.getItem('cashflowGameState');
      const savedMovements = localStorage.getItem('cashflowMovements');
      if (savedState) setState(sanitizeState(JSON.parse(savedState)));
      if (savedMovements) setMovements(JSON.parse(savedMovements));
    } catch {
      localStorage.removeItem('cashflowGameState');
      localStorage.removeItem('cashflowMovements');
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (state) {
      localStorage.setItem('cashflowGameState', JSON.stringify(state));
    } else {
      localStorage.removeItem('cashflowGameState');
      localStorage.removeItem('cashflowMovements');
    }
  }, [state, isLoaded]);

  useEffect(() => {
    if (isLoaded && movements.length > 0) {
      localStorage.setItem('cashflowMovements', JSON.stringify(movements.slice(-100)));
    }
  }, [movements, isLoaded]);

  // Cálculos dinámicos
  const totalIncome = state?.currentTrack === 'RAT_RACE'
    ? Object.values(state.ratRace.income).reduce((a, b) => a + (Number(b) || 0), 0)
    : state?.fastTrack.cashflowDayIncome || 0;

  const totalExpenses = state?.currentTrack === 'RAT_RACE'
    ? Object.values(state.ratRace.expenses).reduce((a, b) => a + (Number(b) || 0), 0)
    : 0;

  const monthlyCashflow = totalIncome - totalExpenses;

  const passiveIncome = state ? (
    (state.ratRace.income.interest ?? 0) +
    (state.ratRace.income.dividends ?? 0) +
    (state.ratRace.income.realEstate ?? 0) +
    (state.ratRace.income.business ?? 0)
  ) : 0;

  const isFinancialFreedom = state ? (passiveIncome > totalExpenses) : false;

  const isWinner = state?.currentTrack === 'FAST_TRACK'
    ? (state.fastTrack.dreamPurchased === true) ||
      (state.fastTrack.cashflowDayIncome >= state.fastTrack.targetIncome)
    : false;

  // ─── CENTRALIZACIÓN DE LA ACTUALIZACIÓN DE ESTADO ────────────────

  // HELPER: Actualiza atómicamente el estado, el historial de undo y los movimientos
  const commitAction = (nextState: GameState, description?: string, amount?: number) => {
    if (!state) return;

    // 1. Guardar el estado actual en el historial de Deshacer (máx 10)
    setUndoStack(prev => [...prev.slice(-9), state]);

    // 2. Aplicar el nuevo estado calculado
    setState(nextState);

    // 3. Registrar el movimiento en paralelo si corresponde
    if (description && amount !== undefined) {
      setMovements(prev => [{
        id: mkId(),
        timestamp: Date.now(),
        description,
        amount,
        cashAfter: nextState.cashInHand,
      }, ...prev].slice(0, 100));
    }
  };

  // ─── RAT RACE ACTIONS ────────────────────────────────────────────

  const startGame = (profession: Profession) => {
    const initialExpensesSum = Object.values(profession.initialExpenses).reduce((a, b) => a + (Number(b) || 0), 0);
    const initialCashflow = profession.startingSalary - initialExpensesSum;
    const startingCash = (Number(profession.startingSavings) || 0) + initialCashflow;
    
    setMovements([]);
    setUndoStack([]);
    setState({
      currentTrack: 'RAT_RACE',
      profession,
      cashInHand: startingCash,
      ratRace: {
        childrenCount: 0,
        income: { salary: profession.startingSalary, interest: 0, dividends: 0, realEstate: 0, business: 0 },
        expenses: { ...profession.initialExpenses, bankLoanInterest: 0, childExpenses: 0 },
        liabilities: {
          homeMortgage: Number(profession.initialLiabilities.homeMortgage) || 0,
          schoolLoan: Number(profession.initialLiabilities.schoolLoan) || 0,
          carLoan: Number(profession.initialLiabilities.carLoan) || 0,
          creditCard: Number(profession.initialLiabilities.creditCard) || 0,
          retailDebt: Number(profession.initialLiabilities.retailDebt) || 0,
          bankLoan: 0,
          realEstateDebt: 0,
          businessDebt: 0,
        },
        stocks: [],
      },
      fastTrack: {
        cashflowDayIncome: 0,
        targetIncome: 0,
        selectedDream: '',
        dreamPurchased: false,
        purchasedBusinesses: [],
      },
    });
  };

  const updateCash = (amount: number, description = amount >= 0 ? 'Ingreso manual' : 'Gasto manual') => {
    if (!state) return;
    const newCash = state.cashInHand + amount;
    commitAction({ ...state, cashInHand: newCash }, description, amount);
  };

  const addChild = () => {
    if (!state || state.currentTrack !== 'RAT_RACE' || state.ratRace.childrenCount >= 3 || !state.profession) return;
    const newCount = state.ratRace.childrenCount + 1;
    commitAction({
      ...state,
      ratRace: { 
        ...state.ratRace, 
        childrenCount: newCount, 
        expenses: { ...state.ratRace.expenses, childExpenses: newCount * state.profession.perChildExpense } 
      },
    }, `Nuevo hijo (${newCount})`, 0);
  };

  const removeChild = () => {
    if (!state || state.currentTrack !== 'RAT_RACE' || state.ratRace.childrenCount <= 0 || !state.profession) return;
    const newCount = state.ratRace.childrenCount - 1;
    commitAction({
      ...state,
      ratRace: { 
        ...state.ratRace, 
        childrenCount: newCount, 
        expenses: { ...state.ratRace.expenses, childExpenses: newCount * state.profession.perChildExpense } 
      },
    }, `Hijo eliminado (${newCount} restantes)`, 0);
  };

  const takeBankLoan = (amount: number) => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const safeAmount = Math.floor(amount / 1000) * 1000;
    if (safeAmount <= 0) return;
    
    const newCash = state.cashInHand + safeAmount;
    commitAction({
      ...state,
      cashInHand: newCash,
      ratRace: {
        ...state.ratRace,
        liabilities: { ...state.ratRace.liabilities, bankLoan: (state.ratRace.liabilities.bankLoan || 0) + safeAmount },
        expenses: { ...state.ratRace.expenses, bankLoanInterest: (state.ratRace.expenses.bankLoanInterest || 0) + (safeAmount * 0.1) },
      },
    }, `Préstamo bancario +$${safeAmount.toLocaleString()}`, safeAmount);
  };

  const payDebt = (liabilityType: keyof Liabilities, amount: number) => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const currentDebt = Number(state.ratRace.liabilities[liabilityType]) || 0;
    if (amount <= 0 || currentDebt <= 0) return;
    if (state.cashInHand < amount) return;

    let payAmount = amount;
    if (liabilityType === 'bankLoan') {
      payAmount = Math.min(Math.floor(amount / 1000) * 1000, currentDebt);
      if (payAmount <= 0) return;
    } else {
      payAmount = currentDebt;
    }
    
    if (state.cashInHand < payAmount) return;

    const expenseKey = liabilityToExpenseMap[liabilityType];
    const newExpenses = { ...state.ratRace.expenses };
    
    if (expenseKey) {
      if (liabilityType === 'bankLoan') {
        newExpenses.bankLoanInterest = Math.max(0, (newExpenses.bankLoanInterest || 0) - (payAmount * 0.1));
      } else {
        newExpenses[expenseKey] = 0;
      }
    }
    
    const newCash = state.cashInHand - payAmount;
    commitAction({
      ...state,
      cashInHand: newCash,
      ratRace: {
        ...state.ratRace,
        liabilities: { ...state.ratRace.liabilities, [liabilityType]: currentDebt - payAmount },
        expenses: newExpenses,
      },
    }, `Pago deuda: ${liabilityType} -$${payAmount.toLocaleString()}`, -payAmount);
  };

  const buyAsset = (downPayment: number, liability: number, cashflow: number, type: 'realEstate' | 'business' | 'dividends') => {
    if (!state || state.currentTrack !== 'RAT_RACE' || state.cashInHand < downPayment) return;
    const liabilityKey = type === 'realEstate' ? 'realEstateDebt' : type === 'business' ? 'businessDebt' : null;
    const newCash = state.cashInHand - downPayment;
    
    commitAction({
      ...state,
      cashInHand: newCash,
      ratRace: {
        ...state.ratRace,
        income: { ...state.ratRace.income, [type]: (state.ratRace.income[type] || 0) + cashflow },
        liabilities: liabilityKey
          ? { ...state.ratRace.liabilities, [liabilityKey]: (state.ratRace.liabilities[liabilityKey] || 0) + liability }
          : state.ratRace.liabilities,
      }
    }, `Compra ${type} -$${downPayment.toLocaleString()} flujo ${cashflow >= 0 ? '+' : ''}$${cashflow.toLocaleString()}/mes`, -downPayment);
  };

  const sellAsset = (cashReceived: number, liabilityCleared: number, cashflowLost: number, type: 'realEstate' | 'business' | 'dividends') => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const liabilityKey = type === 'realEstate' ? 'realEstateDebt' : type === 'business' ? 'businessDebt' : null;
    const newCash = state.cashInHand + cashReceived;
    
    commitAction({
      ...state,
      cashInHand: newCash,
      ratRace: {
        ...state.ratRace,
        income: { ...state.ratRace.income, [type]: Math.max(0, (state.ratRace.income[type] || 0) - cashflowLost) },
        liabilities: liabilityKey
          ? { ...state.ratRace.liabilities, [liabilityKey]: Math.max(0, (state.ratRace.liabilities[liabilityKey] || 0) - liabilityCleared) }
          : state.ratRace.liabilities,
      }
    }, `Venta ${type} +$${cashReceived.toLocaleString()}`, cashReceived);
  };

  const buyStock = (symbol: string, shares: number, costPerShare: number, monthlyDividend: number) => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const totalCost = shares * costPerShare;
    if (state.cashInHand < totalCost) { alert('No tienes suficiente efectivo.'); return; }
    
    const newPosition: StockPosition = { symbol: symbol.toUpperCase(), shares, costPerShare, monthlyDividend };
    const newCash = state.cashInHand - totalCost;
    
    commitAction({
      ...state,
      cashInHand: newCash,
      ratRace: {
        ...state.ratRace,
        income: { ...state.ratRace.income, dividends: (state.ratRace.income.dividends || 0) + monthlyDividend },
        stocks: [...(state.ratRace.stocks || []), newPosition],
      },
    }, `Compra ${shares} acc ${symbol.toUpperCase()} @$${costPerShare.toLocaleString()} -$${totalCost.toLocaleString()}`, -totalCost);
  };

  const sellStock = (stockIndex: number, sellPricePerShare: number) => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const stocks = state.ratRace.stocks || [];
    const position = stocks[stockIndex];
    if (!position) return;
    
    const cashReceived = position.shares * sellPricePerShare;
    const newStocks = stocks.filter((_, i) => i !== stockIndex);
    const newDividends = Math.max(0, (state.ratRace.income.dividends || 0) - position.monthlyDividend);
    const newCash = state.cashInHand + cashReceived;
    
    commitAction({
      ...state,
      cashInHand: newCash,
      ratRace: {
        ...state.ratRace,
        income: { ...state.ratRace.income, dividends: newDividends },
        stocks: newStocks,
      },
    }, `Venta ${position.shares} acc ${position.symbol} @$${sellPricePerShare.toLocaleString()} +$${cashReceived.toLocaleString()}`, cashReceived);
  };

  const updateStockShares = (stockIndex: number, newShares: number) => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const stocks = [...(state.ratRace.stocks || [])];
    if (!stocks[stockIndex]) return;
    const sym = stocks[stockIndex].symbol;
    
    if (newShares <= 0) {
      const removed = stocks[stockIndex];
      const newDividends = Math.max(0, (state.ratRace.income.dividends || 0) - removed.monthlyDividend);
      
      commitAction({
        ...state,
        ratRace: {
          ...state.ratRace,
          income: { ...state.ratRace.income, dividends: newDividends },
          stocks: stocks.filter((_, i) => i !== stockIndex),
        },
      }, `Posición ${sym} eliminada (0 acciones)`, 0);
      return;
    }
    
    stocks[stockIndex] = { ...stocks[stockIndex], shares: newShares };
    commitAction({
      ...state,
      ratRace: { ...state.ratRace, stocks },
    }, `Acciones ${sym} ajustadas a ${newShares.toLocaleString()}`, 0);
  };

  const triggerDownsized = () => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const newCash = state.cashInHand - totalExpenses;
    commitAction(
      { ...state, cashInHand: newCash }, 
      `Despido — pago gastos totales -$${totalExpenses.toLocaleString()}`, 
      -totalExpenses
    );
  };

  const payCharity = () => {
    if (!state) return;
    const charityAmount = Math.floor(totalIncome * 0.1);
    if (state.cashInHand < charityAmount) { alert(`No tienes suficiente efectivo. Necesitas $${charityAmount.toLocaleString()}`); return; }
    const newCash = state.cashInHand - charityAmount;
    commitAction({ ...state, cashInHand: newCash }, `Caridad 10% del ingreso -$${charityAmount.toLocaleString()}`, -charityAmount);
  };

  const adjustState = (patch: AdjustPatch) => {
    if (!state || state.currentTrack !== 'RAT_RACE') return;
    const diff = patch.cashInHand - state.cashInHand;
    commitAction({
      ...state,
      cashInHand: patch.cashInHand,
      ratRace: {
        ...state.ratRace,
        income: {
          ...state.ratRace.income,
          salary: patch.salary,
          interest: patch.interest,
          dividends: patch.dividends,
          realEstate: patch.realEstate,
          business: patch.business,
        },
        expenses: {
          ...state.ratRace.expenses,
          taxes: patch.taxes,
          homeMortgage: patch.homeMortgage,
          schoolLoan: patch.schoolLoan,
          carLoan: patch.carLoan,
          creditCard: patch.creditCard,
          retailPayment: patch.retailPayment,
          otherExpenses: patch.otherExpenses,
          bankLoanInterest: patch.bankLoanInterest,
        },
      },
    }, `Cuadre manual — efectivo ajustado ${diff >= 0 ? '+' : ''}$${diff.toLocaleString()}`, diff);
  };

  const switchToFastTrack = () => {
    if (!isFinancialFreedom || !state) return;
    const cashflowDayIncome = passiveIncome * 100;
    
    // Aquí no mandamos movimiento a commitAction, solo cambiamos de vía
    commitAction({
      ...state,
      currentTrack: 'FAST_TRACK',
      fastTrack: {
        ...state.fastTrack,
        cashflowDayIncome,
        targetIncome: cashflowDayIncome + 50000,
        dreamPurchased: false,
      }
    });
  };

  // ─── FAST TRACK ACTIONS ──────────────────────────────────────────

  const collectCashflowDay = () => {
    if (!state || state.currentTrack !== 'FAST_TRACK') return;
    const newCash = state.cashInHand + state.fastTrack.cashflowDayIncome;
    commitAction({ ...state, cashInHand: newCash }, `Día de pago Fast Track +$${state.fastTrack.cashflowDayIncome.toLocaleString()}`, state.fastTrack.cashflowDayIncome);
  };

  const buyFastTrackBusiness = (name: string, cost: number, monthlyCashflow: number) => {
    if (!state || state.currentTrack !== 'FAST_TRACK') return;
    if (state.cashInHand < cost) { alert('No tienes suficiente efectivo para este negocio.'); return; }
    
    const newCash = state.cashInHand - cost;
    commitAction({
      ...state,
      cashInHand: newCash,
      fastTrack: {
        ...state.fastTrack,
        cashflowDayIncome: state.fastTrack.cashflowDayIncome + monthlyCashflow,
        purchasedBusinesses: [...state.fastTrack.purchasedBusinesses, name],
      }
    }, `Negocio Fast Track: ${name} -$${cost.toLocaleString()}`, -cost);
  };

  const buyDream = (cost: number) => {
    if (!state || state.currentTrack !== 'FAST_TRACK') return;
    if (state.cashInHand < cost) { alert('No tienes suficiente efectivo para comprar tu Sueño.'); return; }
    
    const newCash = state.cashInHand - cost;
    commitAction({ 
      ...state, 
      cashInHand: newCash, 
      fastTrack: { ...state.fastTrack, dreamPurchased: true } 
    }, `Compra Sueño -$${cost.toLocaleString()}`, -cost);
  };

  const triggerFastTrackEvent = (event: 'taxAudit' | 'lawsuit' | 'divorce') => {
    if (!state || state.currentTrack !== 'FAST_TRACK') return;
    if (event === 'divorce') {
      commitAction({ ...state, cashInHand: 0 }, 'Evento: Divorcio — efectivo a $0', -state.cashInHand);
      return;
    }
    const newCash = Math.floor(state.cashInHand / 2);
    commitAction({ ...state, cashInHand: newCash }, `Evento: ${event} — efectivo reducido 50%`, -(state.cashInHand - newCash));
  };

  // ─── UTILS ───────────────────────────────────────────────────────

  // El undo también es limpiado para que actualice paralelamente sin anidar
  const undo = () => {
    if (undoStack.length === 0) return;
    
    const prevState = undoStack[undoStack.length - 1];
    
    setState(prevState);
    setUndoStack(stack => stack.slice(0, -1));
    setMovements(m => [{ 
      id: mkId(), 
      timestamp: Date.now(), 
      description: '↩ Acción deshecha', 
      amount: 0, 
      cashAfter: prevState.cashInHand 
    }, ...m].slice(0, 100));
  };

  const canUndo = undoStack.length > 0;

  const resetGame = () => {
    setState(null);
    setUndoStack([]);
    setMovements([]);
  };

  if (!isLoaded) return null;

  return (
    <GameContext.Provider value={{
      state, totalIncome, totalExpenses, monthlyCashflow,
      isFinancialFreedom, isWinner, movements,
      startGame, updateCash, addChild, removeChild,
      takeBankLoan, payDebt, buyAsset, sellAsset,
      triggerDownsized, switchToFastTrack,
      buyStock, sellStock, updateStockShares,
      collectCashflowDay, buyFastTrackBusiness, buyDream, triggerFastTrackEvent,
      resetGame, undo, canUndo,
      payCharity, adjustState,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) throw new Error('useGame error');
  return context;
};