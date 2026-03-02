# 📋 ClassCheck

Um sistema web *Mobile First* para gerenciamento ágil de chamadas e registro de presenças, construído com foco em usabilidade para instrutores. Desenvolvido como Produto Mínimo Viável (MVP) para otimizar a rotina de aulas de Inteligência Artificial do projeto educacional Manoel Quirino.

Este projeto também integra as entregas da disciplina de Projeto de Extensão V do curso de Análise e Desenvolvimento de Sistemas.

## ✨ Funcionalidades (MVP)

- **Autenticação Segura:** Login de instrutores gerenciado via Supabase Auth.
- **Dashboard de Aulas:** Visualização rápida do histórico de chamadas e índices de presença.
- **Lista de Presença Dinâmica:** Interface otimizada com *switches* para marcação rápida de alunos presentes/ausentes.
- **Auditoria Visual:** Integração nativa com a câmera do dispositivo (`capture="environment"`) para registrar uma foto da turma como evidência da aula realizada.
- **Resumo de Chamada:** Modal de confirmação exibindo os dados da aula, contagem de presentes e miniatura da foto antes do salvamento.

## 🚀 Tecnologias Utilizadas

- **Frontend:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Roteamento:** React Router DOM
- **Estilização:** [Tailwind CSS](https://tailwindcss.com/)
- **Ícones:** Lucide React
- **Backend / BaaS:** [Supabase](https://supabase.com/) (Auth, Database e Storage)
- **Deploy:** [Vercel](https://vercel.com/)

### Passo a passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/SEU_USUARIO/classcheck.git
   cd classcheck
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as Variáveis de Ambiente:**
   Crie um arquivo `.env.local` na raiz do projeto e adicione suas chaves do Supabase:
   ```env
   VITE_SUPABASE_URL=sua_url_do_projeto_aqui
   VITE_SUPABASE_ANON_KEY=sua_chave_anon_aqui
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```