/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Delete, History, Settings, Calculator } from 'lucide-react';

type Operator = '+' | '-' | '*' | '/' | null;

export default function App() {
  const [display, setDisplay] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplay(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDot = () => {
    if (waitingForSecondOperand) {
      setDisplay('0.');
      setWaitingForSecondOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
  };

  const toggleSign = () => {
    setDisplay((parseFloat(display) * -1).toString());
  };

  const inputPercent = () => {
    const currentValue = parseFloat(display);
    if (currentValue === 0) return;
    setDisplay((currentValue / 100).toString());
  };

  const performOperation = (nextOperator: Operator) => {
    const inputValue = parseFloat(display);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator);
      setDisplay(String(result));
      setFirstOperand(result);
      
      if (nextOperator === null) {
        setHistory(prev => [`${firstOperand} ${operator} ${inputValue} = ${result}`, ...prev].slice(0, 10));
      }
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
  };

  const calculate = (first: number, second: number, op: Operator): number => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return first / second;
      default: return second;
    }
  };

  const handleBackspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const buttons = [
    { label: 'AC', action: clearAll, type: 'special' },
    { label: '+/-', action: toggleSign, type: 'special' },
    { label: '%', action: inputPercent, type: 'special' },
    { label: '÷', action: () => performOperation('/'), type: 'operator' },
    { label: '7', action: () => inputDigit('7'), type: 'number' },
    { label: '8', action: () => inputDigit('8'), type: 'number' },
    { label: '9', action: () => inputDigit('9'), type: 'number' },
    { label: '×', action: () => performOperation('*'), type: 'operator' },
    { label: '4', action: () => inputDigit('4'), type: 'number' },
    { label: '5', action: () => inputDigit('5'), type: 'number' },
    { label: '6', action: () => inputDigit('6'), type: 'number' },
    { label: '−', action: () => performOperation('-'), type: 'operator' },
    { label: '1', action: () => inputDigit('1'), type: 'number' },
    { label: '2', action: () => inputDigit('2'), type: 'number' },
    { label: '3', action: () => inputDigit('3'), type: 'number' },
    { label: '+', action: () => performOperation('+'), type: 'operator' },
    { label: '0', action: () => inputDigit('0'), type: 'number', wide: true },
    { label: '.', action: inputDot, type: 'number' },
    { label: '=', action: () => performOperation(null), type: 'operator', highlight: true },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-4 font-mono">
      <div id="calculator-container" className="relative w-full max-w-md bg-[#151619] rounded-[2rem] p-8 shadow-2xl border border-white/5 overflow-hidden">
        {/* Hardware Accents */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 opacity-40">
          <div className="flex items-center gap-2">
            <Calculator size={14} />
            <span className="text-[10px] tracking-[0.2em] uppercase font-bold">Sleek-X1</span>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setShowHistory(!showHistory)} className="hover:text-orange-400 transition-colors">
              <History size={16} />
            </button>
            <Settings size={16} />
          </div>
        </div>

        {/* Display Area */}
        <div className="relative mb-8 bg-[#0d0e10] rounded-2xl p-6 border border-white/5 shadow-inner">
          <div className="absolute top-2 right-4 text-[10px] text-orange-500/50 uppercase tracking-widest">
            {operator ? `${firstOperand} ${operator}` : 'Ready'}
          </div>
          <div 
            id="main-display"
            className="text-right text-5xl font-light tracking-tighter overflow-hidden whitespace-nowrap text-ellipsis"
          >
            {display}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-4 gap-3">
          {buttons.map((btn, idx) => (
            <motion.button
              key={idx}
              id={`btn-${btn.label}`}
              whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
              whileTap={{ scale: 0.95 }}
              onClick={btn.action}
              className={`
                h-16 flex items-center justify-center rounded-2xl text-xl transition-all duration-200
                ${btn.wide ? 'col-span-2' : ''}
                ${btn.type === 'number' ? 'bg-[#1c1d21] text-white/90 font-medium' : ''}
                ${btn.type === 'operator' ? 'bg-orange-500/10 text-orange-500 font-bold border border-orange-500/20' : ''}
                ${btn.type === 'special' ? 'bg-[#25262b] text-white/50 text-base' : ''}
                ${btn.highlight ? 'bg-orange-500 !text-black !border-none shadow-[0_0_20px_rgba(249,115,22,0.3)]' : ''}
              `}
            >
              {btn.label}
            </motion.button>
          ))}
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBackspace}
            className="h-16 bg-[#25262b] text-white/50 flex items-center justify-center rounded-2xl"
          >
            <Delete size={20} />
          </motion.button>
        </div>

        {/* History Overlay */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute inset-0 bg-[#151619]/95 backdrop-blur-md p-8 flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs uppercase tracking-widest text-white/40">History</h3>
                <button onClick={() => setShowHistory(false)} className="text-[10px] uppercase tracking-widest text-orange-500">Close</button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="text-center text-white/20 mt-20 text-sm italic">No calculations yet</div>
                ) : (
                  history.map((item, i) => (
                    <div key={i} className="text-right border-b border-white/5 pb-2">
                      <div className="text-white/80 text-lg">{item}</div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Bar */}
        <div className="mt-8 flex justify-center gap-1">
          {[1,2,3].map(i => (
            <div key={i} className={`w-1 h-1 rounded-full ${i === 1 ? 'bg-orange-500 animate-pulse' : 'bg-white/10'}`} />
          ))}
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
