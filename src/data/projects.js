// Projetos do portfólio. Para acrescentar um case, copie um objeto, ajuste os campos e
// coloque as imagens em assets/images/<id>/ (rode tools/build-images.mjs para gerar miniaturas).
//
// Campos:
//   id          identificador e endereço do case (#/projeto/<id>)
//   title       título do projeto
//   kicker      etiqueta curta (organização ou tipo)
//   categories  filtros: design, comunicacao, digital, 3d, ensino
//   status      'publicado' | 'concluido' | 'prototipo' | 'colaborativo' | 'a-confirmar'
//   period      período confirmado (deixe '' quando não houver fonte)
//   summary     uma frase concreta sobre a entrega (aparece no card)
//   featured    true para os destaques da home
//   side        'image-right' mantém a imagem à direita no destaque (opcional)
//   cover       id da imagem de capa (em media.js)
//   gallery     ids das imagens, na ordem do case, com legenda
//   sections    blocos do case: contexto, desafio, papel, processo, entregas, resultados
//   tools       ferramentas confirmadas pela fonte citada
//   referencesTitle título da seção de referências (opcional; padrão "Referências e créditos")
//   references  seção "Referências e créditos" no fim do case, só com o que está documentado no
//               repositório ou nos materiais do projeto: [{ group, items: [texto | { text, href?, detail? }], note? }]
//               Sem referências documentadas, deixe o campo fora: a seção não aparece.
//   links       [{label, href, kind: 'live' | 'code' | 'source' | 'behance'}]
//               'behance' aparece no card; href vazio mostra o botão como "em breve".
//               internal: true abre na mesma aba (páginas hospedadas neste portfólio)
//   egg         'formigas' | 'apito': botão redondo de brincadeira no case (opcional)
//   video       {src, light?, poster, caption} animação do case, roda sozinha e muda em repetição (opcional)
//   palette     [[nome, hex], ...] paleta exibida no case (opcional)
//   sources     de onde vem cada informação (para conferência)
//   pending     pendências factuais visíveis no case (opcional)

export const categories = [
  { id: 'all', label: 'Todos' },
  { id: 'design', label: 'Design gráfico' },
  { id: 'comunicacao', label: 'Comunicação' },
  { id: 'digital', label: 'Web e ferramentas' },
  { id: '3d', label: '3D e interativos' },
  { id: 'ensino', label: 'Ensino e eventos' },
];

// Endereços do Behance em um só lugar. Deixe '' enquanto a publicação não existir:
// o botão aparece desativado ("em breve") até o endereço ser preenchido aqui.
export const behance = {
  reurb: 'https://www.behance.net/gallery/258836771/REURB-Cohab-Minas-Livreto-editorial-e-apresentacao',
  'minas-em-fragmentos': 'https://www.behance.net/gallery/260001669/Minas-em-Fragmentos-Cohab-Minas-2026',
};

export const statusLabel = {
  publicado: 'Publicado',
  concluido: 'Concluído',
  prototipo: 'Protótipo',
  colaborativo: 'Colaborativo',
  'a-confirmar': 'Projeto',
};

export const projects = [
  {
    id: 'helena-3d',
    title: 'Helena Antipoff em 3D',
    kicker: 'Fundação Helena Antipoff · Fab Lab FHA',
    categories: ['3d'],
    status: 'colaborativo',
    period: '',
    featured: true,
    
    summary: 'Reconstrução digital da escultura do memorial da Fundação Helena Antipoff, feita ao longo de cerca de um ano e explorável no navegador.',
    cover: 'angulos-modelo',
    gallery: [
      ['angulos-modelo', 'Reconstrução digital: vistas frontal, posterior e laterais da escultura.'],
      ['memorial', 'Estátua original no memorial da Fundação Helena Antipoff.'],
      ['angulos-referencia', 'Fotografias da escultura física utilizadas como referências de diferentes ângulos.'],
      ['render', 'Renderização tridimensional do projeto.'],
    ],
    sections: { contexto: 'Localizada em Ibirité (MG), a estátua integra o memorial da Fundação Helena Antipoff e homenageia o legado histórico e educacional da psicóloga e educadora russo-brasileira Helena Antipoff (1892-1974). A reconstrução digital, desenvolvida ao longo de aproximadamente um ano com a FHA e o Fab Lab FHA, busca preservar e ampliar o acesso a esse patrimônio.', papel: 'Participação no processo de reconstrução digital da escultura, utilizando recursos de inteligência artificial e Blender em colaboração com a equipe.', processo: 'Fotografias da estátua original, incluindo vistas frontal, posterior e laterais, serviram como referência para observar proporções, vestimenta e detalhes da escultura. O trabalho combinou recursos de inteligência artificial, modelagem e refinamento no Blender até chegar a um modelo explorável no navegador.', entregas: ['Reconstrução digital da estátua', 'Modelo 3D interativo para exploração no navegador'] },
    tools: ['Blender', 'Inteligência artificial aplicada ao processo de modelagem'],
    references: [
      {
        "group": "Modelo digital",
        "items": [
          {
            "text": "Versão web derivada do arquivo original “Helena Antipoff.obj” (cerca de 500 mil triângulos), simplificada para cerca de 180 mil triângulos, com normais recalculadas e material neutro."
          },
          {
            "text": "meshoptimizer, na simplificação e na compressão do modelo (EXT_meshopt_compression).",
            "href": "https://github.com/zeux/meshoptimizer"
          },
          {
            "text": "three.js, que exibe o modelo no navegador nos modos Sólido, Malha e Pontos.",
            "href": "https://threejs.org/"
          }
        ]
      }
    ],
    links: [{ label: 'Ver localização do memorial', href: 'https://maps.app.goo.gl/kN21edUhq3fEXpi26', kind: 'external' }],
    sources: [],
  },
  {
    id: 'reurb',
    egg: 'reurb', // casinha: o portfólio veste a identidade do livreto (src/scripts/easter-eggs.js)
    title: 'REURB: o futuro tem endereço certo',
    kicker: 'Cohab Minas · ASCOM',
    categories: ['design', 'comunicacao'],
    status: 'concluido',
    period: '2026',
    featured: true,
    summary: 'Livreto A5 de 16 páginas, apresentação 16:9 editável e versão web para levar a Regularização Fundiária Urbana às prefeituras mineiras.',
    cover: 'capa',
    gallery: [
      ['capa', 'Capa do livreto "O futuro tem endereço certo".'],
      ['livreto-apresentacao', 'O mesmo conteúdo em livreto A5 e em apresentação 16:9.'],
      ['sobre', 'Projeto, desafio e conceito resumidos na abertura do case.'],
      ['cores-tipografia', 'Paleta de cores da terra com contraponto em índigo; Fraunces e Montserrat.'],
      ['grafismos', 'Família vetorial autoral: horizontes de casas, mapas de lotes, plantas e telhados.'],
      ['capa-contracapa', 'Capa e contracapa contínuas.'],
      ['miolo', 'Páginas internas com números, fotos e serviços.'],
      ['pagina-prefeituras', 'Página sobre as vantagens para as prefeituras.'],
      ['recomposicao-16-9', 'Cada página recomposta para o formato horizontal.'],
      ['apresentacao-slides', 'Visão geral da apresentação em 16:9.'],
      ['resultados', 'Página de resultados da REURB.'],
      ['entradas-em-camadas', 'Estudo das entradas em camadas usadas nas transições.'],
      ['ficha-tecnica', 'Ficha técnica do projeto.'],
      ['versao-web', 'Versão web da apresentação, publicada no GitHub Pages da Cohab Minas.'],
    ],
    sections: {
      contexto: 'Material institucional da Cohab Minas para apresentar a Regularização Fundiária Urbana (REURB) e a Consultoria Habitacional às prefeituras de Minas Gerais.',
      desafio: 'Traduzir um conteúdo técnico (prazos, etapas, garantias e serviços) para gestores públicos, sem perder a dimensão humana do tema.',
      papel: 'Direção de arte, diagramação e criação dos grafismos, segundo a ficha técnica publicada no Behance. Cliente: Cohab Minas, ASCOM.',
      processo: 'O conceito "O futuro tem endereço certo" coloca a casa e as famílias no centro. O livreto nasceu em grampo canoa; depois, cada página foi recomposta para o formato horizontal, e não apenas encaixada nele, mantendo paginação, hierarquia e edição completa no PowerPoint, com transições suaves e entradas em camadas.',
      entregas: ['Livreto A5, 16 páginas, PDF CMYK para gráfica', 'Apresentação 16:9 editável', 'Versão web da apresentação'],
    },
    tools: ['Photoshop', 'Illustrator', 'InDesign', 'PowerPoint'],
    references: [
      {
        "group": "Imagens",
        "items": [
          {
            "text": "Fotografias do acervo institucional da Cohab Minas e da Prefeitura de Uberlândia, conforme a ficha técnica publicada no Behance.",
            "href": "https://www.behance.net/gallery/258836771/REURB-Cohab-Minas-Livreto-editorial-e-apresentacao"
          }
        ]
      }
    ],
    links: [
      { label: 'Ver no Behance', href: behance.reurb, kind: 'behance' },
      { label: 'Ver apresentação web', href: 'apresentacoes/o-futuro-tem-endereco-certo/', kind: 'live', internal: true }, // cópia hospedada aqui, com contatos de exemplo
    ],
    sources: ['Behance, publicado em 21/11/2026', 'Versão web aberta em 22/11/2026'],
  },
  {
    id: 'minas-em-fragmentos',
    egg: 'minas-palette',
    side: 'image-right', // mesma disposição e proporção do card do REURB
    title: 'Minas em Fragmentos',
    kicker: 'Cohab Minas · Wallpaper institucional',
    categories: ['design', 'comunicacao'],
    status: 'concluido',
    period: '2026',
    featured: true,
    summary: 'Wallpaper de Boas Festas da Cohab Minas: uma colagem de casario, barroco, modernismo, serras e azulejos de Minas Gerais, aplicada também em copos e pulseiras.',
    cover: 'capa',
    gallery: [
      ['capa', 'Wallpaper institucional completo: Cohab Minas, 2026, Boas Festas.'],
      ['repertorio', 'Repertório visual: os elementos da colagem identificados na arte.'],
      ['construcao', 'Processo de composição: horizonte, eixo do sol, moldura de flores e rodapé de azulejos.'],
      ['anatomia', 'Anatomia da composição: as camadas da colagem em vista explodida.'],
      ['detalhe-selo', 'Detalhe: selo azul-petróleo de borda recortada e lettering dourado.'],
      ['detalhe-igreja', 'Detalhe: torre sineira da igreja barroca.'],
      ['detalhe-azulejaria', 'Detalhe: azulejaria do conjunto modernista.'],
      ['detalhe-casario', 'Detalhe: casario colorido e escadarias.'],
      ['mockup-notebook', 'Aplicação: o wallpaper na tela de trabalho.'],
      ['mockup-copos-pulseiras', 'Aplicação: copos de 400 ml e pulseiras da confraternização.'],
      ['resultado', 'Resultado final.'],
    ],
    sections: {
      contexto: 'Wallpaper de Boas Festas criado para as telas da Cohab Minas no fim de 2026. A mesma colagem chegou ao copo de 400 ml e à pulseira da confraternização.',
      processo: 'O processo criativo partiu da ideia de que Minas Gerais não cabe em uma única imagem. A proposta foi reunir diferentes expressões da cultura, da arquitetura e das paisagens mineiras em uma composição que despertasse sentimentos de pertencimento e identidade. O principal desafio foi equilibrar essa riqueza de referências em uma linguagem visual harmoniosa, contemporânea e conectada à identidade institucional da Cohab Minas.',
      composicao: 'A composição reúne fragmentos que dividem o mesmo horizonte: casario colorido, igreja barroca, curvas modernistas, serras, flores, mosaico e azulejos, organizados ao redor de um selo que assume a voz da instituição.',
      papel: 'Direção de arte, design gráfico e motion design.',
      entregas: ['Wallpaper institucional 16:9', 'Animação em vista explodida', 'Aplicação em copo de 400 ml e pulseira', 'Apresentação web do projeto'],
    },
    tools: ['Direção de arte', 'Design gráfico', 'Motion design'],
    video: {
      src: 'apresentacoes/minas-em-fragmentos/video/vista-explodida.mp4',
      light: 'apresentacoes/minas-em-fragmentos/video/vista-explodida-720p.mp4', // versão 1280 px usada no case
      poster: 'assets/images/minas-em-fragmentos/anatomia.jpg',
      caption: 'Animação em vista explodida: as camadas se separam e reconstroem o wallpaper.',
    },
    palette: [['Creme papel', '#FCE9D6'], ['Amarelo ipê', '#FFC301'], ['Laranja do sol', '#FF7E05'], ['Vermelho mosaico', '#F7200E'], ['Magenta buganvília', '#E10369'], ['Verde serra', '#749E34'], ['Verde-mar', '#0E7A7D'], ['Azul do céu', '#0A61DF'], ['Azul azulejo', '#032D85'], ['Petróleo do selo', '#034761'], ['Marinho silhueta', '#042040'], ['Dourado lettering', '#F7DB94']],
    referencesTitle: 'Inspirações e referências',
    references: [
      {
        "group": "Inspirações e referências visuais",
        "items": [
          {
            "text": "Pôster \"Belo Horizonte, Brazil\"",
            "detail": "Ilustração abstrata arquitetônica (arte gerada por IA ou template de pôster de viagem) do catálogo da loja Hebstreits; na parte inferior consta a assinatura \"Design by HEBSTREIT.com\".",
            "links": [
              {
                "label": "hebstreits.com",
                "href": "https://hebstreits.com/"
              }
            ]
          },
          {
            "text": "Padrão de azulejo azul e amarelo",
            "detail": "Vetor de padrão sem costura (seamless pattern) de azulejo clássico português ou italiano, com motivo floral central e arabescos.",
            "links": [
              {
                "label": "magnific.com",
                "href": "https://magnific.com/"
              },
              {
                "label": "vecteezy.com",
                "href": "https://vecteezy.com/"
              }
            ]
          },
          {
            "text": "Ilustração de igreja barroca mineira",
            "detail": "Ilustração estilizada, em estética de risografia ou serigrafia retrô, baseada na fachada da Igreja Matriz de Santo Antônio, em Tiradentes (MG).",
            "links": [
              {
                "label": "pt.wikipedia.org",
                "href": "https://pt.wikipedia.org/"
              },
              {
                "label": "citypic.com.br",
                "href": "https://citypic.com.br/"
              }
            ]
          },
          {
            "text": "Silhueta de skyline",
            "detail": "Recorte em silhueta preta de monumentos e edifícios (da esquerda para a direita: uma cúpula, um edifício modernista horizontal, um coreto e um obelisco), no estilo de arte decorativa de parede em acrílico ou metal.",
            "links": [
              {
                "label": "etsy.com",
                "href": "https://etsy.com/"
              },
              {
                "label": "siluet.co",
                "href": "https://siluet.co/"
              }
            ]
          },
          {
            "text": "Ladrilho cerâmico \"Santa Catarina\"",
            "detail": "Revestimento cerâmico decorado em estilo português ou hidráulico, identificado comercialmente como Ladrilho Cerâmico Santa Catarina 25x25 (Santa/Villagres) ou Revestimento Português PDR20/401 (Gabriella).",
            "links": [
              {
                "label": "leroymerlin.com.br",
                "href": "https://leroymerlin.com.br/"
              },
              {
                "label": "mercadolivre.com.br",
                "href": "https://mercadolivre.com.br/"
              }
            ]
          },
          {
            "text": "Painel de azulejos antigos de Ouro Preto",
            "detail": "Fotografia de azulejos coloniais portugueses em azul e branco, com motivos florais e octogonais, registrados em Ouro Preto (MG).",
            "links": [
              {
                "label": "dreamstime.com",
                "href": "https://dreamstime.com/"
              },
              {
                "label": "fundolab.com.br",
                "href": "https://fundolab.com.br/"
              }
            ]
          },
          {
            "text": "Pintura em mosaico vermelho, de Alma Thomas",
            "detail": "\"Red Scarlet Sage\" (1976), acrílica sobre tela da artista expressionista abstrata americana Alma Thomas (1891-1978).",
            "links": [
              {
                "label": "ayearofpositivethinking.com",
                "href": "https://ayearofpositivethinking.com/"
              },
              {
                "label": "displate.com",
                "href": "https://displate.com/"
              }
            ]
          },
          {
            "text": "Parede de ladrilhos hidráulicos retrô",
            "detail": "Painel de ladrilhos hidráulicos artesanais com barrado floral superior e medalhões ornamentais em verde, terracota e bege, padrão clássico de casas antigas e fazendas brasileiras.",
            "links": [
              {
                "label": "canaltdz.wordpress.com",
                "href": "https://canaltdz.wordpress.com/"
              },
              {
                "label": "sisleinearquitetura.wordpress.com",
                "href": "https://sisleinearquitetura.wordpress.com/"
              }
            ]
          },
          {
            "text": "Padrão abstrato ondulado azul com textura granulada",
            "detail": "Ilustração vetorial abstrata minimalista com ondas orgânicas em azul cobalto sobre fundo off-white e textura granulada.",
            "links": [
              {
                "label": "vecteezy.com",
                "href": "https://vecteezy.com/"
              },
              {
                "label": "joffzart.com",
                "href": "https://joffzart.com/"
              }
            ]
          },
          {
            "text": "Espada-de-são-jorge sobre azulejos",
            "detail": "Arte decorativa de estilo mediterrâneo ou português com a planta espada-de-são-jorge (Sansevieria) sobre azulejos terracota e azulejos estampados em azul e branco.",
            "links": [
              {
                "label": "etsy.com",
                "href": "https://etsy.com/"
              },
              {
                "label": "cantudecor.com.br",
                "href": "https://cantudecor.com.br/"
              }
            ]
          },
          {
            "text": "Mural \"Da Gema Arte\" (casario colorido)",
            "detail": "Mural de arte urbana com casarios coloridos em perspectiva e as assinaturas \"DA GEMA\" e \"ARTE\", estética de revitalizações culturais no Brasil (semelhante aos projetos Favela 3D e Cor Muda Tudo).",
            "links": [
              {
                "label": "expresso.estadao.com.br",
                "href": "https://expresso.estadao.com.br/"
              },
              {
                "label": "inspi.com.br",
                "href": "https://inspi.com.br/"
              }
            ]
          },
          {
            "text": "Selo redondo vermelho com bordas desgastadas",
            "detail": "Base vetorial de carimbo circular vermelho com efeito grunge, correspondente à versão sem texto do selo vetorial ID 78767902 do Dreamstime (semelhante aos rótulos Red Oval Grunge Label do Shutterstock).",
            "links": [
              {
                "label": "dreamstime.com",
                "href": "https://dreamstime.com/"
              },
              {
                "label": "shutterstock.com",
                "href": "https://shutterstock.com/"
              }
            ]
          },
          {
            "text": "Selo redondo vermelho \"IMPORTANT\"",
            "detail": "Ilustração vetorial \"Selo Redondo do Vetor IMPORTANTE\" (Important Round Vector Stamp), do colaborador Andrianocz, ID 78767902.",
            "links": [
              {
                "label": "pt.dreamstime.com",
                "href": "https://pt.dreamstime.com/"
              },
              {
                "label": "dreamstime.com",
                "href": "https://dreamstime.com/"
              }
            ]
          },
          {
            "text": "Cartaz \"Um patrimônio imaterial que colore a memória da cidade\"",
            "detail": "Peça de divulgação cultural sobre ladrilhos hidráulicos como patrimônio imaterial, com fotografia de piso de Ladrilhos Hidráulicos Decorados Variados 20x20 (crédito: Arte em Ladrilhos) e apoio do IEPHA-MG, Coletivo + Conselheiro, Desconcentra Cultura e Governo de Minas Gerais.",
            "links": [
              {
                "label": "mercadolivre.com.br",
                "href": "https://mercadolivre.com.br/"
              },
              {
                "label": "lojadeazulejos.com.br",
                "href": "https://lojadeazulejos.com.br/"
              }
            ]
          }
        ],
        "note": "A colagem foi construída com recortes, ilustrações e adaptações destas referências visuais."
      }
    ],
    links: [
      { label: 'Ver no Behance', href: behance['minas-em-fragmentos'], kind: 'behance' },
      { label: 'Ver apresentação web', href: 'apresentacoes/minas-em-fragmentos/', kind: 'live', internal: true },
    ],
    sources: [],
  },

  {
    id: 'qr-studio',
    egg: 'qr-arcade',
    title: 'QR Studio',
    kicker: 'Projeto autoral · Ferramenta web',
    categories: ['digital'],
    status: 'publicado',
    period: '2026',
    featured: true,
    summary: 'Gerador de QR Codes no navegador, com logotipo, cores, molduras e legendas, exportação em SVG, PNG ou JPEG e instalação como aplicativo.',
    cover: 'capa',
    gallery: [
      ['capa', 'Apresentação do QR Studio: ferramenta web instalável, sem anúncios.'],
      ['editor', 'Editor com conteúdo, aparência, logotipo, moldura e exportação.'],
    ],
    sections: {
      contexto: 'Ferramenta gratuita para criar QR Codes personalizados, sem cadastro, para quem precisa de um código com a cara da própria marca.',
      desafio: 'Reunir em uma interface simples os ajustes que normalmente ficam espalhados: tipo de conteúdo, cores, estilo, logotipo, moldura, legenda e formato de saída.',
      papel: 'Projeto autoral: interface, desenvolvimento e publicação.',
      entregas: ['Editor com pré-visualização ao vivo', 'Conteúdos: link, WhatsApp, Wi-Fi, contato e texto', 'Exportação em SVG, PNG e JPEG', 'Instalação pelo navegador (PWA)'],
    },
    tools: ['HTML', 'CSS', 'JavaScript', 'PWA'],
    references: [
      {
        "group": "Bibliotecas e tipografia",
        "items": [
          {
            "text": "QR Code Styling 1.6, que desenha os códigos com logotipo, cores e estilos.",
            "href": "https://www.npmjs.com/package/qr-code-styling"
          },
          {
            "text": "Tailwind CSS 3.4, na interface.",
            "href": "https://tailwindcss.com/"
          },
          {
            "text": "Inter, JetBrains Mono, Caveat e Playfair Display, pelo Google Fonts."
          }
        ]
      },
      {
        "group": "Música e sons",
        "items": [
          {
            "text": "Trilha sonora do minigame: “Pixel Showdown” (Suno AI).",
            "href": "https://suno.com/s/5eExGVnBJXIZojD5"
          }
        ]
      }
    ],
    links: [
      { label: 'Ver projeto', href: 'https://odavicaetano.github.io/QR-Studio---Gerador-de-QR-Code/', kind: 'live' },
      { label: 'Código', href: 'https://github.com/odavicaetano/QR-Studio---Gerador-de-QR-Code', kind: 'code' },
      { label: 'Trilha sonora no Suno', href: 'https://suno.com/s/5eExGVnBJXIZojD5', kind: 'source' },
    ],
    sources: ['Repositório público (descrição, manifest.json, sw.js)', 'Aplicação aberta em 22/11/2026'],
  },
  {
    id: 'titanic',
    egg: 'apito', // brincadeira escondida no case (src/scripts/easter-eggs.js)
    title: 'RMS Titanic 1912: museu virtual 3D',
    kicker: 'Projeto autoral · Experiência 3D',
    categories: ['3d', 'digital'],
    status: 'publicado',
    period: '2026',
    featured: true,
    summary: 'Museu navegável no navegador: o navio completo por fora, dez conveses, cinco cenários internos visitáveis e simuladores.',
    cover: 'capa',
    gallery: [
      ['capa', 'Identidade do museu virtual.'],
      ['museu', 'Tela inicial do museu publicado, com o navio em 3D e os painéis laterais.'],
      ['piano', 'Piano de armário da sala geral da 3ª classe, reconstruído no museu.'],
    ],
    sections: {
      contexto: 'Projeto pessoal de divulgação histórica: uma visita interativa ao RMS Titanic que roda direto no navegador, também no celular.',
      desafio: 'Equilibrar um modelo 3D detalhado com desempenho na web e manter cuidado histórico, deixando claro o que é reconstrução.',
      bastidores: 'Projeto pessoal: da pesquisa histórica e da curadoria de imagens ao desenvolvimento e à publicação.',
      processo: 'O projeto nasceu de uma paixão que carrego desde pequeno pela história do Titanic e da vontade de transformar esse interesse em uma experiência imersiva. O desenvolvimento reuniu estudos históricos, fotografias de época, acervos de museus e recursos 3D gratuitos disponíveis na web, com o objetivo de aproximar o público dessa história de forma interativa, educativa e visualmente envolvente.',
      recursos: ['Percorrer o navio completo por fora e os dez conveses', 'Entrar em cinco ambientes internos reconstruídos', 'Testar os simuladores e criar um ingresso personalizado', 'Instalar como aplicativo e visitar mesmo sem internet'],
    },
    tools: ['three.js', 'JavaScript', 'Node.js (build)', 'PWA'],
    references: [
      {
        "group": "Modelo 3D",
        "items": [
          {
            "text": "“RMS Titanic 1912”, de Renan_1912, no Sketchfab. Licença CC BY 4.0.",
            "href": "https://sketchfab.com/3d-models/rms-titanic-1912-fe1019b8f4bf46eea28cdb7a866f05e0",
            "detail": "Adaptado para o museu: compressão, divisão em partes articuladas, casco com chapeamento desenhado por shader, bandeiras que ondulam e luz noturna nas janelas."
          }
        ]
      },
      {
        "group": "Acervo histórico e fotográfico",
        "items": [
          {
            "text": "F. G. O. Stuart, o Titanic deixa Southampton, 10 de abril de 1912. Domínio público.",
            "href": "https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg"
          },
          {
            "text": "Robert John Welch (Harland & Wolff), o casco pronto para o lançamento, 1911. Domínio público.",
            "href": "https://commons.wikimedia.org/wiki/File:RMS_Titanic_ready_for_launch%2C_1911.jpg"
          },
          {
            "text": "Autor desconhecido, via Arquivos Nacionais dos EUA, início das provas de mar, 2 de abril de 1912. Domínio público.",
            "href": "https://commons.wikimedia.org/wiki/File:RMS_Titanic_sea_trials_April_2%2C_1912.jpg"
          },
          {
            "text": "Coleção George Grantham Bain, Biblioteca do Congresso dos EUA, popa, leme e hélices do Olympic em dique seco, 1911. Sem restrições conhecidas.",
            "href": "https://commons.wikimedia.org/wiki/File:View_of_the_stern_and_rudder_of_the_Olympic_in_drydock.png"
          },
          {
            "text": "White Star Line, o ginásio no folheto “White Star Line Triple Screw Steamers”, 1912. Domínio público.",
            "href": "https://commons.wikimedia.org/wiki/File:Titanic_gymnasium.jpg"
          },
          {
            "text": "White Star Line, desenho da Grande Escadaria no folheto promocional de 1912. Domínio público.",
            "href": "https://commons.wikimedia.org/wiki/File:Drawing_of_the_Grand_Staircase_onboard_the_RMS_Titanic_from_the_1912_promotional_booklet.jpg"
          },
          {
            "text": "Comissário-chefe do vapor Prinz Adalbert, o provável iceberg da colisão, abril de 1912. Domínio público.",
            "href": "https://commons.wikimedia.org/wiki/File:Titanic_iceberg.jpg"
          },
          {
            "text": "William H. Rau, sala de recepção do Olympic, 1911, no Wikimedia Commons. Domínio público; usada como apoio à reconstrução da sala de recepção."
          }
        ]
      },
      {
        "group": "Documentos e fontes históricas",
        "items": [
          {
            "text": "Inquérito britânico de 1912: relatório (acomodações e equipamento elétrico) e depoimentos de Frederick Scott, Frederick Fleet e Joseph Boxhall.",
            "href": "https://www.titanicinquiry.org/"
          },
          {
            "text": "Inquérito americano de 1912: depoimento de Frederick Fleet."
          },
          {
            "text": "“The Shipbuilder” (1911), em transcrições da Encyclopedia Titanica e do GG Archives."
          },
          {
            "text": "Samuel Halpern, “The Instruments and Equipment of Titanic's Navigating Bridge”."
          },
          {
            "text": "Art Braunschweiger, “On Titanic's Bridge”, Encyclopedia Titanica."
          },
          {
            "text": "Titanic Connections, “Titanic Tours - The Bridge”."
          },
          {
            "text": "Titanic Pages: “Lookouts and Crow's Nest” e Grande Escadaria.",
            "href": "https://www.titanicpages.com/"
          },
          {
            "text": "Paul Lee, pesquisas e imagens do naufrágio.",
            "href": "https://www.paullee.com/"
          },
          {
            "text": "RMS Titanic Inc., “Titanic Artifacts”."
          },
          {
            "text": "“The Engineers Lost Aboard Titanic”."
          }
        ]
      },
      {
        "group": "Acervos de museus",
        "items": [
          {
            "text": "Science Museum Group: caixa temporizadora Chadburns/Willett-Bruce (1954), referência visual para as chaves dos apitos."
          },
          {
            "text": "Merseyside Maritime Museum, via Smartify: sino do Mauretania, referência para o suporte do sino da gávea."
          },
          {
            "text": "Metropolitan Museum of Art: violinos, violoncelos e arcos (objetos 504254, 502365, 504918, 501565, 505461, 898377, 503012, 503235 e 503221), referência de tipologia para os instrumentos."
          }
        ],
        "note": "Formas, inscrições e posições de vários objetos de bordo são reconstruções aproximadas a partir dessas fontes."
      },
      {
        "group": "Música e sons",
        "items": [
          {
            "text": "“Nearer, My God, to Thee”: letra de Sarah Flower Adams (1841) e melodia Bethany, de Lowell Mason (1856), em domínio público, tocada pelo piano do museu."
          },
          {
            "text": "Gravação do hino regida por Randy Miller, do álbum “Titanic: The Ultimate Collection” (Varèse Sarabande Records, 1998)."
          },
          {
            "text": "Amostras de violino e violoncelo: FluidR3_GM, de Frank Wen, pela coleção MIDI.js Soundfonts. Licenças MIT e CC BY 3.0.",
            "href": "https://gleitz.github.io/midi-js-soundfonts/"
          },
          {
            "text": "Apito do navio, também tocado pelo timão neste case: gravação fornecida pelo autor do museu; origem e licença não verificadas."
          }
        ]
      },
      {
        "group": "Bibliotecas e tipografia",
        "items": [
          {
            "text": "GLTFLoader e meshopt_decoder, extensões do three.js r128 (licença MIT)."
          },
          {
            "text": "Barlow, Barlow Condensed e IBM Plex Mono, pelo Google Fonts (licença OFL)."
          }
        ]
      },
      {
        "group": "Documentação completa",
        "items": [
          {
            "text": "Arquivo de créditos do repositório, com licenças, alterações e o que é reconstrução aproximada.",
            "href": "https://github.com/odavicaetano/RMS-Titanic-1912---Museu-virtual/blob/main/CREDITOS.md"
          }
        ]
      }
    ],
    links: [
      { label: 'Ver projeto', href: 'https://odavicaetano.github.io/RMS-Titanic-1912---Museu-virtual/', kind: 'live' },
      { label: 'Código', href: 'https://github.com/odavicaetano/RMS-Titanic-1912---Museu-virtual', kind: 'code' },
    ],
    sources: ['README e descrição do repositório', 'GitHub Pages aberto e testado em 22/11/2026'],
  },
  {
    id: 'formigueiro',
    egg: 'formigas', // brincadeira escondida no case (src/scripts/easter-eggs.js)
    title: 'Meu, Formigueiro: uma colônia de saúvas no navegador',
    kicker: 'Projeto autoral · Jogo web',
    categories: ['3d', 'digital'],
    status: 'publicado',
    period: '2026',
    featured: true,
    summary: 'Simulador pintado de um formigueiro de saúvas: cavar túneis, cultivar o fungo, atravessar as estações e deixar as formigas escreverem por você.',
    cover: 'capa',
    gallery: [
      ['capa', 'Capa do projeto: a cortadeira carregando a folha e o título escrito com formigas.'],
      ['menu', 'Menu inicial: as formigas formam "Meu, Formigueiro" e abrem os três espaços de colônia.'],
      ['jogo', 'A colônia em andamento: olheiro, murundum, jardim de fungos, berçário e câmara real.'],
    ],
    sections: {
      contexto: 'Projeto pessoal: um simulador de formigueiro de saúvas que roda direto no navegador, no computador e no celular, com contas e saves na nuvem.',
      desafio: 'Transformar a biologia das formigas cortadeiras em um jogo calmo e legível, com comportamentos reais, tempo comprimido e uma interface que não esconde o formigueiro.',
      bastidores: 'Projeto pessoal: da pesquisa e da ilustração à interface e ao código, com apoio de ferramentas de IA no desenvolvimento.',
      processo: 'Meu, Formigueiro nasceu da curiosidade sobre o universo das formigas e da vontade de transformar conhecimento científico em uma experiência interativa e contemplativa. A identidade visual foi inspirada em ilustrações pintadas à mão, com texturas naturais, cores acolhedoras e cenários que acompanham as mudanças da natureza. Ao longo do desenvolvimento, o projeto ganhou novas possibilidades de interação, exploração e observação, permitindo que cada pessoa acompanhe a evolução de sua própria colônia, descubra curiosidades e experimente diferentes formas de criar com as formigas.',
      recursos: ['Jogar no computador ou no celular, direto no navegador, e instalar como aplicativo', 'Acompanhar a colônia ao longo das estações, com clima, eventos e outras criaturas', 'Guardar até três colônias na nuvem', 'Escrever textos e desenhos com as formigas no Crie seu rastro'],
    },
    tools: ['JavaScript', 'Canvas 2D', 'Web Audio', 'Supabase', 'PWA'],
    references: [
      {
        "group": "Bibliografia e estudos científicos",
        "items": [
          {
            "text": "Santos, Cristina. “A vida secreta das formigas”. Ilustrações de Leandro Lopes. Cortez, 2010."
          },
          {
            "text": "Baccaro, F. B. et al. “Guia para os gêneros de formigas do Brasil”. INPA, 2015.",
            "href": "https://doi.org/10.5281/zenodo.32912"
          },
          {
            "text": "Mirex-S. “Ciclo de vida de um formigueiro”. Ficha informativa sobre cortadeiras, com apoio do Prof. L. C. Forti (UNESP)."
          },
          {
            "text": "Agência FAPESP: cortadeiras aceleram o corte e o transporte de folhas quando uma tempestade se aproxima."
          },
          {
            "text": "Estudo sobre redes de trilhas e remoção de obstáculos por formigas cortadeiras, PLOS ONE.",
            "href": "https://doi.org/10.1371/journal.pone.0146613"
          },
          {
            "text": "Estudo sobre moscas forídeas parasitoides de cortadeiras (PubMed 33319958).",
            "href": "https://pubmed.ncbi.nlm.nih.gov/33319958/"
          },
          {
            "text": "Estudo sobre o fungo Escovopsis e as defesas da colônia (PMC1617182).",
            "href": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1617182/"
          }
        ],
        "note": "A simulação adapta os comportamentos e comprime o tempo biológico para fins recreativos; os textos do diário são paráfrases dessas fontes."
      },
      {
        "group": "Música e sons",
        "items": [
          {
            "text": "Música do menu: “Miniature Forest Morning” (Suno AI).",
            "href": "https://suno.com/s/g2hYAY2DNxGVLGwN"
          },
          {
            "text": "Obturador da câmera e virada de página: arquivos do Pixabay (“irinairinafomicheva-camera-13695” e “freesound_community-page-flip-47177”)."
          }
        ]
      },
      {
        "group": "Bibliotecas e tipografia",
        "items": [
          {
            "text": "jsPDF 2.5.2, para a exportação do álbum, do relatório e do livro em PDF.",
            "href": "https://github.com/parallax/jsPDF"
          },
          {
            "text": "Archivo Black, de Omnibus-Type, no título “Meu, Formigueiro”. SIL Open Font License 1.1, via Fontsource.",
            "href": "https://github.com/Omnibus-Type/ArchivoBlack"
          },
          {
            "text": "Fredoka, de Milena Brandão e Hafontia, no texto do “Crie seu rastro”. SIL Open Font License 1.1, via Fontsource."
          }
        ]
      }
    ],
    links: [
      { label: 'Jogar', href: 'https://odavicaetano.github.io/meu-formigueiro/', kind: 'live' },
      { label: 'Código', href: 'https://github.com/odavicaetano/meu-formigueiro', kind: 'code' },
      { label: 'Trilha sonora no Suno', href: 'https://suno.com/s/g2hYAY2DNxGVLGwN', kind: 'source' },
    ],
    sources: ['README do repositório', 'Jogo aberto e capturado em 09/12/2026 (versão 5.16)'],
  },
  {
    id: 'marca-cohab',
    title: 'Estudo da marca de gestão Cohab Minas',
    kicker: 'Cohab Minas · Estudo de marca',
    categories: ['design'],
    status: 'concluido',
    period: '2026',
    featured: false,
    summary: 'Estudo visual e conceitual que parte da identidade histórica da companhia para propor linguagem, paleta, tipografia e aplicações.',
    cover: 'capa',
    gallery: [
      ['capa', 'Assinatura Cohab Minas sobre textura de módulos.'],
      ['assinatura', 'Versão principal da assinatura.'],
      ['estudo', 'Abertura do estudo visual e conceitual.'],
      ['referencias', 'Referências históricas: conjuntos habitacionais e obras.'],
      ['tipografia', 'Montserrat e atributos da marca.'],
      ['paleta', 'Paleta com códigos de cor.'],
      ['aplicacoes', 'Aplicações sobre fundos da paleta.'],
      ['versao-negativa', 'Versão negativa sobre o vermelho institucional.'],
    ],
    sections: {
      contexto: 'A Cohab Minas foi criada em 1965 para atuar em habitação popular e desenvolvimento urbano em Minas Gerais.',
      desafio: 'Sem registros oficiais sobre as referências do símbolo original, o estudo partiu da análise visual e do contexto histórico.',
      papel: 'Pesquisa, análise e criação do estudo visual.',
      processo: 'A análise associa o símbolo ao modernismo brasileiro das décadas de 1960 e 1970: linguagem racionalista, modulação e repetição (casas, blocos, quadras), geometria seca, linhas retas e paletas sóbrias. A partir disso, o estudo propõe tipografia, paleta e aplicações para a marca da gestão.',
      entregas: ['Estudo conceitual', 'Paleta e tipografia', 'Aplicações da assinatura'],
    },
    tools: ['Illustrator', 'InDesign'],
    links: [
      { label: 'Case no Behance', href: 'https://www.behance.net/gallery/256199345/Estudo-e-criacao-da-Marca-de-Gestao-Cohab-Minas', kind: 'source' },
    ],
    sources: ['Behance, publicado em 24/09/2026'],
  },
  {
    id: 'campanhas',
    title: 'Descansos de tela: Setembro Amarelo e Setembro Azul',
    kicker: 'Comunicação interna',
    categories: ['design', 'comunicacao'],
    status: 'concluido',
    period: '2026',
    featured: false,
    summary: 'Peças de campanha que usam os computadores da instituição como ponto de contato com o público interno.',
    cover: 'setembro-amarelo',
    gallery: [
      ['setembro-amarelo', 'Setembro Amarelo: valorização da vida, com o amarelo como elemento central.'],
      ['setembro-azul', 'Setembro Azul: inclusão e acessibilidade.'],
    ],
    sections: {
      contexto: 'Campanhas de setembro levadas para além dos canais tradicionais, ocupando o descanso de tela dos computadores.',
      desafio: 'Fazer uma peça que permaneça clara durante longos períodos de exibição e funcione em telas diferentes, sem pesar no ambiente de trabalho.',
      papel: 'Criação das peças.',
      processo: 'No Setembro Amarelo, o amarelo da campanha ocupa o centro da peça; no Setembro Azul, os elementos gráficos apoiam a mensagem de inclusão e acessibilidade.',
      entregas: ['Descanso de tela Setembro Amarelo', 'Descanso de tela Setembro Azul'],
    },
    tools: ['Photoshop', 'Illustrator', 'InDesign'],
    links: [
      { label: 'Setembro Amarelo no Behance', href: 'https://www.behance.net/gallery/256189983/Descanso-de-tela-Setembro-Amarelo', kind: 'source' },
      { label: 'Setembro Azul no Behance', href: 'https://www.behance.net/gallery/256189099/Descanso-de-tela-Setembro-Azul', kind: 'source' },
    ],
    sources: ['Behance, publicados em 24/09/2026'],
  },
  {
    id: 'assinatura',
    title: 'Gerador de assinatura de e-mail',
    kicker: 'Ferramenta web · Versão de exemplo',
    categories: ['digital', 'comunicacao'],
    status: 'publicado',
    period: '2026',
    featured: false,
    summary: 'Formulário com prévia ao vivo que padroniza assinaturas institucionais de e-mail e exporta a imagem em JPG.',
    cover: 'capa',
    gallery: [
      ['capa', 'Apresentação do gerador.'],
      ['formulario', 'Formulário com formatação automática de telefone e prévia.'],
    ],
    sections: {
      contexto: 'Ferramenta para padronizar as assinaturas institucionais de e-mail. A versão pública usa dados de exemplo.',
      desafio: 'Garantir que todas as assinaturas sigam a mesma identidade, mesmo preenchidas por pessoas diferentes.',
      papel: 'Interface e desenvolvimento.',
      entregas: ['Formulário guiado', 'Prévia ao vivo', 'Exportação em JPG'],
    },
    tools: ['HTML', 'CSS', 'JavaScript', 'PWA'],
    links: [
      { label: 'Ver projeto', href: 'https://odavicaetano.github.io/Gerador-de-assinatura-de-E-mail-Exemplo/', kind: 'live' },
      { label: 'Código', href: 'https://github.com/odavicaetano/Gerador-de-assinatura-de-E-mail-Exemplo', kind: 'code' },
    ],
    sources: ['Descrição e arquivos do repositório público', 'Aplicação aberta em 22/11/2026'],
  },
  {
    id: 'guia-de-helena',
    title: 'Guia de Visitação da FHA',
    kicker: 'Projeto Museu da Criança · Fundação Helena Antipoff',
    categories: ['comunicacao', 'digital'],
    status: 'publicado',
    period: '2026',
    featured: false,
    summary: 'Guia de visitação em formato de caça ao tesouro, com mapa interativo e pistas sobre a Fundação Helena Antipoff.',
    cover: 'capa',
    gallery: [['capa', 'Guia de visitação interativo da Fundação Helena Antipoff.']],
    sections: {
      contexto: 'O Guia de Visitação da FHA convida o público a explorar o mapa, coletar pistas em sequência e encontrar um tesouro.',
      papel: 'Participação no projeto de comunicação e experiência digital do guia.',
      entregas: ['Experiência interativa de visitação', 'Mapa e percurso com pistas'],
    },
    tools: [],
    references: [
      {
        "group": "Créditos",
        "items": [
          {
            "text": "Ilustrações: Felipe Fivo."
          },
          {
            "text": "Projeto Museu da Criança, que publica o guia.",
            "href": "https://projetomuseudacrianca.com.br/"
          },
          {
            "text": "Instituições na abertura do guia: FAPEMIG, Universidade do Estado de Minas Gerais (UEMG), Fundação Helena Antipoff, UFMG, LEDOC, CDPHA e Universidade Federal de Viçosa (UFV)."
          },
          {
            "text": "Projeto registrado na plataforma Everest/FAPEMIG: projeto 6924, FAPEMIG APQ-03235-22."
          }
        ]
      }
    ],
    links: [{ label: 'Explorar o guia', href: 'https://projetomuseudacrianca.com.br/games/guia_de_visitacao/', kind: 'live' }],
    sources: [],
  },
  {
    id: 'fha-eventos',
    title: 'Eventos e telões na Fundação Helena Antipoff',
    kicker: 'Fundação Helena Antipoff',
    categories: ['comunicacao', 'ensino'],
    status: 'colaborativo',
    period: 'Até 2025',
    featured: false,
    summary: 'Criação e apoio à programação dos telões da 41ª Festa do Milho, com orientação da equipe técnica no Resolume Arena, além de captação e cobertura de eventos.',
    cover: 'teloes-1',
    gallery: [
      ['teloes-1', '41ª Festa do Milho: peça de Karen & Jade, da Mostra de Talentos Musicais Vozes de Helena, no telão.'],
      ['teloes-2', 'Telão com a peça de Fernanda Facchine enquanto o público acompanha a apresentação.'],
      ['teloes-3', 'Telões dos dois lados do palco com a peça de João Pedro.'],
      ['teloes-4', 'Peça de Sandro Silva no telão, com o espaço da festa antes da abertura.'],
      ['captacao', 'Captação de imagens em evento.'],
      ['trilha-formativa-2025', 'Trilha Formativa da segunda edição 2025 do Passaporte Mineiro do Conhecimento.'],
      ['crachas', 'Credenciais de eventos acumuladas ao longo da passagem pela FHA.'],
    ],
    sections: {
      contexto: 'Na Fundação Helena Antipoff, o trabalho passou por comunicação, informática e eventos.',
      papel: 'Na 41ª Festa do Milho, criação e apoio à programação dos telões e participação na equipe técnica, orientando a programação no Resolume Arena. Nos demais eventos, apoio técnico, audiovisual e cobertura. Trabalho em equipe.',
      entregas: ['Peças para telões', 'Programação dos telões no Resolume Arena', 'Captação e cobertura'],
    },
    tools: ['Resolume Arena'],
    links: [],
    sources: ['Fotos e legendas de publicações fornecidas pelo autor'],

  },
  {
    id: 'docencia',
    title: 'Aulas e palestras: tecnologia, criatividade e IA',
    kicker: 'PRONATEC e outras turmas',
    categories: ['ensino'],
    status: 'concluido',
    period: '2026',
    featured: false,
    summary: 'Professor da turma do Técnico em Multimídia e palestras sobre criatividade e inteligência artificial para estudantes.',
    cover: 'palestra-ia-1',
    gallery: [
      ['palestra-ia-1', 'Palestra "Criatividade na Era da Inteligência Artificial: ferramenta ou muleta?".'],
      ['palestra-ia-2', 'Auditório preparado para a palestra.'],
      ['turma-multimidia', 'Turma do Técnico em Multimídia.'],
      ['aula-eventos', 'Aula sobre tecnologia e criatividade na área de eventos.'],
      ['ia-criatividade-palco', 'Palestra "Inteligência Artificial: expanda sua criatividade!".'],
      ['ia-criatividade-publico', 'Público da palestra.'],
      ['ia-criatividade-grupo', 'Foto com participantes.'],
      ['ia-criatividade-conversa', 'Conversa com o público.'],
    ],
    sections: {
      contexto: 'Experiência como professor da turma do Técnico em Multimídia (PRONATEC) e em palestras sobre tecnologia e criatividade.',
      papel: 'Planejamento e condução de aulas e palestras.',
      processo: 'Aulas práticas de imagem, vídeo e áudio, e palestras que discutem a IA generativa como apoio ao processo criativo, sem substituir repertório e autoria.',
      entregas: ['Aulas práticas', 'Palestra "Criatividade na Era da IA: ferramenta ou muleta?"', 'Palestra "IA: expanda sua criatividade!"'],
    },
    tools: [],
    references: [
      {
        "group": "Imagens",
        "items": [
          {
            "text": "Fotos com estudantes e participantes: uso sujeito à autorização de imagem."
          }
        ]
      }
    ],
    links: [],
    sources: ['Fotos e legendas de publicações fornecidas pelo autor', 'Período do PRONATEC conforme portfólio anterior'],

  },
];
