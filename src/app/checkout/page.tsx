'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useStore} from '@/lib/store';
import {money} from '@/data/products';
import {checkoutSchema} from '@/lib/validation';

type Availability={mercado_pago:boolean;inter:boolean;onlinePaymentAvailable:boolean};
type Provider='mercado_pago'|'inter';

export default function Page(){
 const s=useStore();
 const [msg,setMsg]=useState('');
 const [pix,setPix]=useState('');
 const [sending,setSending]=useState(false);
 const [availability,setAvailability]=useState<Availability|null>(null);
 const [provider,setProvider]=useState<Provider>('mercado_pago');

 // Disponibilidade pública (só booleanos): se o pagamento online não está
 // liberado, a tela avisa antes de pedir qualquer dado pessoal.
 useEffect(()=>{
  let alive=true;
  fetch('/api/checkout/availability',{cache:'no-store'})
   .then(r=>r.ok?r.json():null)
   .then((d:Availability|null)=>{
    if(!alive)return;
    const next=d||{mercado_pago:false,inter:false,onlinePaymentAvailable:false};
    setAvailability(next);
    if(!next.mercado_pago&&next.inter)setProvider('inter');
   })
   .catch(()=>{if(alive)setAvailability({mercado_pago:false,inter:false,onlinePaymentAvailable:false})});
  return()=>{alive=false};
 },[]);

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(sending||!availability?.[provider])return;
  setSending(true);
  try{
   const f=new FormData(e.currentTarget);
   const addr={label:'Principal',recipient:String(f.get('recipient')||''),zip:String(f.get('zip')||''),street:String(f.get('street')||''),number:String(f.get('number')||''),complement:String(f.get('complement')||'')||undefined,district:String(f.get('district')||''),city:String(f.get('city')||''),state:String(f.get('state')||'')};
   const raw={provider,name:String(f.get('name')),email:String(f.get('email')),character:String(f.get('character')),server:String(f.get('server')),faction:String(f.get('faction')),notes:String(f.get('notes')||''),address:addr.zip?addr:undefined,saveAddress:f.get('saveAddress')==='on',items:s.items.map(i=>({productId:i.product.id,slug:i.product.slug,qty:i.qty}))};
   const v=checkoutSchema.safeParse(raw);
   if(!v.success){setMsg('Confira os campos obrigatórios e tente novamente.');return}
   const payload=v.data;
   const res=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await res.json().catch(()=>({}));
   if(!res.ok){setMsg(data.message||'Não foi possível iniciar o pagamento agora. Tente de novo em instantes.');return}
   const order={id:data.orderId,createdAt:new Date().toISOString(),total:data.total,status:data.status,character:payload.character,server:payload.server,faction:payload.faction,items:s.items.map(i=>({name:i.product.name,qty:i.qty,price:i.product.price})),payment:data.provider};
   s.saveOrder(order);
   setPix(data.pixCopyPaste||'');
   setMsg(data.message+' Pedido '+data.orderId);
   s.clear();
   if(data.checkoutUrl)window.location.href=data.checkoutUrl;
  }catch{
   setMsg('Erro de conexão. Confira em Meus pedidos antes de tentar de novo.');
  }finally{setSending(false)}
 }

 if(!availability){
  return <section className="panel"><h1>Checkout</h1><p>Verificando as formas de pagamento…</p></section>;
 }
 if(!availability.onlinePaymentAvailable){
  return <section className="panel">
   <h1>Checkout</h1>
   <p>Total {money(s.total)}</p>
   <p className="notice">O pagamento online ainda não está liberado. Fale com a gente no chat de dúvidas para finalizar sua compra — nenhum dado de pagamento é pedido aqui.</p>
   <p><Link className="btn" href="/duvidas">Falar no chat de dúvidas</Link></p>
  </section>;
 }

 return <section className="panel"><h1>Checkout</h1><p>Total {money(s.total)} · Mercado Pago Pix/cartão ou Inter Pix PJ.</p>
 <form onSubmit={submit}>
  <label>Pagamento<select name="provider" value={provider} onChange={e=>setProvider(e.target.value as Provider)}>
   <option value="mercado_pago" disabled={!availability.mercado_pago}>Mercado Pago — Pix ou cartão</option>
   <option value="inter" disabled={!availability.inter}>Inter Pix PJ</option>
  </select></label>
  <label>Nome<input name="name" required/></label>
  <label>E-mail<input name="email" type="email" required/></label>
  <label>Personagem<input name="character" required/></label>
  <label>Servidor<input name="server" required/></label>
  <label>Facção<select name="faction"><option>Aliança Sombria</option><option>Horda Arcana</option><option>Neutro</option></select></label>
  <label>Observações<textarea name="notes"/></label>
  <fieldset><legend>Endereço (opcional, entrega digital)</legend>
   <label>Destinatário<input name="recipient"/></label><label>CEP<input name="zip" placeholder="69300-000"/></label>
   <label>Rua<input name="street"/></label><label>Número<input name="number"/></label>
   <label>Complemento<input name="complement"/></label><label>Bairro<input name="district"/></label>
   <label>Cidade<input name="city"/></label><label>UF<input name="state" maxLength={2}/></label>
   <label><input type="checkbox" name="saveAddress" style={{width:'auto'}}/> Salvar endereço na minha conta</label>
  </fieldset>
  <button className="btn" disabled={!s.items.length||sending||!availability[provider]}>{sending?'Enviando...':'Finalizar pedido'}</button>
 </form>{msg&&<p className="notice">{msg}<br/>{pix}</p>}</section>;
}
