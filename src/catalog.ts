export type Variant = { id:string; name:string; duration?:number; diamonds?:number; price:number|null; previousPrice?:number; available:boolean; features:string[] };
export type Product = { id:string; name:string; category:'streaming'|'gaming'; description:string; color:string; symbol:string; featured:boolean; active:boolean; offer:boolean; conditions:string; variants:Variant[] };
export const business = {
  name: 'Ipey',
  whatsapp: '50555028220',
  currency: 'USD',
  locale: 'es-NI',
  contact: 'Consulta precios, disponibilidad o el estado de una solicitud por WhatsApp.',
  terms: 'Antes de confirmar una solicitud, consulta por WhatsApp el importe, la disponibilidad y las condiciones aplicables a la modalidad elegida.',
  privacy: 'Ipey no guarda solicitudes ni IDs de jugador en un servidor. Al abrir WhatsApp, el resumen se comparte con ese servicio. Puedes editar el texto antes de enviarlo. Para consultas de privacidad, usa el contacto comercial de Ipey.',
  purchasePolicies: {
    payment: null as string | null,
    delivery: null as string | null,
    cancellation: null as string | null,
    guarantees: null as string | null,
  },
};
const conditions = 'Consulta la disponibilidad y las condiciones de la modalidad por WhatsApp.';
const stream=(id:string,name:string,description:string,color:string,symbol:string):Product=>({id,name,description,color,symbol,category:'streaming',featured:true,active:true,offer:false,conditions,variants:[{id:'mensual',name:'Modalidad mensual',duration:1,price:null,available:false,features:[]},{id:'trimestral',name:'Modalidad trimestral',duration:3,price:null,available:false,features:[]}]});
export const catalog:Product[]=[stream('netflix','Netflix','Encuentra tu próxima historia. Explora las modalidades del catálogo.','#da2335','N'),stream('disney','Disney+','Un universo de historias para descubrir a tu manera.','#1c64df','D+'),stream('max','HBO Max','Historias que se quedan contigo. Consulta las opciones.','#6444ce','max'),stream('crunchyroll','Crunchyroll','Tu próxima aventura empieza con un nuevo episodio.','#ed781b','◉'),stream('spotify','Spotify','Ponle una nueva banda sonora a tus días.','#1bba68','≋'),{id:'free-fire',name:'Free Fire',description:'Prepara tu próxima partida. Explora los paquetes de diamantes.',category:'gaming',color:'#dc8c27',symbol:'FF',featured:true,active:true,offer:false,conditions:'Consulta la región y la compatibilidad antes de solicitar una recarga. Verifica tu ID de jugador y nunca compartas tu contraseña.',variants:[100,310,520,1060,2180].map(diamonds=>({id:String(diamonds),name:`${diamonds} diamantes`,diamonds,price:null,available:false,features:[]}))}];
