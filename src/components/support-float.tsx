'use client';
import {useState} from 'react';
import {SupportChat} from '@/components/support-chat';

// Botão flutuante que abre o chat direto de dúvidas pré-compra dentro do
// site (sem WhatsApp). A conversa continua no localStorage do visitante.
export function SupportFloat(){
 const [open,setOpen]=useState(false);
 return <>
  {open&&<div className="support-panel" role="dialog" aria-label="Chat de dúvidas">
   <div className="support-panel-head"><b>💬 Dúvidas antes de comprar</b>
    <button type="button" className="chip" onClick={()=>setOpen(false)} aria-label="Fechar chat">✕</button></div>
   <SupportChat active={open}/>
  </div>}
  <button type="button" className="support-float" onClick={()=>setOpen(o=>!o)}
   aria-label={open?'Fechar chat de dúvidas':'Tirar dúvida antes de comprar'} aria-expanded={open}>
   💬 Dúvidas</button>
 </>;
}
