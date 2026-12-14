import { business } from '../catalog';
import { whatsappUrl } from '../commerce';
import { hrefFor } from '../routing';
import { Faq } from '../components/shared/Faq';
import { WhatsAppIcon } from '../WhatsAppIcon';

const policyNames = {
  payment: 'Métodos de pago',
  delivery: 'Entrega',
  cancellation: 'Cancelaciones y reembolsos',
  guarantees: 'Garantías',
} as const;
const policyKeys = Object.keys(policyNames) as Array<keyof typeof policyNames>;

export function InformationPage({ route }: { route: string }) {
  const contact = whatsappUrl();
  const title = route === '/condiciones' ? 'Condiciones' : route === '/privacidad' ? 'Privacidad'
    : route === '/contacto' ? 'Contacto' : route === '/preguntas' ? 'Ayuda' : 'Página no encontrada';

  return (
    <section className="information-page">
      <p className="eyebrow">ATENCIÓN AL CLIENTE</p>
      <h1>{title}</h1>
      {route === '/preguntas' ? <Faq /> : route === '/condiciones' ? (
        <>
          <p className="lead">{business.terms}</p>
          {policyKeys.map(key => {
            const policy = business.purchasePolicies[key];
            return policy && <section className="conditions" key={key}><h2>{policyNames[key]}</h2><p>{policy}</p></section>;
          })}
          <a className="button secondary" href={hrefFor('/contacto')}>Consultar condiciones</a>
        </>
      ) : route === '/privacidad' ? (
        <>
          <p className="lead">{business.privacy}</p>
          <a className="button secondary" href={hrefFor('/contacto')}>Contactar con Ipey</a>
        </>
      ) : route === '/contacto' ? (
        <>
          <p className="lead">{business.contact}</p>
          {contact && (
            <a className="button" href={contact} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={20} /> Abrir WhatsApp
            </a>
          )}
          <p className="lead"><a className="inline-link" href={hrefFor('/preguntas')}>Ver preguntas frecuentes</a></p>
        </>
      ) : (
        <>
          <p className="lead">La página que buscas no está disponible.</p>
          <a className="button" href={hrefFor('/')}>Volver al inicio</a>
        </>
      )}
    </section>
  );
}
