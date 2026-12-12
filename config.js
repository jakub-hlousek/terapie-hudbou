// ====== 1) FIREBASE ======
// Vložte sem config z Firebase konzole (Project settings → Your apps → Web app → SDK setup → Config).
// Tyto údaje nejsou tajné, je normální je mít ve veřejném kódu.
export const firebaseConfig = {
  apiKey: "VLOZTE_API_KEY",
  authDomain: "VAS-PROJEKT.firebaseapp.com",
  databaseURL: "https://VAS-PROJEKT-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "VAS-PROJEKT",
  storageBucket: "VAS-PROJEKT.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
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
