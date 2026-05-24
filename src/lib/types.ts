export type Track = 'RAT_RACE' | 'FAST_TRACK';

export interface Profession {
  id: string;
  name: string;
  startingSalary: number;
  startingSavings: number;
  perChildExpense: number;
  initialExpenses: Expenses;
  initialLiabilities: Liabilities;
}

export interface Income {
  salary: number;
  interest: number;
  dividends: number;
  realEstate: number;
  business: number;
}

export interface Expenses {
  taxes: number;
  homeMortgage: number;
  schoolLoan: number;
  carLoan: number;
  creditCard: number;
  retailPayment: number;
  otherExpenses: number;
  childExpenses: number;
  bankLoanInterest: number;
  
}

export interface Liabilities {
  homeMortgage: number;
  schoolLoan: number;
  carLoan: number;
  creditCard: number;
  retailDebt: number;
  bankLoan: number;
  realEstateDebt: number; // NUEVO
  businessDebt: number;   // NUEVO
}

export interface GameState {
  currentTrack: Track;
  profession: Profession | null;
  cashInHand: number;
  ratRace: {
    childrenCount: number;
    income: Income;
    expenses: Expenses;
    liabilities: Liabilities;
    stocks: StockPosition[];
  };
  fastTrack: {
    cashflowDayIncome: number;
    targetIncome: number;
    selectedDream: string;
    purchasedBusinesses: string[];
    dreamPurchased: boolean;
  };
}

export interface StockPosition {
  symbol: string;
  shares: number;
  costPerShare: number;
  monthlyDividend: number; // total mensual
}