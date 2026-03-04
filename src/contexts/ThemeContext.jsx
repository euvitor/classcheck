import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();


export function ThemeProvider({ children }) {
  // Inicializa o estado buscando a preferência salva ou a do sistema operacional
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('classcheck-theme');
    if (savedTheme) {
      return savedTheme;
    }
    // Se não tiver salvo, olha se a pessoa já usa dark mode por padrão
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Salva a escolha do usuário para a próxima visita
    localStorage.setItem('classcheck-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, isDarkMode: theme === 'dark', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() { return useContext(ThemeContext); }