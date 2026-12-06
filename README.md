# URMARK 0.1

Ett asynkront stenåldersstrategispel. I den första prototypen väljer du en glänta,
grundar en stam och samlar resurser för att trygga lägret. Uppdrag på angränsande rutor går snabbare.

## Spela lokalt

Kör `python3 -m http.server 8000` i repots rot och öppna
<http://localhost:8000>. Spelet körs direkt i webbläsaren utan installation.

Stammen kan arbeta med ett uppdrag i taget. Du kan stänga sidan under arbetet.
När du återvänder räknas uppdraget klart om sluttiden har passerat. Sparningen
hör till webbläsaren och adressen där spelet körs. Prototypen är för en spelare.

## Karta och spelregler

`world.mjs` definierar terrängen och varje rutas stabila ID. En framtida karta kan
ha ett eget världs-ID och georefererade rutor. `game.mjs` innehåller reglerna och
tar emot klockslag utifrån så att tidsstyrda uppdrag kan köras även utanför gränssnittet.

På sikt kan spelare välja verkliga platser som Finspång på en stenåldersanpassad
karta, utöka ett läger till en bosättning eller ett rike och planera tidsbestämda
händelser i en delad spelvärld.
