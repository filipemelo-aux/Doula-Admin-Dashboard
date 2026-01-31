
import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Loader2 } from 'lucide-react';
import { Plan } from '../types';

interface PlanModalProps {
  isOpen: boolean;
  isSaving?: boolean;
  onClose: () => void;
  onSave: (plan: Partial<Plan>) => void;
  initialData?: Plan;
}

const PlanModal: React.FC<PlanModalProps> = ({ isOpen, isSaving = false, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Partial<Plan>>({
    name: '',
    description: '',
    value: 0,
    services: [],
    status: 'Ativo'
  });
  const [newService, setNewService] = useState('');
  const [displayValue, setDisplayValue] = useState('');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const numericValue = rawValue ? Number(rawValue) / 100 : 0;
    setFormData({ ...formData, value: numericValue });
    setDisplayValue(formatCurrency(numericValue));
  };

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      setDisplayValue(formatCurrency(initialData.value || 0));
    } else {
      setFormData({ 
        name: '', 
        description: '', 
        value: 0, 
        services: [], 
        status: 'Ativo' 
      });
      setDisplayValue('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const addService = () => {
    if (newService.trim()) {
      setFormData({ 
        ...formData, 
        services: [...(formData.services || []), newService.trim().toUpperCase()] 
      });
      setNewService('');
    }
  };

  const removeService = (index: number) => {
    setFormData({ 
      ...formData, 
      services: formData.services?.filter((_, i) => i !== index) 
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    onSave(formData);
  };

  const labelStyle = "text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block";
  const inputStyle = "w-full px-4 py-2.5 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b] placeholder:text-gray-300 uppercase font-black";

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-rose-50 flex justify-between items-center bg-gradient-to-r from-white to-rose-50/30">
          <h2 className="text-xl font-black text-[#7a4a3b] uppercase tracking-tighter">
            {initialData ? 'Editar Plano' : 'Novo Plano'}
          </h2>
          <button onClick={onClose} disabled={isSaving} className="text-gray-300 hover:text-rose-500 transition-colors p-1"><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar">
          <div>
            <label className={labelStyle}>Título do Plano</label>
            <input 
              required 
              className={inputStyle} 
              placeholder="EX: PLANO DIAMANTE"
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value.toUpperCase()})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className={labelStyle}>Investimento</label>
                <input 
                  type="text" 
                  required 
                  className={`${inputStyle} text-[#7a4a3b] tracking-tight font-black`}
                  placeholder="R$ 0,00"
                  value={displayValue} 
                  onChange={handleValueChange}
                />
             </div>
             <div>
                <label className={labelStyle}>Status</label>
                <select 
                  className={inputStyle}
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                >
                   <option value="Ativo">ATIVO</option>
                   <option value="Inativo">INATIVO</option>
                </select>
             </div>
          </div>

          <div>
            <label className={labelStyle}>Descrição Breve</label>
            <textarea 
              className={`${inputStyle} h-20 resize-none`} 
              placeholder="DESCREVA O FOCO DESTE PLANO..."
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value.toUpperCase()})}
            />
          </div>

          <div>
            <label className={labelStyle}>Adicionar Serviços</label>
            <div className="flex gap-2 mb-3">
              <input 
                className={inputStyle} 
                placeholder="EX: 4 VISITAS PRÉ-PARTO"
                value={newService}
                onChange={e => setNewService(e.target.value.toUpperCase())}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addService())}
              />
              <button 
                type="button" 
                onClick={addService} 
                className="p-3 bg-[#7a4a3b] text-white rounded-xl shadow-lg shadow-rose-100 hover:scale-105 transition-all"
              >
                <Plus size={20}/>
              </button>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
              {formData.services?.map((s, i) => (
                <div key={i} className="flex justify-between items-center bg-rose-50/20 px-3 py-2 rounded-xl text-[10px] font-black text-[#7a4a3b] border border-rose-50/50 uppercase">
                  <span>{s}</span>
                  <button type="button" onClick={() => removeService(i)} className="text-rose-300 hover:text-rose-500 transition-colors">
                    <Trash2 size={16}/>
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-4 border-t border-rose-50">
            <button 
              type="submit" 
              disabled={isSaving}
              className="w-full py-4 bg-[#7a4a3b] text-white rounded-2xl font-black shadow-xl shadow-rose-100 hover:bg-[#6b4134] active:scale-[0.98] transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
               {isSaving ? <Loader2 className="animate-spin" size={20} /> : (initialData ? 'Atualizar Plano' : 'Registrar Plano')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlanModal;
