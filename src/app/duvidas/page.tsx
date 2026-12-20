import {SupportFaq} from '@/components/support-faq';

// Dúvidas: perguntas frequentes cadastradas no admin. O chat com a loja
// é discreto, exige login e fica salvo na conta do cliente.
export default function Page(){
 return <section className="panel faq-panel">
  <h1>Perguntas frequentes</h1>
  <p className="faq-intro">
   Entrega, segurança, personagem, pagamento e prazos — as respostas
   mais pedidas pelos jogadores, sem precisar falar com ninguém.
  </p>
  <SupportFaq/>
 </section>;
}
