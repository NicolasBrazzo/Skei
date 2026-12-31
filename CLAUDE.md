# Skei

@AGENTS.md

App mobile per registrare le spese personali (da "schei", soldi in veneto). Principio guida: **registrare una spesa deve essere veloce quanto pagarla**. Davanti a una scelta, vince quella con meno passaggi per l'utente.

Progetto personale, usato dall'autore e pensato anche per imparare React Native.

## Come lavoriamo

- Rispondi in italiano, senza emoji.
- Obiettivo: MVP entro il 31 dicembre 2026. Fino ad allora il codice lo scrive Claude, tranne il gesto (blob e ventaglio), che scrive l'autore con la sua guida.
- Un passo alla volta, con commit piccoli: a ogni passo spiega le parti specifiche di React Native, poi l'autore prova su iPhone prima di proseguire.
- Le impostazioni delle categorie vengono dopo il 31: per l'MVP bastano le sei iniziali.
- Quando proponi un approccio, spiega il perché.
- L'autore è uno sviluppatore full stack (React, Node, Express), alla prima esperienza con React Native e un database locale: dai per noto React, spiega ciò che è specifico di React Native e SQLite.

## Vincoli dell'ambiente

Prevalgono su AGENTS.md dove parla di EAS e development build.

- Sviluppo su Windows, prova su iPhone con Expo Go. Niente Mac né Apple Developer Program.
- Solo librerie incluse in Expo Go: niente moduli nativi custom, widget, App Intents o development build.
- L'SDK Expo deve restare quello supportato dall'Expo Go dell'App Store (SDK 58, verificato a dicembre 2026). Non aggiornarlo senza controllare prima la versione sullo store.
- Su iPhone, Expo CLI (`npx expo login`) ed Expo Go devono usare lo stesso account Expo.
- Prima di installare pacchetti o suggerire API, verifica la documentazione attuale di Expo e Drizzle.

## Stack

- Expo, Expo Router, TypeScript strict. Alias `@/*` per `src/*`.
- expo-sqlite, Drizzle ORM, drizzle-kit per le migrazioni.
- expo-crypto per gli UUID.
- react-native-gesture-handler, react-native-reanimated, expo-haptics per il gesto.
- Nessun backend: i dati stanno solo sul telefono.

## Comandi

Oltre a quelli in AGENTS.md:

```bash
npx drizzle-kit generate   # dopo ogni modifica a src/db/schema.ts; genera i file in drizzle/
npx expo start --clear     # dopo modifiche a babel.config.js, metro.config.js o ai file .sql
```

`example/` è il vecchio template di Expo, ignorato da git ed escluso dal typecheck: non fa parte dell'app.

## Database

Schema in `src/db/schema.ts`, connessione in `src/db/client.ts`.

### Regole

- Importi in centesimi interi (1,30 € = 130), mai float. La conversione in euro avviene solo in visualizzazione.
- Date in millisecondi (`timestamp_ms`). UUID generati sul telefono.
- Eliminazione sempre soft: si imposta `deletedAt` e le query escludono quelle righe. Lo storico deve però continuare a mostrare nome e icona delle categorie eliminate.
- Query solo nel livello dedicato (`src/db/transactions.ts`, `src/db/categories.ts`), mai nei componenti.
- Ogni nuova spesa passa da `addExpense(categoryId, amountCents, occurredAt?)`, che useranno anche le funzionalità future.
- `type` vale sempre `expense`: la colonna resta per il futuro.

### Categorie

- Al primo avvio si inseriscono, una sola volta, Casa, Spesa, Cibo, Trasporti, Svago, Altro e il loro ordine.
- "Altro" è la categoria di riserva (`isFallback`): si rinomina ma non si elimina. L'indice parziale garantisce che non ce ne sia più di una; il divieto di eliminarla va imposto nel codice.
- `category_order` contiene solo le categorie attive. Le prime 6 per `position` vanno nel ventaglio, una nuova va in fondo.
- L'ordine si cambia con drag and drop nelle impostazioni; al salvataggio si riscrive l'intera tabella in una transazione.

### Attenzione

- Con expo-sqlite `db.transaction()` di Drizzle è sincrono: una callback `async` fa partire il commit prima che le query siano finite. Dentro, usa `.run()`, `.all()`, `.get()` senza `await`.
- Le chiavi esterne sono spente di default in SQLite: serve `PRAGMA foreign_keys = ON` a ogni apertura. Il PRAGMA non ha effetto dentro una transazione.
- Le migrazioni di Drizzle girano in una transazione: se una ricrea una tabella con le chiavi esterne attive, il `DROP TABLE` può fallire. Rileggi sempre l'SQL generato.
- Eliminando una categoria (soft delete), la sua riga in `category_order` va rimossa a mano, nella stessa transazione. Niente `onDelete: "cascade"`: non scatterebbe, e una migrazione che ricrea `categories` svuoterebbe l'ordine.
- `position` è unique: per riordinare, cancella tutte le righe e reinseriscile, non aggiornarle una alla volta.

## MVP

Solo spese: niente entrate, niente note.

1. Registrare una spesa con il gesto
2. Modificare ed eliminare una spesa (scorrendo la riga verso sinistra compaiono modifica ed elimina; la modifica usa lo stesso tastierino precompilato, che ha anche il cestino)
3. Vedere le spese raggruppate per giorno
4. Totale e lista del mese, con selettore del mese

### Inserimento

1. Tenendo premuto il blob (semicerchio lime in basso al centro) si apre un ventaglio con 6 categorie ad arco.
2. Si trascina verso una categoria e si rilascia. È un marking menu: conta l'angolo e la distanza dal centro, **non l'hit test sui pulsanti**.
   - Spicchi di circa 20°, da 140° a 40°.
   - Zona morta di 72 px attorno al centro, poco più del blob (raggio 48): rilasciare sul blob annulla.
   - Vibrazione leggera a ogni cambio di categoria; una linea lime collega il blob alla categoria scelta.
   - Le categorie stanno su una cupola `surface` centrata sul blob, con il nome sotto l'icona; quella scelta è lime, più grande e senza nome.
3. Si apre il tastierino, con la virgola: si scrive come si legge il prezzo (1, 2 dà 12 €; 1, virgola, 3 dà 1,30 €). Una sola virgola, al massimo due decimali e sei cifre per gli euro: i tasti che renderebbero il testo non valido non fanno niente. C'è un tasto per cancellare. Il testo si converte in centesimi solo al salvataggio (`toCents` in `src/utils/money.ts`, senza float). Sopra, la categoria (modificabile, anche con quelle fuori dal ventaglio) e la data, che vale "adesso".
4. Salva: si torna in home e per qualche secondo compare un toast "Annulla". Solo l'eliminazione chiede conferma, con un riquadro al centro dello schermo ("Annulla" / "Conferma"), e poi si può ancora annullare dal toast.

### Home

- In alto logo e selettore del mese, poi "Speso a <mese>" con il totale.
- Grafico (`MonthChart`): spesa accumulata giorno per giorno, fino a oggi o a fine mese, con il mese precedente tratteggiato sotto (se ha spese).
- Lista per giorno (Oggi, Ieri, poi la data): icona della categoria, nome, importo.
- Blob in basso.
- Primo avvio: 0,00 € e un breve invito a registrare la prima spesa.

## Identità visiva

Solo tema scuro. I componenti usano solo i token di `src/style/global.ts`, mai colori scritti a mano.

| Token | Valore | Uso |
| --- | --- | --- |
| background | `#0B0B0C` | sfondo |
| surface | `#161618` | tasti, riquadri |
| border | `#2A2A2D` | bordi |
| divider | `#1D1D20` | divisori |
| text | `#F4F4F2` | testo |
| textMuted | `#9A9AA0` | testo secondario |
| accent | `#C8FF2E` | lime |
| onAccent | `#0B0B0C` | testo sul lime |
| chartPrevious | `#6E6E75` | mese precedente nel grafico |

- Il lime è raro: solo blob, categoria selezionata, conferma, azione principale e linea del mese nel grafico.
- Font Space Grotesk, cifre tabulari per gli importi.
- Icone Lucide a tratto, mai emoji. Si importano una per una (`lucide-react-native/icons/house`), non dal pacchetto intero.
- Il simbolo è una freccia che parte da un punto: la direzione è il linguaggio visivo dell'app.

## Rimandato: non implementare

Da tenere presente nella struttura, per non dover riscrivere:

- confronto in percentuale con il mese precedente
- entrate o regola di reddito mensile, note
- OCR degli scontrini e inserimento con AI
- automazione Apple Pay tramite Comandi Rapidi, widget, tasto Azione
- promemoria serale con notifica locale
- backend Express e Postgres per sincronizzazione e backup
- esportazione CSV o JSON

## Stato

Aggiornare questa sezione quando si completa un passo.

- Fatto: configurazione di Drizzle (babel, metro, drizzle-kit), schema, client del database, migrazioni applicate all'avvio, categorie iniziali (`src/db/seed.ts`), query delle spese (`src/db/transactions.ts`), hook `useMonthExpenses` con `useLiveQuery`, home collegata ai dati reali (provata su iPhone), token dei colori, ESLint (`eslint.config.js`, configurazione di Expo), home con importi formattati, lista per giorno, selettore del mese e icone Lucide (provata su iPhone), font Space Grotesk (token `fonts` in `src/style/global.ts`, caricato in `_layout.tsx`; provato su iPhone), hook `useDatabase` (migrazioni e seed al posto di `useMigrations`), invito del primo avvio (`FirstExpenseInvite`, compare se non esiste nessuna spesa, con `useHasExpenses`; da provare su iPhone), query delle categorie (`src/db/categories.ts`: `activeCategoriesQuery`, `getActiveCategories`, `getCategory`, `FAN_SIZE`) e hook `useActiveCategories`.
- Fatto e provato su iPhone: tastierino (`src/app/keypad.tsx`, modale): importo con la virgola, scelta della categoria, data, salvataggio con `addExpense`; con `expenseId` modifica ed elimina (la data si vede ma non si modifica). Toast "Annulla" (`useToast`, `Toast`, mostrato dalla home). Swipe sulla riga (`ReanimatedSwipeable`) e conferma dell'eliminazione (`ConfirmDialog`). Blob e ventaglio (`Blob`, `Fan`, calcoli in `src/utils/fan.ts`).
- In corso, da provare su iPhone: il rilascio del gesto apre il tastierino con la categoria scelta, vibrazione (`expo-haptics`), linea lime, apertura con VoiceOver; invito del primo avvio, grafico del mese (`MonthChart`, calcoli in `src/utils/chart.ts`). In home c'è un pulsante temporaneo "Svuota spese" (`deleteAllExpenses`): va tolto dopo la pulizia del database.
- Da fare, in ordine: logo in home (versione semplice di Claude, l'autore può cambiarla), impostazioni delle categorie (dopo l'MVP).
