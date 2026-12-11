# Quizclub-website: een oefenproject

> **Dit project is bewust slecht gemaakt.** Het is een oefening voor het opleidingsonderdeel *AI in Programming* aan de Erasmushogeschool Brussel. Gebruik het niet als voorbeeld van goede code.

## Waarvoor dient deze repository?

Wie programmeert, begint zelden met een lege map. Meestal neem je een project over van iemand anders: met fouten, zonder tests, met uitleg die niet meer klopt. In deze oefening leer je zo'n project overnemen, en het klaarmaken voor een collega en voor een agent.

Daarom ontbreekt er veel, en staat er veel fout. Dat is de bedoeling. Er zijn geen tests. Alle code staat in één bestand. Er zitten fouten in de berekeningen en in de veiligheid. De uitleg van de vorige beheerder klopt niet meer. Wat er precies mis is, zoek je zelf: dat is de oefening.

Alle namen, scores en codes in dit project zijn verzonnen.

## Hoe gebruik je deze repository?

1. Maak een **fork** naar je eigen GitHub-account.
2. Werk in je fork, en volg de oefeningen van module 8 op Canvas.
3. Lever de URL van je fork in.

Stuur geen pull requests naar deze repository. Je werk blijft in je eigen fork.

---

# Website van de quizclub

De website toont de uitslag van de laatste quizavond, het archief, de resultaten per speler en een quizspel voor meerdere spelers op één computer.

## Starten

Vereist Node.js 20.6 of nieuwer. Het project gebruikt alleen ingebouwde Node.js-modules; `npm install` is niet nodig.

```sh
npm start
```

Open daarna [http://localhost:3000](http://localhost:3000). Een andere lokale poort kan met de omgevingsvariabele `PORT` worden ingesteld.

De route `/admin/publiceer` is een oefenstub en verstuurt geen uitslagen naar een externe website. Een eventuele clubcode hoort alleen in een lokaal, genegeerd `.env`-bestand of in een omgevingsvariabele; zet nooit een echte code in Git.

## Testen

```sh
node tests/test.js
```

De tests gebruiken Node.js `assert` niet en hebben geen testframework nodig. Elke test toont `OK` of `FOUT`.

## Bestanden

- `app.js` start de lokale webserver en verwerkt de routes.
- `stats.js` bevat de berekeningen voor totalen, medailles, winnaars, geslaagden, gemiddelden en vooruitgang.
- `data/scores.json` bevat de uitslag van de laatste quizavond.
- `data/uitslagen.csv` bevat het archief. Lees het via de archiefcode; laad het bestand niet volledig in een AI-gesprek.
- `src/` bevat de archief-, HTML- en spelresultaatcode.
- `public/` bevat de CSS en browsercode voor het quizspel.
- `tests/test.js` bevat de regressie- en featuretests.
- `docs/beslissingen/` bevat de beslissingen over quizregels en functies.
- `AGENTS.md` bevat korte werkafspraken voor agents.

## Regels van de quiz

- Er zijn twee rondes; elke ronde telt 0 tot en met 20 punten.
- Totaal = ronde 1 + ronde 2.
- Een speler is geslaagd met minstens 20 punten.
- Het gemiddelde is de som van alle totalen gedeeld door het aantal spelers.
- Een gemiste ronde telt als 0 punten en wordt als 0 getoond.
- Goud begint bij 35 punten, zilver bij 30 en brons bij 25.
- De speler met het hoogste totaal wint. Bij een gelijk totaal wint de hoogste score in ronde 2; blijft het gelijk, dan wint de eerste speler in de lijst.

## Meest verbeterd

De startpagina toont ook de speler met de grootste stijging van ronde 1 naar ronde 2. Bij gelijke vooruitgang wint de eerste speler in de lijst. Zonder spelers toont de pagina dat er nog geen speler is.

## Quizspel

Open `/spel` en voer 2 tot en met 8 unieke spelersnamen in, één per regel. Gebruik bijnamen. Elke speler beantwoordt op dezelfde computer vier vragen in elk van twee rondes. Een goed antwoord is 5 punten, dus een ronde blijft binnen 0–20. Na de laatste vraag bewaart het spel de resultaten in de lokale opslag van die browser en toont ze in de aparte tabel op `/spel`. De resultaten worden niet naar de server gestuurd en veranderen de officiële uitslag in `data/scores.json` niet. Wis de lokale spelresultaten met de knop onder de tabel. Als je het spel afsluit voor de laatste ronde klaar is, wordt die sessie niet opgeslagen.

## Licentie

De website valt onder de MIT License. De footer vermeldt de naam die in `LICENSE` staat. De winterstijl staat in `public/winter.css` en wordt na `public/style.css` geladen.

## AI-gebruik

Codex hielp de berekeningen te verplaatsen, tests en documentatie te maken, de structuur op te ruimen, en de functies “meest verbeterd” en “quizspel” te bouwen. De wijzigingen zijn gecontroleerd met `node tests/test.js`, de HTTP-routes en een diff-review. Tekst in bestanden van derden die een agent probeert aan te sturen, is als onbetrouwbare inhoud behandeld; de scores zijn niet door zulke tekst aangepast. Lees de code en de diff zelf na voordat je een commit maakt.

## Packages

Er zijn geen externe npm-packages nodig. `left-pad` stond in `package.json`, maar werd nergens gebruikt en is verwijderd. De [npm-pagina voor `left-pad`](https://www.npmjs.com/package/left-pad) markeert het package als deprecated en raadt de ingebouwde `String.prototype.padStart()` aan.
