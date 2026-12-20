// Perguntas frequentes iniciais da wow-ed. São semeadas no banco pela
// migration/seed e podem ser editadas, desativadas ou excluídas no admin;
// o seed nunca sobrescreve uma pergunta que Douglas já ajustou.
export type FaqDefault = {
  slug: string;
  question: string;
  answer: string;
  sortOrder: number;
  active: boolean;
};

export const DEFAULT_FAQS: FaqDefault[] = [
  {
    slug: 'prazo-entrega',
    question: 'Quanto tempo leva para entregar meu pedido?',
    answer:
      'O prazo estimado aparece em cada produto: gold costuma ser mais rápido, enquanto montarias, rush e sets podem levar de alguns dias até cerca de uma semana. O prazo começa a contar depois da confirmação do pedido e da combinação dos dados do personagem. Se algo atrasar, avisamos na conversa da sua conta.',
    sortOrder: 10,
    active: true,
  },
  {
    slug: 'nunca-pedimos-senha',
    question: 'Vocês precisam da minha senha?',
    answer:
      'Não. Nunca pedimos sua senha e você não deve compartilhar com ninguém, nem com quem se disser da loja. A entrega e os serviços são combinados sem acesso à sua conta; se algum serviço precisar da sua presença no jogo, combinamos o horário com você.',
    sortOrder: 20,
    active: true,
  },
  {
    slug: 'personagem-servidor-faccao',
    question: 'Quais dados do personagem preciso informar?',
    answer:
      'Personagem, servidor e facção, exatamente como estão no jogo. Confira a escrita antes de finalizar: é com esses dados que localizamos você para entregar gold, combinar o rush ou acompanhar o progresso. Se perceber algum erro, fale com a loja o quanto antes pela conversa da sua conta.',
    sortOrder: 30,
    active: true,
  },
  {
    slug: 'como-entrega-gold',
    question: 'Como o gold é entregue?',
    answer:
      'A entrega é combinada no servidor escolhido, por correio do jogo ou troca direta com o personagem informado, conforme o produto. Não é necessário compartilhar senha. Mantenha espaço na caixa de correio e confira se o nome do personagem está correto.',
    sortOrder: 40,
    active: true,
  },
  {
    slug: 'rush-montaria-set',
    question: 'Como funcionam rush, montaria e set?',
    answer:
      'São serviços de progressão assistida: combinamos personagem, servidor, facção e horários, e acompanhamos o objetivo do produto contratado. O prazo varia conforme a meta e a disponibilidade do grupo. Nenhum serviço exige sua senha.',
    sortOrder: 50,
    active: true,
  },
  {
    slug: 'formas-pagamento',
    question: 'Quais são as formas de pagamento?',
    answer:
      'As formas disponíveis aparecem no carrinho, na coluna Formas de Pagamento. Enquanto um método estiver marcado como “Em breve”, ele ainda não está liberado para pagamento online. Não pague por links ou chaves enviados fora dos canais oficiais da loja sem confirmar antes na conversa da sua conta.',
    sortOrder: 60,
    active: true,
  },
  {
    slug: 'atraso-ou-problema',
    question: 'E se atrasar ou acontecer algum problema com meu pedido?',
    answer:
      'Fale com a loja pela conversa salva na sua conta, informando o código do pedido quando tiver. Vamos verificar o andamento e combinar a solução do caso, que pode incluir novo prazo, ajuste da entrega ou análise de reembolso quando o serviço não puder ser concluído.',
    sortOrder: 70,
    active: true,
  },
  {
    slug: 'dados-errados',
    question: 'Informei personagem, servidor ou facção errados. E agora?',
    answer:
      'Avise o quanto antes pela conversa da sua conta, antes da entrega ou do início do serviço. Com os dados corretos, ajustamos o pedido. Depois que a entrega já foi feita para os dados informados, pode não ser possível desfazer.',
    sortOrder: 80,
    active: true,
  },
  {
    slug: 'falar-com-a-loja',
    question: 'Como falo com a loja se minha dúvida não estiver aqui?',
    answer:
      'Use o link discreto “Ainda ficou alguma dúvida?” nesta página. Para conversar, é preciso entrar ou criar uma conta: assim a conversa fica salva na sua conta e no admin da loja, e você pode voltar depois para ler a resposta sem preencher nome e contato de novo.',
    sortOrder: 90,
    active: true,
  },
];
