// ============================================================
//  SNAKE
//  Spelplanen är ett rutnät på 20 x 20 rutor.
//  Ormen är en lista med rutor. Varje "tick" flyttas ormen ett steg:
//  ett nytt huvud läggs till först, och sista biten av svansen tas bort.
//  Om ormen äter mat tas svansen INTE bort, och då växer den.
// ============================================================


// ---------- 1. Hämta saker från sidan ----------
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");         // ctx är "penseln" vi ritar med
const poangText = document.getElementById("poang");
const rekordText = document.getElementById("rekord");
const meddelande = document.getElementById("meddelande");
const meddelandeRubrik = document.getElementById("meddelande-rubrik");
const meddelandeText = document.getElementById("meddelande-text");
const startKnapp = document.getElementById("start-knapp");


// ---------- 2. Inställningar ----------
// Variabler med STORA BOKSTÄVER är inställningar som inte ändras. Testa att ändra dem!
const RUTOR = 20;                        // antal rutor på bredden och höjden
const RUTA = canvas.width / RUTOR;       // hur många pixlar en ruta är (400 / 20 = 20)
const STARTFART = 150;                   // millisekunder mellan varje steg (lägre = snabbare)
const MAXFART = 60;                      // snabbare än så här blir det aldrig
const FARTOKNING = 4;                    // så mycket snabbare det går per mat


// ---------- 3. Spelets tillstånd ----------
// "let" används för variabler som ändras under spelets gång.
let orm;              // lista med rutor, t.ex. [{x: 10, y: 10}, {x: 9, y: 10}]. Första = huvudet.
let riktning;         // åt vilket håll ormen går nu, t.ex. {x: 1, y: 0} = höger
let nastaRiktning;    // riktningen spelaren senast tryckte på
let mat;              // var maten ligger
let poang;
let fart;
let lage = "start";   // "start", "spelar", "paus" eller "slut"
let timer;            // håller koll på nästa steg, så att vi kan stoppa det

// Hämta rekordet från webbläsarens minne. Finns inget blir det 0.
let rekord = Number(localStorage.getItem("snake-rekord")) || 0;
rekordText.textContent = rekord;


// ---------- 4. Starta och återställa ----------
function aterstall() {
  orm = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  riktning = { x: 1, y: 0 };             // börjar åt höger
  nastaRiktning = riktning;
  poang = 0;
  fart = STARTFART;
  poangText.textContent = poang;
  mat = slumpaMat();
}

function nyttSpel() {
  aterstall();
  lage = "spelar";
  doljMeddelande();
  clearTimeout(timer);                   // stoppa ev. gammalt spel
  spelLoop();
}


// ---------- 5. Spelloopen: hjärtat i alla spel ----------
// Uppdatera -> rita -> vänta lite -> gör om. Om och om igen.
function spelLoop() {
  if (lage !== "spelar") return;

  uppdatera();
  rita();

  if (lage === "spelar") {
    timer = setTimeout(spelLoop, fart);  // kör spelLoop igen om "fart" millisekunder
  }
}

function uppdatera() {
  riktning = nastaRiktning;

  // Räkna ut var huvudet hamnar härnäst
  const huvud = {
    x: orm[0].x + riktning.x,
    y: orm[0].y + riktning.y,
  };

  // Krock med väggen?  (|| betyder "eller")
  const kraschVagg =
    huvud.x < 0 || huvud.x >= RUTOR ||
    huvud.y < 0 || huvud.y >= RUTOR;

  // Krock med sig själv? (Sista svansbiten räknas inte, den flyttar ju på sig.)
  const kraschSjalv = orm
    .slice(0, -1)
    .some((del) => del.x === huvud.x && del.y === huvud.y);

  if (kraschVagg || kraschSjalv) {
    gameOver();
    return;
  }

  orm.unshift(huvud);                    // lägg till nytt huvud först i listan

  if (huvud.x === mat.x && huvud.y === mat.y) {
    // Mums! Öka poängen, gå lite snabbare och lägg ut ny mat.
    poang++;                             // ++ betyder "öka med 1"
    poangText.textContent = poang;
    fart = Math.max(MAXFART, fart - FARTOKNING);
    mat = slumpaMat();
  } else {
    orm.pop();                           // ingen mat: ta bort sista svansbiten
  }
}

// Lägg maten på en slumpad ruta som inte är upptagen av ormen
function slumpaMat() {
  let ny;
  do {
    ny = {
      x: Math.floor(Math.random() * RUTOR),
      y: Math.floor(Math.random() * RUTOR),
    };
  } while (orm.some((del) => del.x === ny.x && del.y === ny.y));
  return ny;
}


// ---------- 6. Rita allt ----------
function rita() {
  // Rutmönster i bakgrunden (varannan ruta lite ljusare, som ett schackbräde)
  for (let y = 0; y < RUTOR; y++) {
    for (let x = 0; x < RUTOR; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#0f172a" : "#131d36";
      ctx.fillRect(x * RUTA, y * RUTA, RUTA, RUTA);
    }
  }

  // Maten: ett rött äpple (en cirkel) med en liten glans
  const matX = mat.x * RUTA + RUTA / 2;
  const matY = mat.y * RUTA + RUTA / 2;
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(matX, matY, RUTA / 2 - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  ctx.beginPath();
  ctx.arc(matX - 3, matY - 3, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Ormen: rundade rutor. Huvudet är ljusare grönt.
  orm.forEach((del, i) => {
    ctx.fillStyle = i === 0 ? "#4ade80" : "#22c55e";
    ctx.beginPath();
    ctx.roundRect(del.x * RUTA + 1, del.y * RUTA + 1, RUTA - 2, RUTA - 2, 6);
    ctx.fill();
  });

  // Ögon på huvudet, som tittar åt det håll ormen går
  const huvud = orm[0];
  const mittX = huvud.x * RUTA + RUTA / 2;
  const mittY = huvud.y * RUTA + RUTA / 2;
  ctx.fillStyle = "#0f172a";
  for (const sida of [-1, 1]) {
    const ogaX = mittX + riktning.x * 4 + riktning.y * sida * 4;
    const ogaY = mittY + riktning.y * 4 + riktning.x * sida * 4;
    ctx.beginPath();
    ctx.arc(ogaX, ogaY, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}


// ---------- 7. Paus och game over ----------
function pausa() {
  lage = "paus";
  clearTimeout(timer);
  visaMeddelande("Paus", "Tryck på mellanslag för att fortsätta.", "Fortsätt");
}

function fortsatt() {
  lage = "spelar";
  doljMeddelande();
  spelLoop();
}

function gameOver() {
  lage = "slut";
  clearTimeout(timer);

  let text = `Du fick ${poang} poäng.`;  // `...${}` stoppar in en variabel i texten

  if (poang > rekord) {
    rekord = poang;
    localStorage.setItem("snake-rekord", rekord);   // spara det nya rekordet
    rekordText.textContent = rekord;
    text += " Nytt rekord! 🎉";
  }

  visaMeddelande("Game over", text, "Spela igen");
}

function visaMeddelande(rubrik, text, knappText) {
  meddelandeRubrik.textContent = rubrik;
  meddelandeText.textContent = text;
  startKnapp.textContent = knappText;
  meddelande.classList.remove("dold");
}

function doljMeddelande() {
  meddelande.classList.add("dold");
}


// ---------- 8. Styrning ----------
function bytRiktning(ny) {
  if (lage !== "spelar") return;
  // Ormen får inte vända rakt bakåt in i sig själv
  if (ny.x === -riktning.x && ny.y === -riktning.y) return;
  nastaRiktning = ny;
}

// Vilken tangent ger vilken riktning
const tangenter = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

document.addEventListener("keydown", (e) => {
  const tangent = e.key.length === 1 ? e.key.toLowerCase() : e.key;

  if (tangenter[tangent]) {
    e.preventDefault();                  // hindra piltangenterna från att scrolla sidan
    bytRiktning(tangenter[tangent]);
  } else if (tangent === " ") {
    e.preventDefault();
    if (lage === "spelar") pausa();
    else if (lage === "paus") fortsatt();
  } else if (tangent === "Enter" && (lage === "start" || lage === "slut")) {
    nyttSpel();
  }
});

// Knappen i meddelanderutan
startKnapp.addEventListener("click", () => {
  if (lage === "paus") fortsatt();
  else nyttSpel();
  startKnapp.blur();                     // ta bort fokus, så att mellanslag inte "klickar" igen
});

// Svep på mobilen: kolla var fingret började och slutade
let svepStartX = 0;
let svepStartY = 0;

canvas.addEventListener("touchstart", (e) => {
  svepStartX = e.touches[0].clientX;
  svepStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - svepStartX;
  const dy = e.changedTouches[0].clientY - svepStartY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;   // för kort svep

  if (Math.abs(dx) > Math.abs(dy)) {
    bytRiktning({ x: Math.sign(dx), y: 0 });               // vågrätt svep
  } else {
    bytRiktning({ x: 0, y: Math.sign(dy) });               // lodrätt svep
  }
});


// ---------- 9. Kör igång ----------
// Rita startläget bakom startrutan, så att man ser spelplanen direkt.
aterstall();
rita();
