-- Perguntas frequentes no admin + conversa de suporte vinculada à conta.
-- Conversas antigas de visitante (name/contact/tokenHash) são preservadas
-- e continuam visíveis no admin; o caminho público novo exige login.
ALTER TYPE "SupportAuthor" ADD VALUE IF NOT EXISTS 'CUSTOMER';

CREATE TABLE "Faq" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Faq_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Faq_slug_key" ON "Faq"("slug");
CREATE INDEX "Faq_active_sortOrder_idx" ON "Faq"("active", "sortOrder");

ALTER TABLE "SupportMessage" ALTER COLUMN "name" DROP NOT NULL;
ALTER TABLE "SupportMessage" ALTER COLUMN "contact" DROP NOT NULL;
ALTER TABLE "SupportMessage" ADD COLUMN "customerId" TEXT;
ALTER TABLE "SupportMessage" ADD COLUMN "faqId" TEXT;
ALTER TABLE "SupportMessage" ADD COLUMN "faqQuestion" TEXT;

CREATE INDEX "SupportMessage_customerId_updatedAt_idx" ON "SupportMessage"("customerId", "updatedAt");
CREATE INDEX "SupportMessage_faqId_idx" ON "SupportMessage"("faqId");

ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "Customer"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_faqId_fkey"
    FOREIGN KEY ("faqId") REFERENCES "Faq"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

-- Perguntas iniciais editáveis no admin. ON CONFLICT DO NOTHING: rodar a
-- migration/seed de novo nunca sobrescreve ajustes feitos no admin.
INSERT INTO "Faq" ("id", "slug", "question", "answer", "sortOrder", "active", "createdAt", "updatedAt") VALUES
    ('faq_prazo_entrega', 'prazo-entrega', 'Quanto tempo leva para entregar meu pedido?', 'O prazo estimado aparece em cada produto: gold costuma ser mais rápido, enquanto montarias, rush e sets podem levar de alguns dias até cerca de uma semana. O prazo começa a contar depois da confirmação do pedido e da combinação dos dados do personagem. Se algo atrasar, avisamos na conversa da sua conta.', 10, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_nunca_pedimos_senha', 'nunca-pedimos-senha', 'Vocês precisam da minha senha?', 'Não. Nunca pedimos sua senha e você não deve compartilhar com ninguém, nem com quem se disser da loja. A entrega e os serviços são combinados sem acesso à sua conta; se algum serviço precisar da sua presença no jogo, combinamos o horário com você.', 20, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_personagem_servidor_faccao', 'personagem-servidor-faccao', 'Quais dados do personagem preciso informar?', 'Personagem, servidor e facção, exatamente como estão no jogo. Confira a escrita antes de finalizar: é com esses dados que localizamos você para entregar gold, combinar o rush ou acompanhar o progresso. Se perceber algum erro, fale com a loja o quanto antes pela conversa da sua conta.', 30, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_como_entrega_gold', 'como-entrega-gold', 'Como o gold é entregue?', 'A entrega é combinada no servidor escolhido, por correio do jogo ou troca direta com o personagem informado, conforme o produto. Não é necessário compartilhar senha. Mantenha espaço na caixa de correio e confira se o nome do personagem está correto.', 40, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_rush_montaria_set', 'rush-montaria-set', 'Como funcionam rush, montaria e set?', 'São serviços de progressão assistida: combinamos personagem, servidor, facção e horários, e acompanhamos o objetivo do produto contratado. O prazo varia conforme a meta e a disponibilidade do grupo. Nenhum serviço exige sua senha.', 50, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_formas_pagamento', 'formas-pagamento', 'Quais são as formas de pagamento?', 'As formas disponíveis aparecem no carrinho, na coluna Formas de Pagamento. Enquanto um método estiver marcado como “Em breve”, ele ainda não está liberado para pagamento online. Não pague por links ou chaves enviados fora dos canais oficiais da loja sem confirmar antes na conversa da sua conta.', 60, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_atraso_ou_problema', 'atraso-ou-problema', 'E se atrasar ou acontecer algum problema com meu pedido?', 'Fale com a loja pela conversa salva na sua conta, informando o código do pedido quando tiver. Vamos verificar o andamento e combinar a solução do caso, que pode incluir novo prazo, ajuste da entrega ou análise de reembolso quando o serviço não puder ser concluído.', 70, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_dados_errados', 'dados-errados', 'Informei personagem, servidor ou facção errados. E agora?', 'Avise o quanto antes pela conversa da sua conta, antes da entrega ou do início do serviço. Com os dados corretos, ajustamos o pedido. Depois que a entrega já foi feita para os dados informados, pode não ser possível desfazer.', 80, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('faq_falar_com_a_loja', 'falar-com-a-loja', 'Como falo com a loja se minha dúvida não estiver aqui?', 'Use o link discreto “Ainda ficou alguma dúvida?” nesta página. Para conversar, é preciso entrar ou criar uma conta: assim a conversa fica salva na sua conta e no admin da loja, e você pode voltar depois para ler a resposta sem preencher nome e contato de novo.', 90, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
