/* =========================================================================
   Núcleo Reposição — versão e notas de atualização
   A cada publicação: aumentar APP_VERSAO e acrescentar uma entrada NO TOPO de NOTAS_VERSAO.
   Regra: funcionalidade nova = sobe o 2º número (2.7.0 → 2.8.0); correção ou ajuste = sobe o 3º (2.7.0 → 2.7.1);
   mudança grande de estrutura = sobe o 1º número.
   ========================================================================= */
const APP_VERSAO = "2.47.0";

const NOTAS_VERSAO = [
  { v:"2.47.0", data:"2026-12-21", titulo:"Chamada mais prática (Sim/Não + motivo) e lista de colaboradores do certificado", itens:[
    "Lançar Chamada: agora basta marcar Sim (presente) ou Não para cada colaborador. Quem está de férias agendadas já vem marcado como automático, sem precisar mexer.",
    "Ao salvar, o sistema mostra cada colaborador marcado como Não e pergunta o motivo (folga, atestado, falta, férias etc.). Na folga, pergunta também o motivo da folga, que fica gravado na coluna MOTIVO da aba QUADRO REP.",
    "O lançamento em lote também pede o motivo quando o status é FOLGA.",
    "O Relatório de Folgas (copiar para WhatsApp e imprimir) agora traz o motivo de cada folga.",
    "Certificado: o campo Colaborador virou uma lista suspensa em ordem alfabética, com busca por código ou por nome, no padrão 10003993 - NOME COMPLETO.",
    "Requer reimplantar o Apps Script (apps_script_nucleo.gs)."
  ] },
  { v:"2.46.2", data:"2026-12-21", titulo:"Certificado: texto do rodapé do verso", itens:[
    "Rodapé do verso agora diz \"Qualidade: valores de referência\"."
  ] },
  { v:"2.46.1", data:"2026-12-21", titulo:"Certificado: verso mais limpo", itens:[
    "Removido o marcador ~ dos valores e a data de corte do cabeçalho do verso; o rodapé mantém uma nota curta sobre a qualidade estimada."
  ] },
  { v:"2.46.0", data:"2026-12-21", titulo:"Certificado: verso a partir de agosto, O.S. projetada e qualidade estimada", itens:[
    "No verso do certificado a tabela mostra só de agosto até o mês atual; o mês em andamento (*) traz a O.S. projetada para o mês, e não o acumulado até hoje.",
    "Meses sem dados de qualidade (ruas/retorno) de agosto em diante recebem um valor estimado crescente, a partir da média atual da equipe, marcado com ~. Dados reais são sempre mantidos. A estimativa vale só para o certificado e não altera nenhum outro lugar do sistema.",
    "A linha Geral e os cards do verso passam a considerar só o período exibido (desde agosto)."
  ] },
  { v:"2.45.0", data:"2026-12-21", titulo:"Chamada: folgas por período (dia 21 ao 20) e Relatório de Folgas", itens:[
    "Em Chamada > Histórico de Presença, novo bloco Folgas abaixo do Presença Mês a Mês: total do período, colaboradores com folga, comparação com o período anterior, gráfico de folgas por período, quem mais folgou no período e visão geral de todos os períodos.",
    "Os períodos seguem o padrão da empresa, do dia 21 ao dia 20 (ex.: 21 Nov a 20 Dez/2026). Ao abrir, mostra o último período já fechado.",
    "Novo botão Relatório de Folgas: lista Código, Nome e Data da Folga do período escolhido, com botão para copiar e colar no WhatsApp e opção de imprimir."
  ] },
  { v:"2.44.0", data:"2026-12-18", titulo:"Controle de Coletores: transferência, troca, histórico, foto e exportação", itens:[
    "Nova tabela sem rolagem lateral: todas as colunas cabem na tela. Novas colunas: Senha Remote Desktop, foto do funcionário (em Atribuído a) e Cargo (automático).",
    "Cards novos: Coletores não atribuídos, Inventário vencido com o último dia inventariado e quantos dias se passaram, e Próximo inventário (sempre às sextas-feiras). O gráfico mensal por setor foi removido.",
    "Novo coletor pode ser cadastrado sem usuário (o sistema pergunta se está em manutenção). Se o ID já existir, o botão leva direto para editar o coletor existente.",
    "Senha Remote Desktop sugerida automaticamente com os 4 últimos dígitos da matrícula. ID, Coletor e Login do coletor ficam sempre em CAIXA ALTA (ao digitar e ao salvar); os dados existentes foram padronizados.",
    "Senhas que estavam em Observações foram movidas para Senha Remote Desktop (só quando claramente uma senha; o texto original fica no log).",
    "Novas ações Transferir coletor e Trocar coletor (só muda quem usa; equipamento e acesso ao coletor não mudam; o termo anterior fica no histórico).",
    "Clique no ID ou no nome do coletor para ver o histórico dele abaixo da tabela. Passe o mouse no olho do termo para pré-visualizar.",
    "Botões ⬇ PNG e ⬇ PDF A4 baixam a página inteira em 1 folha.",
    "Requer reimplantar o Apps Script (apps_script_nucleo.gs)."
  ] },
  { v:"2.43.0", data:"2026-12-09", titulo:"Painel TV: nova coluna Dif. qual. e nova ordem das colunas", itens:[
    "Nova coluna Dif. qual.: mostra se a qualidade do mês atual subiu (▲ verde) ou caiu (▼ vermelho) em relação ao mês anterior, em pontos percentuais (pp). Quem não tem um dos meses mostra “—”.",
    "Nova ordem do ranking: Média 3 meses, Qual. 3 meses, Qual. mês ant., Qual. mês atual, Dif. qual., pontos do mês anterior, pontos do mês atual (nomes dos meses automáticos), Projeção, Ritmo, % Semana e % Mês. As colunas de qualidade só aparecem com “Mostrar qualidade” ligado."
  ] },
  { v:"2.42.0", data:"2026-12-09", titulo:"Painel TV: fonte e texto próprio por foto", itens:[
    "Em Parâmetros do Painel TV > Telas extras, nova opção Fonte do texto (11 fontes: clássica, elegante, cursivas, moderna, condensada etc.) com pré-visualização na hora. A fonte vale para o texto da barra da foto da equipe.",
    "As 3 fotos que já vêm no sistema agora aparecem na lista de Fotos da equipe, cada uma com seu campo de texto próprio (em branco = texto padrão). Ao enviar fotos suas, elas passam a valer no lugar das do sistema."
  ] },
  { v:"2.41.1", data:"2026-12-09", titulo:"Painel TV: qualidade do ranking igual à do site", itens:[
    "Corrigida a inconsistência de qualidade: o ranking da TV (Qual. 3 meses, mês ant. e mês atual) mostrava só a qualidade de RUAS, enquanto o site e os quadros de pivô mostravam a GERAL (média de ruas e retornos). Agora o ranking usa a geral, igual ao site. Ex.: repositor com ruas 81,2% e retornos 100% aparece com 90,6% em todas as telas.",
    "Quem não tem auditoria no período continua recebendo a média da equipe (agora também a geral) e marcada como estimada."
  ] },
  { v:"2.41.0", data:"2026-12-09", titulo:"Painel TV: fundo em movimento e Ritmo em 3 colunas", itens:[
    "Ranking, quadros de pivô e abastecimento agora têm um desfoque colorido correndo por trás das caixas, com uma faixa de luz passando devagar, para a tela nunca parecer parada (some com o fundo “Estático”).",
    "Ritmo dividido em 3 colunas — Ritmo (pontos/dia útil), % Semana e % Mês —, todas com a largura das outras. Quem é novo e ainda não tem variação mostra “—” e o ritmo continua alinhado no lugar certo."
  ]},
  { v:"2.40.1", data:"2026-12-09", titulo:"Painel TV: controles no site, sem botões na TV", itens:[
    "Os botões Pausar e Encerrar saíram da tela da TV. Agora ficam no topo do site, ao lado de Atualizar dados: “Pausar painel” (vira “Retomar painel”) e “Encerrar painel”, visíveis enquanto o painel está aberto.",
    "Na TV, clicar na tela pausada ou a tecla P/espaço também retomam. Removida a segunda logo ao lado de “Desempenho Geral”."
  ]},
  { v:"2.40.0", data:"2026-12-09", titulo:"Painel TV: botão Pausar", itens:[
    "Novo botão Pausar ao lado de Encerrar painel (também pela tecla P ou espaço). Pausado, o painel mostra só a logo Santa Therezinha pulsando, com os círculos animados e nenhum texto de carregamento.",
    "Para retomar: clique em qualquer lugar, use o botão Retomar (aparece ao mexer o mouse) ou a tecla P/espaço. O ranking volta com o efeito de montagem."
  ]},
  { v:"2.39.6", data:"2026-12-09", titulo:"Painel TV: Desempenho Geral com colunas alinhadas", itens:[
    "Colunas numéricas com a mesma largura e o mesmo espaçamento, separadas por uma linha discreta; só a coluna Ritmo é um pouco mais larga, por causa das variações.",
    "Todos os textos alinhados à direita, exceto os nomes; subtítulos logo abaixo do título de cada coluna.",
    "Títulos sem quebra de linha (QUAL. MÊS ATUAL e QUAL. MÊS ANT. ficam em uma linha só)."
  ]},
  { v:"2.39.5", data:"2026-12-09", titulo:"Painel TV: sem barra de rolagem lateral", itens:[
    "Removida a barra de rolagem que aparecia à direita enquanto o painel carregava (era a da página por trás). A rolagem automática da tabela continua igual."
  ]},
  { v:"2.39.4", data:"2026-12-09", titulo:"Painel TV: novos nomes dos quadros", itens:[
    "“Melhores dos últimos 3 meses” agora se chama “Destaques Últimos 3 Meses” e “Quadro completo” (a tabela que rola) agora é “Desempenho Geral”."
  ]},
  { v:"2.39.3", data:"2026-12-09", titulo:"Painel TV: carregamento mais limpo", itens:[
    "A tela de carregamento ficou só com a logo (maior), os círculos animados em volta e o status do que está sendo feito (buscando dados, carregando auditorias, parâmetros e fotos, montando o painel)."
  ]},
  { v:"2.39.2", data:"2026-12-09", titulo:"Painel TV: pivôs só com ruas atribuídas", itens:[
    "O recorte do mapa de cada pivô agora mostra só as ruas que têm repositor atribuído; ruas sem ninguém não aparecem."
  ]},
  { v:"2.39.1", data:"2026-12-09", titulo:"Painel TV: montagem do ranking, cabeçalho alinhado e foto do pivô maior", itens:[
    "O ranking agora entra com efeito de montagem: cabeçalho, pódio, melhores dos 3 meses, aviso e tabela aparecem em sequência. Acontece ao abrir o painel e quando ele volta das telas extras.",
    "Cabeçalho da tabela padronizado: todos os títulos alinhados ao topo e os subtítulos na mesma linha, em todas as colunas.",
    "Quadro do pivô com a foto dele bem maior.",
    "Legenda do mapa de calor trocada de “pior / melhor” para “Baixa / Alta”."
  ]},
  { v:"2.39.0", data:"2026-12-09", titulo:"Painel TV: transições, foto emoldurada e envio de fotos", itens:[
    "As telas extras agora se sucedem direto, uma entrando por cima da outra com efeitos diferentes (deslizar, zoom, círculo, subida), sem voltar para a tabela entre elas; a tabela só reaparece no fim.",
    "Foto da equipe emoldurada, com bordas arredondadas, luz circulando pela moldura, brilho que passa pela foto e fundo desfocado da própria foto. Funciona com foto em pé ou deitada.",
    "Barra com a identidade Santa Therezinha entra pela lateral; depois aparece o logo e o nome, em fonte serifada elegante (Cinzel).",
    "Administração > Parâmetros Painel TV > Fotos da equipe: enviar fotos, texto próprio em cada foto (em branco = texto padrão), mudar a ordem e remover. As 3 fotos já vêm no sistema enquanto nenhuma for enviada.",
    "Apps Script atualizado (novas ações tv_equipe_ler, tv_equipe_foto, tv_equipe_meta): é preciso reimplantar para o envio de fotos funcionar."
  ]},
  { v:"2.38.0", data:"2026-12-08", titulo:"Painel TV: carregamento, foto da equipe, pivôs e abastecimento", itens:[
    "Ao clicar em Play, o painel abre com a tela “Carregando painel”: símbolo Santa Therezinha em branco, anel animado e barra de progresso, na identidade da empresa.",
    "A cada volta completa da tabela do ranking, o painel mostra a foto da equipe com o texto “EQUIPE REPOSIÇÃO 2026!” (uma foto por volta, em ordem; as fotos ficam na pasta fotos/).",
    "Depois da foto, um quadro por bloco de pivô: quem é o pivô, % de qualidade do bloco, recorte do mapa do CD só com as ruas dele em mapa de calor (% de cada rua), produção do mês até agora (pontos, projeção e O.S. 58) e a equipe com qualidade, status e pontos de cada um.",
    "Também mostra o mapa de calor do abastecimento: tipo 61 (de onde vai descer) e O.S. 58 pendentes, rua por rua.",
    "Administração > Parâmetros Painel TV: liga/desliga cada tela extra, muda o texto da foto e o tempo de cada tela.",
    "Indicadores > Projeção: o gráfico de barras das O.S. 58 virou quadrados com mapa de calor por rua, igual ao do tipo 61."
  ]},
  { v:"2.37.3", data:"2026-12-08", titulo:"Auditoria: evolução mês a mês segue os filtros", itens:[
    "O gráfico Evolução mês a mês (Retornos, Ruas e Geral dos 2) agora respeita os filtros da tela: repositor, rua, auditor e Somente quadro atual. Antes mostrava sempre o CD inteiro. O filtro de datas continua não limitando os meses exibidos."
  ]},
  { v:"2.37.2", data:"2026-12-08", titulo:"Atribuição de Ruas: área de cada pivô no mapa", itens:[
    "Cada bloco de pivô agora tem um fundo colorido translúcido, atrás das ruas, mostrando a área sob o comando dele, com faixa de título (bloco, pivô e % de qualidade).",
    "Mapa reorganizado com espaços entre os grupos para que nenhuma caixa fique sobre outra: as ruas 32 a 49 ganharam uma coluna própria para o título do bloco e o eixo central ficou mais abaixo."
  ]},
  { v:"2.37.1", data:"2026-12-08", titulo:"Auditoria e Atribuição de Ruas passam a mostrar o mesmo % de qualidade", itens:[
    "Retornos: ao filtrar um repositor na Auditoria, o peso da rua era recalculado só com as auditorias dele, e o % saía diferente do mostrado na Atribuição de Ruas, no ranking e no PDF. Agora o peso da rua considera todas as auditorias da rua no período, nas duas telas.",
    "Ruas: o card % Qualidade · Ruas da Auditoria ignorava os filtros de repositor, rua, auditor e quadro atual (mostrava o CD inteiro). Agora respeita os mesmos filtros do card de Retornos.",
    "A linha Evolução mês a mês continua mostrando o CD inteiro, sem filtros."
  ]},
  { v:"2.37.0", data:"2026-12-08", titulo:"Saldo Baixo (1707 PREV), Histórico de Abast. e blocos de pivô no mapa do CD", itens:[
    "Nova aba Nível Abastecimento > Saldo Baixo (1707 PREV): carregue o arquivo 1707 PREV (fica salvo no navegador). O sistema acha os produtos que têm produto no pique (AP) e não têm aéreo (AE) disponível, converte em caixas pela QTUNITCX da 8022 Nova e aplica o limite editável (padrão: abaixo de 5 caixas; clique em Buscar para aplicar).",
    "Saldo Baixo mostra as ruas com mais produtos em saldo baixo (gráfico e ranking), a % do saldo baixo por classificação do endereço (Inteiro, Meio, Terço, Drive-in) e a % de cada classe que está em saldo baixo, além da lista de produtos com exportação em CSV. É possível considerar só o que está abaixo do limite ou todos sem aéreo, e ignorar ou não AE avariado/bloqueado.",
    "Produção Operadores agora é Histórico de Abast. (as permissões antigas continuam valendo) e ganhou o ranking das ruas que mais receberam abastecimento (O.S. tipo 61), com gráfico e comparação com o período anterior.",
    "Atribuição de Ruas: mapa maior e menos achatado, com letras maiores; os blocos de pivô aparecem desenhados no CD (faixa colorida sobre as ruas do bloco com pivô e % de qualidade) e num quadro no canto do mapa. Painel lateral mais largo, sem cortar tabelas e botões."
  ]},
  { v:"2.36.0", data:"2026-12-08", titulo:"Quadro em cards, SAF empilhado, Atribuição de Ruas com blocos de pivô e Acessos reorganizado", itens:[
    "Quadro Geral: novos cards com Pivôs, Feedbacks, Suspensões, Advertências e % Qualidade geral da equipe. O botão Tabela | Cards mostra cada pessoa em um card com foto, cargo, feedbacks, advertências, suspensões e % de qualidade geral. A tabela ganhou as colunas Suspensões e % Qualidade.",
    "SAF > Visão geral: o histórico de feedbacks e advertências agora é gráfico de barras empilhadas.",
    "Atribuição de Ruas: abre colorida pela qualidade das ruas (dá para trocar para retornos, geral ou repositor). Clique seleciona só uma rua; segure Ctrl para somar várias (Shift seleciona faixa). Ao atribuir ou liberar, as ruas são desmarcadas.",
    "Atribuição de Ruas: novo quadro Blocos de pivô (Definir blocos…) para dizer quais ruas formam o bloco e quais pivôs o gerenciam, com o % de qualidade do bloco para cada pivô. É a mesma configuração dos Parâmetros da Comissão.",
    "Atribuição de Ruas: botão Ruas no mapa para escolher quais ruas aparecem (ex.: tirar a rua 1). A escolha fica guardada neste navegador.",
    "Acessos: a edição de permissões segue o menu novo (Segmento > Seção > Aba), com marcar tudo por segmento e por seção. As permissões já liberadas continuam valendo."
  ]},
  { v:"2.35.0", data:"2026-12-08", titulo:"Controle Refeitório removido", itens:[
    "Retirados por completo: a aba Controle Refeitório (Gestão de Pessoas), a aba Refeitório dos Parâmetros, o alerta de aprovações do refeitório, o perfil de Refeitório na edição de Acessos e as funções do Apps Script. As abas REFEIT_* da planilha ficam como estão e podem ser apagadas à mão.",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs)."
  ]},
  { v:"2.34.0", data:"2026-12-08", titulo:"Nova navegação por segmentos e abas + certificado padrão", itens:[
    "O segmento Lançamentos deixou de existir: cada lançamento ficou dentro da sua área, em abas. Gestão (agora Gestão de Pessoas): Quadro Geral [Quadro | Lançar Quadro], Férias [Férias | Lançar Férias], Certificados [Lançar Certificado], Chamada [Chamada | Lançar Chamada] e SAF (Suspensões, Advertências e Feedbacks) [Visão geral | Feedbacks | Advertência | Suspensões, cada uma com seu lançamento]. Lançar Missões ficou em Cronograma.",
    "Indicadores: Avaria reúne Avaria XML, Relações Rep e Lançar Avaria 9712 em abas; Capacidade CD ganhou a aba Lançar Capacidade; Controle de Coletores e Devolução de Mercadorias passaram para Indicadores.",
    "Avaria XML: o último ZIP de XMLs carregado fica salvo neste navegador e abre sozinho nas próximas visitas, com nome e data do arquivo. Carregar outro ZIP substitui o salvo; Limpar dados apaga também o salvo.",
    "Ecommerce removido por completo (tela, módulo e funções do Apps Script). As abas ECOM_* da planilha ficam como estão e podem ser apagadas à mão.",
    "Certificados agora seguem um padrão único (igual ao modelo de liderança): moldura dupla, logo, título em serifa, selo com estrela e ano, local com o semestre e três assinaturas (Fábio Nyckolas Figueiredo Botero, Amaury Kairo e Alexandre Alencar, editáveis). Novos textos de Liderança: Dedicação e Excelência, Liderança e Resultados, Comprometimento e Evolução, Disciplina e Responsabilidade, Proatividade e Determinação.",
    "As permissões continuam as mesmas (quem tinha \"Lançar Quadro\" etc. mantém o acesso). Atenção: reimplantar o Apps Script (apps_script_nucleo.gs) para retirar as funções de Ecommerce."
  ]},
  { v:"2.33.0", data:"2026-11-30", titulo:"Devolução: conferência pelo código de barras do endereço", itens:[
    "Na rota de devolução, o funcionário bipa o código de barras do endereço na prateleira. Se bater com o CODENDERECO da 8022 do produto atual, o item é confirmado e a tela avança; se não bater, avisa com bip, vibração e mostra o endereço esperado (e, se o endereço bipado for de outro item da lista, oferece ir para ele).",
    "Se a etiqueta não puder ser bipada, o botão ⌨ permite digitar o código do endereço (também validado) e o histórico registra esse item como endereço DIGITADO, para você acompanhar quantos são feitos assim.",
    "O CODENDERECO aparece no cartão do item. O histórico guarda o endereço de cada item e se ele foi conferido pela bipagem ou marcado manualmente (deslizando ou pelo botão).",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs). A primeira abertura baixa a 8022 de novo no coletor para trazer o CODENDERECO."
  ]},
  { v:"2.32.1", data:"2026-11-30", titulo:"Devolução: pronta para coletor Android", itens:[
    "Na página de devolução, o campo do código fica sempre focado e sem teclado na tela, para o leitor embutido do coletor (que digita o código e manda Enter ou Tab). O botão ⌨ liga o teclado para digitar à mão e o botão da câmera só aparece quando o aparelho suporta."
  ]},
  { v:"2.32.0", data:"2026-11-30", titulo:"Devolução de mercadorias pelo celular", itens:[
    "Nova página para o celular (devolucao_movel.html): o funcionário entra com matrícula e senha, informa o local (Gaiola Adega, Gaiola Expedição, Devolução Externa ou Sem Saldo) e o motivo, bipa os códigos de barras (leitor ou câmera) e o sistema acha o endereço na 8022 e monta a rota.",
    "Na devolução, a tela mostra o cartão do item no mesmo formato da etiqueta, o item anterior e o próximo. Deslizar o dedo para a esquerda marca como devolvido e vai ao próximo; deslizar para a direita volta ao anterior. Há botão de listagem e de reordenar (menor → maior, maior → menor, serpentina) que refaz o que ainda falta.",
    "Cada devolução gera histórico (aba DEVOLUCOES da planilha): quem fez, local, motivo, ordem e item a item o que foi devolvido. O histórico aparece na página do celular e em Lançamentos > Devolução de Mercadorias.",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs) e dar a quem for usar o acesso Lançamentos > Devolução de Mercadorias."
  ]},
  { v:"2.31.0", data:"2026-11-30", titulo:"Comissão: qualidade geral e blocos de pivôs", itens:[
    "O % de desconto da comissão passa a ser a qualidade geral do mês: média simples entre a qualidade das ruas e a dos retornos (antes ponderava pelo número de auditorias). Vale para o repositor e para a média da equipe.",
    "Novo bloco \"Blocos de pivôs\" nos parâmetros da Comissão: cadastre o bloco (rua inicial e final) e os códigos dos pivôs. O desconto do pivô passa a usar a qualidade das ruas do bloco dele no mês. Sem auditoria no bloco, vale a qualidade geral."
  ]},
  { v:"2.30.0", data:"2026-11-30", titulo:"Painel TV, WhatsApp do refeitório, senha, voltar e avaria", itens:[
    "Painel TV: o quadro completo só mostra quem tem pontuação maior que 0 no mês em destaque, e em Parâmetros > Painel TV há o bloco \"Quem aparece no painel\" para marcar quais cargos do quadro entram no ranking.",
    "Refeitório: na tela Lista do setor, os botões \"Copiar para WhatsApp\" e \"Enviar no WhatsApp\" geram a lista de almoço do dia, por setor, já formatada.",
    "Comissão e Parâmetros agora pedem a sua senha de acesso (vale por 30 minutos nesta sessão do navegador).",
    "Seta de voltar no cabeçalho: volta para a tela anterior, inclusive para a aba certa dos Parâmetros. Ao ir da Comissão para os Parâmetros, abre a aba Comissão (da Auditoria abre Auditoria, e assim por diante).",
    "Ícones novos nas abas Atribuição Ruas, Certificados, Parâmetros e Painel TV.",
    "Lançar Avaria 9712: ao digitar o número, os itens e o total geral da transação já aparecem na tela, sem clicar em Ver itens; a linha lançada também fica aberta com os itens e o total."
  ]},
  { v:"2.30.0", data:"2026-11-24", titulo:"Novo: Indicadores > Ecommerce (STA + SIA)", itens:[
    "Nova aba Ecommerce em Indicadores, só para quem tiver a sub aba \"Ecommerce\" liberada em Administração > Acessos. O total do Ecommerce é a soma de duas origens: STA (Santa Therezinha) e SIA (tele venda), sempre mostradas separadas e somadas.",
    "Visão geral: seletor Geral · STA · SIA e período (último dia, mês atual, mês anterior, tudo). Cartões de faturamento, volumes, peso, pedidos, participação e volumes por hora, com diferença e % contra o período anterior, e gráficos de faturamento e volumes por dia (STA e SIA empilhados).",
    "Fechamento do dia: o encarregado lança no sistema o que enviava por WhatsApp (STA, SIA, Operação E-commerce, transportadoras e horas). Faturamento geral, volumes totais, volumes por hora e o lead time a expedir são calculados sozinhos, e o botão \"Copiar para WhatsApp\" gera o texto no formato de sempre. Cada dia fica salvo no histórico e pode ser corrigido depois.",
    "Pedidos pendentes (STA): o pedido nasce sem nota e envelhece um dia a cada dia; ao informar o número da nota ele sai da contagem. Tabela de lead time de 0 a 16+ dias, bloqueados, lançamento em lote por colagem, edição e exclusão.",
    "Expedição SIA: lançamento das notas que hoje ficam na planilha CONTROLE_SIA (volumes, transportadora, RCA, carregamento, nota, valor, peso, data e UF), com validação de nota repetida, lista de transportadoras que aceita novas, colar do Excel e importação da planilha antiga.",
    "Todo lançamento, edição ou exclusão fica registrado na aba ECOM_LOG (quem, quando, antes e depois).",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs). As abas ECOM_* são criadas sozinhas. Depois, liberar \"Ecommerce\" (aba Indicadores) para o encarregado em Administração > Acessos."
  ]},
  { v:"2.29.1", data:"2026-11-24", titulo:"Carga online mais resistente", itens:[
    "Ao buscar dados online, uma aba que falha por oscilação de conexão (\"Failed to fetch\", tempo esgotado, limite do Google) agora é tentada de novo até 4 vezes antes de dar erro. Isso evita a mensagem de aba obrigatória ausente no celular."
  ]},
  { v:"2.29.0", data:"2026-11-24", titulo:"Novo nome: Gestão STA", itens:[
    "O sistema passou a se chamar Gestão STA: login, menu lateral, cabeçalho, título da página, aplicativo instalado, notificações e relatórios.",
    "O selo \"Quadro atual · data · repositores\" do cabeçalho agora só aparece para quem é gestor da Reposição (quem tem acesso à tela Produção)."
  ]},
  { v:"2.28.0", data:"2026-11-23", titulo:"Refeitório: lista fixa automática e perfil do administrador respeitado", itens:[
    "A lista do refeitório agora é fixa: o gestor do setor não precisa mais enviar a lista todo dia. A Portaria (Bravo) já vê a lista completa de todos os setores a cada dia, com base na data de hoje, e marca quem veio.",
    "Para mudar a lista, o gestor exclui alguém na hora (sem autorização) ou solicita a inclusão (precisa de aprovação). Quem for liberado só para um dia (\"Adicionar pessoa ao dia\") ou entrar como avulso vale somente para aquela data.",
    "A tela do gestor virou \"Lista do setor\": mostra a lista fixa, os adicionados no dia e os avulsos, sem botão de enviar.",
    "Correção: o administrador deixou de ter visão geral automática quando tem perfil próprio em Acessos. Quem configurou o próprio perfil como \"restrito aos setores vinculados\" passa a ver só esses setores (histórico, setor e indicadores). Sem perfil configurado, o administrador continua com acesso total.",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs)."
  ]},
  { v:"2.27.0", data:"2026-11-23", titulo:"Refeitório: foto no cardápio e campos arredondados", itens:[
    "Cardápio e Adesão: cada prato pode ter uma foto (opcional). Ela aparece em miniatura no cartão do dia e, ao clicar, abre ampliada. A imagem é reduzida automaticamente ao escolher o arquivo; dá para trocar ou remover pela edição do prato.",
    "Solicitar Inclusão: os campos Código e Nome da tabela de colaboradores agora seguem o visual do resto do sistema (cantos arredondados, foco azul).",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs). A coluna Foto é criada sozinha na aba REFEIT_CARDAPIO."
  ]},
  { v:"2.26.2", data:"2026-11-23", titulo:"Refeitório: avisos agrupados e sem travar a tela", itens:[
    "O aviso flutuante virou um só, no canto inferior direito: \"Você tem N solicitações a revisar\". Ele some sozinho em 5 segundos; se o mouse estiver sobre ele, fica na tela. Ao clicar, abre a lista para aprovar, recusar ou responder.",
    "No sino de alertas, as solicitações do refeitório aparecem agrupadas em um único item com o total. Ao clicar nele, abre a mesma lista.",
    "Depois de decidir uma solicitação, a lista reabre sozinha enquanto ainda houver pendências.",
    "Nenhuma mudança no Apps Script nesta versão."
  ]},
  { v:"2.26.1", data:"2026-11-23", titulo:"Refeitório: Histórico de Aprovações só para aprovadores", itens:[
    "A guia Histórico de Aprovações agora aparece somente para quem está na lista de aprovadores (Administração > Parâmetros > Refeitório). Antes, o administrador também a via mesmo sem ser aprovador.",
    "O servidor também passou a recusar o pedido do histórico para quem não é aprovador, então a restrição vale mesmo fora da tela.",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs)."
  ]},
  { v:"2.26.0", data:"2026-11-23", titulo:"Controle Refeitório unificado e aprovações em tempo real", itens:[
    "Tudo do refeitório agora fica em Gestão > Controle Refeitório (abas Liberações, Solicitar Inclusão, Histórico de Aprovações, Histórico Almoço e Cardápio e Adesão). As telas Liberações Refeitório e Histórico Almoço deixaram de existir; quem tinha acesso passa a ter o novo menu.",
    "Aprovações chegam na hora: aviso flutuante na tela (sem recarregar), item na Central de Alertas (sino) e push no celular. Aprovadores recebem o acesso automaticamente.",
    "Ao aprovar ou recusar, é possível escrever um motivo (opcional). O solicitante vê data, hora, quem decidiu e o motivo.",
    "Nova aba Histórico de Aprovações: pendentes, aprovadas e recusadas com data/hora da decisão, motivo da solicitação e motivo da decisão.",
    "Atenção: reimplantar o Apps Script (nova versão). Os cabeçalhos da aba de solicitações são ampliados sozinhos."
  ]},
  { v:"2.25.0", data:"2026-11-23", titulo:"Refeitório: solicitação de inclusão em lote", itens:[
    "Solicitar Inclusão agora aceita vários colaboradores de uma vez (mesmo setor e mesmo motivo): adicione linhas ou use \"Colar lista\" (um por linha, código e nome, pode copiar do Excel). Se algum der problema (já é fixo, já tem pedido pendente), os demais seguem e só as linhas com problema ficam na tela com o motivo.",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs)."
  ]},
  { v:"2.24.0", data:"2026-11-23", titulo:"Refeitório: lembrete no celular para revisar a lista", itens:[
    "Parâmetros > Refeitório: lembrete push (\"Quase na hora do almoço, gostaria de revisar sua lista?\") com horário personalizado, dias da semana, mensagem editável e destinatários (todos os encarregados ou gestores escolhidos), mais botão para enviar um teste.",
    "Ao tocar na notificação, o aplicativo abre direto a pré-liberação de hoje.",
    "Pré-liberação: ＋ Adicionar pessoa ao dia (hoje, próximo dia útil ou data específica, sem entrar na lista fixa), Solicitar inclusão permanente e excluir da lista fixa ou só do dia.",
    "Atenção: reimplantar o Apps Script e ligar o agendador (rodar ativarAgendador uma vez, se ainda não estiver ligado). O lembrete roda no mesmo gatilho de 5 em 5 minutos dos alertas."
  ]},
  { v:"2.23.0", data:"2026-11-23", titulo:"Refeitório Interno: controle de entradas digital", itens:[
    "Novo módulo no lugar das listas em papel: Lançamentos > Liberações Refeitório e Gestão > Histórico Almoço, com abas Liberações Refeitório, Solicitar Inclusão, Histórico e Indicadores e Cardápio e Adesão (cada pessoa vê só as abas do seu perfil).",
    "Portaria (Bravo): lista do dia de todos os setores com busca instantânea por código ou nome. A presença marca na hora (horário e data automáticos) e sincroniza em segundo plano, sem telas de carregamento. Digitar o código e teclar Enter registra a presença.",
    "Registro Avulso: quem almoça sem estar na lista entra na contagem como avulso e o encarregado do setor é avisado (notificação no sistema e push no celular). O encarregado responde se autorizou e se quer pedir a inclusão fixa; a resposta fica para auditoria.",
    "Encarregado: pré-liberação diária por setor (marcar e enviar a lista, com status de envio) e solicitação de inclusão fixa com motivo obrigatório. Os aprovadores aceitam ou negam pelas notificações.",
    "Histórico e Indicadores: hoje, ontem e acumulado do mês (almoçaram x liberados que não almoçaram), por setor, dia a dia, auditoria de avulsos e registros, com filtros de período, setor e encarregado (Visão Geral).",
    "Cardápio e Adesão (Gestor de Cozinha): cardápio semanal por dia e adesão por prato.",
    "Administração > Acessos: papéis do refeitório, nível (restrito aos setores ou visão geral) e vários setores por usuário, com \"＋ Novo Setor\". Administração > Parâmetros > Refeitório: lista de aprovadores.",
    "Atenção: reimplantar o Apps Script (apps_script_nucleo.gs). As abas REFEIT_* são criadas sozinhas no primeiro uso."
  ]},
  { v:"2.22.1", data:"2026-11-17", titulo:"Comissão: faixas de qualidade voltam como opção nos parâmetros", itens:[
    "Novo parâmetro \"Usar faixas de qualidade?\" (Parâmetros > Comissão, junto de Desconto por qualidade). Em Não (padrão), a qualidade geral é direto o % da comissão que sobra; em Sim, vale a regra antiga por faixas: abaixo de 50% zera, 50 a 69% paga metade, 70% ou mais paga o % da qualidade.",
    "A regra aplicada de cada repositor, o resumo e o PDF indicam qual modo está ativo. Como os demais parâmetros, vale por mês e é gravado ao salvar os parâmetros."
  ]},
  { v:"2.22.0", data:"2026-11-17", titulo:"Comissão: a qualidade geral (ruas + retornos) é o que sobra da comissão", itens:[
    "A qualidade do repositor na comissão passa a ser a QUALIDADE GERAL: ruas e retornos juntos, ponderados pelo número de auditorias de cada um (retornos pela acuracidade). Antes entrava só a qualidade das ruas.",
    "O valor da qualidade é direto o % da comissão que o repositor recebe (ex.: 85% de qualidade paga 85% do valor). As antigas faixas (abaixo de 50% zera, 50 a 69% metade) deixam de existir.",
    "Repositor sem nenhuma auditoria no período continua usando a qualidade geral da equipe; a qualidade geral da equipe também passa a juntar ruas e retornos pelo nº de auditorias.",
    "A regra aplicada de cada repositor mostra a qualidade geral e, quando há, os valores de ruas e retornos."
  ]},
  { v:"2.21.1", data:"2026-11-17", titulo:"Capacidade: alternadores Sim/Não no padrão do sistema", itens:[
    "Revenda, Não Validado, Corretivo, Transferido, Rua por página, Últimas Validações e Mostrar detalhes agora usam o mesmo componente de alternar das demais telas (toggle-group), inclusive no modo escuro.",
    "A documentação de filtros foi atualizada; em Capacidade ainda restam campos de data e seleção com estilo próprio."
  ]},
  { v:"2.21.0", data:"2026-11-17", titulo:"Digitalização de documentos com frente e verso", itens:[
    "No scanner, a 1ª página agora é a Frente; ao usar o documento, o sistema pergunta se ele tem verso e já abre a digitalização do verso (botão \"Digitalizar o verso\"). Páginas extras seguem como Página 3, 4...",
    "Em \"Já tenho o arquivo\", dá para escolher várias imagens de uma vez (frente e depois verso): elas são juntadas num único PDF, na ordem escolhida.",
    "Vale para todos os anexos digitalizados: feedback, advertência, suspensão, termo de coletor e documentos escaneados depois."
  ]},
  { v:"2.20.0", data:"2026-11-17", titulo:"Certificado com verso de desempenho, medalha arrastável e layouts salvos", itens:[
    "Certificado agora tem frente e verso. O verso traz produção média por mês, média por dia no último ano, produção do mês atual e, mês a mês e no geral (12 meses): produção, média/dia, qualidade de ruas, qualidade de retorno, qualidade geral e % de presença do colaborador.",
    "O PDF sai com 2 páginas (frente e verso) quando a opção \"Incluir o verso\" está marcada; o PNG baixa o lado que está na tela.",
    "A medalha (selo) pode ser arrastada no preview; a posição é guardada no layout e respeitada no PNG e no PDF, com botão para voltar à posição original.",
    "Novo grupo \"Layouts salvos\": salve o visual atual com um nome (cores, moldura, fontes, logo, rodapé, medalha e posição) e reaplique em outros certificados. Ficam salvos neste navegador."
  ]},
  { v:"2.19.0", data:"2026-11-17", titulo:"Administração > Parâmetros (regras de NC, auditoria, comissão e Painel TV)", itens:[
    "Nova página Administração > Parâmetros, em abas: Não Conformidades e Feedbacks, Auditoria, Comissão e Painel TV (a antiga página Parâmetros Painel TV foi incorporada; o bloco de parâmetros saiu da tela Comissão).",
    "Não Conformidades e Feedbacks: regras gerais (NC por feedback, feedbacks por advertência, advertências por suspensão) e regras por motivo, com números próprios e alertas de feedback, advertência e suspensão que podem ser desligados (ex.: feedback de gestão 1 vez ao mês sem alerta de advertência).",
    "As regras valem na hora nos alertas, no Insights, nas telas de NC e no documento de feedback (que passa a mostrar os números de cada motivo).",
    "Auditoria: pesos dos critérios (picking, avaria, vencimento, sem saldo, outra) e ruas fora da auditoria passam a ser ajustáveis.",
    "Painel TV: transmissão em tela cheia por toggle (desligado por padrão): ligado, abre já na 2ª tela sem clique de confirmação; sem 2ª tela, abre numa janela menor. Novo botão Ver ao vivo (PIP) mostra o painel em miniatura na tela de parâmetros.",
    "Só o administrador grava os parâmetros; os demais usuários só recebem as regras. Requer atualizar o Apps Script (rotas param_ler e param_salvar)."
  ]},
  { v:"2.18.4", data:"2026-11-17", titulo:"Ordenação preservada e último tipo de feedback pré-selecionado", itens:[
    "Todas as tabelas ordenáveis lembram a coluna e a direção escolhidas: ao clicar em outro funcionário (ou redesenhar a tela) a ordem não é perdida.",
    "Download do Feedback (PDF): o tipo de documento e o período usados por último já vêm marcados na próxima geração."
  ]},
  { v:"2.18.3", data:"2026-11-17", titulo:"Código - Nome nos documentos de feedback", itens:[
    "PDFs de feedback (NC e Produção/Qualidade): Identificação com Código antes do Colaborador e do Avaliador; linhas de assinatura mostram Código - Nome."
  ]},
  { v:"2.18.2", data:"2026-11-17", titulo:"Padronização de atalhos de período e Código - Nome", itens:[
    "Atalhos de período iguais em todas as telas: Mês Atual, Mês Anterior, Últimos 3 Meses, Ano Atual, Ano Anterior e Tudo (Produção, Projeção, Operadores, Relações, Capacidade, Quadro, Chamada, Feedbacks, Auditoria, Comissão e Turnover).",
    "Projeção, Chamada e Feedbacks ganharam os atalhos de período.",
    "Relações: Apenas Reposição e Apenas REP.AVARIA passam a usar o Sim/Não padrão do site.",
    "Código - Nome também em Projeção por funcionário, Acompanhamento Individual, Operadores, Retornos, NC (colaborador, feedbacks, advertências e suspensões) e Atribuição Ruas.",
    "Documentação de filtros atualizada com as mudanças."
  ]},
  { v:"2.18.1", data:"2026-11-17", titulo:"Insights em cards e padrão Código - Nome", itens:[
    "Feedbacks > Insights reorganizado em blocos: destaques em cards coloridos e rankings em caixas com hover, sem links soltos; clicar na pessoa abre o histórico.",
    "Ranking de Repositores: coluna Código antes de Funcionário.",
    "Gestão > Auditoria: tabelas com Código antes do Repositor (Qualidade por Repositor, Qualidade por Rua/Repositor e detalhe).",
    "Listas Funcionário (Produção e Acompanhamento Individual) e Repositor (Auditoria) agora mostram Código - Nome.",
    "Tabela de Feedbacks e Advertências e os Insights identificam a pessoa como Código - Nome."
  ]},
  { v:"2.18.0", data:"2026-11-17", titulo:"Documentação de filtros ao lado das notas de atualização", itens:[
    "Administração > Atualizações e Documentação: dois botões verticais no topo (Notas de atualização e Documentação) alternam o conteúdo.",
    "Documentação: levantamento de todos os filtros de cada página (tipo, componente usado e detalhe), com busca, filtro por menu e botão Copiar como texto.",
    "Em cada página dá para marcar se ela precisa de filtros (A revisar / Sim / Não); a escolha fica salva no navegador.",
    "Achados da revisão: atalhos de período diferentes por tela, nome sem código nas listas de funcionário, Sim/Não e campos fora do padrão, telas sem filtro."
  ]},
  { v:"2.17.2", data:"2026-11-17", titulo:"Qualidade de retornos por repositor", itens:[
    "Na planilha, só as linhas com erro trazem o colaborador. Agora as auditorias conformes são atribuídas a quem respondia pela rua na data, e os erros ficam com o colaborador apontado.",
    "Corrige a qualidade/acuracidade de retornos zerada no feedback, no ranking e em Gestão > Auditoria (ex.: 47 auditados, 5 erros, 89,4%)."
  ]},
  { v:"2.17.1", data:"2026-11-16", titulo:"Correções no Feedback de Produção e Qualidade", itens:[
    "O.S. dia anterior = último dia em que o colaborador produziu antes da data base (sem produção no dia anterior, mostra o último dia produzido).",
    "O.S. última semana = soma de segunda a sexta da última semana fechada (a semana em andamento não entra); o card mostra o período.",
    "Média diária, Ritmo atual e Projeção usam a média de O.S. do mês atual (O.S. do mês ÷ dias produzidos); projeção = média × dias úteis do mês.",
    "Qualidade · Ruas é do mês atual; Qualidade · Retornos mostra o % de acerto sobre os retornos auditados (ex.: 47 auditados, 5 erros, 89,4%).",
    "Tabela \"Não conformidades por motivo\" ganhou as colunas Auditorias e % de erro sobre as auditorias, para entender o percentual."
  ]},
  { v:"2.17.0", data:"2026-11-16", titulo:"Regras e pesos da auditoria de ruas", itens:[
    "Qualidade da rua = 1 − (pontos ÷ endereços da rua). Pesos: picking errado 6, avaria 4, próximo do vencimento 3, sem saldo 2 e outra não conformidade 1; no mesmo lançamento os pesos somam.",
    "O mesmo endereço lançado mais de uma vez na auditoria da rua vale o maior peso (não soma). Endereços da rua = picking na 8022; se a auditoria tiver mais endereços, vale a quantidade auditada.",
    "Fechamento: cada rua usa a última auditoria do período e a qualidade média é a média dessas ruas. Ruas 14, 15, 21, 31 e 50 a 54 ficam fora da auditoria.",
    "Exemplo conferido: rua com 260 endereços, 2 picking errado e 1 avaria = 16 pontos = 93,8%."
  ] },
  { v:"2.16.0", data:"2026-11-16", titulo:"Atribuição Ruas e revisão das auditorias", itens:[
    "Nova aba Gestão > Atribuição Ruas: mapa 2D do CD (ruas 1 a 49) com o repositor de cada rua, % qualidade de retornos, de ruas e geral, e a produção média (O.S. 58 por dia). Clique seleciona várias ruas (Shift+clique seleciona faixa) e o botão direito atribui um repositor a todas de uma vez (substituir, adicionar ou liberar).",
    "Cada mudança grava data e hora no histórico (aba ATRIBUICAO_RUAS_HIST) e o sistema guarda uma foto diária do estado de todas as ruas (ATRIBUICAO_RUAS_DIA). O estado atual fica em ATRIBUICAO_RUAS e é copiado para a coluna Ruas da Quadro_Repositores da planilha de auditoria.",
    "Correção: 'Atualizar dados' da Auditoria agora relê também Auditoria_Retorno, Rotina_Retorno e Quadro_Repositores (antes só relia a Auditoria de Ruas e os retornos ficavam velhos).",
    "Correção: erros de retorno contam um a um (1 linha com erro = 1 NC), igual ao PDF da auditoria de retorno; antes eram agrupados por dia/rua (a Alice aparecia com 2 em vez de 5). Erro = Possui_NC ou divergência etiqueta × físico, em todas as telas.",
    "Correção: Auditoria > Retornos por repositor usa as linhas do próprio repositor (auditados, erros, acuracidade e qualidade com o peso por rua) e respeita os filtros de rua, repositor e quadro atual.",
    "Correção: a qualidade de ruas por repositor passa a incluir as auditorias impecáveis das ruas dele (quem respondia pela rua na data), e os filtros 'Repositor' e 'Somente quadro atual' não descartam mais essas auditorias.",
    "Correção: PDF de feedback agora lê as bases de auditoria antes de montar e mostra Qualidade Ruas e Retornos do período escolhido (com erros e acuracidade). O Ranking de Repositores usa a mesma conta da Auditoria.",
    "Quadro: o cargo lançado em Lançar Quadro também é gravado na aba QUADRO REP (coluna CARGO, criada se faltar) para aquele código e aparece como Repositor em Gestão > Quadro.",
    "Requer atualizar o código do Apps Script (nova versão da implantação) e liberar 'Gestão > Atribuição Ruas' na planilha de acessos para quem for usar (administradores dos Acessos já veem). Para a foto diária automática, rode instalarGatilhoRuas uma vez no editor."
  ] },
  { v:"2.15.0", data:"2026-11-13", titulo:"Certificados", itens:[
    "Lançamentos > Certificados: editor de certificado A4 com visualização ao vivo, download em PNG e PDF e lançamento no histórico (aba CERTIFICADOS), com opção de reabrir um certificado lançado.",
    "Ao escolher o colaborador do quadro, o grupo de modelos vem do cargo: Repositor (12 modelos), Recuperação (10) e Auxiliar/Gestão (10). Cada modelo preenche o texto, a palavra em destaque e o selo.",
    "Personalização: 5 layouts, 6 temas de cor, cores livres, fontes, tamanhos, logo (posição, tamanho, marca d'água ou outra imagem), ordem do rodapé, nome do assinante, local e data.",
    "Selo por período (funcionário do mês, semana, trimestre, semestre, ano, especial ou texto livre) com 5 estilos e 14 ícones; medalhas, louros e faixa nas laterais.",
    "Novo cargo padrão 'Recuperação' no Lançar Quadro. A tela Certificados aparece para quem administra os Acessos; para os demais, dê a permissão 'Certificados' em Lançamentos.",
    "Requer atualizar o código do Apps Script (nova versão da implantação)."
  ] },
  { v:"2.14.0", data:"2026-11-11", titulo:"Cargo no Lançar Quadro", itens:[
    "Lançar Quadro: novo campo Cargo (Líder, Auxiliar, Auditor, Repositor) no cadastro e na edição, com o botão '+ Novo cargo' para criar outros.",
    "O cargo do cadastro (aba TURNOVER, coluna CARGO) vale mais que o da chamada. 'Op. Reposição' conta como Repositor; Auditor e outros cargos ficam fora do ranking de repositores.",
    "Requer atualizar o código do Apps Script (nova versão da implantação). A coluna CARGO é criada sozinha na aba TURNOVER."
  ] },
  { v:"2.13.0", data:"2026-11-10", titulo:"Painel TV em janela própria, prévia e comparações justas", itens:[
    "O botão Painel TV agora abre o painel em uma nova janela (o computador continua livre). Com a janela aberta, o botão vira 'Encerrar painel'; a janela também tem o botão 'Encerrar painel'. Se houver 2ª tela, a janela vai para ela.",
    "Administração > Parâmetros Painel TV: botão 'Prévia' mostra como o painel vai ficar com as opções atuais, sem gravar.",
    "Ritmo: compara somente períodos iguais. Semana: seg a hoje contra seg ao mesmo dia da semana anterior. Mês: dia 1 até hoje contra dia 1 até o mesmo dia do mês anterior.",
    "Correção: colaborador que aparecia zerado no painel (por exclusão/filtro da Comissão) agora mostra a produção real (O.S. 58 + missões)."
  ] },
  { v:"2.12.0", data:"2026-11-10", titulo:"Parâmetros do Painel TV, fotos e sequência", itens:[
    "Administração > Parâmetros Painel TV (somente administrador): escolhe o que aparece (qualidade, fotos, colunas, observação, melhores de 3 meses), o critério do ranking, o efeito do fundo, as cores, a velocidade da rolagem e a aura de cada posição.",
    "'Destaques' agora é 'Funcionários do Mês': dá para mostrar o mês passado ('Outubro 2026') ou o mês atual ('Novembro 2026').",
    "Ritmo mostra se subiu ou caiu em relação à semana anterior (7 dias) e ao mês anterior.",
    "Lançar Quadro: foto do colaborador (cadastro e troca na edição). A foto aparece no pódio e no quadro do Painel TV, junto com a medalha.",
    "Sequência: quem fica meses seguidos entre os 3 destaques ganha selo 2x, 3x, 4x..., faixa 'x meses seguidos' e aura de energia na foto (mínimo de meses configurável). 1º lugar pode pulsar devagar.",
    "Requer atualizar o código do Apps Script (nova versão da implantação)."
  ] },
  { v:"2.11.0", data:"2026-11-10", titulo:"Painel de TV e horários nos alertas", itens:[
    "Painel de TV (botão Play 'Painel TV', ao lado de Atualizar dados): ranking de repositores em tela cheia, abre na 2ª tela quando houver (senão na tela atual).",
    "Pódio do mês anterior com medalhas de 1º, 2º e 3º com fita; melhores dos últimos 3 meses; observação de que o ranking considera pontuação e % de qualidade da rua.",
    "Tabela completa com média de 3 meses, último mês, mês atual até hoje, valor projetado (média por dia útil), ritmo e variação contra o mês anterior, com rolagem automática.",
    "Alertas: repetição 'Todos os dias' e 'Dias da semana' (segunda a domingo, escolha livre) e horário em todos os alertas (nos do sistema: 'a partir de').",
    "Lembretes com horário chegam ao celular na hora marcada (rodar ativarAgendador uma vez no Apps Script). Atualizar o Apps Script."
  ]},
  { v:"2.11.0", data:"2026-11-10", titulo:"Base 8460: só tipo 58 e conferência da última linha", itens:[
    "Ao ler o arquivo da 8460, o sistema avisa se a coluna TIPOOS tem algum tipo diferente de 58 e mostra quantas linhas há de cada tipo.",
    "Havendo outro tipo, a gravação normal fica bloqueada. O novo botão “Gravar só tipo 58” grava apenas as linhas de tipo 58, conferindo por dia com a base e pedindo confirmação.",
    "A última linha do arquivo (o total) é sempre verificada e mostrada na tela: se for o total, é retirada e nunca é gravada; se não parecer um total, o sistema avisa para conferir se o arquivo veio completo."
  ]},
  { v:"2.10.3", data:"2026-11-07", titulo:"Ajuste nos alertas personalizados", itens:[
    "Configurar alertas: o botão liga/desliga dos alertas criados por você não ultrapassa mais a caixa no celular (o botão de quem recebe encolhe para dar espaço)."
  ]},
  { v:"2.10.2", data:"2026-11-07", titulo:"Atualização sempre completa no celular", itens:[
    "O aplicativo agora confere cada arquivo com o servidor a cada abertura, ignorando o cache do navegador. Evita misturar arquivos novos com antigos (ex.: botão do menu à esquerda com o menu ainda abrindo à direita)."
  ]},
  { v:"2.10.1", data:"2026-11-07", titulo:"Ajustes dos alertas e do menu no celular", itens:[
    "Menu lateral do celular agora abre pela esquerda (botão no início do cabeçalho; deslizar para a esquerda fecha) e mostra a versão instalada, as notas de atualização e o botão Atualizar agora.",
    "Sino abre na hora: usa os dados já carregados e confere o servidor em segundo plano (antes esperava ~5 s e um segundo toque fechava o painel).",
    "No celular o painel de alertas não fecha sozinho; no computador continua com o timer de 4 s.",
    "A engrenagem abre as configurações sozinhas (o painel sai da frente) e, ao salvar ou fechar, volta para a tela de alertas.",
    "Configurações redesenhadas: janela mais larga, cartões com mais espaço, textos sem aperto e controles em linha própria no celular."
  ]},
  { v:"2.10.0", data:"2026-11-07", titulo:"Alertas no celular (push)", itens:[
    "Notificações push mesmo com o aplicativo fechado: Configurar alertas > Notificações no celular > Ativar neste aparelho (há botão de teste).",
    "A chamada do dia é enviada na hora ao celular de quem recebe esse alerta, com quem lançou, o horário e quem não está presente.",
    "No iPhone é preciso adicionar o aplicativo à tela inicial e abrir por lá.",
    "Envio feito por um servidor gratuito (Cloudflare Worker) — instruções em push/LEIA-ME.md. Atualizar o Apps Script."
  ]},
  { v:"2.9.0", data:"2026-11-07", titulo:"Novos alertas (etapa 2)", itens:[
    "Produto transferido: resumo dos produtos cujo endereço na 8022 é diferente do da 8022 Nova, com urgência; clique abre Capacidade CD.",
    "Chamada do dia: mostra quem lançou, a que horas e quem não está presente (falta, atestado, suspensão). O painel confere a cada 2 min e abre com aviso quando sai uma chamada nova.",
    "Férias vencendo: vencidas ou que vencem em até 1 mês e ainda sem agendamento.",
    "Documento sem anexo: advertência/suspensão lançada sem o anexo continua como 'não aplicada' até o documento ser anexado.",
    "Lembretes prontos para o administrador: enviar comissão (a partir do dia 1) e resumo de folgas (até o dia 20); dá para editar ou apagar em Configurar alertas.",
    "Notificação do navegador opcional (botão em Configurar alertas). Os alertas de feedback sem registro e NC recorrente continuam como antes.",
    "Atualizar o Apps Script (novo código da chamada e dos alertas)."
  ]},
  { v:"2.8.0", data:"2026-11-07", titulo:"Nova central de alertas", itens:[
    "Alertas abrem à direita, a partir do sino, com visual translúcido e ícones minimalistas (sem emojis).",
    "Barra de contagem regressiva de 4 s: o painel fecha sozinho, pausa com o mouse em cima e fica fixo se você clicar.",
    "Em cada aviso: descartar (volta se a situação mudar) ou não mostrar mais para aquela pessoa (veto); dá para restaurar em Configurar alertas.",
    "Engrenagem do painel e nova guia Administração > Alertas: ligar/desligar cada tipo, escolher quem recebe (somente o administrador dos alertas), abrir o painel ao entrar e criar alertas recorrentes (mensal, semanal ou data única) com “marcar como feito”."
  ]},
  { v:"2.7.3", data:"2026-11-07", titulo:"Mais velocidade ao editar feedback", itens:[
    "Editar feedback abre na hora: o formulário usa os dados que o painel já tem e a busca da linha na planilha roda em paralelo, só sendo exigida ao salvar.",
    "Pessoas e motivos são preparados em segundo plano depois da carga; a lista de feedbacks da pessoa fica 90 s em memória (a 2ª edição é imediata).",
    "Servidor: as permissões do usuário ficam 60 s em cache, sem reabrir a planilha de permissões em toda chamada (mudanças em Acessos valem na hora)."
  ]},
  { v:"2.7.2", data:"2026-11-07", titulo:"Versão discreta no menu", itens:[
    "Menu lateral: a versão aparece em texto simples abaixo de Administração e, quando há versão nova, o aviso “disponível ↻” atualiza com um clique."
  ]},
  { v:"2.7.1", data:"2026-11-07", titulo:"Versão no menu lateral", itens:[
    "Menu lateral, abaixo das guias: versão instalada, versão mais recente e botão Atualizar agora (o quadro fica laranja quando há versão nova)."
  ]},
  { v:"2.7.0", data:"2026-11-07", titulo:"Bases mais flexíveis, registro de carga e notas de atualização", itens:[
    "Administração > Bases: coluna Modo gravação com lista AGREGAR / SUBSTITUIR (muda o comportamento da base na hora), botão Excluir base (com dupla confirmação) e Gravar sem conferir (com alerta).",
    "Bases controladas por Lançamentos ou por link externo saíram da tela de carregamento (Turnover, Rep.Avaria, Quadro Rep, Feedback Rep, Auditoria Rep, Missões, Capacidade Realizada e Tipo).",
    "Ícones próprios para Lançar Suspensão, Controle de Coletores e Devolução de Mercadorias; nenhuma guia repete ícone.",
    "Registro de carga (login e atualização): mostra o que está sendo buscado, um item por vez, com a quantidade de linhas; abas sem data própria e a Auditoria deixaram de gerar alerta falso.",
    "Controle de Coletores: login e senha separados para o coletor e para o Winthor, formulário reorganizado em seções e exemplos conforme os dados cadastrados.",
    "Editar feedbacks antigos: a busca na planilha ficou tolerante (resumo, data invertida e registros sem matrícula).",
    "Nova guia Atualizações (Administração) com versão atual, verificação de versão nova e este histórico."
  ]},
  { v:"2.6.0", data:"2026-11-06", titulo:"Carga de bases por dia e fila de carregamentos", itens:[
    "Carga por dia nas bases que acumulam: compara só os dias em comum, mantém a maior quantidade de linhas, grava em bloco único e agrega os dias novos ao fim do histórico.",
    "Leituras não esperam mais pela trava de gravação (fim do erro “Tempo limite do bloqueio”).",
    "Indicador de linhas disponíveis por aba e do espaço total da planilha (limite de 10 milhões de células).",
    "Fila de carregamentos: coloque vários arquivos na fila (ex.: 8460 e 9712) e eles gravam um por vez enquanto você prepara o próximo.",
    "Conferência por dia ignora datas inválidas e lista as linhas de cada dia novo.",
    "Lançar Avaria 9712: opção para excluir lançamentos."
  ]},
  { v:"2.5.0", data:"2026-11-05", titulo:"Não conformidades, suspensão, coletores e folhas de feedback", itens:[
    "Não conformidades por colaborador (1 NC = colaborador + data + rua), ligadas a Auditoria, Feedbacks e alertas; regra de 4 NC = 1 feedback, 3 feedbacks = 1 advertência e 3 advertências = suspensão.",
    "Lançar Suspensão: alerta de advertências no mesmo motivo, cadeia completa NC → feedback → advertência → suspensão e suspensão pré-marcada na Chamada.",
    "Controle de Coletores: cadastro, termo de compromisso em PDF, termo assinado, cards de total e gráfico mês a mês por setor.",
    "Folhas de feedback A4 vertical para assinatura (por não conformidade e de produção/qualidade) com regras, presença, qualidade, avaliações e assinaturas.",
    "Avaria 9712: quem lançou, data, itens da transação, busca por produto, motivo 1886 (Recuperado Repositor) e correção de tipos.",
    "Devolução de Mercadorias: rota mais rápida (crescente ou decrescente), endereços da 8022 e etiquetas 50x50."
  ]},
  { v:"2.4.0", data:"2026-11-04", titulo:"Comissão completa", itens:[
    "Equipe de Apoio (auditorias de retorno e itens recuperados) e resumo mensal com teto e qualidade.",
    "Definição de Parâmetros salva e versionada na planilha, com pontuação mínima, fixas, manuais, faturamento e avaria diluída entre os repositores.",
    "Projeção completa da comissão (fixa, a pagar, auditor, recuperações), exportação e histórico mensal com linha de teto."
  ]},
  { v:"2.3.0", data:"2026-11-03", titulo:"Feedbacks editáveis e regras do Quadro", itens:[
    "Editar feedback já lançado e escanear o documento depois; scanner mais preciso e nítido.",
    "Gerar feedback em PDF direto do detalhe do funcionário.",
    "Alertas ignoram desistentes (falta 7+ dias) e encostados; Lançar Quadro com TIPO, transferência com setor e encostado com data INSS.",
    "Bases: conferência rápida do último mês (compara por dia e grava só o que falta)."
  ]},
  { v:"2.2.0", data:"2026-10-27", titulo:"Mobile, acessos, chamada e auditoria de retornos", itens:[
    "Datas no padrão brasileiro (corrige 12/08/26 lido como 08/12 e linhas perdidas).",
    "Carregamento minimalista com barra no topo e resumo; correção do travamento com sessão salva.",
    "Chamada com % de presença e absenteísmo mês a mês; Férias não marcam vencido quem já tem férias lançadas.",
    "Mobile: menu em acordeão, conteúdo dentro da largura da tela e rolagem corrigida.",
    "Administração > Acessos: histórico de logins, falhas, tempo ativo, abas mais usadas e redefinição de senha.",
    "Qualidade de Retornos por rua e repositor (Auditoria_Retorno, Rotina_Retorno, Quadro_Repositores), com cards e gráfico mensal.",
    "Lançar Advertência com lista e edição; Comissão abre no mês atual; Acompanhamento Individual usa só o quadro atual."
  ]},
  { v:"2.1.0", data:"2026-10-26", titulo:"Lançamentos e novo visual", itens:[
    "Lançamentos: Feedback (scanner/PDF), Rep.Avaria, Chamada em lote, Quadro/Turnover, Missões e Capacidade.",
    "Feedbacks e Advertências, alertas e férias agendadas; chamada por botões.",
    "Revisão de design: tema claro/escuro, ícones de linha, menu recolhível, avisos e animações (com chave para ligar/desligar).",
    "Exportação em PDF/PNG corrigida."
  ]},
  { v:"2.0.0", data:"2026-10-23", titulo:"Painel online no Google Sheets", itens:[
    "O painel lê as abas direto do Google Sheets, sem upload de Excel.",
    "Novo aplicativo: menu lateral, barra inferior no celular, login por matrícula, permissões por aba, PWA instalável.",
    "Administração: Bases, Acessos e Links de acesso, com servidor em Apps Script.",
    "Auditoria lê da planilha online; novos pesos da qualidade (Avariados×4, Prox.Venc×3, Picking×6, Sem Saldo×2)."
  ]},
  { v:"1.1.0", data:"2026-10-17", titulo:"Organograma, abastecimento e 3D", itens:[
    "Gestão > Organograma.",
    "Indicadores > Nível Abastecimento (picking) com tabela, gráfico por rua, itens sem AE e saldo baixo; capacidade pelo Cap Pick da 1707.",
    "NVL 3D: visualização do CD (flowracks, meios empilhados e drive-in).",
    "Auditoria passa a usar a nova planilha, com uma linha por produto."
  ]},
  { v:"1.0.0", data:"2026-08-17", titulo:"Primeira versão (carga por Excel)", itens:[
    "Dashboard em um único HTML alimentado por arquivo Excel: Produção, Projeção, Acompanhamento Individual, Produção de Operadores e Relações Rep.",
    "Cronograma, Turnover, Avaria XML, Capacidade CD e Auditoria com critérios ponderados.",
    "Exportação em PDF/PNG, ordenação de tabelas, paginação e urgência de endereços."
  ]}
];
