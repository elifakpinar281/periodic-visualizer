import { legal } from '../data/legal';
import { Icon } from './Icon';
import { PaperDialog } from './PaperDialog';

export function LegalDialog() {
  const mail = <a href={`mailto:${legal.email}`}>{legal.email}</a>;
  const cloudflare = (
    <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">
      cloudflare.com/privacypolicy
    </a>
  );
  const authority = (
    <a href="https://www.dsb.gv.at/" target="_blank" rel="noreferrer">
      dsb.gv.at
    </a>
  );
  return (
    <PaperDialog titleId="legal-title">
      <article className="paper plain legal" lang="de">
        <h2 id="legal-title">Impressum</h2>
        <p>Offenlegung gemäß § 25 Mediengesetz</p>
        <p>
          Medieninhaberin: {legal.name}
          <br />
          Wohnort: {legal.town}, Österreich
          <br />
          E-Mail: {mail}
        </p>
        <p>Grundlegende Richtung: Periodic Visualizer ist ein privates, kostenloses Bildungsprojekt über die chemischen Elemente.</p>
        <h3>Datenschutz</h3>
        <p>Verantwortlich ist {legal.name}. Du erreichst mich unter der oben genannten E-Mail-Adresse.</p>
        <p>
          Diese Website verwendet keine Cookies, keine Analyse und keine Werbung. Beim Aufruf verarbeitet der Hosting-Anbieter Cloudflare, Inc. (USA) technisch notwendige Daten wie IP-Adresse, Zeitpunkt und Browsertyp, um die Website sicher auszuliefern. Rechtsgrundlage ist das berechtigte Interesse an einem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO). Daten können dabei auch in den USA verarbeitet werden. Angaben zur Speicherdauer stehen in der Datenschutzerklärung von Cloudflare unter {cloudflare}.
        </p>
        <p>Wenn du mir schreibst, verwende ich deine Angaben nur für die Antwort. Ich lösche sie, wenn sie nicht mehr gebraucht werden.</p>
        <p>
          Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch. Du kannst dich bei der Österreichischen Datenschutzbehörde unter {authority} beschweren.
        </p>
        {/* On phones the papers lie below each other, so the first one needs a button too. */}
        <button className="close only-phone" aria-label="Schließen">
          <Icon name="close" />
        </button>
      </article>
      <article className="paper plain legal" lang="en">
        <h2>Legal notice</h2>
        <p>Disclosure under § 25 of the Austrian Media Act</p>
        <p>
          Media owner: {legal.name}
          <br />
          Place of residence: {legal.town}, Austria
          <br />
          Email: {mail}
        </p>
        <p>Periodic Visualizer is a private, free educational project about the chemical elements.</p>
        <h3>Privacy</h3>
        <p>{legal.name} is responsible for this website and can be reached at the email address above.</p>
        <p>
          This website uses no cookies, no analytics and no advertising. When you open it, the host Cloudflare, Inc. (USA) processes technically necessary data such as your IP address, the time and your browser type in order to deliver the site safely. The legal basis is the legitimate interest in running it securely (Art. 6(1)(f) GDPR). Data may also be processed in the USA. Information about storage periods can be found in the privacy policy of Cloudflare at {cloudflare}.
        </p>
        <p>If you write to me, I use your details only to reply and delete them when they are no longer needed.</p>
        <p>
          You have the right to access, correct, delete, restrict and transfer your data. You also have the right to object to its use. You can complain to the Austrian Data Protection Authority at {authority}.
        </p>
        <button className="close" aria-label="Close">
          <Icon name="close" />
        </button>
      </article>
    </PaperDialog>
  );
}
