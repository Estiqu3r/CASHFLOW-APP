'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GameState, Profession, Liabilities, Expenses, StockPosition } from '../lib/types';

interface GameContextType {
  state: GameState | null;
  totalIncome: number;
  totalExpenses: number;
  monthlyCashflow: number;
  isFinancialFreedom: boolean;
  isWinner: boolean;
  startGame: (profession: Profession) => void;
  updateCash: (amount: number) => void;
  addChild: () => void;
  removeChild: () => void;
  takeBankLoan: (amount: number) => void;
  payDebt: (liabilityType: keyof Liabilities, amount: number) => void;
  buyAsset: (downPayment: number, liability: number, cashflow: number, type: 'realEstate' | 'business' | 'dividends') => void;
  sellAsset: (cashReceived: number, liabilityCleared: number, cashflowLost: number, type: 'realEstate' | 'business' | 'dividends') => void;
  triggerDownsized: () => void;
  switchToFastTrack: () => void;
  // Stocks
  buyStock: (symbol: string, shares: number, costPerShare: number, monthlyDividend: number) => void;
  sellStock: (stockIndex: number, sellPricePerShare: number) => void;
  updateStockShares: (stockIndex: number, newShares: number) => void;
  // Fast Track
  collectCashflowDay: () => void;
  buyFastTrackBusiness: (name: string, cost: number, monthlyCashflow: number) => void;
  buyDream: (cost: number) => void;
  triggerFastTrackEvent: (event: 'taxAudit' | 'lawsuit' | 'divorce') => void;
  resetGame: () => void;
  undo: () => void;
  canUndo: boolean;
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

// Sanitiza un objeto reemplazando NaN/null/undefined por 0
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
    // Garantizar bankLoan siempre presente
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

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<GameState | null>(null);
  const [undoStack, setUndoStack] = useState<GameState[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedState = localStorage.getItem('cashflowGameState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setState(sanitizeState(parsed));
      } catch {
        localStorage.removeItem('cashflowGameState');
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      if (state) localStorage.setItem('cashflowGameState', JSON.stringify(state));
      else localStorage.removeItem('cashflowGameState');
    }
  }, [state, isLoaded]);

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

  // ─── RAT RACE ACTIONS ────────────────────────────────────────────

  // Wrapper que guarda el estado anterior en el undoStack (máx 10)
  const setStateWithUndo = (updater: (prev: GameState | null) => GameState | null) => {
    setState(prev => {
      const next = updater(prev);
      if (next !== prev && prev !== null) {
        setUndoStack(stack => [...stack.slice(-9), prev]);
      }
      return next;
    });
  };

  const startGame = (profession: Profession) => {
    const initialExpensesSum = Object.values(profession.initialExpenses).reduce((a, b) => a + (Number(b) || 0), 0);
    const initialCashflow = profession.startingSalary - initialExpensesSum;
    const startingCash = (Number(profession.startingSavings) || 0) + initialCashflow;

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

  const updateCash = (amount: number) =>
    setStateWithUndo(prev => prev ? { ...prev, cashInHand: prev.cashInHand + amount } : prev);

  const addChild = () => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE' || prev.ratRace.childrenCount >= 3 || !prev.profession) return prev;
      const newCount = prev.ratRace.childrenCount + 1;
      return {
        ...prev,
        ratRace: { ...prev.ratRace, childrenCount: newCount, expenses: { ...prev.ratRace.expenses, childExpenses: newCount * prev.profession.perChildExpense } },
      };
    });
  };

  const removeChild = () => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE' || prev.ratRace.childrenCount <= 0 || !prev.profession) return prev;
      const newCount = prev.ratRace.childrenCount - 1;
      return {
        ...prev,
        ratRace: { ...prev.ratRace, childrenCount: newCount, expenses: { ...prev.ratRace.expenses, childExpenses: newCount * prev.profession.perChildExpense } },
      };
    });
  };

  const takeBankLoan = (amount: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      const safeAmount = Math.floor(amount / 1000) * 1000; // múltiplos de $1,000
      if (safeAmount <= 0) return prev;
      return {
        ...prev,
        cashInHand: prev.cashInHand + safeAmount,
        ratRace: {
          ...prev.ratRace,
          liabilities: { ...prev.ratRace.liabilities, bankLoan: (prev.ratRace.liabilities.bankLoan || 0) + safeAmount },
          expenses: { ...prev.ratRace.expenses, bankLoanInterest: (prev.ratRace.expenses.bankLoanInterest || 0) + (safeAmount * 0.1) },
        },
      };
    });
  };

  const payDebt = (liabilityType: keyof Liabilities, amount: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      const currentDebt = Number(prev.ratRace.liabilities[liabilityType]) || 0;

      // Validaciones
      if (amount <= 0 || currentDebt <= 0) return prev;
      if (prev.cashInHand < amount) return prev;

      // Para bank loan: debe ser en múltiplos de $1,000
      let payAmount = amount;
      if (liabilityType === 'bankLoan') {
        payAmount = Math.min(Math.floor(amount / 1000) * 1000, currentDebt);
        if (payAmount <= 0) return prev;
      } else {
        // Las demás deudas se pagan en su totalidad
        payAmount = currentDebt;
      }

      if (prev.cashInHand < payAmount) return prev;

      const expenseKey = liabilityToExpenseMap[liabilityType];
      let newExpenses = { ...prev.ratRace.expenses };

      if (expenseKey) {
        if (liabilityType === 'bankLoan') {
          newExpenses.bankLoanInterest = Math.max(0, (newExpenses.bankLoanInterest || 0) - (payAmount * 0.1));
        } else {
          // Pago total: gasto queda en 0
          newExpenses[expenseKey] = 0;
        }
      }

      return {
        ...prev,
        cashInHand: prev.cashInHand - payAmount,
        ratRace: {
          ...prev.ratRace,
          liabilities: { ...prev.ratRace.liabilities, [liabilityType]: currentDebt - payAmount },
          expenses: newExpenses,
        },
      };
    });
  };

  const buyAsset = (downPayment: number, liability: number, cashflow: number, type: 'realEstate' | 'business' | 'dividends') => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE' || prev.cashInHand < downPayment) return prev;
      const liabilityKey = type === 'realEstate' ? 'realEstateDebt' : type === 'business' ? 'businessDebt' : null;
      return {
        ...prev,
        cashInHand: prev.cashInHand - downPayment,
        ratRace: {
          ...prev.ratRace,
          income: { ...prev.ratRace.income, [type]: (prev.ratRace.income[type] || 0) + cashflow },
          liabilities: liabilityKey
            ? { ...prev.ratRace.liabilities, [liabilityKey]: (prev.ratRace.liabilities[liabilityKey] || 0) + liability }
            : prev.ratRace.liabilities,
        }
      };
    });
  };

  const sellAsset = (cashReceived: number, liabilityCleared: number, cashflowLost: number, type: 'realEstate' | 'business' | 'dividends') => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      const liabilityKey = type === 'realEstate' ? 'realEstateDebt' : type === 'business' ? 'businessDebt' : null;
      return {
        ...prev,
        cashInHand: prev.cashInHand + cashReceived,
        ratRace: {
          ...prev.ratRace,
          income: { ...prev.ratRace.income, [type]: Math.max(0, (prev.ratRace.income[type] || 0) - cashflowLost) },
          liabilities: liabilityKey
            ? { ...prev.ratRace.liabilities, [liabilityKey]: Math.max(0, (prev.ratRace.liabilities[liabilityKey] || 0) - liabilityCleared) }
            : prev.ratRace.liabilities,
        }
      };
    });
  };

  const buyStock = (symbol: string, shares: number, costPerShare: number, monthlyDividend: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      const totalCost = shares * costPerShare;
      if (prev.cashInHand < totalCost) { alert('No tienes suficiente efectivo.'); return prev; }
      const newPosition: StockPosition = { symbol: symbol.toUpperCase(), shares, costPerShare, monthlyDividend };
      return {
        ...prev,
        cashInHand: prev.cashInHand - totalCost,
        ratRace: {
          ...prev.ratRace,
          income: { ...prev.ratRace.income, dividends: (prev.ratRace.income.dividends || 0) + monthlyDividend },
          stocks: [...(prev.ratRace.stocks || []), newPosition],
        },
      };
    });
  };

  const sellStock = (stockIndex: number, sellPricePerShare: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      const stocks = prev.ratRace.stocks || [];
      const position = stocks[stockIndex];
      if (!position) return prev;
      const cashReceived = position.shares * sellPricePerShare;
      const newStocks = stocks.filter((_, i) => i !== stockIndex);
      const newDividends = Math.max(0, (prev.ratRace.income.dividends || 0) - position.monthlyDividend);
      return {
        ...prev,
        cashInHand: prev.cashInHand + cashReceived,
        ratRace: {
          ...prev.ratRace,
          income: { ...prev.ratRace.income, dividends: newDividends },
          stocks: newStocks,
        },
      };
    });
  };

  const updateStockShares = (stockIndex: number, newShares: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      const stocks = [...(prev.ratRace.stocks || [])];
      if (!stocks[stockIndex]) return prev;
      if (newShares <= 0) {
        // Si quedan 0 shares, eliminar la posición y quitar dividendo
        const removed = stocks[stockIndex];
        const newDividends = Math.max(0, (prev.ratRace.income.dividends || 0) - removed.monthlyDividend);
        return {
          ...prev,
          ratRace: {
            ...prev.ratRace,
            income: { ...prev.ratRace.income, dividends: newDividends },
            stocks: stocks.filter((_, i) => i !== stockIndex),
          },
        };
      }
      stocks[stockIndex] = { ...stocks[stockIndex], shares: newShares };
      return { ...prev, ratRace: { ...prev.ratRace, stocks } };
    });
  };

  const triggerDownsized = () => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'RAT_RACE') return prev;
      return { ...prev, cashInHand: prev.cashInHand - totalExpenses };
    });
  };

  const switchToFastTrack = () => {
    if (!isFinancialFreedom) return;
    const cashflowDayIncome = passiveIncome * 100;
    setStateWithUndo(prev => prev ? {
      ...prev,
      currentTrack: 'FAST_TRACK',
      fastTrack: {
        ...prev.fastTrack,
        cashflowDayIncome,
        targetIncome: cashflowDayIncome + 50000,
        dreamPurchased: false,
      }
    } : prev);
  };

  // ─── FAST TRACK ACTIONS ──────────────────────────────────────────

  const collectCashflowDay = () => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'FAST_TRACK') return prev;
      return { ...prev, cashInHand: prev.cashInHand + prev.fastTrack.cashflowDayIncome };
    });
  };

  const buyFastTrackBusiness = (name: string, cost: number, monthlyCashflow: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'FAST_TRACK') return prev;
      if (prev.cashInHand < cost) {
        alert('No tienes suficiente efectivo para este negocio.');
        return prev;
      }
      return {
        ...prev,
        cashInHand: prev.cashInHand - cost,
        fastTrack: {
          ...prev.fastTrack,
          cashflowDayIncome: prev.fastTrack.cashflowDayIncome + monthlyCashflow,
          purchasedBusinesses: [...prev.fastTrack.purchasedBusinesses, name],
        }
      };
    });
  };

  const buyDream = (cost: number) => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'FAST_TRACK') return prev;
      if (prev.cashInHand < cost) {
        alert('No tienes suficiente efectivo para comprar tu Sueño.');
        return prev;
      }
      return {
        ...prev,
        cashInHand: prev.cashInHand - cost,
        fastTrack: { ...prev.fastTrack, dreamPurchased: true }
      };
    });
  };

  const triggerFastTrackEvent = (event: 'taxAudit' | 'lawsuit' | 'divorce') => {
    setStateWithUndo(prev => {
      if (!prev || prev.currentTrack !== 'FAST_TRACK') return prev;
      if (event === 'divorce') return { ...prev, cashInHand: 0 };
      if (event === 'taxAudit' || event === 'lawsuit') return { ...prev, cashInHand: Math.floor(prev.cashInHand / 2) };
      return prev;
    });
  };

  const undo = () => {
    setUndoStack(stack => {
      if (stack.length === 0) return stack;
      const prev = stack[stack.length - 1];
      setState(prev);
      return stack.slice(0, -1);
    });
  };

  const canUndo = undoStack.length > 0;

  const resetGame = () => { setState(null); setUndoStack([]); };

  if (!isLoaded) return null;

  return (
    <GameContext.Provider value={{
      state, totalIncome, totalExpenses, monthlyCashflow,
      isFinancialFreedom, isWinner,
      startGame, updateCash, addChild, removeChild,
      takeBankLoan, payDebt, buyAsset, sellAsset,
      triggerDownsized, switchToFastTrack,
      buyStock, sellStock, updateStockShares,
      collectCashflowDay, buyFastTrackBusiness, buyDream, triggerFastTrackEvent,
      resetGame, undo, canUndo,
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