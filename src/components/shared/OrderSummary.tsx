import type {RefObject} from 'react';
import {X} from 'lucide-react';
import {whatsappUrl} from '../../commerce';
import {WhatsAppIcon} from '../../WhatsAppIcon';

export function OrderSummary({dialog,message,onCancel}:{dialog:RefObject<HTMLDialogElement|null>;message:string;onCancel:()=>void}){
 const link=message?whatsappUrl(message):null;
 return <dialog className="order-dialog" ref={dialog} aria-labelledby="order-heading" onCancel={onCancel}><div className="dialog-heading"><h2 id="order-heading">Revisa tu solicitud</h2><button className="icon-button" aria-label="Cerrar resumen" onClick={()=>dialog.current?.close()}><X/></button></div><pre>{message}</pre><p>Confirma que todos los datos son correctos antes de continuar.</p>{link?<a className="button full" href={link} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18}/>Continuar a WhatsApp</a>:<p className="notice">El enlace no está disponible en este momento.</p>}<small>WhatsApp abrirá un mensaje redactado. Tú decides cuándo enviarlo.</small></dialog>;
}
