import { t } from './lib/core';
import type { Language } from './types';
import { useSiteEffects } from './features/useSiteEffects';
import { Dialogs } from './components/Dialogs';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { IconLibrary } from './components/IconLibrary';
import { About, Contact, TechStack } from './components/InfoSections';
import { Latest } from './components/Latest';
import { Research } from './components/Research';
import { Route } from './components/Route';
import { Work } from './components/Work';

export default function App({ language }: { language: Language }) {
  useSiteEffects(language);
  return (
    <>
      <IconLibrary />
      <a href="#main" className="skip-link">{t('skip', language)}</a>
      <Header language={language} />
      <main id="main">
        <Hero language={language} />
        <Research language={language} />
        <div className="sheet">
          <Latest language={language} />
          <Work language={language} />
          <Route language={language} />
          <About language={language} />
          <TechStack language={language} />
          <Contact language={language} />
          <Footer language={language} />
        </div>
      </main>
      <Dialogs language={language} />
    </>
  );
}
