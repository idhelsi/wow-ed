'use client';
import Link from 'next/link';
import {useCartStore} from '@/lib/store';
import {AuthDialog} from './auth-dialog';
export function Header(){
 const count=useCartStore(s=>s.lines.reduce((n,l)=>n+l.qty,0));
 return <header className="header"><Link className="logo" href="/">WOW<span>-ED</span></Link>
  <nav><Link href="/#catalogo">Catálogo</Link><Link href="/pedidos">Pedidos</Link>
  <AuthDialog/><Link href="/admin">Admin</Link>
  <Link className="cartlink" href="/carrinho">Carrinho ({count})</Link></nav></header>;
}
