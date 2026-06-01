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

  const [clicked, setClicked] = useState<string | null>(null);

  if (!state || state.currentTrack !== 'RAT_RACE') return null;

  const stocks = state.ratRace.stocks || [];

  const flash = (key: string) => {
    setClicked(key);
    setTimeout(() => setClicked(null), 200);
  };

  const btnClass = (key: string, base: string) =>
    `${base} transition-all duration-150 ${clicked === key ? 'scale-95 brightness-90' : ''}`;

  const handleBuy = (e: React.FormEvent) => {
    e.preventDefault();
    if (buyType === 'stocks') {
      flash('buystock');
      buyStock(buySymbol, Number(buyShares), Number(buyPricePerShare), Number(buyDividend));
      setBuySymbol(''); setBuyShares(''); setBuyPricePerShare(''); setBuyDividend('');
    } else {
      if (state.cashInHand < Number(buyDownPayment)) {
        alert("No tienes suficiente efectivo para el Adelanto (Down Payment).");
        return;
      }
      flash('buyasset');
      // buyCashflow puede ser negativo (flujo negativo)
      buyAsset(Number(buyDownPayment), Number(buyLiability), Number(buyCashflow), buyType);
      setBuyDownPayment(''); setBuyLiability(''); setBuyCashflow('');
    }
  };

  const handleSell = (e: React.FormEvent) => {
    e.preventDefault();
    flash('sellasset');
    sellAsset(Number(sellCashReceived), Number(sellLiabilityCleared), Number(sellCashflowLost), sellType);
    setSellCashReceived(''); setSellLiabilityCleared(''); setSellCashflowLost('');
  };

  const handleSellStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (stocks.length === 0) return;
    flash('sellstock');
    sellStock(selectedStockIndex, Number(sellPricePerShare));
    setSellPricePerShare('');
    setSelectedStockIndex(0);
  };

  const handleUpdateShares = (e: React.FormEvent) => {
    e.preventDefault();
    if (stocks.length === 0) return;
    flash('updateshares');
    updateStockShares(selectedStockIndex, Number(editShares));
    setEditShares('');
  };

  const handleDownsized = () => {
    if (window.confirm(`¿Seguro que caíste en Despido? Esto restará $${totalExpenses.toLocaleString()} de tu efectivo.`)) {
      flash('downsized');
      triggerDownsized();
    }
  };

  return (
    <div className="space-y-6 mt-6">

      {/* Fila 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Comprar */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Comprar Inversión</h2>
          <form onSubmit={handleBuy} className="space-y-3">
            <select
              value={buyType}
              onChange={(e: any) => { setBuyType(e.target.value); setBuyDownPayment(''); setBuyLiability(''); setBuyCashflow(''); setBuySymbol(''); setBuyShares(''); setBuyPricePerShare(''); setBuyDividend(''); }}
              className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
            >
              <option value="realEstate">Bienes Raíces</option>
              <option value="business">Negocio</option>
              <option value="stocks">Acciones / Monedas</option>
            </select>

            {buyType === 'stocks' ? (
              <>
                <input type="text" required placeholder="Símbolo (ej: MYT4U, CD, ORO)" value={buySymbol}
                  onChange={(e) => setBuySymbol(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <div className="flex gap-2">
                  <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Nº Unidades" value={buyShares}
                    onChange={(e) => setBuyShares(e.target.value)}
                    className="w-1/2 p-2 border rounded text-sm text-slate-700" />
                  <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Costo/Unidad ($)" value={buyPricePerShare}
                    onChange={(e) => setBuyPricePerShare(e.target.value)}
                    className="w-1/2 p-2 border rounded text-sm text-slate-700" />
                </div>
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Dividendo mensual total ($, 0 si no tiene)" value={buyDividend}
                  onChange={(e) => setBuyDividend(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                {buyShares && buyPricePerShare && (
                  <p className="text-xs text-slate-500 text-right">
                    Total: <span className="font-semibold">${(Number(buyShares) * Number(buyPricePerShare)).toLocaleString()}</span>
                  </p>
                )}
              </>
            ) : (
              <>
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Costo / Pago Inicial ($)" value={buyDownPayment}
                  onChange={(e) => setBuyDownPayment(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Hipoteca / Deuda ($)" value={buyLiability}
                  onChange={(e) => setBuyLiability(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <input type="number" required placeholder="Flujo Mensual (puede ser negativo)" value={buyCashflow}
                  onChange={(e) => setBuyCashflow(e.target.value)}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <p className="text-xs text-slate-400">* Ingresa valor negativo si el flujo es negativo (ej: -100)</p>
              </>
            )}

            <button type="submit" className={btnClass('buyasset', 'w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700')}>
              Registrar Compra
            </button>
          </form>
        </div>

        {/* Vender Inmueble / Negocio */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Vender Inversión</h2>
          <form onSubmit={handleSell} className="space-y-3">
            <select value={sellType}
              onChange={(e: any) => { setSellType(e.target.value); setSellCashReceived(''); setSellLiabilityCleared(''); setSellCashflowLost(''); }}
              className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
            >
              <option value="realEstate">Bienes Raíces</option>
              <option value="business">Negocio</option>
            </select>
            <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Efectivo Recibido ($)" value={sellCashReceived}
              onChange={(e) => setSellCashReceived(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Hipoteca Liquidada ($)" value={sellLiabilityCleared}
              onChange={(e) => setSellLiabilityCleared(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Flujo Perdido ($)" value={sellCashflowLost}
              onChange={(e) => setSellCashflowLost(e.target.value)}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <button type="submit" className={btnClass('sellasset', 'w-full bg-orange-500 text-white py-2 rounded font-medium hover:bg-orange-600')}>
              Registrar Venta
            </button>
          </form>
        </div>

        {/* Peligros */}
        <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-200 flex flex-col justify-center items-center text-center">
          <h2 className="text-lg font-bold text-red-800 mb-2">Peligros del Tablero</h2>
          <p className="text-sm text-red-600 mb-6">Si caes en Despido debes pagar tus gastos totales.</p>
          <button onClick={handleDownsized} className={btnClass('downsized', 'w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 shadow')}>
            ¡Caí en Despido!
          </button>
        </div>
      </div>

      {/* Fila 2: Cartera */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Lista posiciones */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">Cartera</h2>
          {stocks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin posiciones aún.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {stocks.map((s, i) => (
                <div key={i} onClick={() => setSelectedStockIndex(i)}
                  className={`cursor-pointer p-3 rounded-lg border text-sm transition-colors ${selectedStockIndex === i ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                >
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>{s.symbol}</span>
                    <span>${s.costPerShare.toLocaleString()}/u</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-xs mt-1">
                    <span>{s.shares.toLocaleString()} unidades</span>
                    {s.monthlyDividend > 0 && <span>Div: ${s.monthlyDividend.toLocaleString()}/mes</span>}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Total: ${(s.shares * s.costPerShare).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vender acciones */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">Vender Posición</h2>
          {stocks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin posiciones para vender.</p>
          ) : (
            <form onSubmit={handleSellStock} className="space-y-3">
              <select value={selectedStockIndex}
                onChange={(e) => setSelectedStockIndex(Number(e.target.value))}
                className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
              >
                {stocks.map((s, i) => (
                  <option key={i} value={i}>{s.symbol} — {s.shares.toLocaleString()} u @ ${s.costPerShare.toLocaleString()}</option>
                ))}
              </select>
              <input type="number" inputMode="numeric" pattern="[0-9]*" required placeholder="Precio Venta por Unidad ($)" value={sellPricePerShare}
                onChange={(e) => setSellPricePerShare(e.target.value)}
                className="w-full p-2 border rounded text-sm text-slate-700" />
              {sellPricePerShare && stocks[selectedStockIndex] && (
                <p className="text-xs text-slate-500 text-right">
                  Total: <span className="font-semibold">${(stocks[selectedStockIndex].shares * Number(sellPricePerShare)).toLocaleString()}</span>
                </p>
              )}
              <button type="submit" className={btnClass('sellstock', 'w-full bg-orange-500 text-white py-2 rounded font-medium hover:bg-orange-600')}>
                Vender Posición Completa
              </button>
            </form>
          )}
        </div>

        {/* Modificar unidades */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">Modificar Unidades (Carta)</h2>
          {stocks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin posiciones.</p>
          ) : (
            <form onSubmit={handleUpdateShares} className="space-y-3">
              <select value={selectedStockIndex}
                onChange={(e) => setSelectedStockIndex(Number(e.target.value))}
                className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
              >
                {stocks.map((s, i) => (
                  <option key={i} value={i}>{s.symbol} — {s.shares.toLocaleString()} u</option>
                ))}
              </select>
              {stocks[selectedStockIndex] && (
                <p className="text-xs text-slate-500">Actual: <span className="font-semibold">{stocks[selectedStockIndex].shares.toLocaleString()}</span></p>
              )}
              <input type="number" inputMode="numeric" pattern="[0-9]*" required min="0" placeholder="Nueva cantidad" value={editShares}
                onChange={(e) => setEditShares(e.target.value)}
                className="w-full p-2 border rounded text-sm text-slate-700" />
              <p className="text-xs text-slate-400">* 0 = eliminar posición</p>
              <button type="submit" className={btnClass('updateshares', 'w-full bg-slate-700 text-white py-2 rounded font-medium hover:bg-slate-800')}>
                Actualizar
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}