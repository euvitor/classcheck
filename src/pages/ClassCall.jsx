import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Camera, CheckCircle, ChevronLeft, User, X, Image as ImageIcon, Settings, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext'; 
import { supabase } from '../lib/supabase'; 

export default function ClassCall() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme(); 

  const fileInputRef = useRef(null);

  // Estados de Imagem e Modais
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Estados do Menu de Configurações
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const { date, turma, disciplina } = location.state || {
    date: new Date().toISOString().split('T')[0],
    turma: 'Turma de Teste',
    disciplina: 'Disciplina Teste'
  };

  const [students, setStudents] = useState([
    { id: 1, name: 'Ana Clara Souza', isPresent: false },
    { id: 2, name: 'Carlos Eduardo Lima', isPresent: false },
    { id: 3, name: 'João Silva Pereira', isPresent: false },
    { id: 4, name: 'Maria Fernanda Alves', isPresent: false },
    { id: 5, name: 'Pedro Henrique Costa', isPresent: false },
    { id: 6, name: 'Sofia Oliveira', isPresent: false },
    { id: 7, name: 'Timóteo Dias', isPresent: false },
    { id: 8, name: 'Ulisses Lima', isPresent: false },
    { id: 9, name: 'Victória Pereira', isPresent: false },
    { id: 10, name: 'Walter Carvalho', isPresent: false },
  ]);

  const presentesCount = students.filter(s => s.isPresent).length;

  const togglePresence = (id) => {
    setStudents(students.map(s => 
      s.id === id ? { ...s, isPresent: !s.isPresent } : s
    ));
  };

  const handleCaptureImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleSaveCall = async () => {
    if (!photoFile) {
      toast.warning("Registre a foto da turma antes de salvar!");
      setIsSaveModalOpen(false); 
      return;
    }

    setIsSaving(true);
    
    try {
      const fileExt = photoFile.name ? photoFile.name.split('.').pop() : 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('class_photos')
        .upload(fileName, photoFile);
        
      if (uploadError) throw uploadError;
      
      const { data: { publicUrl } } = supabase.storage
        .from('class_photos')
        .getPublicUrl(fileName);

      let classId;
      const { data: existingClass, error: findError } = await supabase
        .from('classes')
        .select('id')
        .eq('name', turma)
        .eq('discipline', disciplina)
        .maybeSingle(); 
        
      if (findError) throw findError;
        
      if (existingClass) {
        classId = existingClass.id;
      } else {
        const { data: newClass, error: classError } = await supabase
          .from('classes')
          .insert([{ name: turma, discipline: disciplina, professor_id: user.id }])
          .select()
          .single();
        if (classError) throw classError;
        classId = newClass.id;
      }

      const { data: existingStudents } = await supabase
        .from('students')
        .select('id, name')
        .eq('class_id', classId);

      let dbStudents = existingStudents || [];

      if (dbStudents.length === 0) {
        const studentsToInsert = students.map(s => ({ class_id: classId, name: s.name }));
        const { data: newStudents, error: studentError } = await supabase
          .from('students')
          .insert(studentsToInsert)
          .select();
        if (studentError) throw studentError;
        dbStudents = newStudents;
      }

      const { data: session, error: sessionError } = await supabase
        .from('attendance_sessions')
        .insert([{ class_id: classId, date: date, photo_url: publicUrl }])
        .select()
        .single();
        
      if (sessionError) throw sessionError;

      const recordsToInsert = students.map(localStudent => {
        const dbStudent = dbStudents.find(db => db.name === localStudent.name);
        return {
          session_id: session.id,
          student_id: dbStudent.id,
          is_present: localStudent.isPresent
        };
      });

      const { error: recordsError } = await supabase
        .from('attendance_records')
        .insert(recordsToInsert);

      if (recordsError) throw recordsError;

      setIsSaving(false);
      setIsSaveModalOpen(false);
      toast.success('Chamada salva com sucesso!');
      navigate('/'); 

    } catch (error) {
      console.error("Erro ao salvar a chamada:", error);
      toast.error("Erro ao salvar a chamada no banco.");
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans overflow-hidden transition-colors duration-300">
      
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        ref={fileInputRef}
        onChange={handleCaptureImage}
        className="hidden"
      />

      {/* 1. Cabeçalho Global */}
      <header className="flex items-center justify-between px-5 py-4 shrink-0 transition-colors">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/')} 
            className="p-2.5 bg-white dark:bg-slate-900 rounded-full text-slate-500 dark:text-slate-400 shadow-sm hover:text-slate-800 dark:hover:text-white hover:shadow-md transition-all mr-1"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
          <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl shadow-sm flex items-center justify-center transition-colors">
            <div className="w-5 h-5 bg-slate-800 dark:bg-emerald-500 rounded-md transform rotate-3 transition-colors"></div>
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight hidden sm:block transition-colors">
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
                  toggleTheme(); // Usa a função global!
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

      {/* 2. Título da Página e Botões de Ação */}
      <div className="flex items-center justify-between px-5 py-2 shrink-0 transition-colors">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white transition-colors">Nova Chamada</h2>
        
        <div className="flex gap-3">
          <button 
            onClick={() => fileInputRef.current.click()}
            className={`p-3 rounded-2xl transition-all shadow-sm flex items-center justify-center relative ${
              photoPreview 
                ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-emerald-100 dark:shadow-none' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:shadow-md'
            }`}
            title="Registrar Imagem"
          >
            <Camera size={20} strokeWidth={2.5} />
            {photoPreview && <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-emerald-50 dark:border-slate-900"></div>}
          </button>
          
          <button 
            onClick={() => setIsSaveModalOpen(true)}
            className="p-3 bg-slate-800 dark:bg-emerald-600 text-white rounded-2xl hover:bg-slate-700 dark:hover:bg-emerald-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
            title="Salvar Chamada"
          >
            <CheckCircle size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* 3. Sub Header Card (Informações da Turma) */}
      <div className="px-5 py-2 shrink-0 transition-colors">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgb(0,0,0,0.3)] flex justify-between items-center transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Turma</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{turma}</p>
          </div>
          <div className="w-px h-8 bg-slate-100 dark:bg-slate-800 transition-colors"></div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Data</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Cabeçalho da Lista */}
      <div className="flex justify-between px-6 pt-4 pb-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 transition-colors">
        <span>Aluno</span>
        <span>Presença <span className="text-emerald-500 dark:text-emerald-400 ml-1 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-md transition-colors">{presentesCount}/{students.length}</span></span>
      </div>

      {/* 5. Lista de Alunos */}
      <div className="flex-1 overflow-y-auto px-5 pb-8 space-y-3 transition-colors">
        {students.map((student) => (
          <div key={student.id} className="flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border border-transparent rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.02)] dark:shadow-[0_4px_20px_rgb(0,0,0,0.2)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-all">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500 transition-colors">
                <User size={18} />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors">{student.name}</span>
            </div>
            
            <button 
              onClick={() => togglePresence(student.id)}
              className={`relative w-12 h-7 rounded-full transition-colors duration-300 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 ${student.isPresent ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`}
            >
              <div className={`absolute top-1 w-5 h-5 rounded-full shadow-sm transition-transform duration-300 ${student.isPresent ? 'translate-x-6 bg-white' : 'translate-x-1 bg-white dark:bg-slate-400'}`}></div>
            </button>
          </div>
        ))}
      </div>

      {/* 6. MODAL DE SALVAR */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-4xl p-6 w-full max-w-sm shadow-2xl relative transition-colors">
            <button onClick={() => setIsSaveModalOpen(false)} className="absolute top-5 right-5 bg-slate-50 dark:bg-slate-800 p-2 rounded-full text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <X size={18} strokeWidth={2.5} />
            </button>
            
            <div className="text-center mb-6 mt-2">
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white transition-colors">Salvar Chamada</h2>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 transition-colors">Deseja registrar esta chamada?</p>
            </div>

            <div className="flex justify-between items-start mb-6">
              <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2 transition-colors">
                <p><span className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider block mb-0.5">Data</span> <span className="font-bold text-slate-700 dark:text-slate-200">{new Date(date).toLocaleDateString('pt-BR')}</span></p>
                <p><span className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider block mb-0.5">Turma</span> <span className="font-bold text-slate-700 dark:text-slate-200">{turma}</span></p>
                <p><span className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider block mb-0.5">Presença</span> <span className="font-bold text-emerald-500 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-md">{presentesCount}/{students.length}</span></p>
              </div>

              <div className="flex flex-col items-center">
                <span className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider block mb-1.5 transition-colors">Foto</span>
                <div 
                  onClick={() => {
                    setIsSaveModalOpen(false);
                    fileInputRef.current.click();
                  }}
                  className="w-24 h-24 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800 overflow-hidden cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Registro" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon size={28} className="text-slate-300 dark:text-slate-500" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-4 border-y border-slate-100 dark:border-slate-800 mb-5 transition-colors">
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400 transition-colors">Exportar Relatório</span>
              <div className="w-12 h-7 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center p-1 cursor-not-allowed opacity-60 transition-colors">
                <div className="w-5 h-5 bg-white dark:bg-slate-500 rounded-full shadow-sm transition-colors"></div>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setIsSaveModalOpen(false)}
                disabled={isSaving}
                className="flex-1 py-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm shadow-sm disabled:opacity-50"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveCall}
                disabled={isSaving}
                className="flex-1 py-3.5 bg-slate-800 dark:bg-emerald-600 text-white font-bold rounded-xl hover:bg-slate-700 dark:hover:bg-emerald-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 text-sm flex justify-center items-center disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlays para fechar menus */}
      {isSettingsOpen && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setIsSettingsOpen(false)}
        />
      )}

    </div>
  );
}