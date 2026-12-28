# Ajustes no FastEN Hub: Grammar na trilha e Homework por mês

## Objetivo

Completar a trilha de My Journey com um tópico Grammar em todas as etapas e reorganizar Homework em meses, usando a data em que a professora enviou cada lição.

## 1. Grammar em todas as etapas de My Journey

- Exibir um bloco **Grammar** em todas as etapas da trilha, inclusive no Final Checkpoint.
- Manter as seções atuais da trilha sem alteração. Os conteúdos de Grammar que já existem nas Etapas 6, 9 e no Final Checkpoint serão preservados e passarão a poder ser editados pela professora.
- Cada item de Grammar terá:
  - texto com a classe gramatical ou o que o aluno deve estudar;
  - caixinha de conclusão;
  - opção de ligar uma apostila já cadastrada em Grammar Review.
- A professora poderá adicionar, editar e excluir itens. O aluno verá o conteúdo, mas não poderá editá-lo.
- Professora e aluno poderão marcar e desmarcar as caixinhas juntos no final da aula, usando o mesmo progresso compartilhado que já existe na trilha.

### Padrão geral e personalização por aluno

- A professora terá uma versão **Padrão para todos**, usada como base em todos os hubs.
- No hub de um aluno, ela poderá personalizar o texto e a apostila de um item sem alterar o padrão dos demais alunos.
- A personalização servirá para corrigir textos, trocar uma apostila ou adequar o conteúdo ao nível daquele aluno.
- As personalizações não mudam a identidade do item: o que já foi marcado como concluído continua marcado.

### Ligação com Grammar Review

- Ao editar Grammar, a professora escolherá uma apostila da biblioteca de Grammar Review; para uma personalização, a lista será filtrada pelo nível do aluno aberto.
- No item aparecerá um botão para abrir a apostila vinculada.
- O aluno só abrirá a apostila se o nível correspondente estiver liberado para ele. Se não estiver, o item continuará visível, mas o acesso à apostila mostrará que ela ainda está bloqueada.

## 2. Homework organizado por mês de envio

- Cada lição terá uma **Data de envio**, separada da Data da aula e do Prazo.
- Ao lançar uma lição, a Data de envio começará preenchida com o dia atual, e a professora poderá alterá-la.
- A professora também poderá editar essa data depois, sem precisar excluir e cadastrar a lição novamente.
- As lições já existentes receberão inicialmente a Data da aula como Data de envio, para não desaparecerem da nova organização.

### Navegação por ano e mês

- A tela terá um seletor de ano começando em **2027**.
- Para cada ano, aparecerão sempre os **12 bloquinhos de meses**, de janeiro a dezembro, mesmo quando um mês ainda não tiver lições.
- Os meses ficarão acima da lista, em uma grade no computador e em uma faixa rolável no celular.
- Cada bloquinho mostrará o nome do mês e a quantidade de lições pendentes e totais.
- A tela abrirá direto no mês atual do ano atual. Enquanto a data atual for anterior a 2027, abrirá janeiro de 2027.
- Para preservar o histórico anterior ao período escolhido, lições com Data de envio antes de 2027 ficarão em um bloco separado **Anteriores a 2027**.

### Lista dentro de cada mês

- Ao clicar em um mês, a pessoa verá somente as lições cuja Data de envio pertence àquele mês.
- Dentro do mês selecionado, continuarão as divisões **Pendentes** e **Todos**, agora com contadores referentes apenas àquele mês.
- Cada lição mostrará Data de envio, Data da aula e Prazo, além dos estados atuais de feito e atrasado.
- O aluno continuará podendo marcar e desmarcar a conclusão; a professora continuará adicionando e excluindo lições no modo de edição.

## Detalhes técnicos

- Criar uma tabela para os itens padrão de Grammar da trilha, com etapa, texto, ordem, chave estável e vínculo opcional com `grammar_reviews`.
- Criar uma tabela separada para as personalizações por aluno, ligando aluno e item padrão ao texto e à apostila substituídos.
- Importar os itens de Grammar já existentes na trilha para o padrão geral, mantendo suas chaves para preservar o progresso salvo em `roadmap_progress`.
- Continuar usando as funções `set_roadmap_item` e `set_roadmap_stage` para o progresso; alunos não poderão alterar os conteúdos de Grammar.
- Aplicar regras de acesso: leitura do padrão geral para usuários autenticados, edição somente pela professora e leitura das personalizações apenas pela professora e pelo aluno correspondente.
- Adicionar a Data de envio em `homework`, preencher os registros existentes e usar esse campo nas consultas, nos contadores e no filtro de meses.
- Manter os textos da interface em português e os nomes das seções em inglês.

## Verificação

- Testar as regras de escolha entre padrão geral e personalização, e o agrupamento das lições por Data de envio.
- No painel da professora, adicionar e editar um item padrão, personalizar outro para um aluno e confirmar que o segundo aluno continua vendo o padrão.
- Como aluno, marcar um item de Grammar, recarregar a página e confirmar que a marcação permanece.
- Conferir a abertura de uma apostila liberada e o bloqueio de uma apostila de nível não liberado.
- Lançar e editar a Data de envio de uma lição, navegar pelos 12 meses e conferir os contadores de Pendentes e Todos.
- Verificar o funcionamento no computador e no celular, além dos testes existentes do projeto.
