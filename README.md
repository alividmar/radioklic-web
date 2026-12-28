# RadioKlic Web

Spletni radio v brskalniku, brez namestitve: **https://alividmar.github.io/radioklic-web/**

- 16 slovenskih postaj že ob prvem odprtju, iskalnik postaj z vsega sveta (Radio Browser)
- urejanje, uvoz in izvoz postaj
- dve nastavljivi okni: vreme, radar ali druga slika, poljubna spletna stran
- časovnik izklopa, samodejno ponovno povezovanje, svetla in temna tema
- slovenščina in angleščina
- naslov skladbe in dvig glasnosti ob govoru (za večino postaj potrebuješ svoj proxy)

Postaje in nastavitve se shranijo samo v tvojem brskalniku. Za varnostno kopijo postaj uporabi **⚙ → Izvozi postaje**.

## Svoj proxy (neobvezno)

Radio igra tudi brez proxyja. Z njim dobiš še:

- naslove skladb pri postajah, ki jih brskalniku ne pustijo prebrati,
- dvig glasnosti ob govoru, ki deluje po ključnih besedah v naslovu,
- več postaj, ki oddajajo samo prek `http://`.

Vsak uporabnik si naredi svojega. Zadošča brezplačen račun Cloudflare.

1. Odpri https://dash.cloudflare.com in ustvari račun ali se prijavi.
2. Izberi **Workers & Pages → Create → Create Worker** (predloga »Hello World«).
3. Vpiši ime, npr. `moj-radio`, in klikni **Deploy**.
4. Klikni **Edit code** in izbriši vso kodo.
5. Odpri [worker.js](worker.js), kopiraj celotno vsebino, jo prilepi in klikni **Deploy**.
6. Kopiraj naslov Workerja, npr. `https://moj-radio.uporabnik.workers.dev`.
7. V RadioKlicu odpri **⚙ → Moj proxy**, prilepi naslov, klikni **Preizkusi** in nato **Shrani**.

Cloudflare lahko imena gumbov sčasoma spremeni.

**Naslova proxyja ne objavljaj.** Poraba se šteje v tvoj račun.

Če imaš svojo kopijo RadioKlica na drugem naslovu, ga dodaj v seznam `DOVOLJENE` na začetku `worker.js`, npr. `'https://moje-ime.github.io'`.

## Postaja ne igra?

- Klikni **🔍 Poišči delujoč naslov**. Ime in ikona postaje ostaneta.
- Vpisan mora biti naslov zvočnega toka, ne spletne strani postaje.
- Postaj `http://` brskalnik na strani `https://` ne predvaja. Pri mnogih pomaga svoj proxy.
- Postaj z golim IP-naslovom, npr. Radio 94 (`http://77.38.12.198:8000/...`), tudi proxy Cloudflare ne doseže. Uporabi **↗ Odpri v novem zavihku**.

## Lastna kopija na GitHub Pages

1. Naloži `index.html` v svoj repozitorij.
2. **Settings → Pages → Deploy from a branch → main / (root) → Save**.

## Viri podatkov

Vreme: [Open-Meteo](https://open-meteo.com) (CC BY 4.0). Radar: ARSO. Postaje: [Radio Browser](https://www.radio-browser.info).

---

# RadioKlic Web (English)

**Internet radio that turns itself up when people start talking.** It runs in the browser: https://alividmar.github.io/radioklic-web/

- find stations from all over the world (Radio Browser), edit, import and export them
- louder for speech: when the title contains one of your words, the volume rises
- two panels for weather, radar or any web page
- sleep timer, automatic reconnecting, light and dark theme
- English and Slovenian: **⚙ → Jezik / Language**

Stations and settings stay in your browser. Song titles and the speech boost need your own free Cloudflare proxy for most stations; the steps are in **⚙ → What is this and how do I make one?**
