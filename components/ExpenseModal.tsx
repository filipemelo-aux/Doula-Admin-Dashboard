
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Expense, PaymentMethod } from '../types';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (exp: Partial<Expense>) => void;
  initialData?: Expense;
}

const ExpenseModal: React.FC<ExpenseModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Partial<Expense>>({
    description: '',
    category: 'Material de trabalho',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    paymentMethod: PaymentMethod.PIX,
    notes: ''
  });

  useEffect(() => {
    if (initialData) setFormData(initialData);
    else setFormData({ description: '', category: 'Material hospitalar', amount: 0, date: new Date().toISOString().split('T')[0], paymentMethod: PaymentMethod.PIX, notes: '' });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const categories = ['Material hospitalar', 'Serviços contratados', 'Social media', 'Filmmaker', 'Marketing', 'Educação', 'Transporte', 'Outros'];

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-[#7a4a3b]">Lançar Despesa</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-rose-500 transition-colors"><X size={24} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); }} className="p-6 space-y-4">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Descrição do Gasto</label>
            <input 
              required className="w-full px-4 py-2 border border-gray-100 rounded-lg mt-1 text-[#7a4a3b] focus:ring-2 focus:ring-rose-200 outline-none"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Ex: Compra de luvas e gaze"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Categoria</label>
            <select 
              className="w-full px-4 py-2 border border-gray-100 rounded-lg mt-1 text-[#7a4a3b] focus:ring-2 focus:ring-rose-200 outline-none"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Valor (R$)</label>
              <input 
                type="number" step="0.01" required className="w-full px-4 py-2 border border-gray-100 rounded-lg mt-1 text-[#7a4a3b] font-bold focus:ring-2 focus:ring-rose-200 outline-none"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Pagamento</label>
              <select 
                className="w-full px-4 py-2 border border-gray-100 rounded-lg mt-1 text-[#7a4a3b] focus:ring-2 focus:ring-rose-200 outline-none"
                value={formData.paymentMethod}
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
              >
                {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Observações</label>
            <textarea 
              className="w-full px-4 py-2 border border-gray-100 rounded-lg mt-1 text-[#7a4a3b] h-20 resize-none focus:ring-2 focus:ring-rose-200 outline-none"
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              placeholder="Notas adicionais sobre a despesa..."
            />
          </div>
          <button type="submit" className="w-full py-4 bg-[#7a4a3b] text-white rounded-xl font-bold mt-4 shadow-lg shadow-rose-100 hover:bg-[#6b4134] transition-all active:scale-[0.98]">Salvar Despesa</button>
        </form>
      </div>
    </div>
  );
};

export default ExpenseModal;
