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
// start / end: od které do které sekundy se má video přehrát (nepovinné), např. start: 0, end: 30 = první 2 minuty.
// Bez youtube se ve fázi Poslech ukáže jen obal a dýchací animace (hudbu pak pusťte jinde).
export const songs = [
  { title: "Cello Suite No. 1 in G Major", artist: "J. S. Bach", cover: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Johann_Sebastian_Bach.jpg", youtube: "https://www.youtube.com/watch?v=DwHpDOWhkGk", start: 0, end: 30 },
  { title: "Relaxační hudba proti stresu", artist: "Cesta Relaxace Hudba", cover: "https://i.ytimg.com/vi/ZHywXNQcBH4/maxresdefault.jpg", youtube: "https://www.youtube.com/watch?v=ZHywXNQcBH4", start: 0, end: 30 },
  { title: "Minecraft", artist: "C418", cover: "https://i.ytimg.com/vi/qq-RGFyaq0U/maxresdefault.jpg", youtube: "https://www.youtube.com/watch?v=qq-RGFyaq0U", start: 0, end: 30 },
  { title: "Bílý šum", artist: "Relaxing White Noise", cover: "https://i.ytimg.com/vi/nMfPqeZjc2c/maxresdefault.jpg", youtube: "https://www.youtube.com/watch?v=nMfPqeZjc2c", start: 0, end: 30 },
  { title: "Drink", artist: "Dr. Peacock & D-Frek", cover: "https://i.ytimg.com/vi/QZhSFzs24Jo/maxresdefault.jpg", youtube: "https://www.youtube.com/watch?v=QZhSFzs24Jo", start: 35, end: 65 },
  { title: "Bleed", artist: "Meshuggah", cover: "https://i.ytimg.com/vi/qc98u-eGzlc/maxresdefault.jpg", youtube: "https://www.youtube.com/watch?v=qc98u-eGzlc", start: 0, end: 30 }
];

// ====== 3) TEXTY ======
export const appTitle = "Terapie hudbou";
