import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Camera, CheckCircle, ChevronLeft, User, X, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase'; // <-- Descomentado!

export default function ClassCall() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const fileInputRef = useRef(null);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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
    { id: 7, name: 'Timóteo Dias ', isPresent: false },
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

  // O "Motor" Real do Sistema
  const handleSaveCall = async () => {
    // 1. Validação de UX: Não deixa salvar sem a foto
    if (!photoFile) {
      alert("Por favor, registre a foto da turma antes de salvar a chamada!");
      setIsSaveModalOpen(false); // Fecha o modal pra pessoa tirar a foto
      return;
    }

    setIsSaving(true);
    
    try {
      // 2. Upload da imagem para o Storage
      const fileExt = photoFile.name ? photoFile.name.split('.').pop() : 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('class_photos')
        .upload(fileName, photoFile);
        
      if (uploadError) throw uploadError;
      
      const { data: { publicUrl } } = supabase.storage
        .from('class_photos')
        .getPublicUrl(fileName);

      // 3. Garantir que a Turma existe no banco (Find or Create)
      let classId;
      const { data: existingClass, error: findError } = await supabase
        .from('classes')
        .select('id')
        .eq('name', turma)
        .eq('discipline', disciplina)
        .maybeSingle(); // maybeSingle não gera erro 406 se vier vazio
        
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

      // 4. Garantir que os Alunos existem no banco para essa turma (Truque do MVP)
      const { data: existingStudents } = await supabase
        .from('students')
        .select('id, name')
        .eq('class_id', classId);

      let dbStudents = existingStudents || [];

      // Se a turma for nova e não tiver alunos no banco, inserimos a nossa lista mockada
      if (dbStudents.length === 0) {
        const studentsToInsert = students.map(s => ({ class_id: classId, name: s.name }));
        const { data: newStudents, error: studentError } = await supabase
          .from('students')
          .insert(studentsToInsert)
          .select();
        if (studentError) throw studentError;
        dbStudents = newStudents;
      }

      // 5. Criar a Sessão de Chamada (A tabela 'attendance_sessions')
      const { data: session, error: sessionError } = await supabase
        .from('attendance_sessions')
        .insert([{ class_id: classId, date: date, photo_url: publicUrl }])
        .select()
        .single();
        
      if (sessionError) throw sessionError;

      // 6. Salvar a Presença de cada aluno (A tabela 'attendance_records')
      // Cruzamos o nome local com o ID real gerado pelo banco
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

      // SUCCESSO TOTAL!
      setIsSaving(false);
      setIsSaveModalOpen(false);
      alert('Chamada salva com sucesso!');
      navigate('/'); 

    } catch (error) {
      console.error("Erro ao salvar a chamada:", error);
      alert("Ocorreu um erro ao salvar a chamada no banco de dados.");
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        ref={fileInputRef}
        onChange={handleCaptureImage}
        className="hidden"
      />

      {/* 1. Header Global */}
      <header className="flex items-center justify-between p-4 shrink-0 bg-white border-b border-slate-100">
        <button onClick={() => navigate('/')} className="p-2 text-slate-500 hover:text-slate-800 transition-colors">
          <ChevronLeft size={24} />
        </button>
        
        <h1 className="text-xl font-bold text-slate-700">Chamada</h1>
        
        <div className="flex gap-2">
          <button 
            onClick={() => fileInputRef.current.click()}
            className={`p-2 border rounded-md transition relative ${photoPreview ? 'border-green-500 text-green-600 bg-green-50' : 'border-slate-300 text-slate-600 hover:bg-slate-100'}`}
            title="Registrar Imagem"
          >
            <Camera size={20} />
            {photoPreview && <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>}
          </button>
          
          <button 
            onClick={() => setIsSaveModalOpen(true)}
            className="p-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition shadow-sm"
            title="Salvar Chamada"
          >
            <CheckCircle size={20} />
          </button>
        </div>
      </header>

      {/* 2. Sub Header */}
      <div className="px-4 py-3 shrink-0 bg-slate-50 border-b border-slate-200">
        <p className="text-sm text-slate-600">
          <span className="font-semibold">Data:</span> {new Date(date).toLocaleDateString('pt-BR')} &nbsp;|&nbsp; 
          <span className="font-semibold">Turma:</span> {turma}
        </p>
      </div>

      {/* 3. Cabeçalho da Lista */}
      <div className="flex justify-between px-4 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
        <span>Aluno</span>
        <span>Presença {presentesCount}/{students.length}</span>
      </div>

      {/* 4. Lista de Alunos */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
        {students.map((student) => (
          <div key={student.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-md shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-slate-100 p-2 rounded-full text-slate-500">
                <User size={18} />
              </div>
              <span className="text-sm font-medium text-slate-700">{student.name}</span>
            </div>
            <button 
              onClick={() => togglePresence(student.id)}
              className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 ${student.isPresent ? 'bg-slate-600' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${student.isPresent ? 'translate-x-6' : 'translate-x-1'}`}></div>
            </button>
          </div>
        ))}
      </div>

      {/* 5. MODAL DE SALVAR */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm shadow-2xl">
            <div className="flex justify-center items-center mb-4 pb-2 border-b border-slate-100 relative">
              <h2 className="text-lg font-bold text-slate-700 text-center">Salvar</h2>
              <button onClick={() => setIsSaveModalOpen(false)} className="absolute right-0 text-slate-400 hover:text-slate-700 transition">
                <X size={20} />
              </button>
            </div>
            
            <p className="text-sm text-slate-600 text-center mb-6">Deseja salvar a chamada atual?</p>

            <div className="flex justify-between items-start mb-6">
              <div className="text-sm text-slate-600 space-y-1">
                <p><span className="font-semibold">Data:</span> {new Date(date).toLocaleDateString('pt-BR')}</p>
                <p><span className="font-semibold">Turma:</span> {turma}</p>
                <p><span className="font-semibold">Professor:</span> {user?.email?.split('@')[0] || 'Vitor S.'}</p>
                <p><span className="font-semibold">Presença:</span> {presentesCount}/{students.length}</p>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Registro</span>
                <div 
                  onClick={() => {
                    setIsSaveModalOpen(false);
                    fileInputRef.current.click();
                  }}
                  className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center bg-slate-50 overflow-hidden cursor-pointer hover:bg-slate-100 transition"
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Registro" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon size={24} className="text-slate-400" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-y border-slate-100 mb-4">
              <span className="text-sm font-medium text-slate-500">Exportar Relatório</span>
              <div className="w-11 h-6 bg-slate-200 rounded-full flex items-center p-1 cursor-not-allowed opacity-60">
                <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <button 
                onClick={() => setIsSaveModalOpen(false)}
                disabled={isSaving}
                className="flex-1 py-2.5 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition text-sm disabled:opacity-50"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveCall}
                disabled={isSaving}
                className="flex-1 py-2.5 bg-slate-600 text-white font-medium rounded-lg hover:bg-slate-700 transition shadow-sm text-sm flex justify-center disabled:opacity-70"
              >
                {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}