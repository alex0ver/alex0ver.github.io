// Det här är JavaScript. Det bestämmer hur sidan BETER SIG.
// Kommentarer i JavaScript börjar med två snedstreck, som den här raden.


// 1. Hitta knappen och <html>-elementet på sidan och spara dem i variabler.
//    "const" skapar en variabel som inte ska bytas ut.
const knapp = document.getElementById("lage-knapp");
const html = document.documentElement;


// 2. En funktion är en bit kod med ett namn som man kan köra när man vill.
//    Den här slår på eller av mörkt läge. "arMorkt" är true (sant) eller false (falskt).
function sattLage(arMorkt) {
  if (arMorkt) {
    html.classList.add("mork");              // lägg till klassen -> CSS byter till mörka färger
    knapp.setAttribute("aria-label", "Byt till ljust läge");
  } else {
    html.classList.remove("mork");           // ta bort klassen -> tillbaka till ljust
    knapp.setAttribute("aria-label", "Byt till mörkt läge");
  }

  // Spara valet i webbläsarens minne (localStorage).
  // Det ligger kvar även när man laddar om sidan eller stänger webbläsaren.
  localStorage.setItem("lage", arMorkt ? "mork" : "ljus");
}


// 3. När sidan laddas: läs det sparade valet och använd det.
const sparatLage = localStorage.getItem("lage");
sattLage(sparatLage === "mork");             // === betyder "är exakt lika med"


// 4. Lyssna efter klick på knappen.
//    Vid varje klick: kolla om sidan är mörk nu, och byt till det motsatta.
knapp.addEventListener("click", function () {
  const arMorktNu = html.classList.contains("mork");
  sattLage(!arMorktNu);                      // ! betyder "inte", alltså det motsatta
});
