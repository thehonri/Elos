// Ícones de traço próprios (sem emoji como ícone principal).
type P = { size?: number; className?: string };
const S = ({ size = 26, className, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {children}
  </svg>
);
export const IconUs = (p: P) => (<S {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></S>);
export const IconAsk = (p: P) => (<S {...p}><path d="M4 5h16v11H9l-5 4z" /><path d="M9 10h6" /></S>);
export const IconCal = (p: P) => (<S {...p}><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></S>);
export const IconBook = (p: P) => (<S {...p}><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z" /><path d="M9 9h6M9 13h4" /></S>);
export const IconGear = (p: P) => (<S {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></S>);
export const IconVault = (p: P) => (<S {...p}><rect x="4" y="6" width="16" height="13" rx="3" /><path d="M8 6V5a4 4 0 0 1 8 0v1" /><circle cx="12" cy="12.5" r="2" /></S>);
export const IconPause = (p: P) => (<S {...p}><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></S>);
export const IconPlay = (p: P) => (<S {...p}><circle cx="12" cy="12" r="9" /><path d="M10 8.5l5 3.5-5 3.5z" /></S>);
export const IconCheck = (p: P) => (<S {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>);
export const IconPaw = (p: P) => (<S {...p}><circle cx="7" cy="10" r="1.8" /><circle cx="11" cy="6.5" r="1.8" /><circle cx="15.5" cy="7.5" r="1.8" /><circle cx="18" cy="11.5" r="1.8" /><path d="M8.5 17c0-3 2.2-5 4.5-5s3.5 2.5 3.5 4.5-2 2.5-4 2.5-4 .5-4-2z" /></S>);
export const IconSpark = (p: P) => (<S {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></S>);
export const IconBack = (p: P) => (<S {...p}><path d="M15 5l-7 7 7 7" /></S>);
export const IconPlus = (p: P) => (<S {...p}><path d="M12 5v14M5 12h14" /></S>);
export const IconChat = (p: P) => (<S {...p}><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h-1A.5.5 0 0 1 4 15.5z" /><path d="M12 12.6s-2.6-1.5-2.6-3.2a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7c0 1.7-2.6 3.2-2.6 3.2z" /></S>);
export const IconGift = (p: P) => (<S {...p}><rect x="4" y="9" width="16" height="11" rx="2.5" /><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.5-5-1.2C7 9 9 9 12 9zm0 0c1.5-3 5-3.5 5-1.2C17 9 15 9 12 9z" /></S>);
export const IconCards = (p: P) => (<S {...p}><rect x="7" y="4" width="11" height="15" rx="2.5" transform="rotate(8 12 12)" /><rect x="5" y="5" width="11" height="15" rx="2.5" transform="rotate(-6 10 12)" /></S>);
export const IconX = (p: P) => (<S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>);
export const IconHeart = (p: P) => (<S {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></S>);
export const IconFood = (p: P) => (<S {...p}><path d="M4 11h16a8 8 0 0 1-16 0z" /><path d="M9 4c0 2 2 2 2 4M13 4c0 2 2 2 2 4" /></S>);
export const IconSweet = (p: P) => (<S {...p}><circle cx="12" cy="12" r="5" /><path d="M7.5 9.5L4 7l1 5-1 5 3.5-2.5M16.5 9.5L20 7l-1 5 1 5-3.5-2.5" /></S>);
export const IconFilm = (p: P) => (<S {...p}><rect x="4" y="5" width="16" height="14" rx="2.5" /><path d="M8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4" /></S>);
export const IconTv = (p: P) => (<S {...p}><rect x="3.5" y="6" width="17" height="12" rx="2.5" /><path d="M9 3l3 3 3-3" /></S>);
export const IconMusic = (p: P) => (<S {...p}><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></S>);
export const IconPin = (p: P) => (<S {...p}><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></S>);
export const IconPlate = (p: P) => (<S {...p}><circle cx="12" cy="12" r="6" /><path d="M3 4v6a2 2 0 0 0 2 2v8M21 4c-2 0-3 2-3 5s1 3 3 3v8" /></S>);
export const IconBolt = (p: P) => (<S {...p}><path d="M13 3L5 14h6l-1 7 8-11h-6z" /></S>);
export const IconHand = (p: P) => (<S {...p}><path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11M10 11V5a1.5 1.5 0 0 1 3 0v6M13 11V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.5 0-4-1.5-5.5-4L3 13a1.5 1.5 0 0 1 2.5-1.6L7 13" /></S>);
export const IconLeaf = (p: P) => (<S {...p}><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7" /></S>);
export const IconFrown = (p: P) => (<S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8.5 16c2-2 5-2 7 0M9 10h.01M15 10h.01" /></S>);
export const IconDots = (p: P) => (<S {...p}><circle cx="6" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="18" cy="12" r="1.2" /></S>);
export const IconQuestion = (p: P) => (<S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 3.8M12 16.5h.01" /></S>);
export const IconSun = (p: P) => (<S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" /></S>);
export const IconPen = (p: P) => (<S {...p}><path d="M4 20l4-1 11-11-3-3L5 16z" /><path d="M14 6l3 3" /></S>);
export const IconBook2 = (p: P) => (<S {...p}><path d="M4 5.5C6 4 9 4 12 6c3-2 6-2 8-.5V19c-2-1.5-5-1.5-8 .5-3-2-6-2-8-.5z" /><path d="M12 6v13.5" /></S>);
export const IconChart = (p: P) => (<S {...p}><path d="M5 19V11M12 19V5M19 19v-6" /></S>);

/** Ícone de cada categoria de contexto. */
export const CATEGORY_ICON: Record<string, (p: P) => React.ReactElement> = {
  comida: IconFood, doce: IconSweet, restaurante: IconPlate, serie: IconTv, filme: IconFilm, musica: IconMusic,
  lugar: IconPin, atividade: IconBolt, presente: IconGift, gesto: IconHand, linguagem_amor: IconHeart, irrita: IconFrown, outro: IconDots,
};
export const IconMail = (p: P) => (<S {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4 7l8 6 8-6" /></S>);
