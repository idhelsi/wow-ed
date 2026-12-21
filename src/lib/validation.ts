import {z} from 'zod';
import {PIX_DISCOUNT_MAX} from './pix-discount';
import {isValidHttpsUrl} from './social-links';
// Schemas compartilhados front/back (mesma validação no formulário e na rota).
export const identifySchema=z.object({email:z.string().trim().email().max(254)});
export const loginSchema=z.object({email:z.string().trim().email().max(254),password:z.string().min(10).max(128)});
export const registerSchema=loginSchema.extend({name:z.string().trim().min(2).max(100)});
export const authSchema=loginSchema.extend({name:z.string().trim().min(2).max(100).optional()});
export const addressSchema=z.object({
 label:z.string().trim().min(1).max(40).default('Principal'),
 recipient:z.string().trim().min(2).max(100),
 zip:z.string().trim().regex(/^\d{5}-?\d{3}$/,'CEP inválido'),
 street:z.string().trim().min(2).max(160),
 number:z.string().trim().min(1).max(20),
 complement:z.string().trim().max(80).optional(),
 district:z.string().trim().min(2).max(80),
 city:z.string().trim().min(2).max(80),
 state:z.string().trim().length(2).transform(s=>s.toUpperCase()),
 isDefault:z.boolean().optional()});
export type AddressInput=z.infer<typeof addressSchema>;
export const productSchema=z.object({name:z.string().trim().min(2).max(160),slug:z.string().trim().regex(/^[a-z0-9-]+$/).max(160),description:z.string().trim().min(3).max(2000),categorySlug:z.string().trim().regex(/^[a-z0-9-]+$/),categoryName:z.string().trim().min(2).max(80).optional(),price:z.number().positive().max(100000),oldPrice:z.number().positive().max(100000).nullable().optional(),stock:z.number().int().min(0).max(100000),imageUrl:z.string().max(700000).refine(v=>/^https?:\/\//.test(v)||/^data:image\/(jpeg|png|webp);base64,/.test(v),'Imagem inválida').nullable().optional(),icon:z.string().max(8).optional(),badge:z.string().max(40).nullable().optional(),delivery:z.string().max(80).optional(),status:z.enum(['ACTIVE','DRAFT','ARCHIVED']).default('ACTIVE'),featured:z.boolean().default(false)});
export const featuredPatchSchema=z.object({featured:z.boolean()});
// Configuração da loja no admin: desconto Pix inteiro de 0 a 50 (0 desliga)
// e/ou redes sociais do rodapé. Cada rede aceita vazio (sem ícone) ou URL
// https válida; qualquer outro valor é recusado antes de salvar.
const socialUrlSchema=z.string().trim().max(500).refine(v=>v===''||isValidHttpsUrl(v),'Informe uma URL https válida ou deixe vazio');
export const socialLinksSchema=z.object({
 instagram:socialUrlSchema.optional(),facebook:socialUrlSchema.optional(),
 x:socialUrlSchema.optional(),youtube:socialUrlSchema.optional(),
 tiktok:socialUrlSchema.optional(),discord:socialUrlSchema.optional(),
 twitch:socialUrlSchema.optional(),linkedin:socialUrlSchema.optional()});
export type SocialLinksInput=z.infer<typeof socialLinksSchema>;
export const storeConfigSchema=z.object({
 pixDiscountPercent:z.number().int().min(0).max(PIX_DISCOUNT_MAX).optional(),
 socialLinks:socialLinksSchema.optional()})
 .refine(v=>v.pixDiscountPercent!==undefined||v.socialLinks!==undefined,'Informe o desconto Pix ou as redes sociais');
export type StoreConfigInput=z.infer<typeof storeConfigSchema>;
// paymentMethod é a escolha Pix/cartão dentro do provedor. Inter é só Pix:
// cartão com Inter é recusado aqui, antes de qualquer pedido ser criado.
export const checkoutSchema=z.object({provider:z.enum(['mercado_pago','inter']),paymentMethod:z.enum(['pix','card']).default('pix'),name:z.string().trim().min(2).max(100),email:z.string().trim().email(),character:z.string().trim().min(2).max(80),server:z.string().trim().min(2).max(80),faction:z.string().trim().min(2).max(80),notes:z.string().max(1000).optional(),
 address:addressSchema.optional(),saveAddress:z.boolean().optional(),
 items:z.array(z.object({productId:z.string().min(1),slug:z.string().optional(),qty:z.number().int().min(1).max(99)})).min(1).max(50)})
 .superRefine((v,ctx)=>{if(v.provider==='inter'&&v.paymentMethod!=='pix')
  ctx.addIssue({code:'custom',path:['paymentMethod'],message:'Inter aceita apenas Pix'});});
export type CheckoutInput=z.infer<typeof checkoutSchema>;
export const cartSchema=z.object({items:z.array(z.object({productId:z.string().min(1),slug:z.string().optional(),qty:z.number().int().min(0).max(99)})).max(50)});
export const catalogQuerySchema=z.object({cat:z.enum(['todos','gold','montarias','pvp','keystone','sets']).catch('todos'),q:z.string().trim().max(80).catch('')});
// Suporte novo: primeiro as perguntas frequentes cadastradas no admin;
// só depois, com login, o cliente abre conversa salva na conta. Não há
// cadastro de nome/contato. `website` é honeypot anti-spam.
export const faqSchema=z.object({question:z.string().trim().min(5).max(240),answer:z.string().trim().min(5).max(4000),sortOrder:z.number().int().min(-10000).max(10000).default(0),active:z.boolean().default(true)});
export type FaqInput=z.infer<typeof faqSchema>;
export const faqPatchSchema=z.object({question:z.string().trim().min(5).max(240).optional(),answer:z.string().trim().min(5).max(4000).optional(),sortOrder:z.number().int().min(-10000).max(10000).optional(),active:z.boolean().optional()}).refine(v=>Object.keys(v).length>0,'Informe ao menos um campo');
export const supportSchema=z.object({message:z.string().trim().min(2).max(2000),faqId:z.string().trim().min(1).max(80).optional(),website:z.string().max(0).optional()});
export type SupportInput=z.infer<typeof supportSchema>;
// Mensagem seguinte na conversa (cliente logado ou admin).
export const supportReplySchema=z.object({message:z.string().trim().min(1).max(2000),website:z.string().max(0).optional()});
export const supportStatusPatchSchema=z.object({status:z.enum(['OPEN','ANSWERED'])});
export const profileSchema=z.object({name:z.string().trim().min(2).max(100),phone:z.string().trim().max(30).nullable().optional(),avatarUrl:z.string().max(700000).refine(v=>/^https:\/\//.test(v)||/^data:image\/(jpeg|png|webp);base64,/.test(v),'Imagem inválida').nullable().optional()});

// Avaliação 5 estrelas: nome opcional (logado usa o nome da conta),
// comentário opcional, honeypot anti-spam `website`.
export const reviewSchema=z.object({slug:z.string().trim().regex(/^[a-z0-9-]+$/).max(160),name:z.string().trim().max(100).optional(),rating:z.number().int().min(1).max(5),comment:z.string().trim().max(1000).optional(),website:z.string().max(0).optional()});
export type ReviewInput=z.infer<typeof reviewSchema>;
export const reviewPatchSchema=z.object({approved:z.boolean()});
