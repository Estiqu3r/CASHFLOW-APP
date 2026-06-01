'use client';

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useNumericInput } from '../hooks/useNumericInput';

export default function DealsPanel() {
  const { state, buyAsset, sellAsset, triggerDownsized, totalExpenses, buyStock, sellStock, updateStockShares } = useGame();

  const [buyType, setBuyType] = useState<'realEstate' | 'business' | 'stocks'>('realEstate');
  const [sellType, setSellType] = useState<'realEstate' | 'business'>('realEstate');

  // Comprar inmueble/negocio
  const dpInput      = useNumericInput();
  const liabInput    = useNumericInput();
  const cfInput      = useNumericInput(); // puede ser negativo — manejo especial abajo

  // Comprar acciones
  const [buySymbol, setBuySymbol] = useState('');
  const sharesInput  = useNumericInput();
  const priceInput   = useNumericInput();
  const divInput     = useNumericInput();

  // Vender inmueble/negocio
  const sellCashInput = useNumericInput();
  const sellLiabInput = useNumericInput();
  const sellCfInput   = useNumericInput();

  // Vender acciones
  const [selectedStockIndex, setSelectedStockIndex] = useState<number>(0);
  const sellPriceInput = useNumericInput();

  // Modificar unidades
  const editSharesInput = useNumericInput();

  // Cashflow puede ser negativo — input especial sin formateo de miles para negativos
  const [buyCashflow, setBuyCashflow] = useState('');

  const [clicked, setClicked] = useState<string | null>(null);

  if (!state || state.currentTrack !== 'RAT_RACE') return null;

  const stocks = state.ratRace.stocks || [];

  const flash = (key: string) => {
    setClicked(key);
    setTimeout(() => setClicked(null), 2000);
  };

  const btnClass = (key: string, base: string) =>
    `${base} transition-all duration-150 ${clicked === key ? 'scale-95 brightness-90 pointer-events-none' : ''}`;

  const resetBuyFields = () => {
    dpInput.reset(); liabInput.reset(); setBuyCashflow('');
    setBuySymbol(''); sharesInput.reset(); priceInput.reset(); divInput.reset();
  };

  const handleBuy = (e: React.FormEvent) => {
    e.preventDefault();
    if (buyType === 'stocks') {
      flash('buystock');
      buyStock(buySymbol, sharesInput.numeric, priceInput.numeric, divInput.numeric);
      setBuySymbol(''); sharesInput.reset(); priceInput.reset(); divInput.reset();
    } else {
      if (state.cashInHand < dpInput.numeric) {
        alert("No tienes suficiente efectivo para el Adelanto (Down Payment).");
        return;
      }
      flash('buyasset');
      buyAsset(dpInput.numeric, liabInput.numeric, Number(buyCashflow), buyType);
      dpInput.reset(); liabInput.reset(); setBuyCashflow('');
    }
  };

  const handleSell = (e: React.FormEvent) => {
    e.preventDefault();
    flash('sellasset');
    sellAsset(sellCashInput.numeric, sellLiabInput.numeric, sellCfInput.numeric, sellType);
    sellCashInput.reset(); sellLiabInput.reset(); sellCfInput.reset();
  };

  const handleSellStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (stocks.length === 0) return;
    flash('sellstock');
    sellStock(selectedStockIndex, sellPriceInput.numeric);
    sellPriceInput.reset();
    setSelectedStockIndex(0);
  };

  const handleUpdateShares = (e: React.FormEvent) => {
    e.preventDefault();
    if (stocks.length === 0) return;
    flash('updateshares');
    updateStockShares(selectedStockIndex, editSharesInput.numeric);
    editSharesInput.reset();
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
              onChange={(e: any) => { setBuyType(e.target.value); resetBuyFields(); }}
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
                  <input type="text" inputMode="numeric" required placeholder="Nº Unidades" value={sharesInput.display}
                    onChange={sharesInput.onChange}
                    className="w-1/2 p-2 border rounded text-sm text-slate-700" />
                  <input type="text" inputMode="numeric" required placeholder="Costo/Unidad ($)" value={priceInput.display}
                    onChange={priceInput.onChange}
                    className="w-1/2 p-2 border rounded text-sm text-slate-700" />
                </div>
                <input type="text" inputMode="numeric" required placeholder="Dividendo mensual total ($, 0 si no tiene)" value={divInput.display}
                  onChange={divInput.onChange}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                {sharesInput.display && priceInput.display && (
                  <p className="text-xs text-slate-500 text-right">
                    Total: <span className="font-semibold">${(sharesInput.numeric * priceInput.numeric).toLocaleString()}</span>
                  </p>
                )}
              </>
            ) : (
              <>
                <input type="text" inputMode="numeric" required placeholder="Costo / Pago Inicial ($)" value={dpInput.display}
                  onChange={dpInput.onChange}
                  className="w-full p-2 border rounded text-sm text-slate-700" />
                <input type="text" inputMode="numeric" required placeholder="Hipoteca / Deuda ($)" value={liabInput.display}
                  onChange={liabInput.onChange}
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
              onChange={(e: any) => { setSellType(e.target.value); sellCashInput.reset(); sellLiabInput.reset(); sellCfInput.reset(); }}
              className="w-full p-2 border rounded text-sm text-slate-700 bg-white"
            >
              <option value="realEstate">Bienes Raíces</option>
              <option value="business">Negocio</option>
            </select>
            <input type="text" inputMode="numeric" required placeholder="Efectivo Recibido ($)" value={sellCashInput.display}
              onChange={sellCashInput.onChange}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <input type="text" inputMode="numeric" required placeholder="Hipoteca Liquidada ($)" value={sellLiabInput.display}
              onChange={sellLiabInput.onChange}
              className="w-full p-2 border rounded text-sm text-slate-700" />
            <input type="text" inputMode="numeric" required placeholder="Flujo Perdido ($)" value={sellCfInput.display}
              onChange={sellCfInput.onChange}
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
              <input type="text" inputMode="numeric" required placeholder="Precio Venta por Unidad ($)" value={sellPriceInput.display}
                onChange={sellPriceInput.onChange}
                className="w-full p-2 border rounded text-sm text-slate-700" />
              {sellPriceInput.display && stocks[selectedStockIndex] && (
                <p className="text-xs text-slate-500 text-right">
                  Total: <span className="font-semibold">${(stocks[selectedStockIndex].shares * sellPriceInput.numeric).toLocaleString()}</span>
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
              <input type="text" inputMode="numeric" required placeholder="Nueva cantidad" value={editSharesInput.display}
                onChange={editSharesInput.onChange}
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