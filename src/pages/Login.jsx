import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { LogIn } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) {
    navigate('/');
    return null;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError('Credenciais inválidas. Tente novamente.');
    } else {
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 font-sans relative pb-20 transition-colors duration-300">
      <div className="w-full max-w-md z-10">
        
        {/* Cabeçalho de Boas-vindas */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl shadow-sm mb-4 transition-colors duration-300">
            <div className="w-8 h-8 bg-slate-800 dark:bg-emerald-500 rounded-lg transform rotate-3 transition-colors duration-300"></div>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight transition-colors duration-300">ClassCheck</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm font-medium transition-colors duration-300">Bem-vindo(a) de volta, instrutor(a)!</p>
        </div>
        
        {/* Cartão de Login Soft UI */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] w-full relative transition-colors duration-300">
          
          {error && (
            <div className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 p-3 rounded-xl mb-6 text-sm text-center font-medium border border-red-100 dark:border-red-500/20">
              {error}
            </div>
          )}
          
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5 ml-1 transition-colors duration-300">E-mail de acesso</label>
              <input 
                type="email" 
                autoComplete="email"
                placeholder="instrutor@exemplo.com"
                className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-transparent rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:border-slate-300 dark:focus:border-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 transition-all text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5 ml-1 transition-colors duration-300">Senha</label>
              <input 
                type="password" 
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-transparent rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:border-slate-300 dark:focus:border-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 transition-all text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="mt-4 flex items-center justify-center gap-2 w-full bg-slate-800 dark:bg-emerald-600 text-white p-3.5 rounded-xl font-semibold hover:bg-slate-700 dark:hover:bg-emerald-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Entrando...
                </span>
              ) : (
                <>
                  Entrar <LogIn size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Rodapé */}
      <div className="absolute bottom-6 w-full text-center">
         <p className="text-xs text-slate-400 dark:text-slate-500 font-medium transition-colors duration-300">Desenvolvido por @euvitor</p>
      </div>
    </div>
  );
}