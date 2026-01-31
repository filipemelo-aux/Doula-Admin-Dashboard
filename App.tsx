
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ClientModal from './components/ClientModal';
import PlanModal from './components/PlanModal';
import { supabase, refreshSupabaseClient, clearSupabaseConfig, getSupabaseConfig } from './supabaseClient';
import { 
  ViewType, Client, MaternalProfile, 
  Expense, Plan, Revenue, PaymentMethod, PaymentStatus
} from './types';
import { 
  Baby, Users, Menu, Loader2, Bell, Heart, Wallet, Calendar, 
  Plus, Edit2, Trash2, Phone, CheckCircle2, TrendingUp, UserCheck, CreditCard,
  LogOut, Package, Search
} from 'lucide-react';

const App: React.FC = () => {
  const [isConfigured] = useState(!!getSupabaseConfig());
  const [activeView, setActiveView] = useState<ViewType>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | undefined>(undefined);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | undefined>(undefined);

  const [searchQuery, setSearchQuery] = useState('');
  const [profileFilter, setProfileFilter] = useState<string>('Todos');
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [revenues, setRevenues] = useState<Revenue[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const mapClient = (db: any): Client => ({
    id: db.id,
    name: db.name || '',
    phone: db.phone || '',
    cpf: db.cpf || '',
    address: db.address || { street: '', number: '', neighborhood: '', city: '', state: '', zipCode: '' },
    companionName: db.companion_name || '',
    companionPhone: db.companion_phone || '',
    profile: db.profile || MaternalProfile.PREGNANT,
    pregnancyWeeks: db.pregnancy_weeks || 0,
    dpp: db.dpp || '',
    planId: db.plan_id || '',
    paymentMethod: db.payment_method || PaymentMethod.PIX,
    paymentStatus: db.payment_status || PaymentStatus.PENDING,
    installments: db.installments || 1,
    contractDate: db.contract_date || '',
    totalValue: Number(db.total_value || 0),
    paidValue: Number(db.paid_value || 0)
  });

  const fetchData = async () => {
    const client = refreshSupabaseClient();
    if (!client) return;
    setIsLoading(true);
    try {
      const [ { data: cData }, { data: pData }, { data: rData }, { data: eData } ] = await Promise.all([
        client.from('clients').select('*').order('name'),
        client.from('plans').select('*').order('name'),
        client.from('revenues').select('*'),
        client.from('expenses').select('*')
      ]);
      if (cData) setClients(cData.map(mapClient));
      if (pData) setPlans(pData || []);
      if (rData) setRevenues(rData || []);
      if (eData) setExpenses(eData || []);
    } catch (e) { 
      console.error("Erro ao carregar dados:", e); 
    } finally { 
      setIsLoading(false); 
    }
  };

  useEffect(() => { if (isConfigured) fetchData(); }, [isConfigured]);

  const handleLogout = () => {
    clearSupabaseConfig();
    window.location.reload();
  };

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = 2026; 
    const monthName = now.toLocaleString('pt-BR', { month: 'long' }).toUpperCase();

    const pregnant = clients.filter(c => c.profile === MaternalProfile.PREGNANT).length;
    const nursing = clients.filter(c => c.profile === MaternalProfile.NURSING).length;
    
    const monthRevenues = revenues.filter(r => {
      const d = new Date(r.date);
      return d.getMonth() === currentMonth;
    });
    
    const monthExpensesList = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === currentMonth;
    });

    const monthRevenue = monthRevenues.reduce((acc, r) => acc + (r.amount || 0), 0);
    const monthExpenses = monthExpensesList.reduce((acc, e) => acc + (e.amount || 0), 0);
    const balance = monthRevenue - monthExpenses;
    const totalRevenue = revenues.reduce((acc, r) => acc + (r.amount || 0), 0);

    const paymentMethods = revenues.reduce((acc: any, rev) => {
      const method = rev.paymentMethod || 'OUTROS';
      acc[method] = (acc[method] || 0) + (rev.amount || 0);
      return acc;
    }, {});

    const planUsage = clients.reduce((acc: any, c) => {
      if (c.planId) acc[c.planId] = (acc[c.planId] || 0) + 1;
      return acc;
    }, {});

    const topPlans = Object.entries(planUsage)
      .map(([id, count]) => ({
        name: plans.find(p => p.id === id)?.name?.toUpperCase() || 'OUTROS',
        count: count as number
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    const recentClients = [...clients]
      .sort((a, b) => new Date(b.contractDate).getTime() - new Date(a.contractDate).getTime())
      .slice(0, 5);

    return { 
      pregnant, nursing, totalRevenue, monthRevenue, monthExpenses, balance,
      paymentMethods, topPlans, recentClients, currentYear, monthName
    };
  }, [clients, revenues, expenses, plans]);

  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) || client.phone.includes(searchQuery);
      const matchesProfile = profileFilter === 'Todos' || client.profile === profileFilter;
      return matchesSearch && matchesProfile;
    });
  }, [clients, searchQuery, profileFilter]);

  const handleSaveClient = async (clientData: Partial<Client>) => {
    const client = refreshSupabaseClient();
    if (!client) return;
    setIsSaving(true);
    try {
      const isPregnant = clientData.profile === MaternalProfile.PREGNANT;

      const payload = {
        name: clientData.name?.toUpperCase() || '',
        phone: clientData.phone || '',
        cpf: clientData.cpf || '',
        address: clientData.address || {},
        companion_name: clientData.companionName?.toUpperCase() || '',
        companion_phone: clientData.companionPhone || '',
        profile: clientData.profile || MaternalProfile.PREGNANT,
        pregnancy_weeks: isPregnant ? Number(clientData.pregnancyWeeks || 0) : 0,
        dpp: isPregnant ? (clientData.dpp || null) : null,
        // Garantir que plan_id seja null se estiver vazio para não quebrar a FK
        plan_id: (clientData.planId && clientData.planId !== "") ? clientData.planId : null,
        payment_method: clientData.paymentMethod || PaymentMethod.PIX,
        payment_status: clientData.paymentStatus || PaymentStatus.PENDING,
        installments: Number(clientData.installments || 1),
        total_value: Number(clientData.totalValue || 0),
        paid_value: Number(clientData.paidValue || 0),
        contract_date: clientData.contractDate || new Date().toISOString().split('T')[0]
      };

      const { error } = editingClient?.id 
        ? await client.from('clients').update(payload).eq('id', editingClient.id)
        : await client.from('clients').insert([payload]);
      
      if (error) throw error;
      
      await fetchData();
      setIsClientModalOpen(false);
      setEditingClient(undefined);
    } catch (e: any) { 
      console.error("Erro ao salvar cliente:", e);
      alert(`Erro ao salvar cliente: ${e.message || 'Verifique se todos os campos obrigatórios estão preenchidos.'}`); 
    } finally { 
      setIsSaving(false); 
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!window.confirm('TEM CERTEZA QUE DESEJA EXCLUIR?')) return;
    const client = refreshSupabaseClient();
    if (!client) return;
    try {
      const { error } = await client.from('clients').delete().eq('id', id);
      if (error) throw error;
      await fetchData();
    } catch (e: any) { alert(`Erro: ${e.message}`); }
  };

  const handleSavePlan = async (planData: Partial<Plan>) => {
    const client = refreshSupabaseClient();
    if (!client) return;
    setIsSaving(true);
    try {
      const payload = {
        name: planData.name?.toUpperCase() || '',
        description: planData.description?.toUpperCase() || '',
        value: Number(planData.value || 0),
        services: (planData.services || []).map(s => s.toUpperCase()),
        status: planData.status || 'Ativo'
      };
      const { error } = editingPlan?.id
        ? await client.from('plans').update(payload).eq('id', editingPlan.id)
        : await client.from('plans').insert([payload]);
      if (error) throw error;
      await fetchData();
      setIsPlanModalOpen(false);
      setEditingPlan(undefined);
    } catch (e: any) { alert(`Erro ao salvar plano: ${e.message}`); } finally { setIsSaving(false); }
  };

  const handleDeletePlan = async (id: string) => {
    if (!window.confirm('EXCLUIR PLANO? Isso pode afetar clientes vinculados.')) return;
    const client = refreshSupabaseClient();
    if (!client) return;
    try {
      const { error } = await client.from('plans').delete().eq('id', id);
      if (error) throw error;
      await fetchData();
    } catch (e: any) { alert(`Erro: ${e.message}`); }
  };

  const renderOverview = () => (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-black text-[#7a4a3b] tracking-tighter">Visão Geral</h1>
        <div className="bg-white px-4 py-2 rounded-xl border border-rose-50 soft-shadow flex items-center gap-2">
          <Calendar size={16} className="text-rose-400" />
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
            {stats.monthName} DE {stats.currentYear}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-rose-50 p-6 rounded-xl border border-rose-100 soft-shadow flex flex-col justify-between group transition-all h-40">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <h3 className="text-sm font-black text-rose-400/70 uppercase tracking-tight">Total de Clientes</h3>
             </div>
             <div className="w-9 h-9 bg-white/60 rounded-xl flex items-center justify-center text-rose-300"><Users size={18} /></div>
          </div>
          <p className="text-4xl font-black text-[#7a4a3b]/80 tracking-tighter">{clients.length}</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 soft-shadow flex flex-col justify-between group hover:border-rose-100 transition-all h-40">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Acompanhamento</p>
                <h3 className="text-sm font-black text-gray-400/80 uppercase tracking-tight">Gestantes</h3>
             </div>
             <div className="w-9 h-9 bg-rose-50/50 rounded-xl flex items-center justify-center text-gray-300"><Baby size={18} /></div>
          </div>
          <p className="text-4xl font-black text-gray-500/90 tracking-tighter">{stats.pregnant}</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 soft-shadow flex flex-col justify-between group hover:border-orange-100 transition-all h-40">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Pós-Parto</p>
                <h3 className="text-sm font-black text-gray-400/80 uppercase tracking-tight">Puérperas</h3>
             </div>
             <div className="w-9 h-9 bg-orange-50/50 rounded-xl flex items-center justify-center text-gray-300"><Heart size={18} /></div>
          </div>
          <p className="text-4xl font-black text-gray-500/90 tracking-tighter">{stats.nursing}</p>
        </div>

        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 soft-shadow flex flex-col justify-between group transition-all h-40">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <h3 className="text-sm font-black text-emerald-400/70 uppercase tracking-tight">Receita Total</h3>
             </div>
             <div className="w-9 h-9 bg-white/60 rounded-xl flex items-center justify-center text-emerald-300"><TrendingUp size={18} /></div>
          </div>
          <p className="text-4xl font-black text-emerald-500/80 tracking-tighter">R$ {stats.totalRevenue.toLocaleString('pt-BR')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <div className="bg-white p-6 rounded-xl border border-gray-100 soft-shadow h-64 flex flex-col group hover:border-rose-100 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-300"><Bell size={16} /></div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Notificações</h3>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
             {clients.filter(c => c.profile === MaternalProfile.PREGNANT && c.dpp).length > 0 ? (
               clients.filter(c => c.profile === MaternalProfile.PREGNANT && c.dpp).slice(0, 5).map(c => (
                 <div key={c.id} className="flex items-start gap-3 p-3 bg-rose-50/10 rounded-2xl border border-rose-50/30">
                    <Calendar size={14} className="text-rose-300 mt-0.5" />
                    <p className="text-[10px] text-gray-400 font-bold uppercase leading-relaxed">DPP de {c.name.split(' ')[0]} em {new Date(c.dpp!).toLocaleDateString('pt-BR')}</p>
                 </div>
               ))
             ) : (
               <p className="text-[10px] text-gray-300 font-bold uppercase italic text-center py-12">Sem pendências registradas</p>
             )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 soft-shadow h-64 flex flex-col group hover:border-rose-100 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-300"><Wallet size={16} /></div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">VISÃO FINANCEIRA - {stats.monthName} {stats.currentYear}</h3>
          </div>
          <div className="space-y-3">
             <div className="flex justify-between items-center p-3 bg-gray-50/30 rounded-2xl border border-gray-100/30">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Receita Mensal</span>
                <span className="text-sm font-black text-emerald-500/70">R$ {stats.monthRevenue.toLocaleString('pt-BR')}</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-gray-50/30 rounded-2xl border border-gray-100/30">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Despesa Mensal</span>
                <span className="text-sm font-black text-rose-400/70">R$ {stats.monthExpenses.toLocaleString('pt-BR')}</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-gray-50/30 rounded-2xl border border-gray-100/30">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">SALDO</span>
                <span className="text-sm font-black text-[#7a4a3b]">R$ {stats.balance.toLocaleString('pt-BR')}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderClientsView = () => (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-[#7a4a3b] tracking-tighter">Clientes</h1>
          <p className="text-sm font-light text-gray-500">Gestão de cadastro e prontuário</p>
        </div>
        <button onClick={() => { setEditingClient(undefined); setIsClientModalOpen(true); }} className="bg-[#7a4a3b] text-white px-6 py-3 rounded-2xl font-black uppercase text-xs shadow-lg shadow-rose-100 hover:bg-[#6b4134] transition-all flex items-center gap-2">
          <Plus size={18} /> Nova Cliente
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="BUSCAR POR NOME OU WHATSAPP..." className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-rose-200 outline-none text-[10px] font-black tracking-widest soft-shadow text-[#7a4a3b]" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <select className="px-4 py-3 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-rose-200 outline-none text-[10px] font-black text-[#7a4a3b] soft-shadow" value={profileFilter} onChange={(e) => setProfileFilter(e.target.value)}>
          <option value="Todos">TODOS OS PERFIS</option>
          {Object.values(MaternalProfile).map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {filteredClients.map(client => (
          <div key={client.id} className="bg-white p-5 rounded-xl border border-gray-100 soft-shadow flex justify-between items-center group hover:border-rose-100 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
                {client.profile === MaternalProfile.PREGNANT ? <Baby size={22} /> : <Heart size={22} />}
              </div>
              <div>
                <h3 className="font-black text-[#7a4a3b] text-sm tracking-tighter">{client.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                   <p className="text-[10px] text-gray-400 font-bold flex items-center gap-1"><Phone size={10} /> {client.phone}</p>
                   <span className="text-[9px] font-black bg-rose-50 text-rose-400 px-2 py-0.5 rounded-full uppercase tracking-widest">{client.profile}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => { setEditingClient(client); setIsClientModalOpen(true); }} className="p-3 text-gray-300 hover:text-[#7a4a3b] hover:bg-rose-50 rounded-xl transition-all"><Edit2 size={16} /></button>
              <button onClick={() => handleDeleteClient(client.id)} className="p-3 text-gray-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPlansView = () => (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-[#7a4a3b] tracking-tighter">Planos</h1>
          <p className="text-sm font-light text-gray-500">Defina seus pacotes profissionais</p>
        </div>
        <button onClick={() => { setEditingPlan(undefined); setIsPlanModalOpen(true); }} className="bg-[#7a4a3b] text-white px-6 py-3 rounded-2xl font-black uppercase text-xs shadow-lg shadow-rose-100 hover:bg-[#6b4134] transition-all flex items-center gap-2">
          <Plus size={18} /> Novo Plano
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map(plan => (
          <div key={plan.id} className="bg-white rounded-xl border border-gray-100 soft-shadow overflow-hidden flex flex-col group hover:border-rose-100 transition-all">
            <div className="p-8 flex-1">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-black text-[#7a4a3b] tracking-tighter">{plan.name}</h3>
                <p className="text-xl font-black text-[#7a4a3b]">R$ {plan.value.toLocaleString('pt-BR')}</p>
              </div>
              <p className="text-[10px] text-gray-400 font-bold mb-6 uppercase tracking-wider italic">"{plan.description}"</p>
              <div className="space-y-2">
                {plan.services.map((svc, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[11px] text-gray-600 font-bold">
                    <CheckCircle2 size={12} className="text-emerald-500" />
                    <span className="uppercase">{svc}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-8 py-4 bg-gray-50/50 border-t flex justify-between items-center">
               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{plan.status.toUpperCase()}</span>
               <div className="flex items-center gap-2">
                  <button onClick={() => { setEditingPlan(plan); setIsPlanModalOpen(true); }} className="p-2 text-gray-400 hover:text-[#7a4a3b] transition-colors"><Edit2 size={16} /></button>
                  <button onClick={() => handleDeletePlan(plan.id)} className="p-2 text-gray-400 hover:text-rose-600 transition-colors"><Trash2 size={16} /></button>
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderContent = () => {
    if (isLoading) return <div className="h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-rose-200" size={32} /></div>;
    switch(activeView) {
      case 'overview': return renderOverview();
      case 'clients': return renderClientsView();
      case 'plans': return renderPlansView();
      default: return <div className="text-center py-20 text-gray-400 font-black uppercase text-xs tracking-widest italic opacity-50">Módulo em desenvolvimento...</div>;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#fdfaf9]">
      <Sidebar activeView={activeView} setActiveView={setActiveView} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <main className="flex-1 md:ml-64 p-5 md:p-8 transition-all">
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 text-gray-400 hover:text-[#7a4a3b]"><Menu size={24}/></button>
            <h2 className="text-lg font-black text-[#7a4a3b] tracking-tight">Doula Dashboard</h2>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:text-rose-600 transition-colors text-xs font-black uppercase bg-white rounded-xl border border-rose-50 soft-shadow">
            <LogOut size={16} /> <span className="hidden sm:inline">Sair</span>
          </button>
        </header>
        <div className="max-w-5xl mx-auto">{renderContent()}</div>
        <ClientModal 
          isOpen={isClientModalOpen} isSaving={isSaving}
          onClose={() => { setIsClientModalOpen(false); setEditingClient(undefined); }} 
          onSave={handleSaveClient} initialData={editingClient} availablePlans={plans} 
        />
        <PlanModal
          isOpen={isPlanModalOpen} isSaving={isSaving}
          onClose={() => { setIsPlanModalOpen(false); setEditingPlan(undefined); }}
          onSave={handleSavePlan} initialData={editingPlan}
        />
      </main>
    </div>
  );
};

export default App;
