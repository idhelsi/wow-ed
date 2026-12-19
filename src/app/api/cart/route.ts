import {NextResponse} from 'next/server';
import {prisma} from '@/lib/db';
import {currentUser} from '@/lib/security';
import {cartSchema} from '@/lib/validation';
import {cartPayload,mergeCartItems} from '@/lib/services/cart';
import {fail,invalid} from '@/lib/api';
export async function GET(){const u=await currentUser();
 if(!u)return fail('UNAUTHORIZED','Não autenticado',401);
 return NextResponse.json(await cartPayload(u.id))}
export async function PUT(req:Request){const u=await currentUser();
 if(!u)return fail('UNAUTHORIZED','Não autenticado',401);
 const p=cartSchema.safeParse(await req.json().catch(()=>null));
 if(!p.success)return invalid('Carrinho inválido');
 await mergeCartItems(u.id,p.data.items);
 return NextResponse.json(await cartPayload(u.id))}
export async function DELETE(){const u=await currentUser();
 if(!u)return fail('UNAUTHORIZED','Não autenticado',401);
 const cart=await prisma.cart.findUnique({where:{customerId:u.id}});
 if(cart)await prisma.cartItem.deleteMany({where:{cartId:cart.id}});
 return NextResponse.json({items:[]})}
