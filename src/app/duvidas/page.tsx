'use client';
import {SupportChat} from '@/components/support-chat';

// Página de dúvidas: mesmo chat direto do botão flutuante, em tela cheia.
// A resposta do admin aparece na própria conversa (polling), sem WhatsApp.
export default function Page(){
 return <section className="panel"><h1>Dúvidas antes de comprar</h1>
 <SupportChat/>
 </section>;
}
