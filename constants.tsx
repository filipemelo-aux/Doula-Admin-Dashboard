
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  DollarSign, 
  Receipt, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import { ViewType, Plan, Client, MaternalProfile, PlanType, PaymentMethod, PaymentStatus, Revenue, Expense } from './types';

export const NAV_ITEMS = [
  { id: 'overview' as ViewType, label: 'Visão Geral', icon: <LayoutDashboard size={20} /> },
  { id: 'clients' as ViewType, label: 'Clientes', icon: <Users size={20} /> },
  { id: 'plans' as ViewType, label: 'Planos', icon: <Package size={20} /> },
  { id: 'finance' as ViewType, label: 'Receitas', icon: <DollarSign size={20} /> },
  { id: 'expenses' as ViewType, label: 'Despesas', icon: <Receipt size={20} /> },
  { id: 'reports' as ViewType, label: 'Relatórios', icon: <BarChart3 size={20} /> },
  { id: 'settings' as ViewType, label: 'Configurações', icon: <Settings size={20} /> },
];

export const MOCK_PLANS: Plan[] = [
  {
    id: 'p1',
    name: 'Básico',
    description: 'Acompanhamento essencial para o parto',
    value: 1200,
    services: ['2 Visitas Pré-parto', 'Acompanhamento no Parto'],
    status: 'Ativo'
  },
  {
    id: 'p2',
    name: 'Intermediário',
    description: 'Acompanhamento completo pré e pós parto',
    value: 2400,
    services: ['4 Visitas Pré-parto', 'Acompanhamento no Parto', '1 Visita Pós-parto'],
    status: 'Ativo'
  },
  {
    id: 'p3',
    name: 'Completo',
    description: 'A experiência Doula Premium',
    value: 3500,
    services: ['6 Visitas Pré-parto', 'Acompanhamento no Parto', '3 Visitas Pós-parto', 'Consultoria Amamentação'],
    status: 'Ativo'
  }
];

export const MOCK_CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Ana Silva',
    phone: '(11) 98888-7777',
    cpf: '123.456.789-00',
    address: { street: 'Rua das Flores', number: '123', neighborhood: 'Jardins', city: 'São Paulo', state: 'SP', zipCode: '01234-567' },
    companionName: 'Roberto Silva',
    companionPhone: '(11) 97777-6666',
    profile: MaternalProfile.PREGNANT,
    pregnancyWeeks: 28,
    planId: 'p3',
    paymentMethod: PaymentMethod.PIX,
    paymentStatus: PaymentStatus.PAID,
    contractDate: '2023-10-15',
    totalValue: 3500,
    paidValue: 3500,
  },
  {
    id: '2',
    name: 'Mariana Costa',
    phone: '(21) 99999-8888',
    cpf: '987.654.321-11',
    address: { street: 'Av. Atlântica', number: '500', neighborhood: 'Copacabana', city: 'Rio de Janeiro', state: 'RJ', zipCode: '22010-000' },
    companionName: 'Carlos Costa',
    companionPhone: '(21) 98888-5555',
    profile: MaternalProfile.TRYING,
    planId: 'p1',
    paymentMethod: PaymentMethod.CARD,
    paymentStatus: PaymentStatus.PENDING,
    contractDate: '2023-12-01',
    totalValue: 1200,
    paidValue: 0,
  }
];

export const MOCK_REVENUES: Revenue[] = [
  { id: 'r1', clientId: '1', clientName: 'Ana Silva', planName: 'Completo', amount: 3500, paymentMethod: PaymentMethod.PIX, date: '2023-10-15', status: 'Recebido', dpp: '15/05/2024', installments: 1 },
  { id: 'r2', clientId: '2', clientName: 'Mariana Costa', planName: 'Básico', amount: 1200, paymentMethod: PaymentMethod.CARD, date: '2023-12-01', status: 'A receber', dpp: '10/08/2024', installments: 3 },
];

export const MOCK_EXPENSES: Expense[] = [
  { id: 'e1', description: 'Materiais de Apoio', category: 'Material hospitalar', amount: 150.50, date: '2023-12-05', paymentMethod: PaymentMethod.PIX },
  { id: 'e2', description: 'Curso de Especialização', category: 'Outros', amount: 800.00, date: '2023-11-15', paymentMethod: PaymentMethod.TRANSFER },
  { id: 'e3', description: 'Social Media Dezembro', category: 'Social media', amount: 450.00, date: '2023-12-01', paymentMethod: PaymentMethod.TRANSFER },
];
