
import React from 'react';
import { NAV_ITEMS } from '../constants';
import { ViewType } from '../types';
import { X } from 'lucide-react';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isOpen, setIsOpen }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`
        fixed left-0 top-0 h-screen bg-white border-r border-rose-100 flex flex-col shadow-sm z-50 transition-transform duration-300 ease-in-out
        w-64 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}>
        <div className="p-6 border-b border-rose-50 mb-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              {/* Perfil do Usuário como Header Principal */}
              <div className="flex items-center gap-3 p-1">
                <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-[#7a4a3b] font-black text-base border-2 border-white shadow-sm">
                  DM
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-black text-[#7a4a3b]">Doula Maria</span>
                  <span className="text-[10px] font-bold text-rose-400 uppercase tracking-tighter">Administradora</span>
                </div>
              </div>
              
              <button 
                onClick={() => setIsOpen(false)}
                className="md:hidden p-2 text-gray-400 hover:text-rose-500 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 py-2 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                activeView === item.id
                  ? 'bg-[#7a4a3b] text-white shadow-md shadow-rose-200'
                  : 'text-gray-500 hover:bg-rose-50 hover:text-[#7a4a3b]'
              }`}
            >
              <span className={activeView === item.id ? 'text-white' : 'text-gray-400 group-hover:text-[#7a4a3b]'}>
                {item.icon}
              </span>
              <span className="font-bold text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-rose-50">
          <div className="bg-gradient-to-br from-rose-50/50 to-orange-50/30 p-4 rounded-xl border border-rose-100/50">
            <p className="text-[10px] font-black text-[#7a4a3b] mb-1 italic uppercase tracking-widest opacity-60">Dica da Doula</p>
            <p className="text-[11px] text-[#7a4a3b]/70 font-medium leading-relaxed">
              "O nascimento é o único encontro às cegas onde você tem certeza que encontrará o amor."
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
