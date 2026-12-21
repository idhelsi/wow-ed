import Link from 'next/link';
import type {Metadata} from 'next';

export const metadata: Metadata = {title: 'Privacidade | wow-ed'};

// Texto genérico e honesto: sem dados de empresa inventados.
export default function Page() {
  return <section className="panel legal-panel">
    <h1>Privacidade</h1>
    <p>
      Esta página explica, de forma simples, quais dados a wow-ed usa e para quê.
    </p>
    <h2>Dados que coletamos</h2>
    <p>
      Dados da conta (nome e e-mail), dados do pedido (personagem, servidor,
      facção e itens comprados), mensagens enviadas ao suporte e avaliações
      publicadas na loja. Nunca pedimos a senha da sua conta do jogo.
    </p>
    <h2>Como usamos</h2>
    <p>
      Usamos esses dados para criar sua conta, processar e entregar pedidos,
      responder ao suporte e manter a segurança da loja. Não vendemos seus
      dados pessoais.
    </p>
    <h2>Pagamento</h2>
    <p>
      O pagamento online está <strong>Em breve</strong>. Quando estiver ativo,
      os dados de pagamento serão tratados pelo provedor de pagamento exibido
      no checkout, e a loja não guarda número completo de cartão.
    </p>
    <h2>Cookies e preferências</h2>
    <p>
      Guardamos no seu navegador (localStorage e cookie) apenas preferências
      como idioma e região escolhidos no rodapé, além do necessário para
      manter sua sessão e seu carrinho.
    </p>
    <h2>Seus direitos</h2>
    <p>
      Você pode pedir acesso, correção ou exclusão dos seus dados pelo
      <Link href="/duvidas"> suporte da loja</Link>. Alguns dados de pedidos
      podem precisar ser mantidos pelo prazo exigido por lei.
    </p>
  </section>;
}
