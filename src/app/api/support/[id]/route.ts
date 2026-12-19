import {NextResponse} from 'next/server';
import {prisma,hasDatabase} from '@/lib/db';
import {supportReplySchema} from '@/lib/validation';
import {rateLimit,clientKey,tokenHash} from '@/lib/security';
import {fail,invalid,dbMissing,checkOrigin} from '@/lib/api';

// Conversa do visitante: lê (polling) e continua o chat com o token que o
// navegador guardou no localStorage (header x-support-token). Sem o token
// certo, a conversa não existe para quem pede (404, sem vazar existência).
async function thread(req:Request,id:string){
 const token=req.headers.get('x-support-token')||'';
 if(!token||!hasDatabase())return null;
 const row=await prisma.supportMessage.findUnique({where:{id},
  select:{id:true,name:true,contact:true,message:true,status:true,tokenHash:true,createdAt:true,
   replies:{orderBy:{createdAt:'asc'},select:{id:true,author:true,body:true,createdAt:true}}}});
 if(!row||!row.tokenHash||row.tokenHash!==tokenHash(token))return null;
 const safe={...row,tokenHash:undefined};
 return safe;
}

export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 if(!rateLimit(clientKey(req,'support-poll'),240,60000))
  return fail('RATE_LIMITED','Muitas consultas. Aguarde um pouco.',429);
 if(!hasDatabase())return dbMissing();
 const row=await thread(req,(await params).id);
 if(!row)return fail('NOT_FOUND','Conversa não encontrada',404);
 return NextResponse.json(row);
}

export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 const o=checkOrigin(req);if(o)return o;
 if(!rateLimit(clientKey(req,'support-reply'),30,10*60000))
  return fail('RATE_LIMITED','Muitas mensagens. Aguarde alguns minutos.',429);
 if(!hasDatabase())return dbMissing();
 const {id}=await params;
 const row=await thread(req,id);
 if(!row)return fail('NOT_FOUND','Conversa não encontrada',404);
 const parsed=supportReplySchema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return invalid('Escreva uma mensagem.');
 const reply=await prisma.supportReply.create({data:{threadId:id,author:'VISITOR',body:parsed.data.message},
  select:{id:true,author:true,body:true,createdAt:true}});
 await prisma.supportMessage.update({where:{id},data:{status:'OPEN'}});
 return NextResponse.json(reply,{status:201});
}
