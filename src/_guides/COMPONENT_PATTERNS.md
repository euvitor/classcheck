# 📋 Padrões de Componentes - ClassCheck

## 1️⃣ Estrutura de Componentes

### Camadas
- **ui/** → Componentes básicos reutilizáveis (Button, Input, Card, etc.)
- **forms/** → Composição de formulários (FormLogin, FormNewCall)
- **sections/** → Blocos de layout/página (HeaderDashboard, TableCalls, etc.)

---

## 2️⃣ Padrão de Componente UI Básico

```jsx
// src/components/ui/Button.jsx
export default function Button({
  children,
  variant = 'primary',      // 'primary' | 'secondary' | 'danger'
  size = 'md',              // 'sm' | 'md' | 'lg'
  disabled = false,
  isLoading = false,
  className = '',
  ...props
}) {
  const baseStyles = 'font-medium rounded-lg transition-all';
  
  const variants = {
    primary: 'bg-indigo-500 hover:bg-indigo-600 text-white dark:bg-indigo-600',
    secondary: 'bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-slate-100',
    danger: 'bg-red-500 hover:bg-red-600 text-white dark:bg-red-600',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  
  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? 'Carregando...' : children}
    </button>
  );
}
```

**Props importantes:**
- `variant` - tipo visual do botão
- `size` - tamanho (sm, md, lg)
- `isLoading` - desativa + exibe loading
- `className` - permite customização
- `...props` - passa props padrão (onClick, etc)

---

## 3️⃣ Padrão de Componente de Formulário

```jsx
// src/components/forms/FormLogin.jsx
import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';

export default function FormLogin({ onSubmit, isLoading, error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      console.warn('Campos obrigatórios');
      return;
    }
    onSubmit({ email, password });
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="seu@email.com"
      />
      <Input
        label="Senha"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
      />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Entrar
      </Button>
    </form>
  );
}
```

**Padrão:**
- Gerencia estado local (inputs)
- Valida dados básicos
- Props: `onSubmit(data)`, `isLoading`, `error`
- Delega lógica pesada pra página/pai

---

## 4️⃣ Padrão de Componente de Seção

```jsx
// src/components/sections/HeaderDashboard.jsx
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function HeaderDashboard() {
  const { logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
      <div className="flex justify-between items-center p-4">
        <h1 className="text-2xl font-bold">ClassCheck</h1>
        <div className="flex gap-3">
          <button onClick={toggleTheme}>
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>
    </header>
  );
}
```

**Padrão:**
- Usa contextos diretamente (`useAuth`, `useTheme`)
- Props: mínimas (geralmente recebe ações em props se necessário)
- Componibilidade: encapsula um bloco de página

---

## 5️⃣ Dark Mode em Todos os Componentes

**Sempre use classes `dark:` do Tailwind:**

```jsx
<div className="bg-white dark:bg-slate-800">
  <p className="text-slate-900 dark:text-slate-100">Texto</p>
</div>
```

**Padrão de cores Tailwind usado:**
- Backgrounds: `bg-white` / `dark:bg-slate-800`
- Textos: `text-slate-900` / `dark:text-slate-100`
- Borders: `border-slate-200` / `dark:border-slate-700`
- Acentos: `indigo` (ações), `red` (perigo), `emerald` (sucesso)

---

## 6️⃣ Convenção de Naming

| Tipo | Exemplo | Local |
|---|---|---|
| UI básico | `Button.jsx`, `Input.jsx`, `Card.jsx` | `src/components/ui/` |
| Formulário | `FormLogin.jsx`, `FormNewCall.jsx` | `src/components/forms/` |
| Bloco de página | `HeaderDashboard.jsx`, `TableCalls.jsx` | `src/components/sections/` |
| Página | `Login.jsx`, `Dashboard.jsx` | `src/pages/` |

---

## 7️⃣ Quando Criar um Novo Componente?

✅ **Crie quando:**
- Aparece em mais de um lugar (reutilização)
- Tem lógica encapsulada ou complexa
- Quer testar isoladamente

❌ **NÃO crie quando:**
- É um elemento único e simples
- Apenas agrupa outros componentes (use `<>` ou `<div>`)
- Tem poucas linhas de código

**Exemplo:**
- ✅ `Button` → usado em muitos lugares
- ❌ `HeaderLogin` → seção específica do Login, não reusar

---

## 8️⃣ Checklist para Novos Componentes

Antes de mergear um componente novo, verifique:

- [ ] Tem dark mode (`dark:` classes adequadas)
- [ ] Props estão documentadas (comentário no JSDoc)
- [ ] Exportação padrão (`export default`)
- [ ] Testado em `src/pages/Dev.jsx` antes de integrar na página real
- [ ] Sem imports relativos profundos (`../../../`) - mantém simples
- [ ] No máximo 100-150 linhas (se maior, quebrar em sub-componentes)
- [ ] Reutiliza componentes menores quando possível
- [ ] Sem console.log() ou código de debug

**Exemplo de props bem documentada:**

```jsx
/**
 * Button genérico reutilizável
 * @param {React.ReactNode} children - Conteúdo do botão
 * @param {'primary'|'secondary'|'danger'} variant - Estilo
 * @param {'sm'|'md'|'lg'} size - Tamanho
 * @param {boolean} isLoading - Mostra loading e desativa
 * @param {string} className - Classes Tailwind extras
 */
export default function Button({ children, variant = 'primary', size = 'md', isLoading = false, className = '', ...props }) {
  // ...
}
```

---

## 9️⃣ Padrão de Estado e Props

### Estado Local vs Props

```jsx
// ✅ BOM: Formulário gerencia seu estado interno
function FormLogin({ onSubmit, isLoading, error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // ...
}

// ❌ EVITAR: Tudo vindo de props (muito acoplado)
function FormLogin({ email, setEmail, password, setPassword, onSubmit }) {
  // ...
}
```

**Regra:**
- **Props:** dados que vêm de fora, callbacks (onSubmit, onClick), flags de controle (isLoading)
- **Estado interno:** valores de inputs, estado de modais/dropdowns, seleções temporárias

---

## 🔟 Reutilização de Componentes UI

Alguns componentes `ui/` serão usados em vários lugares:

```jsx
// Em src/components/forms/FormLogin.jsx
import Button from '../ui/Button';
import Input from '../ui/Input';

// Em src/components/forms/FormNewCall.jsx
import Button from '../ui/Button';
import Input from '../ui/Input';

// Em src/components/sections/StudentList.jsx
import Button from '../ui/Button';
```

**Isso é esperado e bom!** Componentes UI são blocos de construção.

---

## 1️⃣1️⃣ Fluxo de Desenvolvimento de um Componente

1. **Design no Figma** (se houver) ou esboço de como ficará
2. **Criar em `src/components/ui/` ou `forms/`**
3. **Testar em `src/pages/Dev.jsx`** com vários estados (normal, loading, error, dark mode)
4. **Integrar na página real** (Login, Dashboard, etc)
5. **Validar dark mode e responsividade** no navegador
6. **Deletar de Dev.jsx** quando confirmar que funciona

---

## 1️⃣2️⃣ Logs de Decisões Tomadas

| Decisão | Motivo | Data |
|---|---|---|
| Usar Tailwind + lucide-react | Já estabelecido no projeto, sem deps extras | 2026-04-07 |
| Componentes híbridos (UI + forms + sections) | Máxima reutilização sem sobreEngineer | 2026-04-07 |
| Dark mode em todos | Já implementado nos contextos | 2026-04-07 |
| Página `/dev` para testes | Ágil, hot reload, sem Storybook | 2026-04-07 |

---

## 📚 Referências Rápidas

**Tailwind Dark Mode:** https://tailwindcss.com/docs/dark-mode
**Lucide Icons:** https://lucide.dev
**React Hooks:** https://react.dev/reference/react/hooks

---

**Última atualização:** 2026-04-07