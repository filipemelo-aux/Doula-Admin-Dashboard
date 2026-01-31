
import React, { useState, useEffect } from 'react';
import { X, ReceiptText, CreditCard, Calendar } from 'lucide-react';
import { Revenue, PaymentMethod, Client } from '../types';

interface RevenueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rev: Partial<Revenue>) => void;
  clients: Client[];
  initialData?: Revenue;
}

const RevenueModal: React.FC<RevenueModalProps> = ({ isOpen, onClose, onSave, clients, initialData }) => {
  const [formData, setFormData] = useState<Partial<Revenue>>({
    clientId: '',
    amount: 0,
    serviceDescription: '',
    paymentMethod: PaymentMethod.PIX,
    date: new Date().toISOString().split('T')[0],
    status: 'A receber',
    installments: 1
  });

  const [displayAmount, setDisplayAmount] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const numericValue = Number(rawValue) / 100;
    setFormData({ ...formData, amount: numericValue });
    setDisplayAmount(formatCurrency(numericValue));
  };

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      setDisplayAmount(formatCurrency(initialData.amount || 0));
    } else {
      setFormData({ 
        clientId: '', 
        amount: 0, 
        serviceDescription: '',
        paymentMethod: PaymentMethod.PIX, 
        date: new Date().toISOString().split('T')[0], 
        status: 'A receber',
        installments: 1 
      });
      setDisplayAmount('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden">
        <div className="p-6 border-b border-rose-50 flex justify-between items-center bg-gradient-to-r from-white to-rose-50/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#7a4a3b] rounded-xl text-white shadow-lg shadow-rose-100">
               <ReceiptText size={20} />
            </div>
            <h2 className="text-xl font-black text-[#7a4a3b]">Lançar Receita</h2>
          </div>
          <button onClick={onClose} className="text-gray-300 hover:text-rose-500 transition-colors p-1"><X size={24} /></button>
        </div>
        
        <form onSubmit={(e) => {
          e.preventDefault();
          const client = clients.find(c => c.id === formData.clientId);
          onSave({
            ...formData, 
            clientName: client?.name || 'Lançamento Manual',
            planName: formData.serviceDescription || (client ? 'Plano Cliente' : 'Serviço Manual')
          });
          onClose();
        }} className="p-6 space-y-5">
          
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Cliente Vinculada</label>
            <select 
              required className="w-full px-4 py-2.5 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b]"
              value={formData.clientId}
              onChange={e => setFormData({...formData, clientId: e.target.value})}
            >
              <option value="">Selecione a cliente...</option>
              <option value="manual_entry">-- Lançamento sem Cliente --</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Descrição do Serviço</label>
            <input 
              required className="w-full px-4 py-2.5 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b]"
              placeholder="Ex: Consultoria de sono infantil"
              value={formData.serviceDescription}
              onChange={e => setFormData({...formData, serviceDescription: e.target.value})}
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Valor do Lançamento</label>
            <input 
              required
              type="text"
              placeholder="R$ 0,00"
              className="w-full px-4 py-3 bg-gray-50 border border-rose-50 rounded-xl text-lg font-black text-[#7a4a3b] focus:ring-2 focus:ring-rose-200 outline-none transition-all placeholder:text-gray-300"
              value={displayAmount}
              onChange={handleAmountChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Data do Recebimento</label>
              <div className="relative">
                <input 
                  type="date" required className="w-full px-4 py-2.5 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b]"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Método</label>
              <select 
                className="w-full px-4 py-2.5 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b]"
                value={formData.paymentMethod}
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
              >
                {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Status</label>
              <select 
                className="w-full px-4 py-2.5 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b]"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as any})}
              >
                <option value="A receber">A receber</option>
                <option value="Recebido">Recebido</option>
                <option value="Parcial">Parcial</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Parcelas</label>
              <div className="flex items-center gap-2 px-3 bg-gray-50 border border-rose-50 rounded-xl">
                 <CreditCard size={14} className="text-gray-400" />
                 <input 
                  type="number" min="1" required className="w-full py-2.5 bg-transparent border-none text-sm focus:ring-0 outline-none text-[#7a4a3b] font-bold"
                  value={formData.installments}
                  onChange={e => setFormData({...formData, installments: Number(e.target.value)})}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="w-full py-4 bg-[#7a4a3b] text-white rounded-2xl font-black shadow-xl shadow-rose-100 hover:bg-[#6b4134] active:scale-[0.98] transition-all mt-4 flex items-center justify-center gap-2">
            Salvar Lançamento Financeiro
          </button>
        </form>
      </div>
    </div>
  );
};

export default RevenueModal;
