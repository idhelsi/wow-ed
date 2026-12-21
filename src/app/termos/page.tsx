import Link from 'next/link';
import type {Metadata} from 'next';

export const metadata: Metadata = {title: 'Termos de Uso | wow-ed'};

// Texto genérico e honesto: sem dados de empresa inventados e sem
// prometer pagamento que ainda não está ligado.
export default function Page() {
  return <section className="panel legal-panel">
    <h1>Termos de Uso</h1>
    <p>
      A wow-ed é uma loja de serviços para jogo (gold, montarias, rush e sets),
      entregues dentro do próprio jogo, no personagem, servidor e facção
      informados no pedido.
    </p>
    <h2>Conta e segurança</h2>
    <p>
      Você é responsável pelos dados da sua conta na loja. Nunca pedimos a
      senha da sua conta do jogo e você não deve compartilhá-la com ninguém,
      nem com a nossa equipe. Se alguém pedir sua senha em nome da wow-ed,
      desconfie e fale com a gente pelo <Link href="/duvidas">suporte</Link>.
    </p>
    <h2>Preços e pagamento</h2>
    <p>
      Os preços são exibidos em reais (BRL). O pagamento online está
      <strong> Em breve</strong>: enquanto ele não estiver ativo, a finalização
      da compra pode ficar indisponível, e nenhum valor é cobrado pela loja
      fora dos canais oficiais exibidos no checkout.
    </p>
    <h2>Entrega</h2>
    <p>
      Os prazos exibidos em cada produto são estimativas e podem variar
      conforme a disponibilidade do serviço e as informações do pedido.
      Confira personagem, servidor e facção antes de confirmar: dados
      incorretos podem atrasar ou impedir a entrega.
    </p>
    <h2>Uso do serviço</h2>
    <p>
      Ao comprar, você declara que pode contratar o serviço e que as
      informações fornecidas são verdadeiras. A wow-ed pode cancelar pedidos
      com dados inconsistentes ou suspeita de fraude, com devolução de
      eventual valor pago conforme a página de <Link href="/reembolso">Reembolso</Link>.
    </p>
    <h2>Alterações</h2>
    <p>
      Estes termos podem ser atualizados para refletir mudanças na loja.
      A versão válida é a publicada nesta página.
    </p>
  </section>;
}
