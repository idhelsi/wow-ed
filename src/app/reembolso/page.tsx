import Link from 'next/link';
import type {Metadata} from 'next';

export const metadata: Metadata = {title: 'Reembolso | wow-ed'};

// Texto genérico e honesto: sem dados de empresa inventados e sem
// prometer pagamento que ainda não está ligado.
export default function Page() {
  return <section className="panel legal-panel">
    <h1>Reembolso</h1>
    <p>
      O pagamento online está <strong>Em breve</strong>. Quando as compras
      estiverem ativas, esta página vale para os pedidos pagos na wow-ed.
    </p>
    <h2>Quando você pode pedir</h2>
    <p>
      Você pode pedir reembolso, por exemplo, se o serviço ainda não tiver
      começado, se o pedido não puder ser entregue ou se houver cobrança
      duplicada. Serviços já entregues por completo são analisados caso a
      caso, respeitando os seus direitos como consumidor.
    </p>
    <h2>Como pedir</h2>
    <p>
      Fale com a loja pelo <Link href="/duvidas">suporte</Link> informando o
      código do pedido e o motivo. Nunca informe a senha da sua conta do jogo.
    </p>
    <h2>Como devolvemos</h2>
    <p>
      Aprovado o reembolso, a devolução é feita pelo mesmo meio de pagamento
      usado na compra, dentro do prazo do provedor de pagamento. Avisamos
      você pelo suporte quando a devolução for solicitada.
    </p>
  </section>;
}
