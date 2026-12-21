import type {NextConfig} from 'next';
import {initOpenNextCloudflareForDev} from '@opennextjs/cloudflare';
const csp=["default-src 'self'","script-src 'self' 'unsafe-inline'","style-src 'self' 'unsafe-inline'","img-src 'self' data: blob: https:","font-src 'self' data:","connect-src 'self'","object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'"].join('; ');
// Standalone só no Docker/Oracle (Dockerfile define NEXT_OUTPUT_STANDALONE=1).
// Sem essa variável, Vercel e Cloudflare (OpenNext) buildam como antes.
const config:NextConfig={output:process.env.NEXT_OUTPUT_STANDALONE==='1'?'standalone':undefined,async headers(){return[{source:'/:path*',headers:[
{key:'Content-Security-Policy',value:csp},
{key:'Cross-Origin-Opener-Policy',value:'same-origin'},
{key:'Cross-Origin-Resource-Policy',value:'same-origin'},
{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},{key:'Strict-Transport-Security',value:'max-age=31536000; includeSubDomains'}]}]}};
export default config;
// Só em `next dev`: expõe bindings/vars do wrangler.jsonc localmente.
// Não afeta build/deploy da Vercel nem o comportamento da loja.
initOpenNextCloudflareForDev();
