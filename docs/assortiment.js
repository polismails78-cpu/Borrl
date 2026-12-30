// Het assortiment van Borrl. Per regel: id | naam | alcohol % | (standaard ml) | (andere foto of icoon)
window.GROEPEN = ['Bier', 'Speciaalbier', 'Blikjes en mix', 'Shotjes', 'Sterke drank', 'Wijn en bubbels', 'Cocktails en mixdrank', 'Alcoholvrij'];
{
const MATEN = {
  'Bier': [['Tapglas', 250], ['Flesje', 300], ['Blik', 330], ['Groot', 500]],
  'Speciaalbier': [['Tapglas', 250], ['Flesje', 330], ['Groot', 500], ['Fles', 750]],
  'Blikjes en mix': [['Klein blik', 250], ['Flesje', 275], ['Blik', 330], ['Groot', 500]],
  'Shotjes': [['Mini', 20], ['Shot', 35], ['Dubbel', 70]],
  'Sterke drank': [['Enkel', 35], ['Ruim', 50], ['Dubbel', 70]],
  'Wijn en bubbels': [['Klein', 100], ['Glas', 125], ['Groot', 175], ['Fles', 750]],
  'Cocktails en mixdrank': [['Klein', 120], ['Glas', 200], ['Longdrink', 250], ['Groot', 330]],
  'Alcoholvrij': [['Glas', 200], ['Glas', 250], ['Flesje of blik', 330], ['Groot', 500]]
};
const STD = [300, 330, 330, 35, 35, 125, 200, 250], ICOON = ['bier', 'bier', 'mix', 'shot', 'shot', 'wit', 'mix', 'nul'];
const LIJST = [`
heineken|Heineken|5
amstel|Amstel|5
grolsch|Grolsch|5|450
hertogjan|Hertog Jan|5.1
jupiler|Jupiler|5.2
bavaria|Bavaria|5
brand|Brand|5
alfa|Alfa Edel Pils|5
gulpener|Gulpener|5
dommelsch|Dommelsch|5
warsteiner|Warsteiner|4.8|330
corona|Corona Extra|4.5|330
desperados|Desperados|5.9|330
moretti|Birra Moretti|4.6|330
peroni|Peroni Nastro Azzurro|5|330
stella|Stella Artois|5|330
budweiser|Budweiser|5|330
carlsberg|Carlsberg|5|330
sanmiguel|San Miguel|5|330
guinness|Guinness|4.2|500
radler|Amstel Radler|2
vaasje|Tapbier|5|250|tap
pint|Pint|5|500|pint`, `
leffeb|Leffe Blond|6.6
leffebr|Leffe Bruin|6.5
affligem|Affligem Blond|6.8
grimbergen|Grimbergen Blond|6.7
duvel|Duvel|8.5
chouffe|La Chouffe|8
westmallet|Westmalle Tripel|9.5
westmalled|Westmalle Dubbel|7
karmeliet|Tripel Karmeliet|8.4
chimay|Chimay Blauw|9
kwak|Kwak|8.4
delirium|Delirium Tremens|8.5
latrappe|La Trappe|8
ij|Brouwerij 't IJ Zatte|8
texels|Texels Skuumkoppe|6
hoegaarden|Hoegaarden Wit|4.9
hoegrose|Hoegaarden Rosée|3
wieckse|Wieckse Witte|5
vedett|Vedett|5.2
erdinger|Erdinger|5.3|500
paulaner|Paulaner|5.5|500
lagunitas|Lagunitas IPA|6.2
punkipa|BrewDog Punk IPA|5.4
liefmans|Liefmans Fruitesse|3.8|250
kriek|Lindemans Kriek|3.5|250
ipa|IPA|6.5
tripel|Tripel|8.5
witbier|Witbier|5|300|witb`, `
smirnoffice|Smirnoff Ice|4|275
breezer|Bacardi Breezer|4|275
jackcola|Jack Daniel's & Cola blikje|5
gordonsgt|Gordon's Gin & Tonic blikje|5|250
bacardicola|Bacardi & Cola blikje|5|250
captaincola|Captain Morgan & Cola blikje|5|250
stelz|Stëlz Hard Seltzer|4.5
whiteclaw|White Claw|4.5
strongbow|Strongbow|4.5
somersby|Somersby|4.5
applebandit|Apple Bandit|4.5
jillz|Jillz|5|230`, `
jager|Jägermeister|35
flugel|Flügel|10|20
tequila|Tequila|38
licor43|Licor 43|31
sambuca|Sambuca|38
fireball|Fireball|33
dropshot|Dropshot|20
apfelkorn|Apfelkorn|18
limoncello|Limoncello|28
baileys|Baileys|17
berenburg|Berenburg|30
schrob|Schrobbelèr|21.5
tiamaria|Tia Maria|20
disaronno|Disaronno Amaretto|28
passoa|Passoã|17
safari|Safari|20
pisang|Pisang Ambon|17
kahlua|Kahlúa|16
cointreau|Cointreau|40
stroh|Stroh 80|80|20
b52|B-52|26
kamikaze|Kamikaze|20
shotje|Shotje|35|35|shot`, `
bacardi|Bacardi Carta Blanca|37.5
captain|Captain Morgan Spiced|35
malibu|Malibu|18|50
smirnoff|Smirnoff Vodka|37.5
absolut|Absolut Vodka|40
greygoose|Grey Goose|40
gordons|Gordon's Gin|37.5
bombay|Bombay Sapphire|40
hendricks|Hendrick's Gin|41.4
tanqueray|Tanqueray|43.1
jack|Jack Daniel's|40
jameson|Jameson|40
johnnie|Johnnie Walker|40
ketel|Ketel 1 Jenever|35
bols|Bols|35
campari|Campari|25
aperol|Aperol|11|50
martini|Martini Bianco|14.4|70
jenever|Jenever|35
whisky|Whisky|40
likeur|Likeur|17|50`, `
rood|Rode wijn|13
wit|Witte wijn|12
rose|Rosé|12
prosecco|Prosecco|11|100
champagne|Champagne|12|100|bub
moet|Moët & Chandon|12|100
freixenet|Freixenet Cava|11.5|100
port|Port|20|75|port
sherry|Sherry|17|75|sherry
gluh|Glühwein|10|200|rood`, `
spritz|Aperol Spritz|8
hugo|Hugo|7
gt|Gin-tonic|8|250
baco|Bacardi-cola|7|250|cuba
wodkarb|Wodka Red Bull|7|250|redbull
jackc|Jack-cola|7|250|colag
wodkajus|Wodka-jus|7|250|screw
malibuc|Malibu-cola|5|250|colag
passoaj|Passoã-jus|4|250|sunrise
melk43|Licor 43 met melk|10|150|licor43
mojito|Mojito|9|250
espm|Espresso martini|17|120
porn|Pornstar martini|14|150
marg|Margarita|20|120
daiq|Strawberry daiquiri|13
cosmo|Cosmopolitan|20|120
pina|Piña colada|10|250
sex|Sex on the beach|9|250
sunrise|Tequila sunrise|10|250
negroni|Negroni|24|120
oldf|Old fashioned|32|90
sour|Whiskey sour|16|120
mule|Moscow mule|9|250
dark|Dark 'n Stormy|9|250
long|Long Island iced tea|16|250
bloody|Bloody Mary|9|250
irish|Irish coffee|8|200`, `
water|Water|0|250|water
heineken0|Heineken 0.0|0|330
amstel0|Amstel 0.0|0|300
bavaria0|Bavaria 0.0|0|300
leffe0|Leffe Blond 0.0|0|330
corona0|Corona Cero|0|330
hertogjan0|Hertog Jan 0.0|0|300
jupiler0|Jupiler 0.0|0|330
radler0|Radler 0.0|0|300
bier0|Alcoholvrij bier|0|300|tap
mock|Mocktail|0|250|mojito
cola|Coca-Cola|0|330
colazero|Coca-Cola Zero|0|330
fanta|Fanta|0|330
sprite|Sprite|0|330
icetea|Lipton Ice Tea|0|330
redbull|Red Bull|0
fevertree|Fever-Tree Tonic|0|200
bitterlemon|Bitter lemon|0|200
fernandes|Fernandes|0|330
chocomel|Chocomel|0
fristi|Fristi|0
spa|Spa Blauw|0|500|water
jus|Jus d'orange|0|200
fris|Frisdrank|0|250|colag`];
const ICONEN = 'bier fles rood wit rose shot mix cock nul water'.split(' ');
// Drankjes zonder foto: vorm, kleur fles, kleur etiket, kleur tekst, tekst
window.ETIKET = {
  erdinger: ['b', '#5b2b0e', '#1d3f7a', '#fff', 'Erdinger'], amstel0: ['c', '#f4f4f5', '#c8102e', '#fff', 'Amstel 0.0'],
  brand: ['b', '#5b2b0e', '#c8102e', '#fff', 'Brand'], alfa: ['b', '#5b2b0e', '#0f5a32', '#fff', 'Alfa'], bavaria: ['b', '#5b2b0e', '#123c8c', '#fff', 'Bavaria'],
  gulpener: ['b', '#5b2b0e', '#1f5a34', '#fff', 'Gulpener'], dommelsch: ['b', '#5b2b0e', '#0b3b6f', '#fff', 'Dommelsch'], leffebr: ['b', '#4a200a', '#7a1f12', '#f6d36b', 'Leffe Bruin'],
  chimay: ['b', '#3b1a08', '#1b4f9c', '#fff', 'Chimay'], latrappe: ['b', '#5b2b0e', '#efe2bd', '#3a2a14', 'La Trappe'], wieckse: ['b', '#7a4316', '#f7f3e6', '#1b5faa', 'Wieckse'],
  texels: ['b', '#5b2b0e', '#16406e', '#fff', 'Texels'], kriek: ['b', '#3b0d14', '#b3122b', '#fff', 'Kriek'], tripel: ['b', '#5b2b0e', '#f4e6c1', '#5b2b0e', 'Tripel'], leffe0: ['b', '#5b2b0e', '#2a62b0', '#fff', 'Leffe 0.0'],
  stelz: ['c', '#f7a8bd', '#fff', '#18181b', 'Stëlz'], whiteclaw: ['c', '#f4f4f5', '#18181b', '#fff', 'White Claw'], jillz: ['b', '#e4e8d8', '#d9286f', '#fff', 'Jillz'],
  flugel: ['s', '#d3122f', '#fff', '#d3122f', 'Flügel'], dropshot: ['s', '#1f1f23', '#f4c23c', '#18181b', 'Dropshot'], schrob: ['l', '#6b3a1a', '#f0e3c0', '#3a2414', 'Schrobbelèr'],
  passoa: ['l', '#1f1f23', '#e2225c', '#fff', 'Passoã'], safari: ['l', '#d98a1c', '#7a2b12', '#fff', 'Safari'], pisang: ['l', '#1f9a4a', '#f7e04b', '#14532d', 'Pisang'],
  limoncello: ['l', '#f3d62f', '#fff', '#7a6600', 'Limoncello'], apfelkorn: ['l', '#e8c45a', '#2f7a35', '#fff', 'Apfelkorn'], licor43: ['l', '#e9a91c', '#1f1f23', '#f4d27a', 'Licor 43'], bols: ['l', '#a5652f', '#fff', '#1b3a6b', 'Bols'],
  likeur: ['l', '#8a3b16', '#f0e3c0', '#3a2414', 'Likeur'], fernandes: ['b', '#d3122f', '#fff', '#d3122f', 'Fernandes'], bitterlemon: ['b', '#dfe8a8', '#2f7a35', '#fff', 'Bitter lemon']
};
window.ASSORTIMENT = LIJST.flatMap((t, i) => t.trim().split('\n').map(r => {
  const [id, n, abv, ml, x] = r.split('|'), m = +ml || STD[i], g = GROEPEN[i];
  const sz = MATEN[g].some(s => s[1] == m) ? MATEN[g] : [[id == 'grolsch' ? 'Beugel' : 'Standaard', m], ...MATEN[g]];
  return { id, n, g, abv: +abv, ml: m, sz: [...sz].sort((a, b) => a[1] - b[1]), ph: x && !ICONEN.includes(x) ? x : id, ic: ICONEN.includes(x) ? x : ICOON[i] };
}));
}
