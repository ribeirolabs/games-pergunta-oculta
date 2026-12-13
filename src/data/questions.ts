export interface BankQuestion {
  id: string;
  category: string;
  tags: string[];
  question: string;
  answer: string;
}

export const QUESTION_BANK: BankQuestion[] = [
  // ── cinema (q-001 .. q-006) ──────────────────────────────────────────────
  {
    id: 'q-001',
    category: 'cinema',
    tags: ['filmes', 'oscar', 'drama', 'navio', 'romance'],
    question: 'Qual famoso navio afunda no filme com Jack e Rose?',
    answer: 'Titanic',
  },
  {
    id: 'q-002',
    category: 'cinema',
    tags: ['filmes', 'animacao', 'pixar', 'brinquedos', 'disney'],
    question: 'Como se chama o boneco caubói líder de Toy Story?',
    answer: 'Woody',
  },
  {
    id: 'q-003',
    category: 'cinema',
    tags: ['filmes', 'brasil', 'policia', 'rio', 'acao'],
    question: 'Qual capitão virou ícone do cinema nacional em Tropa de Elite?',
    answer: 'Nascimento',
  },
  {
    id: 'q-004',
    category: 'cinema',
    tags: ['filmes', 'ficcao', 'espaco', 'saga', 'vilao'],
    question: 'Qual é o nome do vilão de armadura preta que usa sabre vermelho?',
    answer: 'Darth Vader',
  },
  {
    id: 'q-005',
    category: 'cinema',
    tags: ['filmes', 'oscar', 'brasil', 'drama', 'ditadura'],
    question: 'Qual filme brasileiro estrelado por Fernanda Torres venceu o Oscar de melhor filme estrangeiro em 2025?',
    answer: 'Ainda Estou Aqui',
  },
  {
    id: 'q-006',
    category: 'cinema',
    tags: ['filmes', 'fantasia', 'magia', 'anel', 'aventura'],
    question: 'Em qual terra sombria Frodo precisa jogar o Um Anel para destruir o poder de Sauron?',
    answer: 'Mordor',
  },

  // ── musica (q-007 .. q-012) ──────────────────────────────────────────────
  {
    id: 'q-007',
    category: 'musica',
    tags: ['pop', 'danca', 'rei', 'anos-80', 'cantor'],
    question: 'Quem é o cantor famoso pelo passo de dança Moonwalk?',
    answer: 'Michael Jackson',
  },
  {
    id: 'q-008',
    category: 'musica',
    tags: ['rock', 'banda', 'brasil', 'anos-80', 'brasilia'],
    question: 'Qual banda brasileira gravou o clássico álbum Dois com Eduardo e Mônica?',
    answer: 'Legião Urbana',
  },
  {
    id: 'q-009',
    category: 'musica',
    tags: ['mpb', 'bossa-nova', 'rio', 'praia', 'classico'],
    question: 'Qual bairro carioca dá nome à canção famosa de Tom Jobim e Vinícius?',
    answer: 'Ipanema',
  },
  {
    id: 'q-010',
    category: 'musica',
    tags: ['rock', 'banda', 'inglaterra', 'classico', 'vocalista'],
    question: 'Qual banda britânica liderada por Freddie Mercury criou o hino Bohemian Rhapsody?',
    answer: 'Queen',
  },
  {
    id: 'q-011',
    category: 'musica',
    tags: ['mpb', 'cantor', 'rei', 'romantica', 'brasil'],
    question: 'Qual cantor capixaba é chamado de Rei no Brasil e faz um especial na TV todo fim de ano?',
    answer: 'Roberto Carlos',
  },
  {
    id: 'q-012',
    category: 'musica',
    tags: ['sertanejo', 'brasil', 'cantora', 'sofrimento', 'rainha'],
    question: 'Qual cantora goiana ficou conhecida como a Rainha da Sofrência após lançar hits como Infiel e Todo Mundo Vai Sofrer?',
    answer: 'Marília Mendonça',
  },

  // ── historia (q-013 .. q-018) ────────────────────────────────────────────
  {
    id: 'q-013',
    category: 'historia',
    tags: ['egito', 'antiguidade', 'rainha', 'roma', 'farao'],
    question: 'Qual famosa rainha governou o Egito antigo na era romana?',
    answer: 'Cleópatra',
  },
  {
    id: 'q-014',
    category: 'historia',
    tags: ['brasil', 'imperio', 'independencia', '1822', 'dom-pedro'],
    question: 'Às margens de qual riacho ocorreu o grito da Independência?',
    answer: 'Ipiranga',
  },
  {
    id: 'q-015',
    category: 'historia',
    tags: ['alemanha', 'guerra-fria', 'europa', '1989', 'muro'],
    question: 'Qual famoso muro que dividia uma capital alemã caiu no ano de 1989?',
    answer: 'Muro de Berlim',
  },
  {
    id: 'q-016',
    category: 'historia',
    tags: ['aviacao', 'brasil', 'inventor', 'paris', 'aviao'],
    question: 'Qual inventor brasileiro fez o primeiro voo público do avião 14-Bis em Paris?',
    answer: 'Santos Dumont',
  },
  {
    id: 'q-017',
    category: 'historia',
    tags: ['espaco', 'lua', 'nasa', '1969', 'astronauta'],
    question: 'Qual astronauta americano foi o primeiro ser humano a pisar na superfície da Lua em julho de 1969?',
    answer: 'Neil Armstrong',
  },
  {
    id: 'q-018',
    category: 'historia',
    tags: ['brasil', 'escravidao', 'abolicao', '1888', 'princesa'],
    question: 'Qual membro da família imperial brasileira assinou a Lei Áurea em 13 de maio de 1888 para abolir a escravidão?',
    answer: 'Princesa Isabel',
  },

  // ── geografia (q-019 .. q-024) ───────────────────────────────────────────
  {
    id: 'q-019',
    category: 'geografia',
    tags: ['paises', 'capital', 'europa', 'torre', 'franca'],
    question: 'Qual é a capital da França famosa pela Torre Eiffel?',
    answer: 'Paris',
  },
  {
    id: 'q-020',
    category: 'geografia',
    tags: ['brasil', 'rios', 'floresta', 'norte', 'agua'],
    question: 'Qual é o maior rio em volume de água do mundo?',
    answer: 'Rio Amazonas',
  },
  {
    id: 'q-021',
    category: 'geografia',
    tags: ['montanha', 'asia', 'altura', 'pico', 'nepal'],
    question: 'Qual é o pico mais alto da Terra acima do nível do mar?',
    answer: 'Monte Everest',
  },
  {
    id: 'q-022',
    category: 'geografia',
    tags: ['paises', 'australia', 'capital', 'oceania', 'pegadinha'],
    question: 'Qual é a capital oficial da Austrália, muitas vezes confundida com Sydney?',
    answer: 'Camberra',
  },
  {
    id: 'q-023',
    category: 'geografia',
    tags: ['deserto', 'africa', 'clima', 'areia', 'continente'],
    question: 'Qual é o maior deserto quente do planeta e que atravessa grande parte do norte do continente africano?',
    answer: 'Saara',
  },
  {
    id: 'q-024',
    category: 'geografia',
    tags: ['brasil', 'estados', 'territorio', 'norte', 'mapa'],
    question: 'Qual é o maior estado do Brasil em área territorial e cuja capital fica às margens do Rio Negro?',
    answer: 'Amazonas',
  },

  // ── ciencia (q-025 .. q-030) ─────────────────────────────────────────────
  {
    id: 'q-025',
    category: 'ciencia',
    tags: ['espaco', 'planetas', 'sistema-solar', 'astronomia', 'vermelho'],
    question: 'Qual planeta do Sistema Solar é chamado de Planeta Vermelho?',
    answer: 'Marte',
  },
  {
    id: 'q-026',
    category: 'ciencia',
    tags: ['quimica', 'tabela', 'elemento', 'metal', 'simbolo'],
    question: 'Qual metal precioso tem o símbolo químico Au na tabela?',
    answer: 'Ouro',
  },
  {
    id: 'q-027',
    category: 'ciencia',
    tags: ['corpo', 'biologia', 'sangue', 'orgao', 'saude'],
    question: 'Qual órgão do corpo humano é responsável por bombear sangue sem parar?',
    answer: 'Coração',
  },
  {
    id: 'q-028',
    category: 'ciencia',
    tags: ['fisica', 'gravidade', 'maca', 'cientista', 'leis'],
    question: 'Qual cientista inglês formulou a lei da gravidade segundo a lenda da maçã?',
    answer: 'Isaac Newton',
  },
  {
    id: 'q-029',
    category: 'ciencia',
    tags: ['plantas', 'biologia', 'luz', 'sol', 'oxigenio'],
    question: 'Como se chama o processo pelo qual as plantas usam luz do sol e gás carbônico para gerar energia?',
    answer: 'Fotossíntese',
  },
  {
    id: 'q-030',
    category: 'ciencia',
    tags: ['astronomia', 'planetas', 'sistema-solar', 'aneis', 'gasoso'],
    question: 'Qual planeta gasoso do Sistema Solar é famoso por exibir o sistema de anéis mais brilhante visto da Terra?',
    answer: 'Saturno',
  },

  // ── esportes (q-031 .. q-036) ────────────────────────────────────────────
  {
    id: 'q-031',
    category: 'esportes',
    tags: ['futebol', 'copa', 'brasil', 'selecao', 'titulos'],
    question: 'Quantas vezes a seleção brasileira venceu a Copa do Mundo?',
    answer: 'Cinco',
  },
  {
    id: 'q-032',
    category: 'esportes',
    tags: ['f1', 'corrida', 'brasil', 'piloto', 'idolo'],
    question: 'Qual piloto brasileiro tricampeão de Fórmula 1 morreu em Ímola?',
    answer: 'Ayrton Senna',
  },
  {
    id: 'q-033',
    category: 'esportes',
    tags: ['futebol', 'rei', 'santos', 'brasil', 'camisa-10'],
    question: 'Qual jogador brasileiro é conhecido no mundo todo como o Rei do Futebol?',
    answer: 'Pelé',
  },
  {
    id: 'q-034',
    category: 'esportes',
    tags: ['olimpiadas', 'ginastica', 'brasil', 'ouro', 'paris'],
    question: 'Qual ginasta brasileira virou a maior medalhista olímpica da história do país?',
    answer: 'Rebeca Andrade',
  },
  {
    id: 'q-035',
    category: 'esportes',
    tags: ['basquete', 'nba', 'bulls', 'lenda', 'eua'],
    question: 'Qual astro do basquete ganhou seis títulos da NBA vestindo a camisa 23 do Chicago Bulls nos anos 90?',
    answer: 'Michael Jordan',
  },
  {
    id: 'q-036',
    category: 'esportes',
    tags: ['atletismo', 'jamaica', 'corrida', 'olimpiadas', 'recorde'],
    question: 'Qual velocista jamaicano detém o recorde mundial dos 100 metros rasos e comemorava fazendo o gesto do raio?',
    answer: 'Usain Bolt',
  },

  // ── cultura-pop (q-037 .. q-042) ─────────────────────────────────────────
  {
    id: 'q-037',
    category: 'cultura-pop',
    tags: ['tv', 'mexico', 'comedia', 'vila', 'classico'],
    question: 'Em qual objeto o personagem Chaves costuma se esconder na vila?',
    answer: 'Barril',
  },
  {
    id: 'q-038',
    category: 'cultura-pop',
    tags: ['herois', 'marvel', 'martelo', 'vingadores', 'mitologia'],
    question: 'Qual herói da Marvel usa o martelo mágico chamado Mjölnir?',
    answer: 'Thor',
  },
  {
    id: 'q-039',
    category: 'cultura-pop',
    tags: ['series', 'netflix', 'anos-80', 'monstro', 'ficcao'],
    question: 'Qual série da Netflix se passa na cidade de Hawkins com o Mundo Invertido?',
    answer: 'Stranger Things',
  },
  {
    id: 'q-040',
    category: 'cultura-pop',
    tags: ['livros', 'magia', 'escola', 'bruxo', 'filmes'],
    question: 'Qual é o nome da escola de magia onde estuda o bruxo Harry Potter?',
    answer: 'Hogwarts',
  },
  {
    id: 'q-041',
    category: 'cultura-pop',
    tags: ['anime', 'japao', 'esferas', 'luta', 'desenho'],
    question: 'Qual guerreiro saiyajin de cabelo espetado é o protagonista principal do famoso anime japonês Dragon Ball?',
    answer: 'Goku',
  },
  {
    id: 'q-042',
    category: 'cultura-pop',
    tags: ['quadrinhos', 'brasil', 'turma', 'coelho', 'mauricio'],
    question: 'Qual é o nome do coelhinho azul de pelúcia que a personagem Mônica sempre carrega nos quadrinhos de Mauricio?',
    answer: 'Sansão',
  },

  // ── brasil (q-043 .. q-048) ──────────────────────────────────────────────
  {
    id: 'q-043',
    category: 'brasil',
    tags: ['rio', 'monumento', 'turismo', 'maravilha', 'estatua'],
    question: 'Em qual morro carioca fica a estátua do Cristo Redentor?',
    answer: 'Corcovado',
  },
  {
    id: 'q-044',
    category: 'brasil',
    tags: ['nordeste', 'danca', 'festa', 'pernambuco', 'carnaval'],
    question: 'Qual dança de Pernambuco é feita com pequenas sombrinhas coloridas?',
    answer: 'Frevo',
  },
  {
    id: 'q-045',
    category: 'brasil',
    tags: ['folclore', 'lenda', 'floresta', 'mito', 'infancia'],
    question: 'Qual figura do folclore nacional tem os pés virados para trás na mata?',
    answer: 'Curupira',
  },
  {
    id: 'q-046',
    category: 'brasil',
    tags: ['capital', 'arquitetura', '1960', 'distrito-federal', 'niemeyer'],
    question: 'Qual arquiteto brasileiro desenhou os principais prédios públicos da capital Brasília?',
    answer: 'Oscar Niemeyer',
  },
  {
    id: 'q-047',
    category: 'brasil',
    tags: ['parana', 'turismo', 'agua', 'fronteira', 'natureza'],
    question: 'Qual famoso conjunto de quedas de água fica na fronteira entre o estado do Paraná e a Argentina?',
    answer: 'Cataratas do Iguaçu',
  },
  {
    id: 'q-048',
    category: 'brasil',
    tags: ['dinheiro', 'moeda', 'animais', 'nota', 'economia'],
    question: 'Qual animal silvestre da fauna brasileira estampa a nota de duzentos reais lançada pelo Banco Central em 2020?',
    answer: 'Lobo-guará',
  },

  // ── jogos (q-049 .. q-054) ───────────────────────────────────────────────
  {
    id: 'q-049',
    category: 'jogos',
    tags: ['videogame', 'nintendo', 'blocos', 'construcao', 'cubos'],
    question: 'Qual jogo de blocos famosos deixa criar mundos inteiros de cubos?',
    answer: 'Minecraft',
  },
  {
    id: 'q-050',
    category: 'jogos',
    tags: ['videogame', 'nintendo', 'encanador', 'princesa', 'classico'],
    question: 'Qual é o nome do irmão de verde do encanador Mario?',
    answer: 'Luigi',
  },
  {
    id: 'q-051',
    category: 'jogos',
    tags: ['videogame', 'pokemon', 'nintendo', 'mascote', 'eletrico'],
    question: 'Qual criatura amarela de golpes elétricos é o maior mascote de Pokémon?',
    answer: 'Pikachu',
  },
  {
    id: 'q-052',
    category: 'jogos',
    tags: ['tabuleiro', 'estrategia', 'pecas', 'rei', 'classico'],
    question: 'Qual peça do xadrez é a única que pode saltar sobre outras peças?',
    answer: 'Cavalo',
  },
  {
    id: 'q-053',
    category: 'jogos',
    tags: ['videogame', 'sega', 'velocidade', 'aneis', 'azul'],
    question: 'Qual ouriço azul superveloz criado pela Sega corre atrás de anéis dourados para deter o Doutor Eggman?',
    answer: 'Sonic',
  },
  {
    id: 'q-054',
    category: 'jogos',
    tags: ['tabuleiro', 'baralho', 'cartas', 'festa', 'cores'],
    question: 'Qual jogo de cartas coloridas exige gritar o nome dele quando o jogador fica com só uma carta?',
    answer: 'Uno',
  },

  // ── curiosidades (q-055 .. q-060) ────────────────────────────────────────
  {
    id: 'q-055',
    category: 'curiosidades',
    tags: ['cores', 'arco-iris', 'ceu', 'numero', 'luz'],
    question: 'Quantas cores tradicionais formam um arco-íris que aparece no céu?',
    answer: 'Sete',
  },
  {
    id: 'q-056',
    category: 'curiosidades',
    tags: ['corpo', 'boca', 'dentes', 'adulto', 'anatomia'],
    question: 'Quantos dentes permanentes um ser humano adulto costuma ter ao todo?',
    answer: '32',
  },
  {
    id: 'q-057',
    category: 'curiosidades',
    tags: ['tempo', 'calendario', 'ano', 'fevereiro', 'dias'],
    question: 'Em qual mês do ano é adicionado um dia extra no ano bissexto?',
    answer: 'Fevereiro',
  },
  {
    id: 'q-058',
    category: 'curiosidades',
    tags: ['arte', 'pintura', 'louvre', 'da-vinci', 'sorriso'],
    question: 'Qual quadro famoso de Leonardo da Vinci guarda o sorriso mais famoso do Louvre?',
    answer: 'Mona Lisa',
  },
  {
    id: 'q-059',
    category: 'curiosidades',
    tags: ['mitologia', 'grecia', 'deuses', 'raio', 'olimpo'],
    question: 'Na mitologia grega antiga, qual deus governava o Monte Olimpo e tinha o raio como sua principal arma?',
    answer: 'Zeus',
  },
  {
    id: 'q-060',
    category: 'curiosidades',
    tags: ['egito', 'maravilha', 'monumento', 'antiguidade', 'cairo'],
    question: 'Qual famoso monumento perto do Cairo é a única das sete maravilhas antigas que ainda está de pé?',
    answer: 'Pirâmide de Gizé',
  },

  // ── natureza (q-061 .. q-066) ────────────────────────────────────────────
  {
    id: 'q-061',
    category: 'natureza',
    tags: ['animais', 'oceano', 'mamifero', 'mar', 'gigante'],
    question: 'Qual é o maior animal que já viveu no planeta Terra?',
    answer: 'Baleia-azul',
  },
  {
    id: 'q-062',
    category: 'natureza',
    tags: ['animais', 'inseto', 'mel', 'flores', 'colmeia'],
    question: 'Qual inseto produz o mel e ajuda a polinizar as flores?',
    answer: 'Abelha',
  },
  {
    id: 'q-063',
    category: 'natureza',
    tags: ['animais', 'africa', 'velocidade', 'felino', 'savana'],
    question: 'Qual felino da savana é o animal terrestre mais rápido do mundo?',
    answer: 'Guepardo',
  },
  {
    id: 'q-064',
    category: 'natureza',
    tags: ['animais', 'mar', 'tentaculos', 'coracao', 'oceano'],
    question: 'Qual animal marinho de oito tentáculos possui três corações e sangue azul?',
    answer: 'Polvo',
  },
  {
    id: 'q-065',
    category: 'natureza',
    tags: ['animais', 'aves', 'brasil', 'voo', 'flores'],
    question: 'Qual pequena ave conhecida por sugar néctar das flores consegue voar para trás e ficar parada no ar?',
    answer: 'Beija-flor',
  },
  {
    id: 'q-066',
    category: 'natureza',
    tags: ['animais', 'australia', 'mamifero', 'bolsa', 'salto'],
    question: 'Qual famoso mamífero da Austrália carrega seus filhotes numa bolsa na barriga e se move dando grandes saltos?',
    answer: 'Canguru',
  },

  // ── gastronomia (q-067 .. q-072) ─────────────────────────────────────────
  {
    id: 'q-067',
    category: 'gastronomia',
    tags: ['comida', 'brasil', 'doce', 'festa', 'chocolate'],
    question: 'Qual doce de leite condensado e chocolate não falta em festa?',
    answer: 'Brigadeiro',
  },
  {
    id: 'q-068',
    category: 'gastronomia',
    tags: ['comida', 'japao', 'peixe', 'arroz', 'alga'],
    question: 'Qual prato japonês combina arroz temperado com peixe cru e alga?',
    answer: 'Sushi',
  },
  {
    id: 'q-069',
    category: 'gastronomia',
    tags: ['comida', 'brasil', 'minas', 'cafe', 'queijo'],
    question: 'Qual quitute assado feito de polvilho e queijo é símbolo de Minas Gerais?',
    answer: 'Pão de queijo',
  },
  {
    id: 'q-070',
    category: 'gastronomia',
    tags: ['comida', 'mexico', 'abacate', 'molho', 'nachos'],
    question: 'Qual molho mexicano verde e cremoso tem o abacate como ingrediente principal?',
    answer: 'Guacamole',
  },
  {
    id: 'q-071',
    category: 'gastronomia',
    tags: ['comida', 'brasil', 'bahia', 'dende', 'rua'],
    question: 'Qual bolinho típico da Bahia usa massa de feijão fradinho frita no azeite de dendê com vatapá?',
    answer: 'Acarajé',
  },
  {
    id: 'q-072',
    category: 'gastronomia',
    tags: ['bebida', 'brasil', 'limao', 'cachaca', 'drink'],
    question: 'Qual drinque clássico brasileiro mistura cachaça, açúcar, gelo e limão amassado num copo baixo para refrescar no calor?',
    answer: 'Caipirinha',
  },
];

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function randomItem<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function pickLocalQuestion(opts?: {
  theme?: string;
  exclude?: string[];
}): BankQuestion {
  const rawExclude = opts?.exclude ?? [];
  const excluded = new Set(rawExclude.map(normalize).filter(Boolean));

  let pool = QUESTION_BANK.filter(
    (q) => !excluded.has(normalize(q.id)) && !excluded.has(normalize(q.question)),
  );

  if (pool.length === 0) {
    const last = rawExclude.length > 0 ? normalize(rawExclude[rawExclude.length - 1]) : '';
    pool = last
      ? QUESTION_BANK.filter(
          (q) => normalize(q.id) !== last && normalize(q.question) !== last,
        )
      : QUESTION_BANK;
    if (pool.length === 0) pool = QUESTION_BANK;
  }

  const rawTheme = opts?.theme?.trim();
  if (rawTheme) {
    const normTheme = normalize(rawTheme);
    const words = normTheme.split(/[^a-z0-9]+/).filter(Boolean);
    const longTokens = words.filter((w) => w.length >= 3);
    const tokens = longTokens.length > 0 ? longTokens : normTheme ? [normTheme] : [];

    if (tokens.length > 0) {
      const matched = pool.filter((q) => {
        const haystack = normalize(
          [q.category, ...q.tags, q.question, q.answer].join(' '),
        );
        return tokens.some((tok) => haystack.includes(tok));
      });
      if (matched.length > 0) return randomItem(matched);
    }
  }

  return randomItem(pool);
}
