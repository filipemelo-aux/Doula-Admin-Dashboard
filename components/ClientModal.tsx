
import React, { useState, useEffect } from 'react';
import { X, UserPlus, MapPin, Heart, FileText, CreditCard, Loader2, Users, ClipboardList } from 'lucide-react';
import { Client, MaternalProfile, PaymentMethod, PaymentStatus, Plan } from '../types';

interface ClientModalProps {
  isOpen: boolean;
  isSaving?: boolean;
  onClose: () => void;
  onSave: (client: Partial<Client>) => void;
  initialData?: Client;
  availablePlans: Plan[];
}

const ClientModal: React.FC<ClientModalProps> = ({ isOpen, isSaving = false, onClose, onSave, initialData, availablePlans }) => {
  const [isSearchingCEP, setIsSearchingCEP] = useState(false);
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '',
    phone: '',
    cpf: '',
    address: { street: '', number: '', neighborhood: '', city: '', state: '', zipCode: '' },
    companionName: '',
    companionPhone: '',
    profile: MaternalProfile.PREGNANT,
    pregnancyWeeks: 0,
    dpp: '',
    planId: '',
    paymentMethod: PaymentMethod.PIX,
    paymentStatus: PaymentStatus.PENDING,
    installments: 1,
    totalValue: 0,
    paidValue: 0,
    contractDate: new Date().toISOString().split('T')[0]
  });

  const [displayTotalValue, setDisplayTotalValue] = useState('');
  const [displayPaidValue, setDisplayPaidValue] = useState('');

  const maskCPF = (value: string) => {
    let v = value.replace(/\D/g, '');
    if (v.length > 11) v = v.slice(0, 11);
    if (v.length <= 3) return v;
    if (v.length <= 6) return v.replace(/(\d{3})(\d+)/, '$1.$2');
    if (v.length <= 9) return v.replace(/(\d{3})(\d{3})(\d+)/, '$1.$2.$3');
    return v.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  };
  
  const maskPhone = (value: string) => value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 15);
  const maskCEP = (value: string) => value.replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 9);
  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const calculateWeeksFromDPP = (dppString: string) => {
    if (!dppString) return 0;
    const dppDate = new Date(dppString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dppDate.setHours(0, 0, 0, 0);
    
    const diffTime = dppDate.getTime() - today.getTime();
    const diffWeeks = diffTime / (1000 * 3600 * 24 * 7);
    
    // Base de 40 semanas para o cálculo reverso
    const currentWeeks = Math.max(0, Math.floor(40 - diffWeeks));
    return currentWeeks > 42 ? 42 : currentWeeks;
  };

  const handleCurrencyChange = (field: 'totalValue' | 'paidValue', value: string) => {
    const rawValue = value.replace(/\D/g, '');
    const numericValue = rawValue ? Number(rawValue) / 100 : 0;
    setFormData(prev => ({ ...prev, [field]: numericValue }));
    if (field === 'totalValue') setDisplayTotalValue(formatCurrency(numericValue));
    else setDisplayPaidValue(formatCurrency(numericValue));
  };

  const handleCEPChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const cep = maskCEP(e.target.value);
    setFormData(prev => ({ ...prev, address: { ...prev.address!, zipCode: cep } }));
    if (cep.replace(/\D/g, '').length === 8) {
      setIsSearchingCEP(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep.replace(/\D/g, '')}/json/`);
        const data = await response.json();
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            address: {
              ...prev.address!,
              street: data.logradouro.toUpperCase(),
              neighborhood: data.bairro.toUpperCase(),
              city: data.localidade.toUpperCase(),
              state: data.uf.toUpperCase()
            }
          }));
        }
      } catch (error) { console.error("CEP error", error); } finally { setIsSearchingCEP(false); }
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        const weeks = initialData.profile === MaternalProfile.PREGNANT && initialData.dpp 
          ? calculateWeeksFromDPP(initialData.dpp) 
          : (initialData.pregnancyWeeks || 0);
          
        setFormData({ ...initialData, pregnancyWeeks: weeks });
        setDisplayTotalValue(formatCurrency(initialData.totalValue || 0));
        setDisplayPaidValue(formatCurrency(initialData.paidValue || 0));
      } else {
        const defaultPlan = availablePlans[0];
        const today = new Date().toISOString().split('T')[0];
        setFormData({
          name: '', phone: '', cpf: '',
          address: { street: '', number: '', neighborhood: '', city: '', state: '', zipCode: '' },
          companionName: '', companionPhone: '',
          profile: MaternalProfile.PREGNANT, pregnancyWeeks: 0, dpp: '',
          planId: defaultPlan?.id || '',
          paymentMethod: PaymentMethod.PIX, paymentStatus: PaymentStatus.PENDING,
          installments: 1, totalValue: defaultPlan?.value || 0, paidValue: 0,
          contractDate: today
        });
        setDisplayTotalValue(formatCurrency(defaultPlan?.value || 0));
        setDisplayPaidValue(formatCurrency(0));
      }
    }
  }, [initialData, isOpen, availablePlans]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    onSave(formData);
  };

  const labelStyle = "text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block";
  const inputStyle = "w-full px-4 py-2 bg-gray-50 border border-rose-50 rounded-xl text-sm focus:ring-2 focus:ring-rose-200 outline-none transition-all text-[#7a4a3b] placeholder:text-gray-300 uppercase font-black";
  const readOnlyStyle = "w-full px-4 py-2 bg-rose-50/30 border border-rose-50 rounded-xl text-sm outline-none text-[#7a4a3b] font-black cursor-not-allowed opacity-80";

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-rose-50 flex justify-between items-center bg-gradient-to-r from-white to-rose-50/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#7a4a3b] rounded-xl text-white shadow-lg shadow-rose-100"><UserPlus size={18} /></div>
            <h2 className="text-lg font-black text-[#7a4a3b] uppercase tracking-tighter">{initialData ? 'Editar Prontuário' : 'Nova Cliente'}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={isSaving} className="text-gray-300 hover:text-rose-500 p-1"><X size={24} /></button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar text-[#7a4a3b]">
          <form id="client-form" onSubmit={handleSubmit} className="space-y-6">
            
            <section>
              <div className="flex items-center gap-2 mb-3 border-b border-rose-50 pb-1">
                <FileText size={14} className="text-[#7a4a3b]" />
                <h3 className="text-[10px] font-black text-[#7a4a3b] uppercase tracking-widest">1. Informações da Cliente</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className={labelStyle}>Nome Completo</label>
                  <input type="text" required className={inputStyle} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value.toUpperCase()})} />
                </div>
                <div>
                  <label className={labelStyle}>WhatsApp</label>
                  <input type="text" required className={inputStyle} value={formData.phone} onChange={(e) => setFormData({...formData, phone: maskPhone(e.target.value)})} />
                </div>
                <div>
                  <label className={labelStyle}>CPF</label>
                  <input type="text" className={inputStyle} value={formData.cpf} onChange={(e) => setFormData({...formData, cpf: maskCPF(e.target.value)})} />
                </div>
                
                <div>
                  <label className={labelStyle}>Perfil Materno</label>
                  <select className={inputStyle} value={formData.profile} onChange={(e) => setFormData({...formData, profile: e.target.value as MaternalProfile})}>
                    {Object.values(MaternalProfile).map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
                  </select>
                </div>

                {formData.profile === MaternalProfile.PREGNANT && (
                  <>
                    <div>
                      <label className={labelStyle}>DPP (Previsão Parto)</label>
                      <input 
                        type="date" 
                        className={inputStyle} 
                        value={formData.dpp} 
                        onChange={(e) => {
                          const newDpp = e.target.value;
                          const newWeeks = calculateWeeksFromDPP(newDpp);
                          setFormData({...formData, dpp: newDpp, pregnancyWeeks: newWeeks});
                        }} 
                      />
                    </div>
                    <div>
                      <label className={labelStyle}>Semanas (Automático)</label>
                      <input 
                        type="number" 
                        readOnly
                        className={readOnlyStyle} 
                        value={formData.pregnancyWeeks} 
                      />
                    </div>
                  </>
                )}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3 border-b border-rose-50 pb-1">
                <Users size={14} className="text-[#7a4a3b]" />
                <h3 className="text-[10px] font-black text-[#7a4a3b] uppercase tracking-widest">2. Acompanhante / Parceiro(a)</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelStyle}>Nome do Acompanhante</label>
                  <input type="text" className={inputStyle} value={formData.companionName} onChange={(e) => setFormData({...formData, companionName: e.target.value.toUpperCase()})} />
                </div>
                <div>
                  <label className={labelStyle}>WhatsApp do Acompanhante</label>
                  <input type="text" className={inputStyle} value={formData.companionPhone} onChange={(e) => setFormData({...formData, companionPhone: maskPhone(e.target.value)})} />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3 border-b border-rose-50 pb-1">
                <MapPin size={14} className="text-[#7a4a3b]" />
                <h3 className="text-[10px] font-black text-[#7a4a3b] uppercase tracking-widest">3. Endereço Residencial</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="md:col-span-1">
                  <label className={labelStyle}>CEP</label>
                  <div className="relative">
                    <input type="text" className={inputStyle} value={formData.address?.zipCode} onChange={handleCEPChange} />
                    {isSearchingCEP && <Loader2 size={12} className="absolute right-2 top-2.5 animate-spin text-rose-300" />}
                  </div>
                </div>
                <div className="md:col-span-3">
                  <label className={labelStyle}>Logradouro</label>
                  <input type="text" className={inputStyle} value={formData.address?.street} onChange={(e) => setFormData({...formData, address: {...formData.address!, street: e.target.value.toUpperCase()}})} />
                </div>
                <div className="md:col-span-1">
                  <label className={labelStyle}>Nº</label>
                  <input type="text" className={inputStyle} value={formData.address?.number} onChange={(e) => setFormData({...formData, address: {...formData.address!, number: e.target.value}})} />
                </div>
                <div className="md:col-span-1">
                  <label className={labelStyle}>Bairro</label>
                  <input type="text" className={inputStyle} value={formData.address?.neighborhood} onChange={(e) => setFormData({...formData, address: {...formData.address!, neighborhood: e.target.value.toUpperCase()}})} />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3 border-b border-rose-50 pb-1">
                <ClipboardList size={14} className="text-[#7a4a3b]" />
                <h3 className="text-[10px] font-black text-[#7a4a3b] uppercase tracking-widest">4. Detalhes do Contrato</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className={labelStyle}>Data do Contrato</label>
                  <input 
                    type="date" 
                    readOnly
                    className={readOnlyStyle} 
                    value={formData.contractDate} 
                  />
                </div>
                <div>
                  <label className={labelStyle}>Plano</label>
                  <select className={inputStyle} value={formData.planId} onChange={(e) => {
                    const planId = e.target.value;
                    const plan = availablePlans.find(p => p.id === planId);
                    setFormData({...formData, planId: planId, totalValue: plan?.value || 0});
                    if (plan) setDisplayTotalValue(formatCurrency(plan.value));
                  }}>
                    <option value="">Selecione...</option>
                    {availablePlans.map(p => <option key={p.id} value={p.id}>{p.name.toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Método Pagto</label>
                  <select className={inputStyle} value={formData.paymentMethod} onChange={(e) => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}>
                    {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Parcelas</label>
                  <input type="number" min={1} className={inputStyle} value={formData.installments} onChange={(e) => setFormData({...formData, installments: Number(e.target.value)})} />
                </div>
              </div>
            </section>

            <div className="bg-[#7a4a3b]/5 p-5 rounded-2xl border border-[#7a4a3b]/10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1 w-full md:w-auto">
                <label className={labelStyle}>Valor Total</label>
                <input type="text" className="w-full px-4 py-2 bg-white border border-rose-100 rounded-xl text-xl font-black text-[#7a4a3b] outline-none" value={displayTotalValue} onChange={(e) => handleCurrencyChange('totalValue', e.target.value)} />
              </div>
              <div className="flex-1 w-full md:w-auto">
                <label className={labelStyle}>Valor Já Pago</label>
                <input type="text" className="w-full px-4 py-2 bg-white border border-rose-100 rounded-xl text-xl font-black text-emerald-600 outline-none" value={displayPaidValue} onChange={(e) => handleCurrencyChange('paidValue', e.target.value)} />
              </div>
              <button 
                type="submit" 
                form="client-form"
                disabled={isSaving} 
                className="w-full md:w-64 py-4 bg-[#7a4a3b] text-white rounded-xl font-black shadow-lg hover:bg-[#6b4134] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-widest text-xs transition-all"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Salvando...
                  </>
                ) : (initialData ? 'Salvar Alterações' : 'Nova Cliente')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClientModal;
