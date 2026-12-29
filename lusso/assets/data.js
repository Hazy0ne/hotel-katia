/* Testi e prezzi presi da hotelkatiacesenatico.it (listino 2027) */
const HOTEL = { tel: '0547 82165', telh: '+39054782165', cel: '333 4922535', celh: '+393334922535', mail: 'info@hotelkatiacesenatico.it', addr: 'viale Milano 33, 47042 Cesenatico (FC)', cin: 'IT040008A1KGJK3ES3', piva: '04173650401' };
/* mese, giorno di inizio e fine, prezzo a persona in pensione completa */
const LISTINO = [[4, 1, 30, 64], [5, 1, 31, 64], [6, 1, 18, 64], [6, 19, 30, 69], [7, 1, 31, 77], [8, 1, 6, 80], [8, 7, 22, 94], [8, 23, 31, 77], [9, 1, 14, 64]];
const MESI = [['', '', '', 'apr', 'mag', 'giu', 'lug', 'ago', 'set'], ['', '', '', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']];
const EXTRA = { mezza: 6, spiaggia: 8, ai: 13, auto: 3, tassa: 2, singola: 13 };
/* le vele: rotta, nome, colore, simbolo, foto */
const VELE = [
  ['camere', ['Camere', 'Rooms'], 'o', 'luna', 'camera'],
  ['cucina', ['Cucina', 'Food'], 'r', 'pesce', 'spaghetti'],
  ['spiaggia', ['Mare e servizi', 'Beach and services'], 'o', 'sole', 'spiaggia'],
  ['cesenatico', ['Cesenatico', 'Cesenatico'], 'r', 'torre', 'canale'],
  ['prezzi', ['Prezzi 2027', 'Prices 2027'], 'o', 'stella', 'giardino']
];
const CAMERE = [
  ['matrimoniale', ['Matrimoniale', 'Double'], ['Un letto grande. In quasi tutte le camere c’è anche il balcone.', 'One large bed. Almost every room has a balcony too.'], 'matrimoniale2', ['Prezzo di listino', 'List price']],
  ['due', ['Due letti', 'Twin'], ['Due letti separati, per amici, fratelli o per chi dorme meglio così.', 'Two separate beds, for friends, siblings or anyone who sleeps better that way.'], 'due-letti', ['Prezzo di listino', 'List price']],
  ['singola', ['Per una persona', 'For one'], ['Camera singola, oppure la matrimoniale tutta per voi.', 'A single room, or a double all to yourself.'], 'uso-singola', ['Singola + 13 € al giorno, matrimoniale + 50%', 'Single + €13 a day, double + 50%']]
];
const DOTAZIONI = [['Aria condizionata', 'Air conditioning'], ['Wi-Fi in fibra', 'Fibre Wi-Fi'], ['TV LED 32"', '32" LED TV'], ['Balcone in quasi tutte', 'Balcony in almost all'], ['Box doccia in cristallo', 'Glass shower'], ['Bagno con finestra', 'Bathroom with window'], ['Asciugacapelli', 'Hairdryer'], ['Cassaforte', 'Safe'], ['Telefono', 'Telephone'], ['Riscaldamento', 'Heating'], ['Set cortesia', 'Toiletries'], ['Stendiabiti', 'Drying rack']];
const TAVOLA = [
  ['piadina2', ['La tradizione', 'Tradition'], ['Menù a scelta di carne e di pesce, con i piatti della Romagna e della cucina italiana. I dolci si meritano un posto a parte.', 'A choice of meat and fish, with dishes from Romagna and the rest of Italy. Leave room for dessert.']],
  ['buffet', ['Il buffet', 'The buffet'], ['Verdure fresche e grigliate, a pranzo e a cena, tutti i giorni.', 'Fresh and grilled vegetables, at lunch and dinner, every day.']],
  ['colazione', ['La colazione', 'Breakfast'], ['Croissant, crostate, torte, salumi, yogurt, cereali, marmellate, succhi e frutta fresca.', 'Croissants, tarts, cakes, cold cuts, yoghurt, cereal, jam, juice and fresh fruit.']],
  ['passatelli', ['I più piccoli', 'Little ones'], ['Dallo svezzamento in poi i cuochi preparano quello che serve. Ci sono i seggiolini da tavolo.', 'From weaning onwards, the cooks prepare whatever is needed. Table seats for toddlers are available.']]
];
const PIATTI = [['spaghetti', 'Spaghetti ai frutti di mare', 'Seafood spaghetti'], ['griglia', 'Pesce alla griglia', 'Grilled fish'], ['risotto2', 'Risotto con scampi', 'Risotto with langoustines'], ['fritto', 'Frittura', 'Fried seafood'], ['cozze', 'Cozze', 'Mussels'], ['scampi', 'Pasta agli scampi', 'Pasta with langoustines'], ['piadina', 'Piadina', 'Piadina flatbread'], ['dolce', 'Millefoglie', 'Millefeuille']];
const SERVIZI = [
  [['Al mare', 'At the beach'], [['Tre bagni convenzionati', 'Three partner beach clubs'], ['Ombrellone e 2 lettini a 8 € al giorno per adulto, da 3 giorni', 'Umbrella and 2 loungers, €8 a day per adult, from 3 days'], ['Biciclette gratis', 'Free bicycles']]],
  [['In hotel', 'At the hotel'], [['Wi-Fi in fibra gratis, ovunque', 'Free fibre Wi-Fi everywhere'], ['Aria condizionata in camere e sale', 'Air conditioning in rooms and lounges'], ['Bar con i quotidiani e ampia terrazza', 'Bar with daily papers and a large terrace'], ['Cortile con giardino', 'Courtyard with garden'], ['Ascensore e accesso disabili', 'Lift and step-free access'], ['Carte di credito', 'Credit cards']]],
  [['Bambini e amici', 'Kids and friends'], [['Saletta TV con area giochi', 'TV room with play area'], ['Ping-pong e biliardino al coperto', 'Indoor table tennis and table football'], ['Cani di piccola taglia, non in sala ristorante', 'Small dogs welcome, not in the dining room']]],
  [['In auto', 'By car'], [['Parcheggio privato recintato', 'Private fenced car park'], ['3 € al giorno per auto, da 3 giorni', '€3 a day per car, from 3 days']]]
];
