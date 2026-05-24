'use client';

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';

export default function DealsPanel() {
  const { state, buyAsset, sellAsset, triggerDownsized, totalExpenses, buyStock, sellStock, updateStockShares } = useGame();
  
  const [buyType, setBuyType] = useState<'realEstate' | 'business' | 'stocks'>('realEstate');
  const [buyDownPayment, setBuyDownPayment] = useState('');
  const [buyLiability, setBuyLiability] = useState('');
  const [buyCashflow, setBuyCashflow] = useState('');
  const [buySymbol, setBuySymbol] = useState('');
  const [buyShares, setBuyShares] = useState('');
  const [buyPricePerShare, setBuyPricePerShare] = useState('');
  const [buyDividend, setBuyDividend] = useState('');

  const [sellType, setSellType] = useState<'realEstate' | 'business'>('realEstate');
  const [sellCashReceived, setSellCashReceived] = useState('');
  const [sellLiabilityCleared, setSellLiabilityCleared] = useState('');
  const [sellCashflowLost, setSellCashflowLost] = useState('');

  const [selectedStockIndex, setSelectedStockIndex] = useState<number>(0);
  const [sellPricePerShare, setSellPricePerShare] = useState('');
  const [editShares, setEditShares] = useState('');

  if (!state || state.currentTrack !== 'RAT_RACE') return null;

  const stocks = state.ratRace.stocks || [];

  const handleBuy = (e: React.FormEvent) => {
    e.preventDefault();
    if (buyType === 'stocks') {
      buyStock(buySymbol, Number(buyShares), Number(buyPricePerShare), Number(buyDividend));
      setBuySymbol(''); setBuyShares(''); setBuyPricePerShare(''); setBuyDividend('');
    } else {
      if (state.cashInHand < Number(buyDownPayment)) {
        alert("No tienes suficiente efectivo para el Adelanto (Down Payment).");
        return;
      }
      buyAsset(Number(buyDownPayment), Number(buyLiability), Number(buyCashflow), buyType);
      setBuyDownPayment(''); setBuyLiability(''); setBuyCashflow('');
    }
  };

  const handleSell = (e: React.FormEvent) => {
    e.preventDefault();
    sellAsset(Number(sellCashReceived), Number(sellLiabilityCleared), Number(sellCashflowLost), sellType);
    setSellCashReceived(''); setSellLiabilityCleared(''); setSellCashflowLost('');
  };

  const handleSellStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (stocks.length === 0) return;
    sellStock(selectedStockIndex, Number(sellPricePerShare));
    setSellPricePerShare('');
    setSelectedStockIndex(0);
  };

  const handleUpdateShares = (e: React.FormEvent) => {
    e.preventDefault();
    if (stocks.length === 0) return;
    updateStockShares(selectedStockIndex, Number(editShares));
    setEditShares('');
  };

  const handleDownsized = () => {
    if (window.confirm(`¿Seguro que caíste en Despido? Esto restará ${totalExpenses.toLocaleString()} de tu efectivo y pierdes 2 turnos.`)) {
      triggerDownsized();
    }
  };

  return (
    <div className="space-y-6 mt-6">

      {/* Fila 1: Comprar / Vender / Peligros */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Comprar Activo */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Comprar Inversión (Trato)</h2>
          <form onSubmit={handleBuy} className="space-y-3">
            <select
              value={buyType}
              onChange={(e: any) => { setBuyType(e.target.value); setBuyDownPayment(''); setBuyLiability(''); setBuyCashflow(''); setBuySymbol(''); setBuyShares(''); setBuyPricePerShare(''); setBuyDividend(''); }}
              className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
            >
              <option value="realEstate">Bienes Raíces</option>
              <option value="business">Negocio</option>
              <option value="stocks">Acciones</option>
            </select>

            {buyType === 'stocks' ? (
              <>
                <input type="text" required placeholder="Símbolo (ej: MYT)" value={buySymbol}
                  onChange={(e) => setBuySymbol(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <div className="flex gap-2">
                  <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Nº Acciones" value={buyShares}
                    onChange={(e) => setBuyShares(e.target.value)}
                    className="w-1/2 p-2 border rounded text-sm text-slate-700" />
                  <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Costo/Acción ($)" value={buyPricePerShare}
                    onChange={(e) => setBuyPricePerShare(e.target.value)}
                    className="w-1/2 p-2 border rounded text-sm text-slate-700" />
                </div>
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Dividendo mensual total ($)" value={buyDividend}
                  onChange={(e) => setBuyDividend(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                {buyShares && buyPricePerShare && (
                  <p className="text-xs text-slate-500 text-right">
                    Total: <span className="font-semibold text-slate-700">${(Number(buyShares) * Number(buyPricePerShare)).toLocaleString()}</span>
                  </p>
                )}
              </>
            ) : (
              <>
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Costo / Pago Inicial ($)" value={buyDownPayment}
                  onChange={(e) => setBuyDownPayment(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Hipoteca / Deuda a asumir ($)" value={buyLiability}
                  onChange={(e) => setBuyLiability(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Flujo de Efectivo Mensual (+ $)" value={buyCashflow}
                  onChange={(e) => setBuyCashflow(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
              </>
            )}

            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700">
              Registrar Compra
            </button>
          </form>
        </div>

        {/* Vender Inmueble / Negocio */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Vender Inversión (Mercado)</h2>
          <form onSubmit={handleSell} className="space-y-3">
            <select value={sellType}
              onChange={(e: any) => { setSellType(e.target.value); setSellCashReceived(''); setSellLiabilityCleared(''); setSellCashflowLost(''); }}
              className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
            >
              <option value="realEstate">Bienes Raíces</option>
              <option value="business">Negocio</option>
            </select>
            <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Efectivo Recibido en Venta ($)" value={sellCashReceived}
              onChange={(e) => setSellCashReceived(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Hipoteca Liquidada ($)" value={sellLiabilityCleared}
              onChange={(e) => setSellLiabilityCleared(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Flujo de Efectivo Perdido (- $)" value={sellCashflowLost}
              onChange={(e) => setSellCashflowLost(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <button type="submit" className="w-full bg-orange-500 text-white py-2 rounded font-medium hover:bg-orange-600">
              Registrar Venta
            </button>
          </form>
        </div>

        {/* Peligros */}
        <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-200 flex flex-col justify-center items-center text-center">
          <h2 className="text-lg font-bold text-red-800 mb-2">Peligros del Tablero</h2>
          <p className="text-sm text-red-600 mb-6">Si caes en la casilla de Despido (Downsized), debes pagar tus gastos totales y perder 2 turnos.</p>
          <button onClick={handleDownsized} className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition-colors shadow">
            ¡Caí en Despido!
          </button>
        </div>
      </div>

      {/* Fila 2: Cartera de Acciones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Lista de posiciones */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">Cartera de Acciones</h2>
          {stocks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin posiciones aún.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {stocks.map((s, i) => (
                <div key={i}
                  onClick={() => setSelectedStockIndex(i)}
                  className={`cursor-pointer p-3 rounded-lg border text-sm transition-colors ${selectedStockIndex === i ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                >
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>{s.symbol}</span>
                    <span>${s.costPerShare.toLocaleString()}/acc</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-xs mt-1">
                    <span>{s.shares.toLocaleString()} acciones</span>
                    <span>Div: ${s.monthlyDividend.toLocaleString()}/mes</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Total invertido: ${(s.shares * s.costPerShare).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vender acciones */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">Vender Acciones</h2>
          {stocks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin acciones para vender.</p>
          ) : (
            <form onSubmit={handleSellStock} className="space-y-3">
              <select value={selectedStockIndex}
                onChange={(e) => setSelectedStockIndex(Number(e.target.value))}
                className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
              >
                {stocks.map((s, i) => (
                  <option key={i} value={i}>
                    {s.symbol} — {s.shares.toLocaleString()} acc @ ${s.costPerShare.toLocaleString()}
                  </option>
                ))}
              </select>
              <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Precio de Venta por Acción ($)" value={sellPricePerShare}
                onChange={(e) => setSellPricePerShare(e.target.value)}
                className="w-full p-2 border rounded text-sm text-slate-700" />
              {sellPricePerShare && stocks[selectedStockIndex] && (
                <p className="text-xs text-slate-500 text-right">
                  Total a cobrar: <span className="font-semibold text-slate-700">
                    ${(stocks[selectedStockIndex].shares * Number(sellPricePerShare)).toLocaleString()}
                  </span>
                </p>
              )}
              <button type="submit" className="w-full bg-orange-500 text-white py-2 rounded font-medium hover:bg-orange-600">
                Vender Posición Completa
              </button>
            </form>
          )}
        </div>

        {/* Modificar cantidad de acciones */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">Modificar Acciones (Carta)</h2>
          {stocks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin acciones para modificar.</p>
          ) : (
            <form onSubmit={handleUpdateShares} className="space-y-3">
              <select value={selectedStockIndex}
                onChange={(e) => setSelectedStockIndex(Number(e.target.value))}
                className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
              >
                {stocks.map((s, i) => (
                  <option key={i} value={i}>
                    {s.symbol} — {s.shares.toLocaleString()} acciones
                  </option>
                ))}
              </select>
              {stocks[selectedStockIndex] && (
                <p className="text-xs text-slate-500">
                  Cantidad actual: <span className="font-semibold">{stocks[selectedStockIndex].shares.toLocaleString()}</span>
                </p>
              )}
              <input type="number" inputMode="numeric" pattern="[0-9]*" required min="0" placeholder="Nueva cantidad de acciones" value={editShares}
                onChange={(e) => setEditShares(e.target.value)}
                className="w-full p-2 border rounded text-sm text-slate-700" />
              <p className="text-xs text-slate-400">* Si ingresas 0, se elimina la posición.</p>
              <button type="submit" className="w-full bg-slate-700 text-white py-2 rounded font-medium hover:bg-slate-800">
                Actualizar Cantidad
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}