import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { FileText, Plus, Settings, LogOut, Moon, Sun, X, Loader2, MoreVertical, Trash2, Eye, Image as ImageIcon } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Estados de Dados do Banco
  const [calls, setCalls] = useState([]);
  const [isLoadingCalls, setIsLoadingCalls] = useState(true);

  // Estados de UI e Modais
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isNewCallModalOpen, setIsNewCallModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null); // Controla qual menu de opções está aberto
  const [viewingCall, setViewingCall] = useState(null); // Controla o modal de visualização

  // Estados do Formulário de Nova Chamada
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [turma, setTurma] = useState('');
  const [disciplina, setDisciplina] = useState('');

  // Busca as chamadas REAIS e calcula a porcentagem
  const fetchCalls = async () => {
    if (!user) return;
    try {
      setIsLoadingCalls(true);
      const { data, error } = await supabase
        .from('attendance_sessions')
        .select(`
          id,
          date,
          photo_url,
          classes (name, discipline),
          attendance_records (is_present)
        `)
        .order('date', { ascending: false });

      if (error) throw error;
      
      const formattedCalls = data.map((session) => {
        // Cálculo real de presença
        const records = session.attendance_records || [];
        const total = records.length;
        const present = records.filter(r => r.is_present).length;
        const percent = total > 0 ? Math.round((present / total) * 100) : 0;

        return {
          id: session.id, // ID completo para podermos excluir
          shortId: session.id.substring(0, 5),
          date: new Date(session.date).toLocaleDateString('pt-BR'),
          turma: session.classes?.name || 'Sem turma',
          disciplina: session.classes?.discipline || 'Sem disciplina',
          photo_url: session.photo_url,
          present,
          total,
          percent: `${percent}%`
        };
      });

      setCalls(formattedCalls);
    } catch (error) {
      console.error('Erro ao buscar chamadas:', error);
    } finally {
      setIsLoadingCalls(false);
    }
  };

  useEffect(() => {
    fetchCalls();
  }, [user]);

  // Função para Excluir Chamada
  const handleDeleteCall = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir esta chamada? Os dados não poderão ser recuperados.")) return;
    
    try {
      const { error } = await supabase.from('attendance_sessions').delete().eq('id', id);
      if (error) throw error;
      
      // Atualiza a lista na tela sem precisar recarregar a página
      setCalls(calls.filter(call => call.id !== id));
      setActiveMenuId(null);
    } catch (error) {
      console.error("Erro ao excluir:", error);
      alert("Erro ao excluir chamada.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleCreateCall = (e) => {
    e.preventDefault();
    setIsNewCallModalOpen(false);
    navigate('/chamada', { state: { date, turma, disciplina } });
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      {/* 1. Cabeçalho Global */}
      <header className="flex items-center justify-between p-4 shrink-0 bg-white border-b border-slate-100">
        <div className="w-10"></div>
        <h1 className="text-xl font-bold text-slate-700">ClassCheck</h1>
        <div className="relative w-10 flex justify-end">
          <button onClick={() => setIsSettingsOpen(!isSettingsOpen)} className="p-2 text-slate-500 hover:text-slate-800 transition-colors">
            <Settings size={22} />
          </button>

          {isSettingsOpen && (
            <div className="absolute top-12 right-0 bg-white border border-slate-200 shadow-lg rounded-md w-48 z-50 overflow-hidden">
              <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-full text-left px-4 py-3 text-sm text-slate-700 flex items-center gap-3 hover:bg-slate-50 border-b border-slate-100">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />} Modo {isDarkMode ? 'Claro' : 'Escuro'}
              </button>
              <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-sm text-red-600 flex items-center gap-3 hover:bg-red-50">
                <LogOut size={18} /> Sair
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 2. Título da Página e Botões de Ação */}
      <div className="flex items-center justify-between px-4 py-5 shrink-0 bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-600">Chamadas</h2>
        <div className="flex gap-3">
          <button className="p-2 border-2 border-slate-400 text-slate-500 rounded-md hover:bg-slate-200 transition-colors" title="Relatórios (MVP)">
            <FileText size={20} strokeWidth={2.5} />
          </button>
          <button onClick={() => setIsNewCallModalOpen(true)} className="p-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors shadow-sm">
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 3. Cabeçalho da Tabela */}
      <div className="px-4 pb-2 flex text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
        <div className="w-12 text-center">#</div>
        <div className="flex-1 flex px-2">
          <div className="flex-1">Data/Turma</div>
          <div className="flex-[1.5]">Disciplina</div>
          <div className="w-16 text-right">Presença</div>
        </div>
      </div>

      {/* 4. Lista de Chamadas */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3">
        {isLoadingCalls ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
            <Loader2 className="animate-spin" size={32} />
            <p className="text-sm">Buscando chamadas...</p>
          </div>
        ) : calls.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center px-4">
            <p className="text-sm">Nenhuma chamada registrada.</p>
            <p className="text-xs mt-1">Clique no botão "+" acima para criar a primeira chamada das suas turmas.</p>
          </div>
        ) : (
          calls.map((call) => (
            <div key={call.id} className="flex items-stretch gap-2 relative">
              <div className="w-12 flex flex-col justify-center items-center shrink-0">
                <div className="bg-slate-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-xs font-bold shadow-sm">
                  {call.shortId}
                </div>
              </div>
              <div className="flex-1 bg-white border border-slate-200 rounded-md shadow-sm flex overflow-visible">
                <div className="flex-1 p-2 border-r border-slate-100 flex flex-col justify-center">
                  <span className="text-sm text-slate-700 font-medium">{call.date}</span>
                  <span className="text-[11px] text-slate-500 line-clamp-1">{call.turma}</span>
                </div>
                <div className="flex-[1.5] p-2 border-r border-slate-100 flex items-center">
                  <span className="text-xs text-slate-600 leading-snug line-clamp-2">{call.disciplina}</span>
                </div>
                
                {/* Coluna Presença + Botão de Opções */}
                <div className="w-[84px] p-2 flex items-center justify-between bg-slate-50 rounded-r-md">
                  <div className="flex flex-col items-end flex-1">
                    <span className="text-xs font-semibold text-slate-700">{call.present}/{call.total}</span>
                    <span className="text-[10px] text-slate-500">{call.percent}</span>
                  </div>
                  
                  {/* Botão Três Pontinhos */}
                  <button 
                    onClick={() => setActiveMenuId(activeMenuId === call.id ? null : call.id)}
                    className="ml-1 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                  >
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>

              {/* Menu Dropdown de Opções */}
              {activeMenuId === call.id && (
                <div className="absolute right-0 top-12 bg-white border border-slate-200 shadow-xl rounded-md w-40 z-20 overflow-hidden">
                  <button 
                    onClick={() => { setViewingCall(call); setActiveMenuId(null); }}
                    className="w-full text-left px-4 py-3 text-sm text-slate-700 flex items-center gap-3 hover:bg-slate-50 border-b border-slate-100"
                  >
                    <Eye size={16} /> Visualizar
                  </button>
                  <button 
                    onClick={() => handleDeleteCall(call.id)}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 flex items-center gap-3 hover:bg-red-50"
                  >
                    <Trash2 size={16} /> Excluir
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* MODAL DE NOVA CHAMADA */}
      {isNewCallModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-700">Nova Chamada</h2>
              <button onClick={() => setIsNewCallModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateCall} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Data</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2.5 border border-slate-200 text-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-slate-50" required />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Turma</label>
                <select value={turma} onChange={(e) => setTurma(e.target.value)} className="w-full p-2.5 border border-slate-200 text-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-slate-50" required>
                  <option value="">Selecione...</option>
                  <option value="Noturno B">Noturno B</option>
                  <option value="Vespertino A">Vespertino A</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Disciplina</label>
                <select value={disciplina} onChange={(e) => setDisciplina(e.target.value)} className="w-full p-2.5 border border-slate-200 text-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-slate-50" required>
                  <option value="">Selecione...</option>
                  <option value="AI for Beginners">AI for Beginners</option>
                  <option value="Lógica Avançada">Lógica Avançada</option>
                </select>
              </div>

              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => setIsNewCallModalOpen(false)} className="flex-1 py-2.5 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition text-sm">Cancelar</button>
                <button type="submit" className="flex-1 py-2.5 bg-slate-600 text-white font-medium rounded-lg hover:bg-slate-700 transition shadow-sm text-sm">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE VISUALIZAÇÃO DA CHAMADA */}
      {viewingCall && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl overflow-hidden w-full max-w-sm shadow-2xl">
            {/* Imagem da Turma */}
            <div className="w-full h-48 bg-slate-200 flex items-center justify-center relative">
              {viewingCall.photo_url ? (
                <img src={viewingCall.photo_url} alt="Turma" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon size={40} className="text-slate-400" />
              )}
              <button onClick={() => setViewingCall(null)} className="absolute top-3 right-3 bg-white/80 p-1.5 rounded-full text-slate-800 hover:bg-white transition backdrop-blur-md shadow-sm">
                <X size={18} />
              </button>
            </div>
            
            {/* Dados da Turma */}
            <div className="p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-1">{viewingCall.turma}</h3>
              <p className="text-sm text-slate-500 mb-4">{viewingCall.disciplina}</p>
              
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Data</p>
                  <p className="text-sm font-medium text-slate-700">{viewingCall.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-semibold uppercase">Presença</p>
                  <p className="text-sm font-bold text-slate-700">{viewingCall.present}/{viewingCall.total} <span className="text-green-600 ml-1">({viewingCall.percent})</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clicar fora fecha menus abertos */}
      {(isSettingsOpen || activeMenuId) && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => { setIsSettingsOpen(false); setActiveMenuId(null); }}
        />
      )}
    </div>
  );
}