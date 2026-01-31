
export enum MaternalProfile {
  TRYING = 'Tentante',
  PREGNANT = 'Gestante',
  NURSING = 'Puérpera'
}

export enum PlanType {
  BASIC = 'Básico',
  INTERMEDIATE = 'Intermediário',
  COMPLETE = 'Completo'
}

export enum PaymentMethod {
  PIX = 'Pix',
  CARD = 'Cartão',
  CASH = 'Dinheiro',
  TRANSFER = 'Transferência'
}

export enum PaymentStatus {
  PENDING = 'Pendente',
  PAID = 'Pago',
  PARTIAL = 'Parcial'
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  value: number;
  services: string[];
  status: 'Ativo' | 'Inativo';
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  cpf: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  companionName: string;
  companionPhone: string;
  profile: MaternalProfile;
  pregnancyWeeks?: number;
  dpp?: string; // Data Provável do Parto
  planId: string; // Linked to Plan.id
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  installments?: number; // Número de parcelas
  contractDate: string;
  totalValue: number;
  paidValue: number;
}

export interface Revenue {
  id: string;
  clientId: string;
  clientName: string;
  planName: string;
  serviceDescription?: string; // Novo campo para descrição manual
  amount: number;
  paidAmount?: number; // Valor já pago
  paymentMethod: PaymentMethod;
  date: string;
  status: 'Recebido' | 'A receber' | 'Parcial';
  dpp?: string; // Data Provável do Parto
  installments?: number;
}

export interface Expense {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export type ViewType = 'overview' | 'clients' | 'plans' | 'finance' | 'expenses' | 'reports' | 'settings';
