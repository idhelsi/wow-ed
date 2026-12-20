'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useStore} from '@/lib/store';
import {categoryLabels,money} from '@/data/products';
import {checkoutSchema} from '@/lib/validation';
import {normalizePixDiscountPercent,pixDiscountCents,type PaymentMethod} from '@/lib/pix-discount';

type Availability={mercado_pago:boolean;inter:boolean;onlinePaymentAvailable:boolean;pixDiscountPercent?:number};
type Provider='mercado_pago'|'inter';

// Meu Carrinho em duas colunas (adaptação da referência aprovada):
// itens/resumo à esquerda, formas de pagamento reais à direita.
// Sem pagamento liberado, nenhum dado pessoal é pedido.
export default function Page(){
 const s=useStore();
 const [msg,setMsg]=useState('');
 const [pix,setPix]=useState('');
 const [sending,setSending]=useState(false);
 const [availability,setAvailability]=useState<Availability|null>(null);
 const [provider,setProvider]=useState<Provider>('mercado_pago');
 const [paymentMethod,setPaymentMethod]=useState<PaymentMethod>('pix');

 useEffect(()=>{
  let alive=true;
  fetch('/api/checkout/availability',{cache:'no-store'})
   .then(r=>r.ok?r.json():null)
   .then((d:Availability|null)=>{
    if(!alive)return;
    const next=d||{mercado_pago:false,inter:false,onlinePaymentAvailable:false,pixDiscountPercent:0};
    setAvailability(next);
    if(!next.mercado_pago&&next.inter){setProvider('inter');setPaymentMethod('pix')}
   })
   .catch(()=>{if(alive)setAvailability({mercado_pago:false,inter:false,onlinePaymentAvailable:false,pixDiscountPercent:0})});
  return()=>{alive=false};
 },[]);

 // Inter é só Pix: força o método. No Mercado Pago o cliente escolhe
 // Pix (com desconto, se houver) ou cartão (preço cheio).
 const pixDiscountPercent=normalizePixDiscountPercent(availability?.pixDiscountPercent);
 const effectiveMethod:PaymentMethod=provider==='inter'?'pix':paymentMethod;
 const subtotalCents=s.items.reduce((sum,i)=>sum+Math.round(i.product.price*100)*i.qty,0);
 const discountCents=pixDiscountCents(subtotalCents,pixDiscountPercent,effectiveMethod);
 const totalCents=subtotalCents-discountCents;
 function chooseProvider(next:Provider){setProvider(next);if(next==='inter')setPaymentMethod('pix')}
 function chooseMethod(next:PaymentMethod){setProvider('mercado_pago');setPaymentMethod(next)}
 // Sem nenhum pagamento liberado ("Em breve") a escolha Pix/cartão continua
 // clicável só para ver o resumo; se só o Inter estiver liberado, trava no Pix.
 const methodLocked=provider==='inter'||Boolean(availability&&!availability.mercado_pago&&availability.inter);

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(sending||!availability?.[provider])return;
  setSending(true);
  try{
   const f=new FormData(e.currentTarget);
   const addr={label:'Principal',recipient:String(f.get('recipient')||''),zip:String(f.get('zip')||''),street:String(f.get('street')||''),number:String(f.get('number')||''),complement:String(f.get('complement')||'')||undefined,district:String(f.get('district')||''),city:String(f.get('city')||''),state:String(f.get('state')||'')};
   const raw={provider,paymentMethod:effectiveMethod,name:String(f.get('name')),email:String(f.get('email')),character:String(f.get('character')),server:String(f.get('server')),faction:String(f.get('faction')),notes:String(f.get('notes')||''),address:addr.zip?addr:undefined,saveAddress:f.get('saveAddress')==='on',items:s.items.map(i=>({productId:i.product.id,slug:i.product.slug,qty:i.qty}))};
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

 const itemsCard=<section className="checkout-card" aria-label="Itens do carrinho">
  <div className="checkout-card-head"><h2>Produto</h2>
   {s.items.length>0&&<button type="button" className="checkout-clear" onClick={()=>s.clear()}>Limpar Carrinho</button>}
  </div>
  {!s.items.length&&<p>Seu carrinho está vazio. <Link href="/#catalogo">Ver o catálogo</Link></p>}
  {s.items.map(i=><article className="checkout-item" key={i.product.id}>
   <Link className="checkout-item-thumb" href={`/produto/${i.product.slug}`} aria-label={`Ver ${i.product.name}`}>
    {i.product.imageUrl?<img src={i.product.imageUrl} alt=""/>:<span aria-hidden="true">{i.product.icon||'◆'}</span>}
   </Link>
   <div className="checkout-item-info">
    <Link href={`/produto/${i.product.slug}`}>{i.product.name}</Link>
    <span className="checkout-item-meta">{categoryLabels[i.product.category]} · {i.product.delivery}</span>
    <label className="cart-qty">Quantidade
     <input type="number" min="1" max={i.product.stock||99} value={i.qty}
      onChange={e=>s.setQty(i.product.id,Number(e.target.value))}/>
    </label>
   </div>
   <div className="checkout-item-side">
    {i.product.oldPrice&&i.product.oldPrice>i.product.price&&<s>{money(i.product.oldPrice*i.qty)}</s>}
    <strong>{money(i.product.price*i.qty)}</strong>
    <button type="button" className="cart-remove" onClick={()=>s.remove(i.product.id)}>Remover</button>
   </div>
  </article>)}
  <div className="checkout-summary" aria-label="Resumo de valores">
   <div className="line"><span>Subtotal</span><span>{money(subtotalCents/100)}</span></div>
   {effectiveMethod==='pix'&&discountCents>0&&<div className="line pix-discount-line"><span>Desconto Pix (-{pixDiscountPercent}%)</span><span>-{money(discountCents/100)}</span></div>}
   <div className="line checkout-summary-total"><span>Total</span><span>{money(totalCents/100)}</span></div>
  </div>
 </section>;

 const paymentCard=(action:React.ReactNode)=><section className="checkout-card" aria-label="Formas de pagamento">
  <h2>Formas de Pagamento</h2>
  <div className="payment-methods" role="radiogroup" aria-label="Forma de pagamento">
   <div className={`payment-method payment-method-stack${provider==='mercado_pago'?' selected':''}${availability&&!availability.mercado_pago&&availability.inter?' disabled':''}`}>
    <label className="payment-method-head">
     <input type="radio" name="provider" value="mercado_pago" checked={provider==='mercado_pago'}
      disabled={!availability?.mercado_pago} onChange={()=>chooseProvider('mercado_pago')}/>
     <span className="payment-method-body">
      <span className="payment-method-title">Mercado Pago — Pix ou cartão
       <span className={`payment-badge${availability?.mercado_pago?' available':''}`}>{availability?.mercado_pago?'Disponível':'Em breve'}</span></span>
      <p>Pague com Pix ou cartão pelo Mercado Pago quando o pagamento online estiver liberado.</p>
     </span>
    </label>
    <div className="payment-method-options" role="radiogroup" aria-label="Pix ou cartão no Mercado Pago">
     <label className={`payment-method-option${effectiveMethod==='pix'?' selected':''}${methodLocked?' disabled':''}`}>
      <input type="radio" name="paymentMethod" value="pix" checked={effectiveMethod==='pix'}
       disabled={methodLocked} onChange={()=>chooseMethod('pix')}/>
      <span>Pix{pixDiscountPercent>0&&<span className="pix-discount-badge">-{pixDiscountPercent}%</span>}</span>
     </label>
     <label className={`payment-method-option${effectiveMethod==='card'?' selected':''}${methodLocked?' disabled':''}`}>
      <input type="radio" name="paymentMethod" value="card" checked={effectiveMethod==='card'}
       disabled={methodLocked} onChange={()=>chooseMethod('card')}/>
      <span>Cartão</span>
     </label>
    </div>
   </div>
   <label className={`payment-method${provider==='inter'?' selected':''}${availability&&!availability.inter?' disabled':''}`}>
    <input type="radio" name="provider" value="inter" checked={provider==='inter'}
     disabled={!availability?.inter} onChange={()=>chooseProvider('inter')}/>
    <span className="payment-method-body">
     <span className="payment-method-title">Inter — Pix PJ
      <span className={`payment-badge${availability?.inter?' available':''}`}>{availability?.inter?'Disponível':'Em breve'}</span></span>
     <p>Pix pela conta PJ do Inter quando essa integração estiver liberada.{pixDiscountPercent>0?` No Pix, desconto de ${pixDiscountPercent}% já entra no total.`:''}</p>
    </span>
   </label>
  </div>
  {action}
 </section>;

 const shell=(content:React.ReactNode)=><section className="checkout-shell">
  <div className="checkout-top"><h1>Meu Carrinho</h1>
   <Link className="checkout-continue" href="/#catalogo">Continuar Comprando</Link></div>
  {content}
  {msg&&<p className="notice" role="status">{msg}<br/>{pix}</p>}
 </section>;

 if(!availability){
  return shell(<div className="checkout-grid"><div>{itemsCard}</div>
   <div className="checkout-payment-col">{paymentCard(<p className="checkout-note">Verificando as formas de pagamento…</p>)}</div></div>);
 }
 if(!availability.onlinePaymentAvailable){
  return shell(<div className="checkout-grid"><div>{itemsCard}
   <section className="checkout-card"><h2>Entrega digital</h2>
    <p className="checkout-note">A entrega é combinada no jogo, no servidor escolhido, sem compartilhar sua senha.</p></section></div>
   <div className="checkout-payment-col">{paymentCard(<>
    <p className="checkout-note">O pagamento online ainda não está liberado. Veja as perguntas frequentes e, se ainda precisar, fale com a loja pela conversa salva na sua conta — nenhum dado de pagamento é pedido aqui.</p>
    <Link className="btn checkout-main-action" href="/duvidas">Ver perguntas frequentes</Link>
   </>)}</div></div>);
 }

 return shell(<form onSubmit={submit}><div className="checkout-grid">
  <div>{itemsCard}
   <section className="checkout-card checkout-form-fields"><h2>Dados para a entrega no jogo</h2>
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
   </section>
  </div>
  <div className="checkout-payment-col">{paymentCard(
   <button className="btn checkout-main-action" disabled={!s.items.length||sending||!availability[provider]}>
    {sending?'Enviando...':`Finalizar pedido · ${money(totalCents/100)}`}
   </button>)}
  </div>
 </div></form>);
}
