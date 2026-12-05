# DEV QUEST — versão com Supabase + GitHub Pages

Arquivos:

| Arquivo | Para quê |
|---|---|
| `index.html` | Só a estrutura da página: carrega o CSS, o `config.js`, o Supabase e os scripts |
| `css/style.css` | Todo o visual (cores, layout, responsivo) |
| `js/*.js` | O código do app, dividido por assunto (ver **Estrutura do código**) |
| `config.js` | URL do projeto Supabase + chave **publishable/anon**. Você edita este. |
| `supabase/schema.sql` | Cria as tabelas, permissões e regras de segurança (RLS). Roda uma vez no Supabase. |

> **Regra de ouro:** no `config.js` (e em qualquer arquivo do GitHub) entram só a **URL** e a **publishable key** (`sb_publishable_...`) ou a **anon key** legada. A **Secret key** (`sb_secret_...`) e a **service_role** **nunca**. Se você colar uma delas por engano, o app recusa e mostra um aviso. Se isso acontecer, gere uma chave nova no Supabase (a antiga ficou exposta).

---

## Passo a passo

### 1. Criar o projeto no Supabase
1. Entre em <https://supabase.com> → **New project**.
2. Dê um nome (ex.: `devquest`), crie uma senha de banco forte (guarde num gerenciador de senhas; o app **não** usa essa senha) e escolha a região **South America (São Paulo)**.
3. Espere o projeto ficar pronto (1–2 min).

### 2. Criar as tabelas e a segurança
1. No menu do projeto: **SQL Editor** → **New query**.
2. Abra `supabase/schema.sql`, copie tudo, cole e clique em **Run**. Deve aparecer *Success*.
3. Confira em **Table Editor**: existem `game_states` e `state_history`, as duas com o selo **RLS enabled**.

### 3. Pegar a URL e a chave pública
1. Clique em **Connect** (topo do painel) ou vá em **Project Settings → API Keys**.
2. Copie a **Project URL** (`https://xxxx.supabase.co`) e a **Publishable key** (`sb_publishable_...`).
   - Se o seu projeto só mostrar chaves legadas, use a **anon public** (texto longo que começa com `eyJ`). Funciona igual.
3. Cole as duas no `config.js`:
   ```js
   window.DEVQUEST_CONFIG = {
     supabaseUrl: 'https://xxxx.supabase.co',
     supabaseKey: 'sb_publishable_xxxxxxxx'
   };
   ```

### 4. Publicar no GitHub Pages
1. No GitHub: **New repository** → nome `devquest` → **Public** (o Pages grátis exige repositório público) → **Create**.
2. **Add file → Upload files**: arraste **o conteúdo** da pasta `devquest-supabase` (o `index.html`, o `config.js`, o `README.md` e as pastas `css/`, `js/` e `supabase/`). O `index.html` precisa ficar na raiz do repositório, não dentro de uma subpasta. **Commit changes**.
3. **Settings → Pages** → *Source*: **Deploy from a branch** → Branch **main**, pasta **/ (root)** → **Save**.
4. Em 1–2 min o site fica em `https://SEU-USUARIO.github.io/devquest/` (o usuário aparece em minúsculas, ex.: `simul-system`).

### 5. Avisar o Supabase qual é o endereço do site
Sem isso, os links de confirmação de e-mail mandam para `localhost`.
1. Supabase → **Authentication → URL Configuration**.
2. **Site URL**: `https://SEU-USUARIO.github.io/devquest/`
3. **Redirect URLs** → **Add URL**: `https://SEU-USUARIO.github.io/devquest/**`
4. **Save**.

### 6. Login por e-mail
- Em **Authentication → Sign In / Providers → Email**, deixe **Enable Email** ligado e **Confirm email** ligado (recomendado: só quem tem acesso ao e-mail cria conta).
- O e-mail grátis do Supabase envia **poucos e-mails por hora**. Para uso pessoal basta. Se um dia der "muitas tentativas", espere um pouco ou configure um SMTP próprio em **Authentication → Emails → SMTP Settings**.
- (Opcional) Em **Authentication → Emails → Templates** dá para traduzir os e-mails para português.

### 7. Primeiro acesso e migração do progresso antigo
1. Na versão antiga do DEV QUEST: **Ajustes → Baixar backup (.json)**.
2. Abra o site novo → **Criar conta** → confirme pelo link do e-mail → **Entrar**.
3. **Ajustes → Importar backup** → escolha o arquivo → confirme. O progresso vai para a nuvem.
4. Abra o site no celular, entre com o mesmo e-mail: o progresso aparece lá também.

### 8. Testar a segurança (1 minuto)
No **SQL Editor**, rode:
```sql
set role anon;
select * from public.game_states;   -- deve dar "permission denied"
reset role;
```
E crie uma segunda conta de teste: ela começa do zero e não vê nada da primeira.

---

## Como o app conversa com o banco

```
Navegador (GitHub Pages)                         Supabase
┌───────────────────────────┐                   ┌──────────────────────────────┐
│ index.html + config.js    │  1. login         │ Auth (GoTrue)                │
│ supabase-js (biblioteca)  │ ───────────────►  │ confere e-mail/senha         │
│                           │ ◄───────────────  │ devolve JWT (crachá, ~1h)    │
│ localStorage:             │                   │                              │
│  - progresso (cache)      │  2. ler/gravar    │ API REST (PostgREST)         │
│  - sessão (JWT)           │ ───────────────►  │ lê o JWT → auth.uid()        │
│                           │  apikey + JWT     │        ▼                     │
│                           │ ◄───────────────  │ Postgres + RLS               │
└───────────────────────────┘   só linhas suas  │ "user_id = auth.uid()"       │
                                                └──────────────────────────────┘
```

1. **Login.** `supabase.auth.signInWithPassword()` manda e-mail e senha para o Supabase Auth. Se estiver certo, volta um **JWT**: um "crachá" assinado pelo Supabase que diz *"este é o usuário X"* e vale ~1 hora. A biblioteca guarda o crachá no navegador e troca por um novo sozinha antes de vencer (por isso você continua logado ao reabrir).
2. **Cada pedido ao banco** (ex.: `supabase.from('game_states').select(...)`) vira uma chamada HTTPS para `https://xxxx.supabase.co/rest/v1/game_states` levando duas coisas: a **publishable key** (diz "é o app DEV QUEST", não dá poder nenhum sozinha) e o **JWT** (diz "é o usuário X").
3. **O Postgres decide.** O Supabase confere a assinatura do JWT e roda a consulta como o papel `authenticated`, com `auth.uid()` = id do usuário. As políticas **RLS** do `schema.sql` (`auth.uid() = user_id`) filtram **dentro do banco**: mesmo que alguém altere o JavaScript no navegador e peça os dados de outra pessoa, o banco devolve zero linhas. Sem login (papel `anon`) não há permissão nenhuma. Por isso a publishable key pode ser pública e a secret/service_role não: a secret **ignora o RLS**.
4. **O que fica salvo.** Uma linha por jogador em `game_states`: o progresso inteiro em JSON (`state`), a hora em que o aparelho alterou (`client_updated_at`) e um contador `revision` que o próprio banco aumenta a cada gravação.
5. **Sincronização:**
   - Tudo que você faz é salvo **primeiro no navegador** (localStorage), na hora. Funciona sem internet.
   - ~1 segundo depois, o app envia para a nuvem dizendo *"estou atualizando a partir da revisão 7"*. O banco só aceita se ainda estiver na 7.
   - Ao abrir o app, voltar para a aba ou a internet voltar, o app busca a versão da nuvem.
   - **Conflito** (ex.: usou o celular e o PC sem internet): se a revisão não bate, vence a versão **alterada por último**; a outra **não é jogada fora**, vai para `state_history`. Além disso o banco guarda sozinho uma cópia por hora de uso. Você vê e restaura em **Ajustes → Cópias de segurança** (até 30).
   - Sem internet, o status mostra "Sem internet. Salvo neste navegador" e o envio acontece quando a conexão volta.
6. **Sair** apaga do navegador o crachá e o cache local (bom em computador compartilhado). Os dados continuam na nuvem.

## Bom saber
- Projetos grátis do Supabase **pausam após ~1 semana sem uso**. Se o login parar de funcionar depois de um tempo parado, abra o painel do Supabase e clique em **Restore**. Seu progresso local continua salvo no navegador nesse meio tempo.
- Para atualizar o site: envie só os arquivos que mudaram (por exemplo `js/views.js`); o `config.js` não muda.
- Se o site abrir sem estilo ou em branco, confira se as pastas `css/` e `js/` foram enviadas e se os nomes estão em minúsculas (o GitHub Pages diferencia maiúsculas).

## Estrutura do código

O JavaScript é "vanilla" (sem framework e sem etapa de build). Os arquivos são carregados pelo `index.html` **nesta ordem**, porque cada um usa o que os anteriores definiram:

| Ordem | Arquivo | O que tem | Mexa aqui para… |
|---|---|---|---|
| 1 | `js/utils.js` | datas, `esc()` (proteção contra HTML injetado), ícones SVG | criar um ícone ou função auxiliar |
| 2 | `js/content.js` | fases, aulas, competências, `fresh()` (estado inicial) e `migrate()` | mudar a trilha de estudos inicial |
| 3 | `js/storage.js` | estado `S`, cache no navegador e sincronização com o Supabase | mudar como e quando salva |
| 4 | `js/auth.js` | login, cadastro, senha, sair, cópias de segurança, cartão "Conta e nuvem" | mudar a tela de entrada |
| 5 | `js/game.js` | XP, níveis, planejador de missões, bosses, conquistas, timer | regras e recompensas do jogo |
| 6 | `js/ui.js` | menu lateral, modais, avisos (toasts), tema | peças de interface usadas em todo lugar |
| 7 | `js/views.js` | uma função por tela (`vPainel`, `vMissoes`, `vAjustes`…) e `render()` | o conteúdo de uma tela |
| 8 | `js/events.js` | `ACT` (o que cada botão faz) e `FORMS` (o que cada formulário faz) | a ação de um botão ou formulário |
| 9 | `js/main.js` | dá a partida: planeja, abre a tela e conecta a nuvem | quase nunca |

Como achar o código de um botão: no HTML gerado ele tem `data-act="nome"`; procure `nome:` em `js/events.js`. Um formulário tem `data-form="nome"`, também em `js/events.js` (dentro de `FORMS`).
Para criar um arquivo novo, acrescente um `<script src="js/novo.js"></script>` no `index.html` antes do primeiro arquivo que usar o que ele define.
