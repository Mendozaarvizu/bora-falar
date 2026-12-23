/* Perguntas de prática da gramática.
   PT.GRAM_QUIZ[id do tema] = [[parte, frase com ___, resposta certa, [duas respostas erradas]], ...]
   "parte" é o índice da parte do tema em data-gramatica.js: a pergunta só aparece quando essa parte já foi liberada.
   O que está entre parênteses na frase é uma pista e não é lido em voz alta. */
window.PT = window.PT || {};

PT.GRAM_QUIZ = {
  genero: [
    [0, "Ela é a ___ do meu filho.", "professora", ["professor", "professoro"]],
    [0, "___ minha tia é médica.", "A", ["O", "Um"]],
    [1, "___ viagem foi muito longa.", "A", ["O", "Os"]],
    [1, "Qual é ___ problema?", "o", ["a", "as"]],
    [1, "___ leite está na geladeira.", "O", ["A", "Uma"]],
    [2, "As crianças estão ___.", "cansadas", ["cansado", "cansados"]],
    [2, "Meu irmão é muito ___.", "simpático", ["simpática", "simpáticos"]],
    [2, "Ela é uma mulher ___.", "inteligente", ["inteligenta", "inteligento"]],
    [3, "(Uma mulher fala) Muito ___!", "obrigada", ["obrigado", "obrigados"]]
  ],
  artigos: [
    [0, "Eu tenho ___ irmãs.", "duas", ["dois", "dos"]],
    [0, "___ Ana mora em Recife.", "A", ["O", "Uma"]],
    [1, "O livro está ___ mesa.", "na", ["no", "em a"]],
    [1, "Eu moro ___ Brasil.", "no", ["na", "em o"]],
    [2, "Eu sou ___ México.", "do", ["de o", "da"]],
    [2, "Esse é o carro ___ minha mãe.", "da", ["do", "de a"]],
    [3, "O filme começa ___ oito.", "às", ["as", "aos"]],
    [3, "Vire ___ direita.", "à", ["a", "ao"]],
    [4, "Eu torço ___ Flamengo.", "pro", ["pra", "por"]],
    [5, "Obrigado ___ ajuda!", "pela", ["pelo", "por a"]],
    [5, "O ônibus passa ___ centro.", "pelo", ["pela", "por o"]]
  ],
  plural: [
    [0, "Custa vinte ___.", "reais", ["reals", "reales"]],
    [0, "Eu comprei dois ___.", "pães", ["pãos", "pões"]],
    [0, "Tem três ___ na mesa.", "limões", ["limãos", "limães"]],
    [0, "Lave as ___!", "mãos", ["mões", "mães"]],
    [0, "Os exercícios são ___.", "fáceis", ["fácils", "fáciles"]],
    [0, "Dois ___ e duas mulheres.", "homens", ["homems", "homes"]],
    [1, "Os meus amigos ___ chegaram.", "brasileiros", ["brasileiro", "brasileiras"]]
  ],
  possessivos: [
    [0, "(Um homem fala) Essa é a ___ casa.", "minha", ["meu", "meus"]],
    [0, "Qual é o ___ nome?", "seu", ["sua", "seus"]],
    [0, "A ___ casa é pequena. (de nós)", "nossa", ["nosso", "nossas"]],
    [0, "Os ___ pais são do México. (de mim)", "meus", ["meu", "minhas"]],
    [1, "Esse é o João e essa é a mulher ___.", "dele", ["dela", "seu"]],
    [1, "A Ana chegou. O carro ___ está lá fora.", "dela", ["dele", "sua"]],
    [1, "Meus avós moram no Sul. A casa ___ é grande.", "deles", ["dele", "suas"]]
  ],
  demonstrativos: [
    [0, "Eu quero ___ bolo ali. (longe)", "aquele", ["este", "aquilo"]],
    [0, "O que é ___?", "isso", ["esse", "essa"]],
    [0, "Quanto custa ___ camiseta?", "essa", ["esse", "isso"]],
    [0, "___ é o meu celular. (aqui, na minha mão)", "Este", ["Aquele", "Aquilo"]],
    [1, "Eu moro ___ prédio.", "nesse", ["em esse", "nisso"]],
    [1, "Eu não gosto ___.", "disso", ["de isso", "desso"]]
  ],
  quantidade: [
    [0, "Ela é ___ alta.", "muito", ["muita", "muitos"]],
    [0, "Eles falam ___ rápido.", "muito", ["muitos", "muita"]],
    [0, "A série é ___ chata. (um pouco)", "meio", ["meia", "metade"]],
    [1, "Tem ___ gente na fila.", "muita", ["muito", "muitos"]],
    [1, "Eu tenho ___ tempo hoje.", "pouco", ["pouca", "poucos"]],
    [1, "Ela comprou ___ frutas.", "muitas", ["muita", "muito"]],
    [2, "Um quilo ___ arroz, por favor.", "de", ["do", "com"]],
    [2, "Faltam duas horas e ___.", "meia", ["meio", "media"]]
  ],
  diminutivo: [
    [0, "café → ___", "cafezinho", ["cafeinho", "cafito"]],
    [0, "pouco → ___", "pouquinho", ["poucinho", "pouquito"]],
    [0, "casa → ___", "casinha", ["casazinha", "casita"]],
    [0, "flor → ___", "florzinha", ["florsinha", "florcita"]],
    [1, "A padaria fica ___ daqui. (bem perto)", "pertinho", ["pertozinho", "pertito"]],
    [1, "Eu acordei ___ hoje. (bem cedo)", "cedinho", ["cedozinho", "cedito"]]
  ],
  pronomes: [
    [0, "___ mora aqui? (falando com um amigo)", "Você", ["Vós", "Usted"]],
    [0, "Vocês ___ irmãos?", "são", ["é", "sois"]],
    [0, "Você ___ no centro?", "mora", ["moras", "moro"]],
    [1, "A gente ___ em São Paulo.", "mora", ["moramos", "moram"]],
    [1, "A gente ___ ao cinema hoje.", "vai", ["vamos", "vão"]],
    [2, "___ precisa de ajuda? (a um homem mais velho)", "O senhor", ["Você senhor", "Tu"]],
    [2, "Bom dia, ___ Cida!", "dona", ["seu", "senhor"]]
  ],
  serestar: [
    [0, "Eu ___ do México.", "sou", ["estou", "é"]],
    [0, "Eles ___ professores.", "são", ["estão", "é"]],
    [1, "Ela ___ cansada hoje.", "está", ["é", "são"]],
    [1, "Ele ___ alto e simpático.", "é", ["está", "tem"]],
    [1, "A sopa é boa, mas ___ fria.", "está", ["é", "fica"]],
    [2, "Eu ___ com fome.", "estou", ["tenho", "sou"]],
    [2, "As crianças estão ___ sono.", "com", ["de", "em"]],
    [3, "Onde ___ a farmácia?", "fica", ["tem", "há"]],
    [4, "A janela está ___.", "aberta", ["aberto", "abrida"]],
    [4, "O chuveiro está ___.", "quebrado", ["quebrada", "quebrar"]],
    [5, "Ele ___ bravo comigo ontem.", "ficou", ["foi", "teve"]],
    [5, "O bolo ___ uma delícia!", "ficou", ["fez", "teve"]]
  ],
  presente: [
    [0, "Eu ___ num hospital. (trabalhar)", "trabalho", ["trabalha", "trabalhamos"]],
    [0, "Você ___ espanhol? (falar)", "fala", ["falas", "falo"]],
    [0, "Nós ___ perto daqui. (morar)", "moramos", ["moram", "mora"]],
    [0, "Eles ___ a loja às nove. (abrir)", "abrem", ["abre", "abrimos"]],
    [0, "A gente ___ arroz e feijão. (comer)", "come", ["comemos", "comem"]],
    [1, "Eu ___ bebo café.", "não", ["no", "sem"]],
    [2, "Eu ___ o jantar. (fazer)", "faço", ["fazo", "faz"]],
    [2, "Eu não ___. (saber)", "sei", ["sabo", "sabe"]],
    [2, "Eu sempre ___ a mesma coisa. (pedir)", "peço", ["pido", "pedo"]],
    [2, "Eu ___ cedo. (dormir)", "durmo", ["dormo", "duermo"]],
    [2, "Eu ___ de ônibus. (vir)", "venho", ["vengo", "veno"]]
  ],
  ter: [
    [0, "Eu ___ trinta anos.", "tenho", ["sou", "estou"]],
    [0, "Eles ___ três filhos.", "têm", ["tem", "tenem"]],
    [0, "Quantos anos você ___?", "tem", ["tens", "é"]],
    [1, "___ um mercado aqui perto?", "Tem", ["Está", "É"]],
    [1, "Na minha casa ___ dois quartos.", "tem", ["têm", "são"]],
    [2, "Eu tenho ___ lavar a louça.", "que", ["a", "para"]],
    [2, "A gente ___ que sair agora.", "tem", ["temos", "têm"]]
  ],
  futuro: [
    [0, "Amanhã eu ___ trabalhar de casa.", "vou", ["vou a", "vai"]],
    [0, "A gente ___ sair hoje à noite.", "vai", ["vamos", "vão"]],
    [0, "Eles ___ chegar tarde.", "vão", ["vai", "vamos"]],
    [0, "Você vai ___ do Brasil!", "gostar", ["a gostar", "gosta"]],
    [1, "___ tomar um café? (convite)", "Vamos", ["Vai a", "Imos"]],
    [1, "Semana ___ eu vou estar de férias.", "que vem", ["que vai", "próximo"]]
  ],
  gerundio: [
    [0, "Tá ___ muito. (chover)", "chovendo", ["chovando", "chover"]],
    [0, "O que você está ___? (fazer)", "fazendo", ["faziendo", "fazido"]],
    [0, "O bebê está ___. (dormir)", "dormindo", ["dormendo", "durmiendo"]],
    [0, "Tô ___ um filme. (ver)", "vendo", ["viendo", "vindo"]],
    [1, "Eu ___ num banco. (sempre)", "trabalho", ["tô trabalhando", "trabalhando"]],
    [1, "Continua ___. (chover)", "chovendo", ["chover", "chove"]],
    [1, "Eu estava ___ quando você ligou. (dormir)", "dormindo", ["dormido", "dormia"]]
  ],
  reflexivos: [
    [0, "Eu ___ chamo Ana.", "me", ["se", "mim"]],
    [0, "Como você ___ sente?", "se", ["te", "me"]],
    [0, "A gente ___ vê amanhã.", "se", ["nos", "me"]],
    [0, "Eu ___ cedo. (despertar)", "acordo", ["me acordo", "acordo-me"]],
    [1, "___ liga mais tarde! (para mim)", "Me", ["Mim", "Eu"]],
    [1, "Eu ___ ligo amanhã. (para você)", "te", ["ti", "tu"]],
    [1, "Você pode ___ ajudar?", "me", ["mim", "eu"]],
    [1, "Eu falei ___ ontem. (com a Ana)", "pra ela", ["la", "se lo"]]
  ],
  regencia: [
    [0, "Eu gosto ___ café.", "de", ["a", "em"]],
    [0, "Ela gosta ___ filme.", "do", ["de o", "o"]],
    [0, "Você gosta ___? (do João)", "dele", ["de ele", "o"]],
    [0, "Eu adoro ___.", "cozinhar", ["de cozinhar", "a cozinhar"]],
    [1, "Preciso ___ um favor.", "de", ["a", "por"]],
    [1, "Preciso ___ agora.", "sair", ["de sair", "a sair"]],
    [1, "Tô pensando ___ você.", "em", ["de", "a"]],
    [1, "Ontem eu sonhei ___ a minha avó.", "com", ["de", "em"]],
    [1, "Liga ___ mim!", "pra", ["a", "em"]]
  ],
  perfeito: [
    [0, "Ontem eu ___ até tarde. (trabalhar)", "trabalhei", ["trabalhé", "trabalhou"]],
    [0, "Você já ___? (comer)", "comeu", ["comiu", "comi"]],
    [0, "Ano passado eles ___ uma casa. (comprar)", "compraram", ["comprarão", "comprou"]],
    [0, "Ela ___ a porta. (abrir)", "abriu", ["abreu", "abrió"]],
    [1, "Ontem eu ___ à praia. (ir)", "fui", ["foi", "ia"]],
    [1, "Como ___ a viagem? (ser)", "foi", ["fui", "fue"]],
    [1, "A gente ___ ao cinema. (ir)", "foi", ["fomos", "foram"]],
    [2, "Eu ___ ontem. (chegar)", "cheguei", ["chegei", "chegué"]],
    [2, "Eu ___ no México. (nascer)", "nasci", ["nasceu", "nací"]],
    [2, "Eu ___ a estudar há um ano. (começar)", "comecei", ["começei", "comencei"]],
    [3, "O que você ___ ontem? (fazer)", "fez", ["fiz", "fazeu"]],
    [3, "Eu ___ um bolo. (fazer)", "fiz", ["fez", "fazi"]],
    [3, "Ela não ___ vir. (poder)", "pôde", ["pude", "podeu"]],
    [3, "Eu ___ um dia difícil. (ter)", "tive", ["teve", "tuve"]],
    [3, "Eles ___ de carro. (vir)", "vieram", ["viram", "vinieron"]],
    [3, "Eu ___ pão. (trazer)", "trouxe", ["trazi", "traje"]],
    [4, "Você ___ foi ao Brasil? (alguma vez)", "já", ["ainda", "todavia"]],
    [4, "Eu ___ comi isso. (nenhuma vez)", "nunca", ["já não", "não já"]]
  ],
  imperfeito: [
    [0, "Quando eu era criança, eu ___ na rua. (brincar)", "brincava", ["brincaba", "brinquei"]],
    [0, "A gente ___ na casa da vovó todo domingo. (comer)", "comia", ["comeu", "comiamos"]],
    [0, "Naquele tempo, eles ___ no interior. (morar)", "moravam", ["morava", "moraram"]],
    [1, "Antigamente eu ___ muito tímido. (ser)", "era", ["ia", "seria"]],
    [1, "Quando eu era criança, a gente ___ um cachorro. (ter)", "tinha", ["tenia", "teve"]],
    [1, "Antigamente, meus avós ___ todo Natal. (vir)", "vinham", ["vieram", "veniam"]],
    [2, "Eu ___ dez anos quando me mudei.", "tinha", ["tive", "era"]],
    [2, "___ oito horas e fazia frio.", "Eram", ["Foram", "Era"]],
    [2, "Eu ___ um suco de laranja, por favor.", "queria", ["quis", "querei"]],
    [3, "Eu ___ em casa quando você ligou.", "estava", ["estive", "fui"]],
    [3, "Eu estava dormindo quando o telefone ___.", "tocou", ["tocava", "toca"]],
    [3, "Eu ___ a minha mulher na faculdade. (pela primeira vez)", "conheci", ["conhecia", "conheço"]]
  ],
  tempo: [
    [0, "Moro aqui ___ 2020.", "desde", ["há", "faz"]],
    [0, "Moro aqui ___ três anos.", "há", ["desde", "em"]],
    [0, "___ dois anos que eu estudo português.", "Faz", ["Fazem", "Desde"]],
    [0, "Eu cheguei ___ dois dias.", "há", ["desde", "atrás"]],
    [1, "Você já almoçou? — ___ não.", "Ainda", ["Já", "Todavia"]],
    [1, "Eu parei de fumar: não fumo ___.", "mais", ["já", "ainda"]],
    [1, "Acabei ___ chegar em casa.", "de", ["a", "por"]],
    [1, "Ela ___ mora com os pais. (continua)", "ainda", ["já", "mais"]]
  ],
  perguntas: [
    [0, "___ você se chama?", "Como", ["Que", "Qual"]],
    [0, "___ você mora?", "Onde", ["Quando", "Quem"]],
    [0, "___ anos você tem?", "Quantos", ["Quanto", "Quais"]],
    [0, "___ é o seu nome?", "Qual", ["Que", "Como"]],
    [0, "___ você estuda português? — Porque eu gosto.", "Por que", ["Porque", "Para"]],
    [1, "O que ___ você quer comer?", "é que", ["que é", "é"]],
    [1, "Você fala espanhol, ___?", "né", ["no", "sim"]],
    [1, "Você entendeu? — ___.", "Entendi", ["Entendeu", "Entender"]]
  ],
  horas: [
    [0, "___ uma hora.", "É", ["São", "Está"]],
    [0, "___ três e meia.", "São", ["É", "Estão"]],
    [0, "O filme começa ___ oito.", "às", ["as", "nas"]],
    [0, "Eu trabalho ___ nove às seis.", "das", ["de", "desde as"]],
    [0, "A gente almoça ___ meio-dia.", "ao", ["à", "no"]],
    [1, "Eu tenho aula ___ terças. (sempre)", "às", ["os", "em"]],
    [1, "A festa é ___ sábado.", "no", ["em", "o"]],
    [1, "Meu aniversário é ___ maio.", "em", ["no", "a"]],
    [1, "Eu nasci ___ cinco de julho.", "no dia", ["na", "o"]]
  ],
  lugar: [
    [0, "As chaves estão ___ da bolsa.", "dentro", ["adentro", "em"]],
    [0, "A farmácia fica ao lado ___ banco.", "do", ["de o", "ao"]],
    [0, "Eu moro perto ___ praia.", "da", ["a", "de a"]],
    [0, "O celular está em ___ da mesa.", "cima", ["riba", "sobre"]],
    [1, "Como estão as coisas ___? (onde você está)", "aí", ["aqui", "lá"]],
    [1, "Vem ___! (onde eu estou)", "aqui", ["aí", "ali"]],
    [1, "Siga reto e vire ___ esquerda.", "à", ["a", "na"]]
  ],
  pedidos: [
    [0, "Me ___ um cafezinho? (no balcão)", "vê", ["olha", "vejo"]],
    [0, "Eu ___ um prato feito, por favor.", "queria", ["quis", "querei"]],
    [1, "Você ___ me ajudar?", "pode", ["podes", "posso"]],
    [1, "___ entrar? (eu)", "Posso", ["Pode", "Podo"]],
    [1, "___ pra falar mais devagar?", "Dá", ["Dão", "Faz"]],
    [2, "Eu ___ de marcar uma reunião. (formal)", "gostaria", ["gostarei", "gosto"]],
    [2, "A senhora ___ repetir, por favor? (formal)", "poderia", ["puderia", "poderias"]]
  ],
  imperativo: [
    [0, "___ pra sua mãe! (ligar, a um amigo)", "Liga", ["Ligas", "Ligar"]],
    [0, "___ cá! (vir)", "Vem", ["Vir", "Vens"]],
    [0, "Não ___ o guarda-chuva! (esquecer)", "esquece", ["esqueces", "esquecer"]],
    [0, "Você ___ descansar um pouco. (conselho)", "devia", ["dever", "devo"]],
    [1, "___ o leite na panela. (colocar, receita)", "Coloque", ["Colocou", "Coloco"]],
    [1, "___ sem parar. (mexer, receita)", "Mexa", ["Mexo", "Mexeu"]],
    [1, "___ o seu pedido no balcão. (fazer, formal)", "Faça", ["Faze", "Fazo"]],
    [1, "___ um bom dia! (ter, formal)", "Tenha", ["Tenho", "Tem"]],
    [2, "Não ___ na grama. (pisar, placa)", "pise", ["piso", "pisou"]],
    [2, "___ fumar. (placa)", "Proibido", ["Proibindo", "Proíbo"]]
  ],
  comparacao: [
    [0, "O Rio é mais quente ___ São Paulo.", "que", ["como", "de"]],
    [0, "Esse celular é ___ do que o meu. (bom)", "melhor", ["mais bom", "mais melhor"]],
    [0, "Ela é tão alta ___ a mãe.", "quanto", ["que", "como"]],
    [0, "Minha casa é ___ que a sua. (pequeno)", "menor", ["mais menor", "pequenor"]],
    [0, "Hoje o trânsito está ___. (ruim)", "pior", ["mais ruim", "mais pior"]],
    [1, "O Amazonas é o ___ estado do Brasil. (grande)", "maior", ["mais grande", "mais maior"]],
    [1, "É o melhor restaurante ___ cidade.", "da", ["em a", "que"]],
    [1, "Esse bolo tá bom ___! (muito, muito)", "demais", ["muitos", "tanto"]]
  ],
  relativas: [
    [0, "Tem uma padaria ___ abre às seis.", "que", ["quem", "onde"]],
    [0, "Esse é o bairro ___ eu cresci.", "onde", ["quem", "quando"]],
    [0, "A mulher ___ mora ao lado é médica.", "que", ["quem", "qual"]],
    [0, "Aquela é a moça com ___ eu trabalho.", "quem", ["onde", "qual"]],
    [1, "Eu acho ___ vai chover.", "que", ["de", "como"]],
    [1, "Eu não fui ___ estava cansado.", "porque", ["por que", "por isso"]],
    [1, "Tô sem dinheiro, ___ vou ficar em casa.", "por isso", ["porque", "mas"]]
  ],
  porpara: [
    [0, "O aluguel é dois mil reais ___ mês.", "por", ["para", "em"]],
    [0, "Obrigado ___ convite!", "pelo", ["para o", "por o"]],
    [0, "Morei em Lisboa ___ dois anos.", "por", ["para", "desde"]],
    [1, "Uma passagem ___ Salvador, por favor.", "para", ["por", "em"]],
    [1, "Eu estudo português ___ viajar.", "para", ["por", "a"]],
    [1, "Paguei duzentos reais ___ passagem.", "pela", ["para a", "por a"]],
    [1, "Me manda ___ mensagem.", "por", ["para", "em"]],
    [1, "Isso é ___ você. (um presente)", "pra", ["por", "a"]]
  ]
};
