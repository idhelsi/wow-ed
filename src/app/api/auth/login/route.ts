import {NextResponse} from 'next/server';
import {prisma,hasDatabase} from '@/lib/db';
import {loginSchema} from '@/lib/validation';
import {verifyPassword,createSession,rateLimit,clientKey} from '@/lib/security';
import {mergeGuestCartOnLogin} from '@/lib/services/cart';
import {fail,invalid,dbMissing} from '@/lib/api';
export async function POST(req:Request){
 if(!rateLimit(clientKey(req,'login'),10))return fail('RATE_LIMITED','Muitas tentativas. Aguarde.',429);
 if(!hasDatabase())return dbMissing();
 const p=loginSchema.safeParse(await req.json().catch(()=>null));
 if(!p.success)return invalid('Dados inválidos');
 const user=await prisma.customer.findUnique({where:{email:p.data.email.toLowerCase()}});
 if(!user||!user.active||!(await verifyPassword(p.data.password,user.passwordHash)))
  return fail('INVALID_CREDENTIALS','E-mail ou senha incorretos',401);
 await createSession(user.id,user.role);
 await mergeGuestCartOnLogin(user.id);
 return NextResponse.json({id:user.id,name:user.name,email:user.email,role:user.role});
}
