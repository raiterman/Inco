import { ICONS, type IconName } from "@/icons/names";

/** Icons offered in the panel, with the words an admin would search for. */
export const ICON_NAMES = {
  heart: "Ürək", star: "Ulduz", house: "Ev", gift: "Hədiyyə", "hand-heart": "Əl və ürək", "share-network": "Paylaş", sparkle: "Parıltı", smiley: "Gülümsəmə",
  "users-three": "İnsanlar", user: "Şəxs", baby: "Körpə", "baby-carriage": "Uşaq arabası", student: "Şagird", "chalkboard-teacher": "Müəllim", handshake: "Əl sıxma", "hand-waving": "Salam", "hand-palm": "Ovuc", "hands-clapping": "Alqış", "thumbs-up": "Bəyənmə",
  "graduation-cap": "Məzun papağı", "book-open": "Kitab", backpack: "Çanta", "pencil-simple": "Qələm", "paint-brush": "Fırça", "puzzle-piece": "Pazl", "game-controller": "Oyun", "music-notes": "Musiqi", "soccer-ball": "Top", trophy: "Kubok", medal: "Medal", rocket: "Raket", lightbulb: "İdeya",
  brain: "Beyin", ear: "Qulaq", waveform: "Səs dalğası", heartbeat: "Nəbz", "first-aid-kit": "İlk yardım", stethoscope: "Stetoskop", pill: "Dərman", "shield-check": "Təhlükəsizlik", "lock-key": "Kilid",
  "fork-knife": "Yemək", carrot: "Kök", cookie: "Peçenye", bed: "Yataq", "moon-stars": "Gecə", sun: "Günəş", "sun-horizon": "Səhər", cloud: "Buludlu", rainbow: "Göy qurşağı", umbrella: "Çətir", flower: "Çiçək", leaf: "Yarpaq", tree: "Ağac", "paw-print": "Pəncə", bird: "Quş", cat: "Pişik", dog: "İt", fish: "Balıq",
  clock: "Saat", "calendar-check": "Təqvim", "clipboard-text": "Siyahı", "chart-line-up": "İnkişaf", target: "Hədəf", "check-circle": "Təsdiq", info: "Məlumat", question: "Sual", eye: "Göz", "bell-ringing": "Zəng", megaphone: "Elan", newspaper: "Qəzet", image: "Şəkil", camera: "Kamera", "video-camera": "Video", flag: "Bayraq", crown: "Tac",
  "instagram-logo": "Instagram", "facebook-logo": "Facebook", "youtube-logo": "YouTube", "tiktok-logo": "TikTok", "telegram-logo": "Telegram", "linkedin-logo": "LinkedIn", "x-logo": "X (Twitter)", "threads-logo": "Threads", "pinterest-logo": "Pinterest", "snapchat-logo": "Snapchat", "messenger-logo": "Messenger", "discord-logo": "Discord", "spotify-logo": "Spotify", "google-logo": "Google", link: "Link",
  phone: "Telefon", "device-mobile": "Mobil telefon", "whatsapp-logo": "WhatsApp", "envelope-simple": "Məktub", "chat-circle-dots": "Söhbət", "chat-text": "Mesaj", "map-pin": "Ünvan", "globe-hemisphere-east": "Dünya", car: "Avtomobil", bus: "Avtobus", quotes: "Dırnaq", receipt: "Qəbz", coins: "Pul", "hand-coins": "İanə",
} satisfies Partial<Record<IconName, string>>;

/** The icons on the site that are not part of a list. */
export const ICON_SLOTS = {
  hours: ["İş saatları", "clock"], support: ["Dəstək ol", "heart"], call: ["Telefon, zəng", "phone"], mail: ["E-poçt", "envelope-simple"], address: ["Ünvan", "map-pin"], whatsapp: ["WhatsApp", "whatsapp-logo"],
  quote: ["Rəy kartı", "quotes"],
  seen: ["Valideyn platformada görür", "eye"], best: ["Ən böyük təsir", "star"], pay: ["Bank köçürməsi", "receipt"], thanks: ["İanə üçün təşəkkür", "heart"],
} satisfies Record<string, [string, IconName]>;
export type IconSlot = keyof typeof ICON_SLOTS;

export const iconOr = (name: string | undefined, fallback: IconName): IconName => (name && name in ICONS ? (name as IconName) : fallback);
