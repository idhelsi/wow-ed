import './globals.css'; import type {Metadata} from 'next'; import {StoreProvider} from '@/lib/store'; import {Header,Footer} from '@/components/ui'; import {SupportFloat} from '@/components/support-float';
export const metadata:Metadata={title:'wow-ed | Gold, montarias e rush',description:'Loja de serviços para jogo original de fantasia sombria.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body><StoreProvider><Header/><main>{children}</main><Footer/><SupportFloat/></StoreProvider></body></html>}
