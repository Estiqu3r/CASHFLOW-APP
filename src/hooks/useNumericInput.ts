import { useState } from 'react';

export function useNumericInput(initial: string | number = '') {
  const [display, setDisplay] = useState(
    initial !== '' ? Number(initial).toLocaleString('en-US') : ''
  );

  const numeric = Number(display.replace(/,/g, '')) || 0;

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9-]/g, '');
    if (raw === '' || raw === '-') { setDisplay(raw); return; }
    const n = Number(raw);
    setDisplay(isNaN(n) ? display : n.toLocaleString('en-US'));
  };

  const reset = () => setDisplay('');

  return { display, numeric, onChange, reset };
}