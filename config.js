// ====== 1) FIREBASE ======
// Vložte sem config z Firebase konzole (Project settings → Your apps → Web app → SDK setup → Config).
// Tyto údaje nejsou tajné, je normální je mít ve veřejném kódu.
export const firebaseConfig = {
  apiKey: "AIzaSyBNSizZKi73f3C7hJaCptSussTQGXP37qg",
  authDomain: "terapie-hudbou.firebaseapp.com",
  databaseURL: "https://terapie-hudbou-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "terapie-hudbou",
  storageBucket: "terapie-hudbou.firebasestorage.app",
  messagingSenderId: "1080156349247",
  appId: "1:1080156349247:web:f79e05396a20d14294698a"
};

// ====== 2) SKLADBY ======
// Změňte názvy, interprety a obrázky. Obrázek dejte do složky covers/ (jpg/png/svg)
// nebo použijte celou https:// adresu obrázku.
// youtube: odkaz na video (nebo jen jeho ID). Ve fázi Poslech se pak video přehraje přímo na obrazovce moderátora.
// Bez youtube se ve fázi Poslech ukáže jen obal a dýchací animace (hudbu pak pusťte jinde).
export const songs = [
  { title: "Soul Healer", artist: "The Whistlers", cover: "https://i.ytimg.com/vi/vq-7JkRQIPo/hqdefault.jpg", youtube: "https://www.youtube.com/watch?v=vq-7JkRQIPo" },
  { title: "Experience", artist: "Ludovico Einaudi", cover: "covers/song2.svg" },
  { title: "Here Comes the Sun", artist: "The Beatles", cover: "covers/song3.svg" }
];

// ====== 3) TEXTY ======
export const appTitle = "Terapie hudbou";
