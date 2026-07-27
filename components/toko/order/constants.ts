export const PAPER_LABELS: Record<string, string> = {
  "K-001": "Kraft Brown (K-001)",
  "W-002": "White Matte (W-002)",
  "B-003": "Black Matte (B-003)",
  "L-004": "Lilac Soft (L-004)",
  "M-005": "Marble White (M-005)",
  "M-006": "Marble Black (M-006)",
  "P-007": "Pink Pastel (P-007)",
  "B-008": "Blue Sky (B-008)",
};

export const CARD_TEMPLATES = [
  {
    id: "simple",
    label: "Simple",
    image: "https://placehold.co/160x100/EEE/AAA?text=Simple",
    title: "Kartu Simple",
    desc: "Desain minimal, dominan teks dengan aksen tipis.",
  },
  {
    id: "elegant",
    label: "Elegant",
    image: "https://placehold.co/160x100/EDE7F6/6B4EA6?text=Elegant",
    title: "Kartu Elegant",
    desc: "Nuansa premium dengan serif halus dan border lembut.",
  },
  {
    id: "flowers",
    label: "Flowers",
    image: "https://placehold.co/160x100/FEE/CC2?text=Flowers",
    title: "Kartu Floral",
    desc: "Motif bunga ringan yang tetap clean dan modern.",
  },
] as const;

export type TemplateOccasion =
  | "birthday"
  | "love"
  | "thanks"
  | "anniversary"
  | "congratulations"
  | "general";

export interface MessageTemplate {
  id: string;
  occasion: TemplateOccasion;
  occasionLabel: string;
  emoji: string;
  message: string;
  usageCount: number;
  tags: string[];
}

export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  // Birthday Templates
  {
    id: "bday-1",
    occasion: "birthday",
    occasionLabel: "Ulang Tahun",
    emoji: "🎂",
    message:
      "Selamat ulang tahun sayang! Semoga di umur yang baru ini kamu makin dewasa, makin sukses, dan semua impian kamu tercapai. Terima kasih udah jadi sahabat terbaik aku! Love you! 💕",
    usageCount: 45,
    tags: ["sahabat", "teman"],
  },
  {
    id: "bday-2",
    occasion: "birthday",
    occasionLabel: "Ulang Tahun",
    emoji: "🎂",
    message:
      "Happy birthday my love! Thank you for being the best partner ever. Semoga kita selalu bersama sampai tua. I love you to the moon and back! 🌙✨",
    usageCount: 38,
    tags: ["pacar", "cinta"],
  },
  {
    id: "bday-3",
    occasion: "birthday",
    occasionLabel: "Ulang Tahun",
    emoji: "🎂",
    message:
      "Selamat ulang tahun! Semoga panjang umur, sehat selalu, dan sukses dalam segala hal. Bahagia terus ya! 🎉",
    usageCount: 52,
    tags: ["formal", "umum"],
  },
  // Love/Romantic Templates
  {
    id: "love-1",
    occasion: "love",
    occasionLabel: "Romantis",
    emoji: "💕",
    message:
      "Untuk yang tersayang, terima kasih sudah selalu ada di samping aku. Kamu adalah alasan aku tersenyum setiap hari. I love you more than words can say! 💖",
    usageCount: 61,
    tags: ["pacar", "anniversary"],
  },
  {
    id: "love-2",
    occasion: "love",
    occasionLabel: "Romantis",
    emoji: "💕",
    message:
      "Bunga ini sebagai simbol cinta aku yang tulus untukmu. Semoga kita bisa terus bersama melewati setiap hari dengan penuh cinta dan kebahagiaan. Love you! 💑",
    usageCount: 34,
    tags: ["pacar", "special"],
  },
  // Thanks Templates
  {
    id: "thanks-1",
    occasion: "thanks",
    occasionLabel: "Terima Kasih",
    emoji: "🙏",
    message:
      "Terima kasih banyak untuk semua bantuan dan dukungannya! Aku sangat beruntung punya kamu dalam hidup aku. You're the best! 🌟",
    usageCount: 29,
    tags: ["sahabat", "formal"],
  },
  {
    id: "thanks-2",
    occasion: "thanks",
    occasionLabel: "Terima Kasih",
    emoji: "🙏",
    message:
      "Thank you for always being there for me. Your kindness means the world to me. Semoga kita selalu bisa saling support ya! 🤗",
    usageCount: 25,
    tags: ["teman", "support"],
  },
  // Anniversary Templates
  {
    id: "anniv-1",
    occasion: "anniversary",
    occasionLabel: "Anniversary",
    emoji: "🎊",
    message:
      "Happy anniversary sayang! Terima kasih untuk semua kenangan indah yang kita buat bersama. Here's to many more years together! Love you forever! 💍",
    usageCount: 42,
    tags: ["pacar", "hubungan"],
  },
  {
    id: "anniv-2",
    occasion: "anniversary",
    occasionLabel: "Anniversary",
    emoji: "🎊",
    message:
      "Selamat anniversary! Semoga hubungan kita semakin kuat dan penuh cinta. Terima kasih sudah menjadi partner terbaik. I cherish every moment with you! 💖",
    usageCount: 31,
    tags: ["pacar", "milestone"],
  },
  // Congratulations Templates
  {
    id: "congrats-1",
    occasion: "congratulations",
    occasionLabel: "Selamat",
    emoji: "🎉",
    message:
      "Selamat atas pencapaianmu! Aku tau ini hasil dari kerja keras kamu. Semoga sukses terus dan makin berkembang ya! Proud of you! 🌟",
    usageCount: 36,
    tags: ["wisuda", "prestasi"],
  },
  {
    id: "congrats-2",
    occasion: "congratulations",
    occasionLabel: "Selamat",
    emoji: "🎉",
    message:
      "Congratulations! Your hard work finally paid off! Ini baru permulaan, semoga sukses terus di masa depan. Keep shining! ✨",
    usageCount: 28,
    tags: ["kerja", "promosi"],
  },
  // General Templates
  {
    id: "general-1",
    occasion: "general",
    occasionLabel: "Umum",
    emoji: "🌸",
    message:
      "Semoga hari-harimu selalu dipenuhi kebahagiaan dan kesuksesan. Bunga ini sebagai tanda perhatian kecil dariku. Stay awesome! 💐",
    usageCount: 19,
    tags: ["umum", "perhatian"],
  },
  {
    id: "general-2",
    occasion: "general",
    occasionLabel: "Umum",
    emoji: "🌸",
    message:
      "Hanya ingin mengingatkan betapa spesialnya kamu. Semoga bunga ini bisa bikin harimu lebih ceria! Keep smiling! 😊",
    usageCount: 22,
    tags: ["umum", "semangat"],
  },
];
