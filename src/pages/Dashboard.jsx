import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { FileText, Plus, Settings, LogOut, Moon, Sun, X } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Estados de UI
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Estados do Modal de Nova Chamada
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [turma, setTurma] = useState('');
  const [disciplina, setDisciplina] = useState('');

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

const handleCreateCall = (e) => {
    e.preventDefault();
    setIsModalOpen(false);
    // Redireciona para a tela de chamada enviando os dados do formulário
    navigate('/chamada', { state: { date, turma, disciplina } });
  };

  // Dados mockados baseados na sua imagem do Figma
  const mockCalls = [
    { id: '123', date: '16/10/26', turma: 'Noturno B', disciplina: 'AI for Beginners - Iniciação com Ferram...', present: 20, total: 23, percent: '86%' },
    { id: '124', date: '16/10/26', turma: 'Noturno B', disciplina: 'AI for Beginners - Iniciação com Ferram...', present: 20, total: 23, percent: '86%' },
    { id: '125', date: '16/10/26', turma: 'Noturno B', disciplina: 'AI for Beginners - Iniciação com Ferram...', present: 20, total: 23, percent: '86%' },
    { id: '126', date: '16/10/26', turma: 'Noturno B', disciplina: 'AI for Beginners - Iniciação com Ferram...', present: 20, total: 23, percent: '86%' },
    { id: '127', date: '16/10/26', turma: 'Noturno B', disciplina: 'AI for Beginners - Iniciação com Ferram...', present: 20, total: 23, percent: '86%' },
    { id: '128', date: '16/10/26', turma: 'Noturno B', disciplina: 'AI for Beginners - Iniciação com Ferram...', present: 20, total: 23, percent: '86%' },
  ];

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      {/* 1. Cabeçalho Global (Fixo) */}
      <header className="flex items-center justify-between p-4 shrink-0 bg-white border-b border-slate-100">
        <div className="w-10"></div>
        <h1 className="text-xl font-bold text-slate-700">ClassCheck</h1>
        <div className="relative w-10 flex justify-end">
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-2 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <Settings size={22} />
          </button>

          {/* Menu de Configurações Dropdown */}
          {isSettingsOpen && (
            <div className="absolute top-12 right-0 bg-white border border-slate-200 shadow-lg rounded-md w-48 z-50 overflow-hidden">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="w-full text-left px-4 py-3 text-sm text-slate-700 flex items-center gap-3 hover:bg-slate-50 border-b border-slate-100"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                Modo {isDarkMode ? 'Claro' : 'Escuro'}
              </button>
              <button 
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-sm text-red-600 flex items-center gap-3 hover:bg-red-50"
              >
                <LogOut size={18} />
                Sair
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 2. Título da Página e Botões de Ação (Fixo) */}
      <div className="flex items-center justify-between px-4 py-5 shrink-0 bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-600">Chamadas</h2>
        <div className="flex gap-3">
          {/*Botão Relatórios (Fora do MVP)*/}
          <button 
            className="p-2 border-2 border-slate-400 text-slate-500 rounded-md hover:bg-slate-200 transition-colors"
            title="Relatórios (MVP)"
          >
            <FileText size={20} strokeWidth={2.5} />
          </button>
          
          {/*Botão Adicionar chamada*/}
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="p-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors shadow-sm"
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 3. Cabeçalho da Tabela (Fixo) */}
      <div className="px-4 pb-2 flex text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
        <div className="w-12 text-center">#</div>
        <div className="flex-1 flex px-2">
          <div className="flex-1">Data/Turma</div>
          <div className="flex-[1.5]">Disciplina</div>
          <div className="w-16 text-right">Presença</div>
        </div>
      </div>

      {/* 4. Lista de Chamadas (Área de Rolagem) */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3">
        {mockCalls.map((call, index) => (
          <div key={index} className="flex items-stretch gap-2">
            <div className="w-12 flex flex-col justify-center items-center shrink-0">
              <div className="bg-slate-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-sm font-bold shadow-sm">
                {call.id}
              </div>
            </div>
            <div className="flex-1 bg-white border border-slate-200 rounded-md shadow-sm flex overflow-hidden">
              <div className="flex-1 p-2 border-r border-slate-100 flex flex-col justify-center">
                <span className="text-sm text-slate-700">{call.date}</span>
                <span className="text-xs text-slate-400">{call.turma}</span>
              </div>
              <div className="flex-[1.5] p-2 border-r border-slate-100 flex items-center">
                <span className="text-sm text-slate-600 leading-snug line-clamp-2">
                  {call.disciplina}
                </span>
              </div>
              <div className="w-16 p-2 flex flex-col items-end justify-center bg-slate-50">
                <span className="text-sm text-slate-700">{call.present}/{call.total}</span>
                <span className="text-xs text-slate-400">{call.percent}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL DE NOVA CHAMADA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-700">Nova Chamada</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateCall} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Data</label>
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 text-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-slate-50"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Turma</label>
                <select 
                  value={turma}
                  onChange={(e) => setTurma(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 text-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-slate-50"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="Noturno B">Noturno B</option>
                  <option value="Vespertino A">Vespertino A</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Disciplina</label>
                <select 
                  value={disciplina}
                  onChange={(e) => setDisciplina(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 text-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-slate-50"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="AI for Beginners">AI for Beginners</option>
                  <option value="Lógica Avançada">Lógica Avançada</option>
                </select>
              </div>

              {/* Botão Switch Desativado (Fora do MVP) */}
              <div className="flex items-center justify-between py-3 border-y border-slate-100 mt-2">
                <span className="text-sm font-medium text-slate-500">Enviar link remoto (Fora do MVP)</span>
                <div className="w-11 h-6 bg-slate-200 rounded-full flex items-center p-1 cursor-not-allowed opacity-60">
                  <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2.5 bg-slate-600 text-white font-medium rounded-lg hover:bg-slate-700 transition shadow-sm text-sm"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clicar fora fecha o menu de configurações */}
      {isSettingsOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsSettingsOpen(false)}
        />
      )}

    </div>
  );
}