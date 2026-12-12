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
export const songs = [
  { title: "Weightless", artist: "Marconi Union", cover: "covers/song1.svg" },
  { title: "Experience", artist: "Ludovico Einaudi", cover: "covers/song2.svg" },
  { title: "Here Comes the Sun", artist: "The Beatles", cover: "covers/song3.svg" }
];

// ====== 3) TEXTY ======
export const appTitle = "Terapie hudbou";
