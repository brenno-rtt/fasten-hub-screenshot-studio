# FastEN Hub — plano de construção

Plataforma para a professora gerenciar alunos de inglês: cada aluno tem login próprio e um hub individual; a professora tem painel admin com acesso ao hub de cada aluno em modo edição. Textos em português, nomes das seções em inglês.

## Etapas (na ordem pedida)

1. **Acesso e segurança** — ativar Lovable Cloud; login com e-mail e senha, "esqueci minha senha" e página de redefinição; sem cadastro público. Papéis admin/student em tabela separada; aluno vê só os próprios dados e só pode marcar homework e salvar progresso de flashcards. Arquivos em armazenamento privado com links temporários.
2. **Layout e identidade** — logotipo tipográfico "FastEN Hub" com cruz de São Jorge discreta; paleta vermelho #C8102E, off-white #FAF7F4, terracota #C2673F/#F3E1D6, carvão #1F1D1B; Fraunces + Inter; barra lateral no computador, barra inferior no celular.
3. **Painel admin** — lista de alunos com busca; cadastrar (envia convite por e-mail para definir senha), editar, desativar; abrir o hub do aluno com botões de edição; Configurações (tipos de aula); item "Indicadores — em breve".
4. **My Journey** — filtros Semana/Mês/Ano; linha do tempo, calendário e gráfico anual; status e tipo de cada aula; materiais anexados; geração das aulas a partir dos dias/horários fixos; streak, selos de marcos (1, 10, 25, 50, 100) e comemoração discreta.
5. **Homework e Word Bank** — lista com prazo, atrasados destacados, filtro pendentes/todos. Palavras com tradução, data, vínculo opcional com aula, botão de pronúncia (voz do navegador), busca/filtro, contador e flashcards com repetição das palavras erradas.
6. **Grammar Review** — pastas A1–C1, revisões com texto formatado e anexo/link; professora libera níveis por aluno; bloqueados com cadeado; nível atual em destaque; biblioteca admin com ordenação.
7. **Pagamentos** — mensalidades (valor, vencimento, forma, status, nota fiscal PDF), resumo do próximo vencimento, contratos com histórico. Sem cobrança online.
8. **Início** — boas-vindas, nível, próxima aula, progresso da semana, homework pendente, palavras da última aula, streak.
9. **Dados de exemplo** — 1 professora e 2 alunos (níveis diferentes) com aulas, palavras, homework, mensalidades e contratos, com senhas de demonstração para você testar.

## Detalhes técnicos

- Tabelas: profiles, user_roles (+ has_role), students (nível, dias/horários, ativo), lesson_types, lessons (status, tipo), lesson_materials, homework, words, word_progress, grammar_reviews, student_grammar_levels, payments, contracts. RLS em todas, com GRANTs.
- Bucket privado `files` com caminhos `<student_id>/...`; políticas em storage.objects; URLs assinadas.
- Convite e criação de alunos em função de servidor com chave de serviço (nunca no navegador).
- Status "atrasado" calculado pela data de vencimento quando não pago.
- Rotas: /login, /reset-password, /app/* (aluno), /admin/* (professora, incluindo /admin/alunos/$id/* reaproveitando as telas do aluno em modo edição).
- Testes para regras: cálculo de streak/marcos, atraso de homework/mensalidade, prioridade dos flashcards.
