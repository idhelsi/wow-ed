import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {prisma,hasDatabase} from '@/lib/db';
import {supportSchema} from '@/lib/validation';
import {rateLimit,clientKey,tokenHash} from '@/lib/security';
import {fail,invalid,dbMissing,checkOrigin} from '@/lib/api';

// Abre a conversa do chat de dúvidas pré-compra: sem login, validado, com
// rate limit por IP (5 conversas a cada 10 minutos) + honeypot no schema.
// Devolve um token aleatório que o navegador guarda no localStorage para
// continuar a conversa e ler as respostas; no banco fica só o hash.
export async function POST(req:Request){
 const o=checkOrigin(req);if(o)return o;
 if(!rateLimit(clientKey(req,'support'),5,10*60000))
  return fail('RATE_LIMITED','Muitas conversas novas. Aguarde alguns minutos e tente de novo.',429);
 if(!hasDatabase())return dbMissing();
 const parsed=supportSchema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)
  return invalid('Confira nome, contato e mensagem.');
 const {name,contact,message}=parsed.data;
 const token=crypto.randomBytes(32).toString('base64url');
 const row=await prisma.supportMessage.create({data:{name,contact,message,tokenHash:tokenHash(token)}});
 return NextResponse.json({ok:true,id:row.id,status:row.status,token},{status:201});
}
