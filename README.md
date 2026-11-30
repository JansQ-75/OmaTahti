
# OmaTahti – Asynchronous Remote Rehabilitation

OmaTahti on asynkronisen etäkuntoutuksen sovellusprototyyppi, jonka tavoitteena on mahdollistaa kuntoutuminen joustavasti omaan tahtiin.

Sovelluksen ideana on tarjota vaihtoehto perinteisille reaaliaikaisille etävastaanotoille. Kuntoutuja voi harjoitella itsenäisesti silloin, kun se sopii omaan arkeen, ja fysioterapeutti voi seurata kuntoutumisen etenemistä sekä antaa palautetta ilman, että jokainen kohtaaminen edellyttää samanaikaista videoyhteyttä.

Projektin ensimmäinen demoversio on toteutettu [Lovable](https://lovable.dev/)-kehitysalustalla. Sovelluksen lähdekoodi on yhdistetty GitHubiin, mikä mahdollistaa projektin jatkokehityksen myös paikallisessa kehitysympäristössä.

<p align="center">
  <img src="src\assets\frontpage.png" alt="OmaTahdin etusivu" width="500">
</p>

## Projektin tavoitteet

OmaTahdin tavoitteena on:

- Mahdollistaa kuntoutuminen ajasta ja paikasta riippumatta.
- Tarjota yksilöllisiä harjoitusohjelmia kuntoutujan lähtötilanteen perusteella.
- Tukea kuntoutujan motivaatiota ja sitoutumista harjoitteluun.
- Mahdollistaa kuntoutumisen etenemisen seuranta.
- Hyödyntää tekoälyä kuntoutujan lähtötilanteen arvioinnissa, harjoittelun ohjauksessa ja oireiden seurannassa.
- Helpottaa kuntoutujan ja fysioterapeutin välistä yhteydenpitoa.
- Tehostaa fysioterapeuttien ajankäyttöä ja parantaa kuntoutuspalveluiden saavutettavuutta.

## Sovelluksen toimintaperiaate

OmaTahdin kuntoutuspolku rakentuu seuraavista vaiheista:

1. **Alkukartoitus:** Kuntoutuja vastaa vammaa ja toimintakykyä koskeviin kysymyksiin.
2. **Lähtötilanteen arviointi:** Liikkeiden arviointia hyödynnetään kuntoutujan lähtötason hahmottamisessa.
3. **Harjoitusohjelman muodostaminen:** Alkukartoituksen perusteella muodostetaan kuntoutujalle kohdennettu harjoitusohjelma.
4. **Itsenäinen harjoittelu:** Kuntoutuja suorittaa harjoituksia ohjevideoiden ja muiden ohjeiden avulla.
5. **Seuranta ja palaute:** Kuntoutuja seuraa omaa kehitystään harjoittelun aikana. AI-avusteinen ohjaus ja oireiden seuranta tukevat kuntoutumista, ja fysioterapeutin tuki on saatavilla tarvittaessa.

Tavoitteena on mahdollistaa itsenäinen ja joustava kuntoutuminen sekä tarjota kuntoutujalle tukea koko kuntoutusprosessin ajan. Fysioterapeutti voi seurata kuntoutumisen etenemistä ja kohdentaa tukea sitä tarvitseville kuntoutujille.

### Fysioterapeutin näkymä

Fysioterapeutin näkymä tarjoaa kokonaiskuvan asiakkaiden kuntoutumisen etenemisestä. Tekoälyn tuottamat tiivistelmät helpottavat asiakkaiden tilanteiden hahmottamista, ja etusivun näkymä tukee asiakkaiden priorisointia sekä niiden asiakkaiden tunnistamista, jotka tarvitsevat lisätukea. Tavoitteena on helpottaa kuntoutumisen seurantaa ja auttaa kohdentamaan fysioterapeutin aikaa tehokkaammin.

## Teknologiat

Projektissa käytetään seuraavia teknologioita ja työkaluja:

| Teknologia | Käyttötarkoitus |
|---|---|
| React | Käyttöliittymän rakentaminen |
| TypeScript | Tyypitetty JavaScript |
| TanStack Start | Sovelluksen rakenne ja reititys |
| Vite | Kehityspalvelin ja sovelluksen build |
| Tailwind CSS | Käyttöliittymän tyylittely |
| MediaPipe Tasks Vision | Kamerapohjainen liikkeiden analysointi |
| Bun | JavaScript-ajonaikainen ympäristö ja paketinhallinta |
| GitHub | Lähdekoodin versionhallinta |
| Lovable | Ensimmäisen demoversion toteutus |

## Projektin rakenne ja kehitysympäristö

Sovellus on toteutettu React- ja TypeScript-pohjaisena projektina. TanStack Start huolehtii sovelluksen rakenteesta ja reitityksestä, ja Vite toimii kehitysympäristönä.

Projektissa käytetään Lovablen ylläpitämää `@lovable.dev/vite-tanstack-config`-konfiguraatiota. Se sisältää valmiiksi tarvittavat Vite- ja TanStack-asetukset.

Riippuvuuksien hallintaan käytetään Bunia ja projektin `bun.lock`-lukitustiedostoa.

## Paikallinen käyttöönotto

### Vaatimukset

Paikalliseen kehittämiseen tarvitaan:

- [Bun](https://bun.sh/)
- [Git](https://git-scm.com/)
- Koodieditori, esimerkiksi [Visual Studio Code](https://code.visualstudio.com/)

Tarkista Bun-asennus komennolla:

```bash
bun --version
```

### 1. Kloonaa projekti

Avaa terminaali ja suorita:

```bash
git clone https://github.com/JansQ-75/OmaTahti.git
```

Siirry projektikansioon:

```bash
cd OmaTahti
```

### 2. Asenna riippuvuudet

Asenna projektin tarvitsemat paketit:

```bash
bun install
```

Bun hyödyntää projektin `bun.lock`-lukitustiedostoa riippuvuuksien versioiden yhdenmukaistamiseen.

### 3. Käynnistä sovellus paikallisesti

Käynnistä kehityspalvelin:

```bash
bun run dev
```

Terminaali ilmoittaa paikallisen osoitteen, josta sovellus on avattavissa selaimessa.

Avaa terminaalissa ilmoitettu osoite selaimessa.

### 4. Sovelluksen testaaminen puhelimella

Sovellusta voidaan testata myös puhelimen selaimessa paikallisen lähiverkon kautta. Erillistä Wi-Fi-verkkoa ei tarvita, sillä puhelimen mobiilitukiasemaa voidaan käyttää verkkoyhteyden muodostamiseen.

1. Ota puhelimen mobiilitukiasema käyttöön.
2. Yhdistä tietokone puhelimen jakamaan verkkoon.
3. Käynnistä kehityspalvelin sallimalla yhteydet myös lähiverkosta:

```bash
bun run dev -- --host 0.0.0.0
```

4. Selvitä tietokoneen paikallinen IP-osoite. Windowsissa osoitteen saa komennolla:

```bash
ipconfig
```

5. Etsi aktiivisen verkkoyhteyden IPv4-osoite.
6. Avaa puhelimen selaimessa seuraava osoite:

```text
http://TIETOKONEEN-IP:PORTTI
```

Korvaa osoite tietokoneen omalla IPv4-osoitteella ja käytä terminaalissa ilmoitettua porttia.

**Huomio kameran käytöstä:** Puhelimen selaimet edellyttävät kameran käyttöön yleensä suojattua HTTPS-yhteyttä. Paikallisessa lähiverkossa käytettävä HTTP-osoite ei välttämättä mahdollista kameran käyttöä. Kameratoimintojen testaamiseen voidaan tarvita erillinen HTTPS-yhteys esimerkiksi tunnelointipalvelun avulla.

## Projektin tila

OmaTahti on Demola-projektissa kehitetty asynkronisen etäkuntoutuksen sovellusprototyyppi. Prototyypin tarkoituksena on havainnollistaa konseptin toimintaa, käyttäjäkokemusta ja asynkronisen kuntoutuksen mahdollisuuksia sekä kuntoutujan että fysioterapeutin näkökulmasta.

Ensimmäinen demoversio on toteutettu Lovable-kehitysalustalla, ja projektia jatkokehitetään GitHubiin yhdistetyssä kehitysympäristössä.

Prototyyppi ei ole tuotantokäyttöön tarkoitettu terveydenhuollon sovellus. Sen ominaisuuksia kehitetään ja testataan projektin edetessä, eikä kaikkia suunniteltuja toimintoja ole välttämättä vielä toteutettu.

## Linkit

- [GitHub-repositorio](https://github.com/JansQ-75/OmaTahti)
- [Lovable-demo](https://oma-tahti-kindling.lovable.app/)

## Projektin dokumentaatio

📄 [Tutustu projektin loppuraporttiin (PDF)](src/assets/OmaTahti-Portfolio%20(1).pdf)
