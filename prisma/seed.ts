import { PrismaClient } from '@prisma/client';
import { DEFAULT_FAQS } from '../src/lib/faq-defaults';
const prisma = new PrismaClient();
const categories=[['gold','Gold'],['montarias','Montarias'],['pvp','Rush PvP'],['keystone','Keystone'],['sets','Sets']] as const;
const products=[
['100k-gold','100.000 Gold','gold',4990,null,99,'◆','Mais vendido','15–60 min','Entrega segura por correio ou troca direta no servidor escolhido.'],
['500k-gold','500.000 Gold','gold',21990,24990,40,'◆◆',null,'30–90 min','Pacote para montarias, consumíveis e progressão da temporada.'],
['montaria-dragao-umbral','Montaria Dragão Umbral','montarias',17990,null,8,'♞','Rara','1–3 dias','Desbloqueio assistido de montaria rara de fantasia sombria.'],
['montaria-lobo-cinzento','Montaria Lobo Cinzento','montarias',8990,null,15,'♟',null,'1–2 dias','Farm completo até a montaria cair na sua coleção.'],
['rush-rank-pvp-1800','Rush Rank PvP 1800','pvp',14990,null,20,'⚔','PvP','1–2 dias','Subida assistida com jogadores experientes, sem compartilhar senha.'],
['rush-rank-pvp-2100','Rush Rank PvP 2100','pvp',29990,null,10,'⚔⚔',null,'2–4 dias','Meta avançada de arena com acompanhamento e relatório de partidas.'],
['keystone-10','Keystone +10','keystone',3990,null,30,'⬢',null,'Hoje','Uma masmorra mítica cronometrada com grupo completo.'],
['keystone-15-pacote','Pacote Keystone +15 x4','keystone',17990,19990,12,'⬣','Pacote','1–2 dias','Quatro chaves altas para baú semanal e itens fortes.'],
['set-pvp-completo','Set PvP Completo','sets',24990,null,9,'♜',null,'3–5 dias','Farm de honra/conquista até fechar o conjunto PvP da temporada.'],
['set-pve-raid','Set PvE de Raid','sets',34990,null,6,'♝','Premium','1 semana','Progressão assistida para montar conjunto PvE competitivo.']] as const;
async function main(){
 for(const [i,[slug,name]] of categories.entries()) await prisma.category.upsert({where:{slug},update:{name,sortOrder:i},create:{slug,name,sortOrder:i}});
 for(const [index,[slug,name,cat,priceCents,oldPriceCents,stock,icon,badge,delivery,description]] of products.entries()){
  const category=await prisma.category.findUniqueOrThrow({where:{slug:cat}});
  await prisma.product.upsert({where:{slug},update:{name,description,categoryId:category.id,icon,delivery,featured:index<5},create:{slug,name,description,categoryId:category.id,priceCents,oldPriceCents,stock,icon,badge,delivery,status:'ACTIVE',featured:index<5}});
 }
 for(const faq of DEFAULT_FAQS) await prisma.faq.upsert({where:{slug:faq.slug},update:{},create:faq});
 // Desconto Pix começa desligado (0); update vazio: rodar o seed de novo
 // nunca sobrescreve o percentual que o admin configurou.
 await prisma.storeConfig.upsert({where:{id:'default'},update:{},create:{id:'default',pixDiscountPercent:0}});
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD_HASH) await prisma.adminUser.upsert({where:{email:process.env.ADMIN_EMAIL},update:{passwordHash:process.env.ADMIN_PASSWORD_HASH},create:{name:'Administrador wow-ed',email:process.env.ADMIN_EMAIL,passwordHash:process.env.ADMIN_PASSWORD_HASH}});
}
main().finally(()=>prisma.$disconnect());
