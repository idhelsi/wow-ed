'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useStore} from '@/lib/store';
import {money} from '@/data/products';

type ApiOrder={code:string;status:string;totalCents:number;characterName:string;serverName:string;faction:string;items:{quantity:number;productName:string}[]};
type Conversation={id:string;status:string;faqQuestion:string|null;updatedAt:string;message:string};

export default function Page(){
 const {orders}=useStore();
 const [api,setApi]=useState<ApiOrder[]>([]);
 const [conversations,setConversations]=useState<Conversation[]>([]);
 useEffect(()=>{
  fetch('/api/orders').then(r=>r.ok?r.json():[]).then(setApi).catch(()=>{});
  fetch('/api/support').then(r=>r.ok?r.json():[]).then(setConversations).catch(()=>{});
 },[]);
 return <section className="panel">
  <h1>Meus pedidos</h1>
  {api.length>0&&<><h2>Pedidos da conta</h2>
   {api.map(o=><div className="line" key={o.code}>
    <span><b>{o.code}</b><br/>{o.characterName} · {o.serverName} · {o.faction}<br/>
    {o.items.map(i=>`${i.quantity}x ${i.productName}`).join(', ')}</span>
    <span>{money(o.totalCents/100)}<br/>{o.status}</span>
   </div>)}
  </>}
  {!api.length&&!orders.length&&<p>Nenhum pedido ainda. Faça login para ver pedidos da conta.</p>}
  {orders.map(o=><div className="line" key={o.id}>
   <span><b>{o.id}</b><br/>{o.character} · {o.server} · {o.faction}<br/>
   {o.items.map(i=>`${i.qty}x ${i.name}`).join(', ')}</span>
   <span>{money(o.total)}<br/>{o.status}</span>
  </div>)}
  <h2>Minhas conversas com a loja</h2>
  {conversations.length===0
   ?<p>Nenhuma conversa ainda. Veja as <Link href="/duvidas">perguntas frequentes</Link>.</p>
   :conversations.map(c=><div className="line" key={c.id}>
     <span><b>{c.faqQuestion||'Conversa com a loja'}</b><br/>
      <small>{c.status==='OPEN'?'Aguardando resposta':'Respondida'} · {new Date(c.updatedAt).toLocaleString('pt-BR')}</small></span>
     <Link className="chip" href={`/duvidas?conversa=${c.id}`}>Abrir conversa</Link>
    </div>)}
 </section>;
}
