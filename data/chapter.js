// Map coordinates are in pixels. A point is [x, y, action, caption, optional radius].
const chapterArt={};
for (const id of ['road','cabin','shop','farm','chapel','graves','bank','mill','title','field','tombs','forge','warden']) {
  const img=chapterArt[id]=new Image();
  img.src='assets/chapter/'+id+'.webp';
}
const chapterMaps={
  road:{
    name:'Estrada da serra', spawn:[330,369],
    floor:[[35,282],[222,255],[421,225],[564,193],[660,235],[779,244],[779,291],[605,307],[470,341],[373,377],[359,434],[292,434],[306,346],[90,317]],
    points:[[182,266,'radio','Rádio da caminhonete',85],[309,231,'herbBox','Caixa de madeira',60],[478,202,'shellBox','Caixa de caça',59],[606,200,'roadsup','Caixa de munição'],[751,267,'toClearing','Clareira']]
  },
  clearing:{
    name:'Clareira',spawn:[830,500],
    points:[[702,310,'toVillage','Trilha da vila',94],[1410,422,'toCabin','Casa do guarda',79],[846,855,'toRoad','Estrada',110],[1186,447,'stump','Toco de lenha',75]]
  },
  cabin:{
    name:'Casa do guarda',spawn:[404,377],
    floor:[[115,331],[294,324],[303,235],[619,235],[685,320],[711,365],[764,376],[750,414],[137,414]],
    points:[[291,287,'letter','Carta de Inês',85],[665,362,'chest','Baú de viagem'],[403,419,'leaveCabin','Sair']]
  },
  village:{
    name:'Vila do Cedro',spawn:[158,835],
    points:[[125,733,'trailHerb','Erva verde',50],[307,559,'trailAmmo','Munição de pistola',50],
      [665,441,'trailShell','Cartucho da 12',52],[1063,303,'trailCoin','Moedas antigas',47],
      [816,164,'trailRed','Erva vermelha',46],[194,896,'backTrail','Clareira'],[232,503,'bridgeNote','Porta da ponte'],[708,307,'weaver','Casa da tecelã'],[1006,294,'toShop','Botica'],[1334,262,'toChapel','Capela'],[1280,514,'painter','Casa azul'],[796,719,'baker','Casa do padeiro'],[1380,689,'barn','Celeiro'],[1592,461,'toFarm','Fazenda'],[991,440,'well','Poço',92],[795,60,'toGraves','Cemitério'],[1134,891,'south','Estrada sul']]
  },
  shop:{
    name:'Botica',spawn:[403,378],
    floor:[[144,251],[207,231],[626,231],[663,255],[665,374],[712,406],[148,413]],
    points:[[235,250,'trade','Caixa de trocas'],[537,253,'recipe','Livro de receitas'],[404,416,'leaveShop','Vila']]
  },
  farm:{
    name:'Fazenda dos Freixos',spawn:[103,378],
    floor:[[42,405],[54,342],[214,279],[269,248],[276,205],[353,169],[424,173],[485,210],[656,162],[755,132],[774,169],[559,255],[497,302],[501,345],[691,399],[683,433],[450,401],[291,361],[195,336],[114,422]],
    points:[[69,399,'leaveFarm','Vila'],[367,203,'rope','Galpão',80],[678,176,'farmsup','Carroça de carga'],[561,375,'farmNote','Caderno do lavrador']]
  },
  chapel:{
    name:'Capela dos três sinos',spawn:[396,387],
    floor:[[259,416],[309,263],[491,263],[539,415]],
    points:[[395,282,'bells','Altar dos sinos',74],[397,418,'leaveChapel','Vila',51]]
  },
  graves:{
    name:'Campo dos nomes',spawn:[399,388],
    floor:[[301,437],[235,366],[334,307],[379,242],[344,150],[472,148],[542,212],[517,278],[489,311],[563,380],[530,439]],
    points:[[398,419,'leaveGraves','Vila',48],[340,327,'angel','Anjo de pedra',61],[508,251,'graveNote','Sepultura 17'],[426,161,'toBank','Portão do moinho']]
  },
  bank:{
    name:'Queda-d’água',spawn:[95,392],
    floor:[[37,416],[141,348],[277,293],[339,282],[345,235],[381,194],[445,196],[425,274],[398,310],[294,333],[171,380],[101,435]],
    points:[[67,413,'leaveBank','Cemitério'],[299,309,'millbag','Bolsa de lona',48],[412,220,'toMill','Moinho',59]]
  },
  mill:{
    name:'Moinho do Cedro',spawn:[395,375],
    floor:[[232,400],[201,297],[239,223],[455,222],[504,270],[702,278],[641,327],[648,406],[249,416]],
    points:[[243,256,'lever','Freio da roda',68],[557,285,'ledger','Livro do moinho'],[394,409,'leaveMill','Sair']]
  }
};
const passages={
  toClearing:['clearing'],toRoad:['road',691,273],toCabin:['cabin'],leaveCabin:['clearing',1363,449],
  toVillage:['village'],backTrail:['clearing',746,366],toShop:['shop'],leaveShop:['village',1003,323],
  toFarm:['farm'],leaveFarm:['village',1558,465],toChapel:['chapel'],leaveChapel:['village',1300,291],
  toGraves:['graves'],leaveGraves:['village',809,129],toBank:['bank'],leaveBank:['graves',427,192],
  toMill:['mill'],leaveMill:['bank',393,245]
};
// Documents remain available in the journal even after collecting their rewards.
const writings={
  radio:['Última transmissão','“Aqui é Inês. O guarda deixou uma carta na casa da clareira. Se ouvir o sino pela quarta vez, já será tarde.” A transmissão termina com o ruído de água corrente.'],
  letter:['Uma carta junto ao fogo','“Escondi o badalo de bronze no poço. A corda está na fazenda, além do portão leste. Reponha o badalo na capela. A chave do cemitério cairá do altar.”\n\nNo verso, uma anotação sobre três sinos.'],
  bridgeNote:['O aviso da ponte','As tábuas rangem, mas a ponte ainda aguenta. Seguindo pela praça, a botica fica em frente ao poço. Deixe moedas no balcão e leve o que precisar.'],
  weaver:['Fita azul','Um pedaço de fita prende o bilhete à porta. “A voz do meio abre e encerra a canção. A mais grave responde primeiro. A mais aguda vem depois.”'],
  baker:['O último pão','“Meu filho foi levado ao moinho. O homem de bronze não sente os tiros como os outros. Quando ele erguer o martelo, acerte o braço.”'],
  painter:['Carvão na parede','Uma família pintou sete marcas de altura no batente. A oitava, ainda fresca, termina perto do chão. Atrás de uma telha solta há um pequeno embrulho.'],
  recipe:['Receita da boticária','A erva vermelha sozinha não cura. Com uma verde, recupera 60 PV. No inventário, selecione a vermelha e toque em Combinar.'],
  farmNote:['O livro da colheita','A última página não registra grãos. Há nomes, datas e um número repetido. Na margem, “17. Sob o anjo, o ferro que falta à roda”.'],
  graveNote:['Sepultura 17','Na pedra, o nome de Inês. A data é de trinta anos atrás. A mesma voz do rádio sussurra entre os galhos. “Ainda há tempo.”'],
  ledger:['Livro das águas','“Cada volta da roda puxa a corrente dos sinos. Para romper o ciclo, pare a roda no quarto toque. O Vigia guarda o freio.” A última linha está assinada por Inês.']
};
