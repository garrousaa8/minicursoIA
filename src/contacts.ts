const email = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? '';
const instagram = (import.meta.env.VITE_CONTACT_INSTAGRAM?.trim() ?? '').replace(/^@/, '');
const whatsapp = (import.meta.env.VITE_CONTACT_WHATSAPP?.trim() ?? '').replace(/^\+/, '');

const emailLink = /^[a-z\d][a-z\d._+-]*@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(email) && email.length <= 254;
const instagramLink = /^(?=.{1,30}$)[a-z\d_][a-z\d_.]*$/i.test(instagram);
const whatsappLink = /^[1-9]\d{7,14}$/.test(whatsapp);

export const contacts = [
  { name: 'E-mail', value: emailLink ? email : 'contato@vitrine.example', href: emailLink ? `mailto:${email}` : undefined },
  { name: 'Instagram', value: instagramLink ? `@${instagram}` : '@vitrine.exemplo', href: instagramLink ? `https://www.instagram.com/${instagram}/` : undefined },
  { name: 'WhatsApp', value: whatsappLink ? `+${whatsapp}` : 'Número a definir', href: whatsappLink ? `https://wa.me/${whatsapp}` : undefined },
];
