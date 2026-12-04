# MatchEsporte

Plataforma que conecta atletas, clubes e pessoas interessadas em praticar esportes.

## Tecnologias

- React e React Router
- Vite
- CSS responsivo

## Como executar

1. Instale o Node.js (versão 20 ou superior).
2. Nesta pasta, instale as dependências: `npm install`
3. Inicie o servidor local: `npm run dev`
4. Abra a URL exibida pelo Vite no navegador.

Para gerar os arquivos de produção, execute `npm run build`. O conteúdo ficará na pasta `dist`.

## Telas

- Início, jogadores e equipes
- Perfil do atleta, com foto, modalidade, biografia e dados de contato
- Conexões diretas
- Login, cadastro e recuperação de senha
- Contato, suporte e informações do projeto

## Banco de dados Supabase

1. Execute [`supabase/schema.sql`](./supabase/schema.sql) no SQL Editor do projeto Supabase. O script cria as tabelas, policies de RLS, o bucket público `avatars` e o perfil associado a cada novo usuário do Supabase Auth.
2. Copie `.env.example` para `.env` e preencha as credenciais do projeto:

   ```env
   VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICAVEL
   ```

3. Configure em **Authentication → URL Configuration** a URL local `http://localhost:5173` e permita o redirect de recuperação `http://localhost:5173/recuperar-senha?recovery=1`.
4. Execute `npm install` e `npm run dev`.

### Deploy no Vercel

Em **Project Settings → Environment Variables**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` para os ambientes Production e Preview e faça um novo deploy. O arquivo `vercel.json` habilita o fallback de rotas do React Router. Não envie o arquivo `.env` ao repositório.

Autenticação, perfis, solicitações, mensagens, chamados e cadastro de equipes usam o Supabase. Na tela de equipes, usuários autenticados podem cadastrar nome, descrição, modalidade e dados do responsável; telefone, e-mail e endereço ficam na tabela privada `team_private_details`, acessível apenas ao proprietário da equipe. A foto opcional é armazenada no bucket público `team-badges`, com envio e remoção limitados ao proprietário. O cadastro de oportunidades ainda deve ser feito diretamente no Supabase. O token de autenticação fica somente na sessão do navegador; não há armazenamento local de dados da aplicação. O CPF é normalizado para 11 dígitos e fica na tabela privada `private_profiles`. Nunca coloque a chave `service_role` no front-end.
