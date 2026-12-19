export type Category='gold'|'montarias'|'pvp'|'keystone'|'sets';
export type Product={id:string;slug:string;name:string;category:Category;categoryName?:string;description:string;price:number;oldPrice?:number;badge?:string;delivery:string;icon:string;stock:number;imageUrl?:string;status?:string;featured?:boolean;ratingAverage?:number;ratingCount?:number};
export const categoryLabels:Record<Category,string>={gold:'Gold',montarias:'Montarias',pvp:'Rush PvP',keystone:'Keystone',sets:'Sets'};
export const products:Product[]=[
{id:'g1',slug:'100k-gold',name:'100.000 Gold',category:'gold',description:'Entrega segura por correio ou troca direta no servidor escolhido.',price:49.9,badge:'Mais vendido',delivery:'15–60 min',icon:'◆',stock:99,featured:true},
{id:'g2',slug:'500k-gold',name:'500.000 Gold',category:'gold',description:'Pacote para montarias, consumíveis e progressão da temporada.',price:219.9,oldPrice:249.9,delivery:'30–90 min',icon:'◆◆',stock:40,featured:true},
{id:'m1',slug:'montaria-dragao-umbral',name:'Montaria Dragão Umbral',category:'montarias',description:'Desbloqueio assistido de montaria rara de fantasia sombria.',price:179.9,badge:'Rara',delivery:'1–3 dias',icon:'♞',stock:8,featured:true},
{id:'m2',slug:'montaria-lobo-cinzento',name:'Montaria Lobo Cinzento',category:'montarias',description:'Farm completo até a montaria cair na sua coleção.',price:89.9,delivery:'1–2 dias',icon:'♟',stock:15,featured:true},
{id:'p1',slug:'rush-rank-pvp-1800',name:'Rush Rank PvP 1800',category:'pvp',description:'Subida assistida com jogadores experientes, sem compartilhar senha.',price:149.9,badge:'PvP',delivery:'1–2 dias',icon:'⚔',stock:20,featured:true},
{id:'p2',slug:'rush-rank-pvp-2100',name:'Rush Rank PvP 2100',category:'pvp',description:'Meta avançada de arena com acompanhamento e relatório de partidas.',price:299.9,delivery:'2–4 dias',icon:'⚔⚔',stock:10},
{id:'k1',slug:'keystone-10',name:'Keystone +10',category:'keystone',description:'Uma masmorra mítica cronometrada com grupo completo.',price:39.9,delivery:'Hoje',icon:'⬢',stock:30},
{id:'k2',slug:'keystone-15-pacote',name:'Pacote Keystone +15 x4',category:'keystone',description:'Quatro chaves altas para baú semanal e itens fortes.',price:179.9,oldPrice:199.9,badge:'Pacote',delivery:'1–2 dias',icon:'⬣',stock:12},
{id:'s1',slug:'set-pvp-completo',name:'Set PvP Completo',category:'sets',description:'Farm de honra/conquista até fechar o conjunto PvP da temporada.',price:249.9,delivery:'3–5 dias',icon:'♜',stock:9},
{id:'s2',slug:'set-pve-raid',name:'Set PvE de Raid',category:'sets',description:'Progressão assistida para montar conjunto PvE competitivo.',price:349.9,badge:'Premium',delivery:'1 semana',icon:'♝',stock:6},
];
export const money=(v:number)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
