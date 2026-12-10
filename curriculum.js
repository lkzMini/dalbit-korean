import { getLang } from "./i18n.js";
import { EN_UNITS, EN_WORDS } from "./translations.js";

export const units = [
  { id: 1, title: "Saludos y cortesía", description: "Cómo se abre y se cierra un directo o una conversación." },
  { id: 2, title: "Directos y redes", description: "Palabras que aparecen en transmisiones, chats y publicaciones." },
  { id: 3, title: "Música y escenario", description: "Vocabulario de canciones, conciertos y presentaciones." },
  { id: 4, title: "Sentimientos y gustos", description: "Cómo decir qué sentís y qué te parece algo." },
  { id: 5, title: "Tiempo y frecuencia", description: "Cuándo pasan las cosas y con qué frecuencia." },
  { id: 6, title: "Para conversar", description: "Palabras cortas que sostienen cualquier charla." }
];

const entry = (id, hangul, meaning, romanization, category, unit, example) => ({
  id, hangul, meaning, romanization, category, unit, ...(example ? { example } : {})
});

/** Enlace a la página de pronunciaciones nativas de la palabra en Forvo. */
export const forvoUrl = (hangul) => `https://forvo.com/word/${encodeURIComponent(hangul)}/#ko`;

export const curriculum = [
  entry("k1-01", "안녕하세요", "hola (cortés)", "annyeonghaseyo", "saludos", 1, { ko: "안녕하세요, 여러분!", es: "¡Hola a todos!" }),
  entry("k1-02", "안녕", "hola / chau (informal)", "annyeong", "saludos", 1),
  entry("k1-03", "여러분", "ustedes (a todos)", "yeoreobun", "saludos", 1, { ko: "여러분, 사랑해요!", es: "¡Los quiero a todos!" }),
  entry("k1-04", "감사합니다", "gracias (formal)", "gamsahamnida", "saludos", 1),
  entry("k1-05", "고마워요", "gracias (cotidiano, cortés)", "gomawoyo", "saludos", 1),
  entry("k1-06", "미안해요", "perdón / lo siento", "mianhaeyo", "saludos", 1),
  entry("k1-07", "괜찮아요", "está bien / no pasa nada", "gwaenchanayo", "saludos", 1),
  entry("k1-08", "환영합니다", "bienvenido/a", "hwanyeonghamnida", "saludos", 1),
  entry("k1-09", "수고했어요", "buen trabajo (gracias por el esfuerzo)", "sugohaesseoyo", "saludos", 1),
  entry("k1-10", "다음에", "la próxima vez", "daeume", "saludos", 1, { ko: "다음에 또 만나요.", es: "Nos vemos la próxima vez." }),

  entry("k2-01", "방송", "transmisión / programa", "bangsong", "directos", 2, { ko: "오늘 방송 재미있어요.", es: "La transmisión de hoy es divertida." }),
  entry("k2-02", "라이브", "directo (en vivo)", "raibeu", "directos", 2),
  entry("k2-03", "채팅", "chat", "chaeting", "directos", 2),
  entry("k2-04", "댓글", "comentario", "daetgeul", "directos", 2),
  entry("k2-05", "구독", "suscripción", "gudok", "directos", 2),
  entry("k2-06", "질문", "pregunta", "jilmun", "directos", 2),
  entry("k2-07", "사진", "foto", "sajin", "directos", 2),
  entry("k2-08", "영상", "video", "yeongsang", "directos", 2),
  entry("k2-09", "소식", "noticias", "sosik", "directos", 2),
  entry("k2-10", "팬", "fan", "paen", "directos", 2, { ko: "저는 팬이에요.", es: "Soy fan." }),

  entry("k3-01", "노래", "canción", "norae", "musica", 3, { ko: "노래를 들어요.", es: "Escucho una canción." }),
  entry("k3-02", "춤", "baile", "chum", "musica", 3, { ko: "춤을 춰요.", es: "Bailo." }),
  entry("k3-03", "무대", "escenario", "mudae", "musica", 3),
  entry("k3-04", "가수", "cantante", "gasu", "musica", 3),
  entry("k3-05", "앨범", "álbum", "aelbeom", "musica", 3),
  entry("k3-06", "콘서트", "concierto", "konseoteu", "musica", 3),
  entry("k3-07", "목소리", "voz", "moksori", "musica", 3),
  entry("k3-08", "음악", "música", "eumak", "musica", 3),
  entry("k3-09", "연습", "práctica / ensayo", "yeonseup", "musica", 3),
  entry("k3-10", "공연", "presentación / show", "gongyeon", "musica", 3),

  entry("k4-01", "행복해요", "soy feliz / estoy feliz", "haengbokhaeyo", "sentimientos", 4),
  entry("k4-02", "기뻐요", "estoy contento/a", "gippeoyo", "sentimientos", 4),
  entry("k4-03", "피곤해요", "estoy cansado/a", "pigonhaeyo", "sentimientos", 4),
  entry("k4-04", "배고파요", "tengo hambre", "baegopayo", "sentimientos", 4),
  entry("k4-05", "졸려요", "tengo sueño", "jollyeoyo", "sentimientos", 4),
  entry("k4-06", "힘들어요", "es difícil / estoy agotado/a", "himdeureoyo", "sentimientos", 4),
  entry("k4-07", "사랑해요", "te quiero / los quiero", "saranghaeyo", "sentimientos", 4),
  entry("k4-08", "귀여워요", "qué lindo/a (tierno/a)", "gwiyeowoyo", "sentimientos", 4),
  entry("k4-09", "예뻐요", "es lindo/a / bonito/a", "yeppeoyo", "sentimientos", 4),
  entry("k4-10", "재미있어요", "es divertido", "jaemiisseoyo", "sentimientos", 4),

  entry("k5-01", "오늘", "hoy", "oneul", "tiempo", 5),
  entry("k5-02", "내일", "mañana (día siguiente)", "naeil", "tiempo", 5, { ko: "내일 또 만나요.", es: "Nos vemos de nuevo mañana." }),
  entry("k5-03", "어제", "ayer", "eoje", "tiempo", 5),
  entry("k5-04", "지금", "ahora", "jigeum", "tiempo", 5),
  entry("k5-05", "항상", "siempre", "hangsang", "tiempo", 5),
  entry("k5-06", "자주", "seguido / con frecuencia", "jaju", "tiempo", 5),
  entry("k5-07", "가끔", "a veces", "gakkeum", "tiempo", 5),
  entry("k5-08", "아침", "mañana (temprano) / desayuno", "achim", "tiempo", 5),
  entry("k5-09", "저녁", "tarde-noche / cena", "jeonyeok", "tiempo", 5),
  entry("k5-10", "밤", "noche", "bam", "tiempo", 5),

  entry("k6-01", "네", "sí", "ne", "conversacion", 6),
  entry("k6-02", "아니요", "no", "aniyo", "conversacion", 6),
  entry("k6-03", "진짜", "de verdad", "jinjja", "conversacion", 6),
  entry("k6-04", "정말", "realmente", "jeongmal", "conversacion", 6),
  entry("k6-05", "같이", "juntos/as", "gachi", "conversacion", 6),
  entry("k6-06", "많이", "mucho", "mani", "conversacion", 6),
  entry("k6-07", "조금", "un poco", "jogeum", "conversacion", 6),
  entry("k6-08", "알아요", "lo sé / entiendo", "arayo", "conversacion", 6),
  entry("k6-09", "몰라요", "no sé", "mollayo", "conversacion", 6),
  entry("k6-10", "다시", "otra vez", "dasi", "conversacion", 6)
];

// Text fields follow the interface language through getters; Spanish is the stored source.
for (const unit of units) {
  const [title, description] = [unit.title, unit.description];
  const [enTitle, enDescription] = EN_UNITS[unit.id];
  Object.defineProperty(unit, "title", { enumerable: true, get: () => (getLang() === "en" ? enTitle : title) });
  Object.defineProperty(unit, "description", { enumerable: true, get: () => (getLang() === "en" ? enDescription : description) });
}

for (const word of curriculum) {
  const spanish = word.meaning;
  const [english, englishExample] = EN_WORDS[word.id];
  Object.defineProperty(word, "meaning", { enumerable: true, get: () => (getLang() === "en" ? english : spanish) });
  if (word.example) {
    const { ko, es } = word.example;
    word.example = { ko, es, en: englishExample, get text() { return getLang() === "en" ? englishExample : es; } };
  }
}

export const curriculumById = new Map(curriculum.map((word) => [word.id, word]));
