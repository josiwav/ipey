import { useRef, useState, type FormEvent, type CSSProperties } from 'react';
import { Check, ClipboardCheck, ShieldCheck } from 'lucide-react';
import type { Product } from '../catalog';
import { inquiryMessage, money, orderMessage, purchasable, validPlayerId, whatsappUrl } from '../commerce';
import { ServiceArtwork } from '../components/shared/ServiceArtwork';
import { OrderSummary } from '../components/shared/OrderSummary';
import { WhatsAppIcon } from '../WhatsAppIcon';

export function DetailPage({ product, mobile }: { product: Product; mobile: boolean }) {
  const [chosen, setChosen] = useState(() =>
    product.variants.find(variant => purchasable(product, variant))?.id ?? product.variants[0]?.id ?? ''
  );
  const [player, setPlayer] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const playerInput = useRef<HTMLInputElement>(null);
  const variant = product.variants.find(option => option.id === chosen);
  const buying = !!variant && purchasable(product, variant);
  const gaming = product.category === 'gaming';
  const inquiry = variant && !buying ? inquiryMessage(product, variant) : null;
  const inquiryLink = inquiry ? whatsappUrl(inquiry) : null;

  function review(event: FormEvent) {
    event.preventDefault();
    if (!variant || !buying) return;
    if (gaming && !validPlayerId(player)) {
      setError('Introduce un ID de jugador de 6 a 15 dígitos.');
      playerInput.current?.focus();
      playerInput.current?.scrollIntoView({ block: 'center' });
      return;
    }
    setMessage(orderMessage(product, variant, player));
    setError('');
    dialog.current?.showModal();
  }

  return (
    <section className="detail-page" style={{ '--color-selection': product.color } as CSSProperties}>
      <div className="detail-layout">
        <div>
          <div className={`detail-art artwork artwork-${product.id}`}>
            <ServiceArtwork id={product.id} name={product.name} priority />
          </div>
          <p className="privacy-reminder"><ShieldCheck size={20} aria-hidden="true" /> Nunca compartas contraseñas ni códigos de verificación.</p>
        </div>
        <div>
          <p className="eyebrow">{gaming ? 'RECARGAS GAMING' : 'CATÁLOGO DE STREAMING'}</p>
          <h1>{product.name}</h1>
          <p className="lead">{product.description}</p>
          <form onSubmit={review} noValidate>
            <fieldset>
              <legend>{gaming ? 'Elige tu paquete' : 'Compara y elige una modalidad'}</legend>
              <div className="variants">
                {product.variants.map(option => (
                  <label className={chosen === option.id ? 'variant selected' : 'variant'} key={option.id}>
                    <input type="radio" name="variant" value={option.id} checked={chosen === option.id}
                      onChange={() => { setChosen(option.id); setError(''); }} />
                    <div>
                      <strong>{option.name}</strong>
                      <span>{option.duration ? `${option.duration} ${option.duration === 1 ? 'mes' : 'meses'}` : 'Recarga por ID'}</span>
                      {option.features.length > 0 && (
                        <ul>{option.features.map(feature => <li key={feature}><Check size={13} aria-hidden="true" />{feature}</li>)}</ul>
                      )}
                      <small>{purchasable(product, option) ? 'Disponible' : 'Consulta disponibilidad'}</small>
                    </div>
                    <b>{money(option.price)}</b>
                  </label>
                ))}
              </div>
            </fieldset>
            {gaming && buying && (
              <label className="player-label">
                ID de jugador
                <input ref={playerInput} aria-label="ID de jugador" inputMode="numeric" autoComplete="off"
                  maxLength={15} value={player} onChange={event => { setPlayer(event.target.value); setError(''); }}
                  aria-invalid={!!error} aria-describedby={error ? 'player-help player-error' : 'player-help'} />
                <small id="player-help">Usa de 6 a 15 dígitos. Comprueba el ID dentro del juego.</small>
              </label>
            )}
            {mobile ? (
              <details className="conditions"><summary>Condiciones del servicio</summary><p>{product.conditions}</p></details>
            ) : (
              <div className="conditions"><h2>Condiciones del servicio</h2><p>{product.conditions}</p></div>
            )}
            {error && <p role="alert" id="player-error" className="error">{error}</p>}
            {buying ? (
              <button className="button full review-button" type="submit">
                Revisar solicitud <ClipboardCheck size={18} aria-hidden="true" />
              </button>
            ) : inquiryLink ? (
              <a className="button full review-button" href={inquiryLink} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={20} /> Consultar por WhatsApp
              </a>
            ) : null}
            <p className="checkout-note">WhatsApp abre un borrador que puedes revisar antes de enviar.</p>
          </form>
          {buying && <OrderSummary dialog={dialog} message={message} onCancel={() => setMessage('')} />}
        </div>
      </div>
    </section>
  );
}
