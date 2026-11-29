// FastEN roadmap A2+ → B1, imported from the teacher's Google Doc.
// Item keys are stored in roadmap_progress; never renumber existing keys.
export type RoadmapItem = { key: string; text: string };
export type RoadmapStage = {
  key: string; label: string; title: string; subtitle: string; goal: string;
  why: { q: string; a: string[] } | null; notes: string[];
  sections: { title: string; items: RoadmapItem[] }[];
};
export const ROADMAP_TITLE = "Trilha de Aprendizagem — A2+ → B1";
export const ROADMAP_A2_B1: RoadmapStage[] = [
 {
  "key": "s1",
  "label": "Etapa 1",
  "title": "Building Better Descriptions",
  "subtitle": "Construindo descrições mais completas",
  "goal": "expandir o inglês que você já possui e começar a produzir descrições mais completas e detalhadas.",
  "why": {
   "q": "Por que começamos aqui?",
   "a": [
    "Antes de trabalharmos estruturas mais complexas, precisamos fortalecer o inglês que você já possui. O objetivo é sair de frases muito curtas e começar a desenvolver ideias com mais detalhes."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Vocabulary & Communication",
    "items": [
     {
      "key": "s1.0.0",
      "text": "Descrever casas, apartamentos e outros tipos de moradia"
     },
     {
      "key": "s1.0.1",
      "text": "Falar sobre onde você mora"
     },
     {
      "key": "s1.0.2",
      "text": "Descrever lugares e ambientes"
     },
     {
      "key": "s1.0.3",
      "text": "Usar vocabulário relacionado a home & places"
     },
     {
      "key": "s1.0.4",
      "text": "Adicionar detalhes às suas descrições"
     },
     {
      "key": "s1.0.5",
      "text": "Fazer e responder perguntas sobre lugares e moradia"
     }
    ]
   },
   {
    "title": "Skills",
    "items": [
     {
      "key": "s1.1.0",
      "text": "Compreender textos sobre lugares e moradia"
     },
     {
      "key": "s1.1.1",
      "text": "Identificar informações principais e específicas em textos"
     },
     {
      "key": "s1.1.2",
      "text": "Compreender conversas sobre lugares"
     },
     {
      "key": "s1.1.3",
      "text": "Produzir descrições orais mais completas"
     }
    ]
   }
  ]
 },
 {
  "key": "s2",
  "label": "Etapa 2",
  "title": "Learning to Tell Stories",
  "subtitle": "Começando a contar histórias",
  "goal": "desenvolver a capacidade de compreender e construir pequenas narrativas.",
  "why": {
   "q": "Por que estudamos isso agora?",
   "a": [
    "Depois de aprender a descrever melhor, começamos a desenvolver outra habilidade essencial: narrar. Essa preparação será importante para os tempos verbais do passado."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Communication",
    "items": [
     {
      "key": "s2.0.0",
      "text": "Compreender a sequência de acontecimentos de uma história"
     },
     {
      "key": "s2.0.1",
      "text": "Identificar quem, onde, quando e o que aconteceu"
     },
     {
      "key": "s2.0.2",
      "text": "Organizar acontecimentos em ordem"
     },
     {
      "key": "s2.0.3",
      "text": "Recontar uma história com suas próprias palavras"
     },
     {
      "key": "s2.0.4",
      "text": "Falar sobre acontecimentos e experiências"
     }
    ]
   },
   {
    "title": "Skills",
    "items": [
     {
      "key": "s2.1.0",
      "text": "Reading comprehension"
     },
     {
      "key": "s2.1.1",
      "text": "Identificar informações principais"
     },
     {
      "key": "s2.1.2",
      "text": "Identificar informações específicas"
     },
     {
      "key": "s2.1.3",
      "text": "Desenvolver estratégias para entender palavras pelo contexto"
     },
     {
      "key": "s2.1.4",
      "text": "Produzir pequenas narrativas oralmente"
     }
    ]
   }
  ]
 },
 {
  "key": "s3",
  "label": "Etapa 3",
  "title": "Talking About the Past",
  "subtitle": "Construindo repertório para falar do passado",
  "goal": "desenvolver o vocabulário e as estruturas necessárias para falar sobre acontecimentos e experiências passadas.",
  "why": {
   "q": "Por que estudamos isso agora?",
   "a": [
    "Antes de construir narrativas mais complexas, precisamos desenvolver uma base sólida para falar sobre quando algo aconteceu e em qual ordem."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Communication",
    "items": [
     {
      "key": "s3.0.0",
      "text": "Falar sobre acontecimentos passados"
     },
     {
      "key": "s3.0.1",
      "text": "Organizar acontecimentos cronologicamente"
     },
     {
      "key": "s3.0.2",
      "text": "Utilizar expressões de tempo"
     },
     {
      "key": "s3.0.3",
      "text": "Fazer perguntas sobre experiências passadas"
     },
     {
      "key": "s3.0.4",
      "text": "Desenvolver respostas sobre acontecimentos da sua vida"
     }
    ]
   },
   {
    "title": "Skills",
    "items": [
     {
      "key": "s3.1.0",
      "text": "Compreender narrativas no passado"
     },
     {
      "key": "s3.1.1",
      "text": "Identificar sequência temporal"
     },
     {
      "key": "s3.1.2",
      "text": "Listening for gist — compreender a ideia principal"
     },
     {
      "key": "s3.1.3",
      "text": "Listening for specific information — identificar informações específicas"
     },
     {
      "key": "s3.1.4",
      "text": "Contar acontecimentos em uma sequência lógica"
     }
    ]
   }
  ]
 },
 {
  "key": "s4",
  "label": "Etapa 4",
  "title": "Mastering the Past",
  "subtitle": "Dominando os principais tempos do passado",
  "goal": "",
  "why": {
   "q": "Por que Past Simple vem antes de Past Continuous?",
   "a": [
    "Primeiro aprendemos a responder:",
    "What happened?",
    "Depois desenvolvemos a capacidade de responder:",
    "What was happening when it happened?",
    "Assim, deixamos de apenas listar acontecimentos e começamos a construir histórias com contexto."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Past Simple",
    "items": [
     {
      "key": "s4.0.0",
      "text": "Past Simple — affirmative"
     },
     {
      "key": "s4.0.1",
      "text": "Past Simple — negative"
     },
     {
      "key": "s4.0.2",
      "text": "Past Simple — questions"
     },
     {
      "key": "s4.0.3",
      "text": "did / didn't"
     },
     {
      "key": "s4.0.4",
      "text": "Regular verbs"
     },
     {
      "key": "s4.0.5",
      "text": "Irregular verbs"
     },
     {
      "key": "s4.0.6",
      "text": "Pronúncia de verbos regulares no passado"
     },
     {
      "key": "s4.0.7",
      "text": "Expressões de tempo no passado"
     },
     {
      "key": "s4.0.8",
      "text": "Fazer perguntas sobre acontecimentos passados"
     },
     {
      "key": "s4.0.9",
      "text": "Contar experiências pessoais"
     }
    ]
   },
   {
    "title": "Past Continuous",
    "items": [
     {
      "key": "s4.1.0",
      "text": "was / were + verb-ing"
     },
     {
      "key": "s4.1.1",
      "text": "Past Continuous — affirmative"
     },
     {
      "key": "s4.1.2",
      "text": "Past Continuous — negative"
     },
     {
      "key": "s4.1.3",
      "text": "Past Continuous — questions"
     },
     {
      "key": "s4.1.4",
      "text": "Descrever ações que estavam acontecendo"
     },
     {
      "key": "s4.1.5",
      "text": "Past Simple × Past Continuous"
     },
     {
      "key": "s4.1.6",
      "text": "Usar when em narrativas"
     },
     {
      "key": "s4.1.7",
      "text": "Usar while em narrativas"
     },
     {
      "key": "s4.1.8",
      "text": "Combinar ações e acontecimentos em uma história"
     }
    ]
   },
   {
    "title": "Communication",
    "items": [
     {
      "key": "s4.2.0",
      "text": "Contar uma história no passado"
     },
     {
      "key": "s4.2.1",
      "text": "Explicar o que aconteceu"
     },
     {
      "key": "s4.2.2",
      "text": "Explicar o que estava acontecendo naquele momento"
     },
     {
      "key": "s4.2.3",
      "text": "Combinar contexto + acontecimento"
     },
     {
      "key": "s4.2.4",
      "text": "Produzir narrativas mais detalhadas"
     }
    ]
   }
  ]
 },
 {
  "key": "s5",
  "label": "Etapa 5",
  "title": "Suggestions & Interaction",
  "subtitle": "Aprendendo a participar mais ativamente de conversas",
  "goal": "deixar de apenas responder perguntas e começar a sugerir, reagir, concordar, discordar e propor alternativas.",
  "why": {
   "q": "Por que estudamos isso agora?",
   "a": [
    "Até aqui, grande parte do foco esteve em produzir informações. Agora começamos a desenvolver uma habilidade essencial para o B1: interagir com outra pessoa e construir a conversa em conjunto."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Communication",
    "items": [
     {
      "key": "s5.0.0",
      "text": "Fazer sugestões"
     },
     {
      "key": "s5.0.1",
      "text": "Aceitar sugestões"
     },
     {
      "key": "s5.0.2",
      "text": "Recusar sugestões educadamente"
     },
     {
      "key": "s5.0.3",
      "text": "Propor alternativas"
     },
     {
      "key": "s5.0.4",
      "text": "Perguntar a opinião de outra pessoa"
     },
     {
      "key": "s5.0.5",
      "text": "Expressar sua própria opinião"
     },
     {
      "key": "s5.0.6",
      "text": "Reagir às ideias de outra pessoa"
     }
    ]
   },
   {
    "title": "Useful Language",
    "items": [
     {
      "key": "s5.1.0",
      "text": "Let's…"
     },
     {
      "key": "s5.1.1",
      "text": "Why don't we...?"
     },
     {
      "key": "s5.1.2",
      "text": "What about...?"
     },
     {
      "key": "s5.1.3",
      "text": "How about...?"
     },
     {
      "key": "s5.1.4",
      "text": "That's a good idea.\u000b Expressões para aceitar ou recusar sugestões"
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "s5.2.0",
      "text": "Manter uma conversa com várias trocas"
     },
     {
      "key": "s5.2.1",
      "text": "Responder sem depender de frases decoradas"
     },
     {
      "key": "s5.2.2",
      "text": "Negociar decisões com outra pessoa"
     },
     {
      "key": "s5.2.3",
      "text": "Desenvolver maior espontaneidade"
     }
    ]
   }
  ]
 },
 {
  "key": "s6",
  "label": "Etapa 6",
  "title": "Real-Life English: Food & Restaurants",
  "subtitle": "Usando inglês em situações reais",
  "goal": "combinar gramática, vocabulário e comunicação em uma situação prática.",
  "why": {
   "q": "Por que estudamos esses conteúdos juntos?",
   "a": [
    "Gramática existe para ser usada. Aqui, estruturas de quantidade e vocabulário são aplicados diretamente a uma situação real de comunicação."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Vocabulary",
    "items": [
     {
      "key": "s6.0.0",
      "text": "Food & drinks"
     },
     {
      "key": "s6.0.1",
      "text": "Meals"
     },
     {
      "key": "s6.0.2",
      "text": "Restaurant vocabulary"
     },
     {
      "key": "s6.0.3",
      "text": "Quantities and portions"
     }
    ]
   },
   {
    "title": "Grammar",
    "items": [
     {
      "key": "s6.1.0",
      "text": "Countable nouns"
     },
     {
      "key": "s6.1.1",
      "text": "Uncountable nouns"
     },
     {
      "key": "s6.1.2",
      "text": "some / any"
     },
     {
      "key": "s6.1.3",
      "text": "much / many"
     },
     {
      "key": "s6.1.4",
      "text": "a lot of"
     },
     {
      "key": "s6.1.5",
      "text": "a few / a little\u000b Expressões de quantidade"
     }
    ]
   },
   {
    "title": "Functional Language",
    "items": [
     {
      "key": "s6.2.0",
      "text": "Fazer pedidos em restaurantes"
     },
     {
      "key": "s6.2.1",
      "text": "I'd like…"
     },
     {
      "key": "s6.2.2",
      "text": "I'll have…"
     },
     {
      "key": "s6.2.3",
      "text": "Can I have...?"
     },
     {
      "key": "s6.2.4",
      "text": "Perguntar sobre pratos e alimentos"
     },
     {
      "key": "s6.2.5",
      "text": "Expressar preferências"
     },
     {
      "key": "s6.2.6",
      "text": "I'd rather…"
     },
     {
      "key": "s6.2.7",
      "text": "I'd prefer..."
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "s6.3.0",
      "text": "Simular uma conversa em um restaurante"
     },
     {
      "key": "s6.3.1",
      "text": "Fazer pedidos espontaneamente"
     },
     {
      "key": "s6.3.2",
      "text": "Perguntar e responder sobre comida"
     },
     {
      "key": "s6.3.3",
      "text": "Explicar preferências alimentares"
     }
    ]
   }
  ]
 },
 {
  "key": "s7",
  "label": "Etapa 7",
  "title": "Describing People & Giving Reasons",
  "subtitle": "Descrevendo pessoas e justificando ideias",
  "goal": "produzir descrições mais detalhadas e começar a explicar as razões por trás das suas opiniões.",
  "why": null,
  "notes": [
   "Nosso objetivo começa a mudar aqui.",
   "Em vez de apenas:",
   "She's friendly.",
   "Queremos conseguir desenvolver:",
   "She's very friendly, so she makes friends easily.",
   "ou:",
   "She has lots of friends because she's friendly and outgoing."
  ],
  "sections": [
   {
    "title": "Vocabulary",
    "items": [
     {
      "key": "s7.0.0",
      "text": "Physical appearance"
     },
     {
      "key": "s7.0.1",
      "text": "Personality adjectives"
     },
     {
      "key": "s7.0.2",
      "text": "Positive and negative characteristics"
     },
     {
      "key": "s7.0.3",
      "text": "Vocabulário para descrever pessoas"
     }
    ]
   },
   {
    "title": "Communication",
    "items": [
     {
      "key": "s7.1.0",
      "text": "Descrever aparência física"
     },
     {
      "key": "s7.1.1",
      "text": "Descrever personalidade"
     },
     {
      "key": "s7.1.2",
      "text": "Comparar características"
     },
     {
      "key": "s7.1.3",
      "text": "Expressar opiniões sobre pessoas"
     },
     {
      "key": "s7.1.4",
      "text": "Dar razões para suas opiniões"
     }
    ]
   },
   {
    "title": "Connecting Ideas",
    "items": [
     {
      "key": "s7.2.0",
      "text": "because — reason"
     },
     {
      "key": "s7.2.1",
      "text": "so — consequence"
     },
     {
      "key": "s7.2.2",
      "text": "Diferenciar causa e consequência"
     },
     {
      "key": "s7.2.3",
      "text": "Conectar duas ideias em uma frase"
     },
     {
      "key": "s7.2.4",
      "text": "Desenvolver respostas usando opinion + reason"
     }
    ]
   }
  ]
 },
 {
  "key": "s8",
  "label": "Etapa 8",
  "title": "Feelings & Personal Experiences",
  "subtitle": "Expressando sentimentos e experiências pessoais",
  "goal": "desenvolver a capacidade de falar sobre como atividades, situações e experiências fazem você se sentir.",
  "why": {
   "q": "Por que essa etapa é importante?",
   "a": [
    "Estamos passando de assuntos concretos para ideias cada vez mais pessoais e abstratas. Isso exige mais vocabulário e maior autonomia para formular respostas."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Vocabulary",
    "items": [
     {
      "key": "s8.0.0",
      "text": "Feelings and emotions"
     },
     {
      "key": "s8.0.1",
      "text": "Adjectives related to feelings"
     },
     {
      "key": "s8.0.2",
      "text": "Activities and experiences"
     }
    ]
   },
   {
    "title": "Communication",
    "items": [
     {
      "key": "s8.1.0",
      "text": "Expressar sentimentos"
     },
     {
      "key": "s8.1.1",
      "text": "Falar sobre atividades que gosta ou não gosta"
     },
     {
      "key": "s8.1.2",
      "text": "Explicar como determinadas experiências fazem você se sentir"
     },
     {
      "key": "s8.1.3",
      "text": "Expressar preferências pessoais"
     },
     {
      "key": "s8.1.4",
      "text": "Explicar por que gosta ou não gosta de algo"
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "s8.2.0",
      "text": "Desenvolver respostas pessoais"
     },
     {
      "key": "s8.2.1",
      "text": "Dar exemplos"
     },
     {
      "key": "s8.2.2",
      "text": "Justificar sentimentos e preferências"
     },
     {
      "key": "s8.2.3",
      "text": "Fazer perguntas sobre sentimentos e experiências"
     }
    ]
   }
  ]
 },
 {
  "key": "s9",
  "label": "Etapa 9",
  "title": "Talking About the Future",
  "subtitle": "Falando sobre planos e objetivos",
  "goal": "desenvolver a capacidade de falar sobre planos, intenções e objetivos futuros.",
  "why": null,
  "notes": [
   "Checkpoint temporal",
   "Até aqui, desenvolvemos recursos para falar sobre:",
   "☑ PAST ← acontecimentos e histórias\u000b☑ PRESENT ← vida, opiniões e experiências\u000b☑ FUTURE → planos e intenções"
  ],
  "sections": [
   {
    "title": "Grammar",
    "items": [
     {
      "key": "s9.0.0",
      "text": "be going to"
     },
     {
      "key": "s9.0.1",
      "text": "Affirmative forms"
     },
     {
      "key": "s9.0.2",
      "text": "Negative forms"
     },
     {
      "key": "s9.0.3",
      "text": "Questions"
     },
     {
      "key": "s9.0.4",
      "text": "Future time expressions"
     }
    ]
   },
   {
    "title": "Communication",
    "items": [
     {
      "key": "s9.1.0",
      "text": "Falar sobre planos futuros"
     },
     {
      "key": "s9.1.1",
      "text": "Perguntar sobre os planos de outra pessoa"
     },
     {
      "key": "s9.1.2",
      "text": "Falar sobre objetivos pessoais"
     },
     {
      "key": "s9.1.3",
      "text": "Falar sobre intenções"
     },
     {
      "key": "s9.1.4",
      "text": "Explicar decisões e planos"
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "s9.2.0",
      "text": "Falar sobre planos para o fim de semana"
     },
     {
      "key": "s9.2.1",
      "text": "Falar sobre planos profissionais"
     },
     {
      "key": "s9.2.2",
      "text": "Falar sobre viagens futuras"
     },
     {
      "key": "s9.2.3",
      "text": "Falar sobre objetivos pessoais"
     }
    ]
   }
  ]
 },
 {
  "key": "s10",
  "label": "Etapa 10",
  "title": "What If...?",
  "subtitle": "Trabalhando possibilidades e situações hipotéticas",
  "goal": "começar a sair do inglês puramente factual e desenvolver a capacidade de imaginar possibilidades.",
  "why": {
   "q": "Por que essa etapa é mais avançada?",
   "a": [
    "Antes, falávamos principalmente sobre fatos:",
    "I went... / I am... / I'm going to...",
    "Agora precisamos imaginar algo que não está necessariamente acontecendo e construir uma resposta para essa possibilidade.",
    "Isso exige maior processamento e independência na língua."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Grammar & Communication",
    "items": [
     {
      "key": "s10.0.0",
      "text": "Construir frases condicionais"
     },
     {
      "key": "s10.0.1",
      "text": "Relacionar condição + consequência"
     },
     {
      "key": "s10.0.2",
      "text": "Falar sobre possibilidades"
     },
     {
      "key": "s10.0.3",
      "text": "Responder perguntas com What if...?"
     },
     {
      "key": "s10.0.4",
      "text": "Imaginar diferentes situações"
     },
     {
      "key": "s10.0.5",
      "text": "Explicar o que faria em determinada situação"
     },
     {
      "key": "s10.0.6",
      "text": "Desenvolver respostas hipotéticas"
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "s10.1.0",
      "text": "Responder situações inesperadas"
     },
     {
      "key": "s10.1.1",
      "text": "Tomar decisões em situações hipotéticas"
     },
     {
      "key": "s10.1.2",
      "text": "Justificar suas escolhas"
     },
     {
      "key": "s10.1.3",
      "text": "Desenvolver respostas espontaneamente"
     }
    ]
   }
  ]
 },
 {
  "key": "s11",
  "label": "Etapa 11",
  "title": "Comparing & Defending Opinions",
  "subtitle": "Comparando e defendendo opiniões",
  "goal": "comparar pessoas, lugares, objetos e ideias e explicar as razões por trás dessas comparações.",
  "why": {
   "q": "Por que terminamos a trilha aqui?",
   "a": [
    "Agora não queremos apenas produzir frases gramaticalmente corretas. Queremos que você consiga comparar, avaliar, escolher, justificar e sustentar uma opinião.",
    "Essa autonomia é uma parte importante da transição para o nível B1."
   ]
  },
  "notes": [],
  "sections": [
   {
    "title": "Comparatives",
    "items": [
     {
      "key": "s11.0.0",
      "text": "Short adjectives: -er + than"
     },
     {
      "key": "s11.0.1",
      "text": "Long adjectives: more + adjective + than"
     },
     {
      "key": "s11.0.2",
      "text": "better / worse"
     },
     {
      "key": "s11.0.3",
      "text": "less ... than"
     },
     {
      "key": "s11.0.4",
      "text": "Comparativos irregulares"
     }
    ]
   },
   {
    "title": "Superlatives",
    "items": [
     {
      "key": "s11.1.0",
      "text": "the + adjective-est"
     },
     {
      "key": "s11.1.1",
      "text": "the most + adjective"
     },
     {
      "key": "s11.1.2",
      "text": "Superlativos irregulares"
     }
    ]
   },
   {
    "title": "Communication",
    "items": [
     {
      "key": "s11.2.0",
      "text": "Comparar duas pessoas"
     },
     {
      "key": "s11.2.1",
      "text": "Comparar lugares"
     },
     {
      "key": "s11.2.2",
      "text": "Comparar experiências"
     },
     {
      "key": "s11.2.3",
      "text": "Expressar qual opção prefere"
     },
     {
      "key": "s11.2.4",
      "text": "Justificar comparações"
     },
     {
      "key": "s11.2.5",
      "text": "Defender uma opinião"
     },
     {
      "key": "s11.2.6",
      "text": "Concordar ou discordar"
     },
     {
      "key": "s11.2.7",
      "text": "Explicar why"
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "s11.3.0",
      "text": "I think…"
     },
     {
      "key": "s11.3.1",
      "text": "In my opinion…"
     },
     {
      "key": "s11.3.2",
      "text": "I prefer... because…"
     },
     {
      "key": "s11.3.3",
      "text": "I think X is better than Y because…"
     },
     {
      "key": "s11.3.4",
      "text": "Desenvolver respostas com opinião + comparação + justificativa"
     }
    ]
   }
  ]
 },
 {
  "key": "final",
  "label": "Final Checkpoint",
  "title": "Ready for B1?",
  "subtitle": "",
  "goal": "",
  "why": null,
  "notes": [
   "Antes de avançarmos para o próximo nível, nosso objetivo é conseguir marcar:"
  ],
  "sections": [
   {
    "title": "Grammar",
    "items": [
     {
      "key": "final.0.0",
      "text": "Consigo falar sobre presente, passado e futuro."
     },
     {
      "key": "final.0.1",
      "text": "Consigo diferenciar Past Simple e Past Continuous."
     },
     {
      "key": "final.0.2",
      "text": "Consigo formar perguntas com maior independência."
     },
     {
      "key": "final.0.3",
      "text": "Consigo utilizar quantifiers adequadamente."
     },
     {
      "key": "final.0.4",
      "text": "Consigo fazer comparações."
     },
     {
      "key": "final.0.5",
      "text": "Consigo construir frases condicionais trabalhadas durante o curso."
     },
     {
      "key": "final.0.6",
      "text": "Consigo conectar ideias usando estruturas como because e so."
     }
    ]
   },
   {
    "title": "Speaking",
    "items": [
     {
      "key": "final.1.0",
      "text": "Consigo falar sobre minha rotina e minha vida."
     },
     {
      "key": "final.1.1",
      "text": "Consigo contar uma experiência passada."
     },
     {
      "key": "final.1.2",
      "text": "Consigo contar uma pequena história."
     },
     {
      "key": "final.1.3",
      "text": "Consigo descrever pessoas e lugares."
     },
     {
      "key": "final.1.4",
      "text": "Consigo falar sobre sentimentos."
     },
     {
      "key": "final.1.5",
      "text": "Consigo falar sobre meus planos."
     },
     {
      "key": "final.1.6",
      "text": "Consigo fazer e responder sugestões."
     },
     {
      "key": "final.1.7",
      "text": "Consigo lidar com situações práticas, como pedir comida."
     },
     {
      "key": "final.1.8",
      "text": "Consigo falar sobre situações hipotéticas."
     },
     {
      "key": "final.1.9",
      "text": "Consigo comparar duas opções."
     },
     {
      "key": "final.1.10",
      "text": "Consigo expressar e justificar minha opinião."
     },
     {
      "key": "final.1.11",
      "text": "Consigo fazer perguntas para manter uma conversa."
     },
     {
      "key": "final.1.12",
      "text": "Consigo desenvolver respostas além de uma única frase."
     }
    ]
   },
   {
    "title": "Reading & Listening",
    "items": [
     {
      "key": "final.2.0",
      "text": "Consigo identificar a ideia principal de textos e áudios."
     },
     {
      "key": "final.2.1",
      "text": "Consigo localizar informações específicas."
     },
     {
      "key": "final.2.2",
      "text": "Consigo compreender pequenas narrativas."
     },
     {
      "key": "final.2.3",
      "text": "Consigo usar o contexto para tentar compreender palavras desconhecidas."
     },
     {
      "key": "final.2.4",
      "text": "Consigo acompanhar conversas sobre assuntos familiares mesmo sem entender 100% das palavras."
     }
    ]
   },
   {
    "title": "Communication",
    "items": [
     {
      "key": "final.3.0",
      "text": "Não dependo apenas de frases decoradas."
     },
     {
      "key": "final.3.1",
      "text": "Consigo reformular uma ideia quando não sei uma palavra."
     },
     {
      "key": "final.3.2",
      "text": "Consigo explicar melhor quando meu interlocutor não entende."
     },
     {
      "key": "final.3.3",
      "text": "Consigo participar de uma conversa com várias trocas."
     },
     {
      "key": "final.3.4",
      "text": "Consigo conectar minhas ideias."
     },
     {
      "key": "final.3.5",
      "text": "Consigo dar exemplos e razões para minhas respostas."
     }
    ]
   }
  ]
 }
];
