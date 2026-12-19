import {NextResponse} from 'next/server';
import {prisma,hasDatabase} from '@/lib/db';
import {isAdmin,unauthorized} from '@/lib/auth';

// Conversas do chat de dúvidas no admin: abertas primeiro, atividade
// recente no topo, com as respostas de cada conversa.
export async function GET(req:Request){
 if(!isAdmin(req))return unauthorized();
 if(!hasDatabase())return NextResponse.json([]);
 return NextResponse.json(await prisma.supportMessage.findMany({
  orderBy:[{status:'asc'},{updatedAt:'desc'}],take:100,
  select:{id:true,name:true,contact:true,message:true,status:true,createdAt:true,updatedAt:true,
   replies:{orderBy:{createdAt:'asc'},select:{id:true,author:true,body:true,createdAt:true}}}}));
}
