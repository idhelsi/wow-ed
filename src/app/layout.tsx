import './globals.css';
import type {Metadata} from 'next';
import {StoreProvider} from '@/lib/store';
import {Header, Footer} from '@/components/ui';
import {LocaleProvider} from '@/components/locale-provider';
import {SupportFloat} from '@/components/support-chat';
import {getSocialLinks} from '@/lib/services/store-config';
import {Cinzel, Manrope} from 'next/font/google';

const cinzel = Cinzel({subsets: ['latin'], weight: ['600', '700'], display: 'swap', variable: '--font-cinzel'});
const manrope = Manrope({subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap', variable: '--font-manrope'});

export const metadata: Metadata = {
  title: 'wow-ed | Gold, montarias e rush',
  description: 'Loja de serviços para jogo original de fantasia sombria.',
};

// Redes sociais do rodapé vêm do StoreConfig (admin); sem cadastro ou
// sem banco, getSocialLinks retorna vazio e nenhum ícone aparece.
export default async function RootLayout({children}: {children: React.ReactNode}) {
  const socialLinks = await getSocialLinks();
  return (
    <html lang="pt-BR">
      <body className={`${cinzel.variable} ${manrope.variable}`}>
        <StoreProvider>
          <LocaleProvider>
            <Header/>
            <main>{children}</main>
            <Footer socialLinks={socialLinks}/>
            <SupportFloat/>
          </LocaleProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
