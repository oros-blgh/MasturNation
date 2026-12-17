/*
  MasturNation művészek listája.

  Új művész hozzáadása: másold le az egyik blokkot (a { ... }, között),
  írd át az adatokat, és kész. Az oldal magától kirakja a kártyát,
  és felveszi a lábléc listájába is.

  slug      egyedi, kisbetűs, szóköz nélküli azonosító (pl. "lil-csoves")
  name      a név nagyban a kártyán
  sub       kisebb sor a név alatt (nem kötelező)
  spotify   Spotify link (nem kötelező, ha nincs, a gomb nem jelenik meg)
  soundcloud  SoundCloud link (nem kötelező)
  coverAlt  a kép rövid leírása felolvasóprogramoknak (nem kötelező)
  cover     borítókép fájlneve, pl. "lil-csoves.jpg" (a repó gyökerébe töltsd fel).
            Ha a fájl nincs ott, vagy üresen hagyod, a név kerül a csempére.
*/
window.ARTISTS = [
  {
    slug: "lil-csoves",
    name: "Lil Csöves",
    sub: "a csepeli híd alól",
    spotify: "https://open.spotify.com/artist/2QrGyj9EOUIntJ3tgT8rlj",
    soundcloud: "https://on.soundcloud.com/0iQC96zLNVkpWypc37",
    cover: "lil-csoves.jpg",
    coverAlt: "Lil Csöves borítóképe: napkorong és piramis egy tenyéren, csillagos háttér előtt"
  }
];
