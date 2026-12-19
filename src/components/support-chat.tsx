'use client';
import {useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {supportSchema,supportReplySchema} from '@/lib/validation';

// Chat direto de dúvidas pré-compra, dentro do site (sem WhatsApp).
// Primeira mensagem pede nome/contato; a conversa fica guardada no
// localStorage (id + token) e as respostas do admin chegam por polling.
type Reply={id:string;author:string;body:string;createdAt:string};
type Thread={id:string;name:string;contact:string;message:string;status:string;createdAt:string;replies:Reply[]};
type Saved={id:string;token:string};
const KEY='wow-support-chat';

const subscribe=(cb:()=>void)=>{window.addEventListener('storage',cb);window.addEventListener('wow-support-chat',cb);
 return ()=>{window.removeEventListener('storage',cb);window.removeEventListener('wow-support-chat',cb)}};
const snapshot=()=>localStorage.getItem(KEY);
const serverSnapshot=()=>null;
function saveChat(s:Saved|null){
 if(s)localStorage.setItem(KEY,JSON.stringify(s));else localStorage.removeItem(KEY);
 window.dispatchEvent(new Event('wow-support-chat'));}

export function SupportChat({active=true}:{active?:boolean}){
 const raw=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
 const saved:Saved|null=raw?JSON.parse(raw):null;
 const [thread,setThread]=useState<Thread|null>(null);
 const [form,setForm]=useState({name:'',contact:'',message:'',website:''});
 const [draft,setDraft]=useState('');
 const [msg,setMsg]=useState('');const [sending,setSending]=useState(false);
 const listRef=useRef<HTMLDivElement>(null);
 const set=(k:keyof typeof form,v:string)=>setForm(f=>({...f,[k]:v}));

 const load=useCallback(async(s:Saved)=>{
  try{
   const r=await fetch(`/api/support/${s.id}`,{headers:{'x-support-token':s.token}});
   if(r.ok)setThread(await r.json());
   else if(r.status===404){saveChat(null);setThread(null)}
  }catch{}
 },[]);

 // Polling das respostas enquanto o chat está aberto/visível.
 useEffect(()=>{
  if(!saved||!active)return;
  const first=setTimeout(()=>load(saved),0);
  const t=setInterval(()=>load(saved),5000);
  return ()=>{clearTimeout(first);clearInterval(t)};
 },[saved,active,load]);

 useEffect(()=>{const el=listRef.current;if(el)el.scrollTop=el.scrollHeight},[thread?.replies.length,thread?.id]);

 async function start(e:React.FormEvent){e.preventDefault();
  const parsed=supportSchema.safeParse(form);
  if(!parsed.success){setMsg('Confira nome, contato e mensagem.');return}
  setSending(true);setMsg('');
  try{
   const r=await fetch('/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(parsed.data)});
   const d=await r.json().catch(()=>({}));
   if(r.ok&&d.id&&d.token){
    const s={id:d.id,token:d.token};
    saveChat(s);
    setThread({id:d.id,name:parsed.data.name,contact:parsed.data.contact,message:parsed.data.message,status:d.status,createdAt:new Date().toISOString(),replies:[]});
    setForm({name:'',contact:'',message:'',website:''});
   }else setMsg(d.message||'Erro ao enviar. Tente de novo em instantes.');
  }catch{setMsg('Erro de conexão. Tente de novo em instantes.')}
  finally{setSending(false)}}

 async function send(e:React.FormEvent){e.preventDefault();
  if(!saved)return;
  const parsed=supportReplySchema.safeParse({message:draft});
  if(!parsed.success)return;
  setSending(true);setMsg('');
  try{
   const r=await fetch(`/api/support/${saved.id}`,{method:'POST',
    headers:{'Content-Type':'application/json','x-support-token':saved.token},
    body:JSON.stringify(parsed.data)});
   const d=await r.json().catch(()=>({}));
   if(r.ok){setDraft('');setThread(t=>t?{...t,status:'OPEN',replies:[...t.replies,d]}:t)}
   else setMsg(d.message||'Erro ao enviar. Tente de novo.');
  }catch{setMsg('Erro de conexão. Tente de novo.')}
  finally{setSending(false)}}

 function reset(){saveChat(null);setThread(null);setMsg('')}

 if(!saved||!thread)
  return <form onSubmit={start} className="support-start">
   <p>Quer saber prazo de entrega, como funciona o rush ou se o item serve pro seu personagem? Pergunta aqui mesmo, sem criar conta — a resposta aparece nesta conversa.</p>
   {msg&&<p className="notice">{msg}</p>}
   <label>Seu nome *<input required maxLength={100} placeholder="Como podemos te chamar?" value={form.name} onChange={e=>set('name',e.target.value)}/></label>
   <label>Contato (e-mail ou telefone) *<input required maxLength={120} placeholder="Ex.: voce@email.com ou (95) 99999-9999" value={form.contact} onChange={e=>set('contact',e.target.value)}/></label>
   <label>Sua dúvida *<textarea required rows={3} maxLength={2000} placeholder="Ex.: Quanto tempo leva pra entregar 100.000 Gold no meu servidor?" value={form.message} onChange={e=>set('message',e.target.value)}/></label>
   <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{display:'none'}} value={form.website} onChange={e=>set('website',e.target.value)}/>
   <button className="btn" disabled={sending}>{sending?'Enviando...':'Começar conversa'}</button>
  </form>;

 const bubbles=[{id:'first',author:'VISITOR',body:thread.message,createdAt:thread.createdAt},...thread.replies];
 return <div className="support-thread">
  <div className="support-messages" ref={listRef} aria-live="polite">
   {bubbles.map(b=><div key={b.id} className={`support-bubble ${b.author==='ADMIN'?'admin':'visitor'}`}>
    <small>{b.author==='ADMIN'?'wow-ed':thread.name} · {new Date(b.createdAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small>
    <p>{b.body}</p>
   </div>)}
   {thread.replies.every(r=>r.author!=='ADMIN')&&<p className="support-waiting">⏳ Mensagem recebida! Respondemos aqui mesmo, é só deixar a conversa aberta ou voltar depois neste navegador.</p>}
  </div>
  {msg&&<p className="notice">{msg}</p>}
  <form onSubmit={send} className="support-send">
   <input required maxLength={2000} placeholder="Escreva sua mensagem..." value={draft} onChange={e=>setDraft(e.target.value)} aria-label="Sua mensagem"/>
   <button className="btn" disabled={sending}>{sending?'...':'Enviar'}</button>
  </form>
  <button type="button" className="chip support-reset" onClick={reset}>Nova conversa</button>
 </div>;
}
