import { toast } from 'sonner';
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from "../lib/supabase";
import { FileText, Plus, Settings, LogOut, Moon, Sun, X, Loader2, MoreVertical, Trash2, Eye,Image as ImageIcon } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Estados de Dados do Banco
  const [calls, setCalls] = useState([]);
  const [isLoadingCalls, setIsLoadingCalls] = useState(true);

  // Estados de UI e Modais
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNewCallModalOpen, setIsNewCallModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [viewingCall, setViewingCall] = useState(null);
  
  // Estado para controlar o Modal de Exclusão
  const [callToDelete, setCallToDelete] = useState(null);

  // Estados do Formulário de Nova Chamada
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [turma, setTurma] = useState("");
  const [disciplina, setDisciplina] = useState("");

  const fetchCalls = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoadingCalls(true);
      const { data, error } = await supabase
        .from("attendance_sessions")
        .select(
          `
          id,
          date,
          photo_url,
          classes (name, discipline),
          attendance_records (is_present)
        `,
        )
        .order("date", { ascending: false });

      if (error) throw error;

      const formattedCalls = data.map((session) => {
        const records = session.attendance_records || [];
        const total = records.length;
        const present = records.filter((r) => r.is_present).length;
        const percent = total > 0 ? Math.round((present / total) * 100) : 0;

        return {
          id: session.id,
          shortId: session.id.substring(0, 5),
          date: new Date(session.date).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
          }),
          turma: session.classes?.name || "Sem turma",
          disciplina: session.classes?.discipline || "Sem disciplina",
          photo_url: session.photo_url,
          present,
          total,
          percent: `${percent}%`,
        };
      });

      setCalls(formattedCalls);
    } catch (error) {
      console.error("Erro ao buscar chamadas:", error);
    } finally {
      setIsLoadingCalls(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCalls();
  }, [fetchCalls]);

  const executeDelete = async () => {
    if (!callToDelete) return;

    try {
      const { error } = await supabase
        .from("attendance_sessions")
        .delete()
        .eq("id", callToDelete);
        
      if (error) throw error;
      
      setCalls(calls.filter((call) => call.id !== callToDelete));
      setCallToDelete(null); 
      toast.success("Chamada excluída!");
    } catch (error) {
      console.error("Erro ao excluir:", error);
      toast.error("Erro ao excluir chamada.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleCreateCall = (e) => {
    e.preventDefault();
    setIsNewCallModalOpen(false);
    navigate("/chamada", { state: { date, turma, disciplina } });
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans overflow-hidden transition-colors duration-300">
      
      {/* 1. Cabeçalho Global */}
      <header className="flex items-center justify-between px-5 py-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl shadow-sm flex items-center justify-center transition-colors">
            <div className="w-5 h-5 bg-slate-800 dark:bg-emerald-500 rounded-md transform rotate-3 transition-colors"></div>
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight transition-colors">
            ClassCheck
          </h1>
        </div>

        <div className="relative flex justify-end">
          <button
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-2.5 bg-white dark:bg-slate-900 rounded-full text-slate-500 dark:text-slate-400 shadow-sm hover:text-slate-800 dark:hover:text-white hover:shadow-md transition-all"
          >
            <Settings size={20} />
          </button>

          {isSettingsOpen && (
            <div className="absolute top-14 right-0 bg-white dark:bg-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] rounded-2xl w-48 z-50 overflow-hidden border border-transparent dark:border-slate-800 transition-colors">
              <button
                onClick={() => {
                  toggleTheme();
                }}
                className="w-full text-left px-5 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-50 dark:border-slate-800 transition-colors"
              >
                {isDarkMode ? (
                  <Sun size={18} className="text-amber-500" />
                ) : (
                  <Moon size={18} className="text-indigo-400" />
                )}
                Modo {isDarkMode ? "Claro" : "Escuro"}
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-5 py-3.5 text-sm font-medium text-red-600 dark:text-red-400 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={18} /> Sair
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 2. Título e Botões de Ação */}
      <div className="flex items-center justify-between px-5 py-2 shrink-0">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white transition-colors">Chamadas</h2>
        <div className="flex gap-3">
          <button
            className="p-3 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-2xl shadow-sm hover:shadow-md transition-all"
            title="Relatórios (MVP)"
          >
            <FileText size={20} strokeWidth={2.5} />
          </button>
          <button
            onClick={() => setIsNewCallModalOpen(true)}
            className="p-3 bg-slate-800 dark:bg-emerald-600 text-white rounded-2xl hover:bg-slate-700 dark:hover:bg-emerald-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 3. Cabeçalho da Tabela */}
      <div className="px-5 pt-4 pb-2 flex text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 transition-colors">
        <div className="w-12 text-center">#</div>
        <div className="flex-1 flex px-3">
          <div className="flex-1">Data/Turma</div>
          <div className="flex-[1.5]">Disciplina</div>
          <div className="w-21 text-right pr-2">Presença</div>
        </div>
      </div>

      {/* 4. Lista de Chamadas */}
      <div className="flex-1 overflow-y-auto px-5 pb-8 space-y-3.5">
        {isLoadingCalls ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 space-y-3">
            <Loader2 className="animate-spin text-slate-300 dark:text-slate-600" size={36} />
            <p className="text-sm font-medium">Buscando chamadas...</p>
          </div>
        ) : calls.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 text-center px-4">
            <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-sm mb-3 transition-colors">
              <FileText size={24} className="text-slate-300 dark:text-slate-600" />
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              Nenhuma chamada registrada
            </p>
            <p className="text-xs mt-1 text-slate-400 dark:text-slate-500 max-w-50">
              Toque no botão "+" acima para criar a primeira chamada.
            </p>
          </div>
        ) : (
          calls.map((call) => (
            <div key={call.id} className="relative group">
              <div className="flex shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgb(0,0,0,0.3)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-shadow rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
                <div className="w-8 flex justify-center items-center shrink-0 bg-slate-800 dark:bg-emerald-600 text-white font-bold text-[10px] tracking-widest border-r border-slate-700 dark:border-emerald-700 transition-colors">
                  <span className="[writing-mode:vertical-rl] -rotate-180 py-2">
                    {call.shortId}
                  </span>
                </div>

                <div className="flex-1 p-3 flex items-center bg-white dark:bg-slate-900 transition-colors">
                  <div className="flex-1 flex flex-col justify-center px-2">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {call.date}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
                      {call.turma}
                    </span>
                  </div>

                  <div className="w-px h-8 bg-slate-100 dark:bg-slate-800 mx-1 rounded-full transition-colors"></div>

                  <div className="flex-[1.5] flex items-center px-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug line-clamp-2">
                      {call.disciplina}
                    </span>
                  </div>

                  <div className="w-px h-8 bg-slate-100 dark:bg-slate-800 mx-1 rounded-full transition-colors"></div>

                  <div className="w-21 flex items-center justify-between pl-2">
                    <div className="flex flex-col items-end flex-1">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {call.present}/{call.total}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-500 dark:text-emerald-400 mt-0.5">
                        {call.percent}
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        setActiveMenuId(activeMenuId === call.id ? null : call.id)
                      }
                      className="ml-1 p-1.5 text-slate-300 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dropdown de Opções */}
              {activeMenuId === call.id && (
                <div className="absolute right-0 top-14 bg-white dark:bg-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)] rounded-2xl w-40 z-20 overflow-hidden border border-slate-50 dark:border-slate-800 transition-colors">
                  <button
                    onClick={() => {
                      setViewingCall(call);
                      setActiveMenuId(null);
                    }}
                    className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-50 dark:border-slate-800 transition-colors"
                  >
                    <Eye size={16} className="text-indigo-400" /> Visualizar
                  </button>
                  <button
                    onClick={() => {
                      setCallToDelete(call.id);
                      setActiveMenuId(null);
                    }}
                    className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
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
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-4xl p-6 w-full max-w-sm shadow-2xl transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">
                Nova Chamada
              </h2>
              <button
                onClick={() => setIsNewCallModalOpen(false)}
                className="bg-slate-50 dark:bg-slate-800 p-2 rounded-full text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCall} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1.5 ml-1">
                  Data
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-transparent rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:border-slate-300 dark:focus:border-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 transition-all text-sm font-medium text-slate-700 dark:text-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1.5 ml-1">
                  Turma
                </label>
                <select
                  value={turma}
                  onChange={(e) => setTurma(e.target.value)}
                  className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-transparent rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:border-slate-300 dark:focus:border-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 transition-all text-sm font-medium text-slate-700 dark:text-slate-200"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="Noturno B">Noturno B</option>
                  <option value="Vespertino A">Vespertino A</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1.5 ml-1">
                  Disciplina
                </label>
                <select
                  value={disciplina}
                  onChange={(e) => setDisciplina(e.target.value)}
                  className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-transparent rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:border-slate-300 dark:focus:border-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 transition-all text-sm font-medium text-slate-700 dark:text-slate-200"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="AI for Beginners">AI for Beginners</option>
                  <option value="Lógica Avançada">Lógica Avançada</option>
                </select>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsNewCallModalOpen(false)}
                  className="flex-1 py-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm shadow-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-slate-800 dark:bg-emerald-600 text-white font-bold rounded-xl hover:bg-slate-700 dark:hover:bg-emerald-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 text-sm"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE VISUALIZAÇÃO DA CHAMADA */}
      {viewingCall && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-4xl overflow-hidden w-full max-w-sm shadow-2xl relative transition-colors">
            <button
              onClick={() => setViewingCall(null)}
              className="absolute top-4 right-4 z-10 bg-white/90 dark:bg-slate-800/90 p-2 rounded-full text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition backdrop-blur-md shadow-md"
            >
              <X size={18} strokeWidth={2.5} />
            </button>

            <div className="w-full h-56 bg-slate-100 dark:bg-slate-800 flex items-center justify-center transition-colors">
              {viewingCall.photo_url ? (
                <img
                  src={viewingCall.photo_url}
                  alt="Turma"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon size={48} className="text-slate-300 dark:text-slate-600" />
              )}
            </div>

            <div className="p-6">
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mb-1 transition-colors">
                {viewingCall.turma}
              </h3>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-6 transition-colors">
                {viewingCall.disciplina}
              </p>

              <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 transition-colors">
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wide">
                    Data
                  </p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">
                    {viewingCall.date}
                  </p>
                </div>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-600 transition-colors"></div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wide">
                    Presença
                  </p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">
                    {viewingCall.present}/{viewingCall.total}
                    <span className="text-emerald-500 dark:text-emerald-400 ml-1.5 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-md transition-colors">
                      {viewingCall.percent}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
      {callToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-4xl p-6 w-full max-w-sm shadow-2xl text-center transition-colors">
            
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500 dark:text-red-400 transition-colors">
              <Trash2 size={28} strokeWidth={2.5} />
            </div>
            
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white mb-2 transition-colors">Excluir Chamada?</h2>
            
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-6 px-2 transition-colors">
              Tem certeza que deseja excluir este registro? Essa ação não poderá ser desfeita.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setCallToDelete(null)}
                className="flex-1 py-3.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={executeDelete}
                className="flex-1 py-3.5 bg-red-500 dark:bg-red-600 text-white font-bold rounded-xl hover:bg-red-600 dark:hover:bg-red-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 text-sm"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlays para fechar menus dropdown */}
      {(isSettingsOpen || activeMenuId) && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => {
            setIsSettingsOpen(false);
            setActiveMenuId(null);
          }}
        />
      )}
    </div>
  );
}