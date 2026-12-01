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

O projeto é uma demonstração de front-end: os cadastros e conexões são mantidos no armazenamento local do navegador e não são enviados a um servidor.

## Banco de dados Supabase

O schema inicial para PostgreSQL/Supabase está em [`supabase/schema.sql`](./supabase/schema.sql). Execute o arquivo no SQL Editor do seu projeto Supabase. Ele cria perfis, dados privados, equipes, oportunidades, solicitações de conexão, mensagens de contato e chamados, com políticas básicas de RLS.

O script pressupõe autenticação pelo Supabase Auth e cria automaticamente um perfil público quando uma conta é criada. A aplicação neste repositório ainda usa `localStorage` e `sessionStorage`; será necessário integrá-la ao Supabase Auth e às tabelas antes de esses dados serem persistidos no banco. Não armazene senhas em tabelas próprias nem exponha a chave `service_role` no navegador. CPF, quando realmente necessário, deve ser normalizado para 11 dígitos e fica restrito à tabela `private_profiles`.
