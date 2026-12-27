# Passo a passo do site Julia Beauty

Este guia é para o Kawan e a Julia. Ele cobre o que o código já deixou pronto e
o que só vocês podem fazer, porque depende de conta, cartão ou verificação.

| O que | Quem faz | Custo |
| --- | --- | --- |
| 1. Atualizar o site e publicar as regras novas do banco | Kawan | Grátis |
| 2. Dar o painel para a Julia | Kawan, depois a Julia | Grátis |
| 3. Ligar os avisos de pedido novo | Julia | Grátis (até 250 e-mails por mês) |
| 4. Ligar a proteção contra pedidos falsos | Kawan | Grátis no volume do site |
| 5. Publicação automática no Firebase | Kawan, de preferência num computador | Grátis |
| 6. Domínio próprio | Julia registra, Kawan liga | Cerca de R$ 40 por ano |
| 7. Aparecer no Google | Julia | Grátis |

Faça na ordem. Os passos 1 e 2 são os mais importantes.

---

## 1. Atualizar o site e publicar as regras novas do banco

As regras do banco são o que protege a agenda e dá o painel para a Julia.

**A ordem importa:** primeiro o site novo, depois as regras novas. O site
antigo não sabe usar as regras novas, e os pedidos dele seriam recusados.

1. Junte este pedido de mudança no GitHub.
2. No Google AI Studio, abra o projeto, confira se ele puxou a versão nova do
   GitHub e publique de novo (botão de publicar/compartilhar o app).
3. Publique as regras novas. Escolha um jeito:
   - **Pelo celular:** no GitHub, abra o arquivo `firestore.rules`, toque em
     "Raw", selecione tudo e copie. No console do Firebase
     (console.firebase.google.com), abra o projeto, vá em **Firestore Database**,
     escolha o banco que começa com `ai-studio-atelierpeleclara`, abra a aba
     **Regras**, apague o que está lá, cole o texto novo e toque em **Publicar**.
   - **Automático:** depois do passo 5, toda mudança na `main` publica as
     regras sozinha.

Depois disso, faça um pedido de teste no site para conferir que a agenda aceita.
Cancele o pedido de teste pelo painel.

## 2. Dar o painel para a Julia

1. O Kawan entra no site em `/#/profissional` com a conta Google dele.
2. Abre a aba **Perfil, Marca & Depoimentos** e desce até **Donas do painel**.
3. Digita o e-mail Google da Julia e toca em **Tornar dona do painel**.
4. A Julia entra em `/#/profissional` com a conta Google dela. Pronto: ela tem
   acesso total, inclusive para liberar ou remover outras pessoas.

O e-mail da Julia fica guardado só no banco de dados, e não no código. O
repositório é público, então assim o e-mail dela não fica exposto na internet.
Os e-mails do Kawan continuam com acesso, como suporte.

## 3. Ligar os avisos de pedido novo

**Aviso por e-mail (funciona com o painel fechado):**

1. A Julia entra em web3forms.com, digita o e-mail dela e pede a chave
   ("Create Access Key"). A chave chega por e-mail.
2. No painel, aba **Agenda**, no cartão **Avisos de pedido novo**, ela cola a
   chave e toca em **Salvar e testar**.
3. Chega um e-mail de teste. Se não aparecer, olhe o spam e marque como "não é spam".

O e-mail de aviso leva só o código do pedido, o serviço, o dia e o horário. Os
dados da cliente (nome, telefone, endereço) ficam só no painel.

**Aviso no aparelho (com o painel aberto):** no mesmo cartão, toque em **Ligar
notificações neste aparelho** e aceite. Cada pedido novo toca um som, mostra
uma notificação e aparece o número de pendentes no título da aba. No iPhone o
navegador costuma não mostrar notificação de site; lá vale o aviso por e-mail.

## 4. Ligar a proteção contra pedidos falsos

O código já está pronto. Ele usa o reCAPTCHA, que é invisível para a cliente.

1. Entre em google.com/recaptcha/admin/create com a conta Google dona do
   projeto do Firebase.
2. Tipo: **reCAPTCHA v3** (baseado em pontuação). Em domínios, coloque:
   - o endereço atual do site no AI Studio (a parte que termina em `run.app`)
   - `spry-acumen-2skhn.web.app` e `spry-acumen-2skhn.firebaseapp.com`
   - o domínio próprio, quando existir (ex.: `juliabeauty.com.br`)
3. O Google mostra duas chaves: a **chave do site** e a **chave secreta**.
4. No console do Firebase, vá em **Segurança > App Check**, aba **Apps**,
   escolha o app da web, escolha **reCAPTCHA** e cole a **chave secreta**.
5. Mande a **chave do site** para o Claude (ela é pública, não é senha), ou cole
   você mesmo no arquivo `firebase-applet-config.json`, no campo
   `"recaptchaSiteKey"`. Publique o site de novo.
6. Espere uns dias e olhe as métricas do App Check. Quando quase todos os
   pedidos aparecerem como "verificados", abra **App Check > APIs > Cloud
   Firestore** e toque em **Aplicar** (Enforce).

Não aplique antes do site com a chave estar no ar em todos os endereços, senão
a agenda para de aceitar pedidos.

As regras novas do banco (passo 1) já protegem a agenda sem o reCAPTCHA: só
aceitam horário junto com um pedido, só nos próximos 40 dias, só nos horários
que a Julia cadastrou e fora dos dias bloqueados, e não deixam dois pedidos no
mesmo horário.

## 5. Publicação automática no Firebase

Com isso, cada mudança aprovada no GitHub vai sozinha para o ar, no Firebase
Hosting (grátis). É o que permite ter domínio próprio. Este passo é mais fácil
num computador, porque envolve copiar um arquivo.

1. Abra console.cloud.google.com, escolha o projeto `spry-acumen-2skhn` e vá em
   **IAM e administrador > Contas de serviço**.
2. **Criar conta de serviço**, nome `publicar-site`, papel **Administrador do
   Firebase**.
3. Abra a conta criada, aba **Chaves**, **Adicionar chave > Criar nova chave >
   JSON**. Um arquivo é baixado.
4. No GitHub, no repositório, vá em **Settings > Secrets and variables >
   Actions > New repository secret**. Nome: `FIREBASE_SERVICE_ACCOUNT`.
   Valor: todo o conteúdo do arquivo baixado.
5. Apague o arquivo do aparelho. **Esse arquivo funciona como uma senha do
   projeto: nunca mande para ninguém, nem para o Claude.**
6. Na aba **Actions** do GitHub, abra **Site** e toque em **Run workflow**.

O site fica no ar em `https://spry-acumen-2skhn.web.app`. Para o login do painel
funcionar lá, no console do Firebase vá em **Authentication > Settings >
Domínios autorizados** e adicione `spry-acumen-2skhn.web.app`.

## 6. Domínio próprio

1. A Julia entra em registro.br, procura o nome (ex.: `juliabeauty.com.br`) e
   registra no CPF dela. Custa cerca de R$ 40 por ano.
2. No console do Firebase, **Hosting > Adicionar domínio personalizado**, digite
   o domínio. O Firebase mostra registros (tipo A e TXT).
3. No registro.br, abra o domínio, **Editar zona** (DNS), e crie os registros
   que o Firebase mostrou. Pode levar até 24 horas para funcionar.
4. Em **Authentication > Settings > Domínios autorizados**, adicione o domínio.
5. Adicione o domínio também na chave do reCAPTCHA (passo 4).
6. Troque o endereço do site num lugar só: no GitHub, **Settings > Secrets and
   variables > Actions > Variables > New repository variable**, nome
   `SITE_URL`, valor `https://www.seudominio.com.br`. Ou peça ao Claude para
   trocar a linha `url` em `src/config/publicSite.ts`. Depois, rode o **Site**
   de novo na aba **Actions**.

## 7. Aparecer no Google

**Perfil da Empresa no Google** (o que faz aparecer no mapa e em "limpeza de
pele perto de mim"):

1. A Julia entra em business.google.com com a conta Google dela.
2. Nome: Julia Beauty. Categoria: a mais próxima de esteticista facial.
3. Marque que **atende os clientes no local deles** e **não mostre endereço**.
4. Áreas atendidas: os bairros onde ela atende. Coloque horário, WhatsApp, o
   endereço do site e fotos reais.
5. Faça a verificação que o Google pedir (às vezes é um vídeo curto).

**Bairros no site:** mande a lista de bairros para o Claude. Ela entra em
`serviceNeighborhoods`, em `src/config/publicSite.ts`, e o Google passa a saber
onde ela atende. Também vale escrever os bairros no painel, no campo de área de
atendimento, porque esse texto aparece para a cliente.

**Google Search Console** (o Google ler o site e o sitemap):

1. Entre em search.google.com/search-console, escolha **Prefixo do URL** e
   digite o endereço do site.
2. Método **Tag HTML**: copie só o código que fica dentro de `content="..."`.
3. Mande o código para o Claude, ou cole em `googleSiteVerification`, em
   `src/config/publicSite.ts`. Depois de publicar, toque em **Verificar**.
4. Em **Sitemaps**, envie `sitemap.xml`.
