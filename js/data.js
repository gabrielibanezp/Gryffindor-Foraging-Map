/*
  DATA RUTE — edit file ini aja kalau mau ganti teks / posisi titik.
  Posisi pakai koordinat PIXEL di gambar peta (765 x 960):
    x = dari kiri, y = dari atas.
  Tips: buka website dengan tambahan  #edit  di akhir URL (contoh: index.html#edit),
  lalu klik di peta -> muncul koordinat x,y yang bisa lo copy ke sini.
*/
window.MAP_INFO = {
  width: 765,
  height: 960,
  base: "assets/map-clean.jpg",
  original: "assets/map-original.jpg",
};

window.ROUTES = [
  {
    id: "leech",
    name: "Leech",
    icon: "assets/icon-leech.png",
    color: "#ffdd33",
    overlay: "assets/route-leech.png",
    summary:
      "Nyusurin pinggir air dari danau kastil sampai ujung selatan Clagmar Coast.",
    steps: [
      {
        x: 352, y: 256,
        title: "Floo ke area kastil",
        text: "Floo bebas, yang penting di area kastil Hogwarts (South Hogwarts Region). Dari situ turun ke danau di samping kastil.",
      },
      {
        x: 404, y: 290,
        title: "Kelilingi pinggir danau",
        text: "Susuri pinggir danau ikutin garis kuning. Leech ada di pinggir-pinggir air.",
      },
      {
        x: 378, y: 385,
        title: "Ujung selatan danau → ikut sungai",
        text: "Dari ujung selatan danau, lanjut turun ke selatan ngikutin aliran sungai.",
      },
      {
        x: 381, y: 468,
        title: "Lewat Hogwarts Valley",
        text: "Terus ikutin sungai lurus ke selatan lewat Hogwarts Valley.",
      },
      {
        x: 345, y: 560,
        title: "South Sea Bog → ke pantai barat daya",
        text: "Sampai South Sea Bog, belok ke barat daya sampai ujung garis di pantai.",
      },
      {
        x: 414, y: 592,
        title: "Coastal Cavern → Poidsear Coast",
        text: "Lanjut dari Coastal Cavern, susuri pinggir pantai turun ke Poidsear Coast.",
      },
      {
        x: 540, y: 640,
        title: "Puterin Poidsear & Marunweem Lake",
        text: "Ikutin semua cabang garis di sekitar Poidsear Coast dan Marunweem Lake.",
      },
      {
        x: 520, y: 805,
        title: "Muter Manor Cape",
        text: "Turun ke Manor Cape, kelilingi pinggir airnya sesuai garis.",
      },
      {
        x: 650, y: 828,
        title: "Cragcroftshire",
        text: "Lanjut ke timur lewat Cragcroftshire.",
      },
      {
        x: 655, y: 900,
        title: "Clagmar Coast — selesai!",
        text: "Kelilingi pinggir Clagmar Coast. Rute Leech selesai. Lanjut rute Egg di area yang sama.",
      },
    ],
  },
  {
    id: "egg",
    name: "Egg",
    icon: "assets/icon-egg.png",
    color: "#ff8028",
    overlay: "assets/route-egg.png",
    summary:
      "Ada 4 spot di jalan (Feldcroft, Selatan Feldcroft, South Sea Bog, Cragcroftshire) + area utama Clagmar Coast. Di Clagmar WAJIB lewatin SEMUA garis oranye.",
    steps: [
      {
        x: 245, y: 500, radius: 32,
        title: "Spot Feldcroft Region",
        text: "Di area Feldcroft Region (sekitar & utara tulisan Feldcroft) banyak telur. Sisir area lingkarannya sebelum lanjut ke selatan.",
      },
      {
        x: 255, y: 572, radius: 18,
        title: "Spot Selatan Feldcroft",
        text: "Di selatan gunung bersalju Feldcroft, deket reruntuhan & pinggir pantai, juga ada telur.",
      },
      {
        x: 290, y: 600, radius: 16,
        title: "Spot South Sea Bog",
        text: "Di barat daya South Sea Bog, deket pantai, lumayan banyak telur. Sekalian mampir pas lewat rute Leech.",
      },
      {
        x: 627, y: 801, radius: 16,
        title: "Spot Cragcroftshire",
        text: "Di area Cragcroftshire juga lumayan banyak telur. Sisir area lingkarannya.",
      },
      {
        x: 590, y: 828,
        title: "Masuk area Clagmar Coast",
        text: "Pergi ke Clagmar Coast (bisa lanjut langsung dari akhir rute Leech).",
      },
      {
        x: 625, y: 868,
        title: "Sapu semua garis oranye",
        text: "Lewatin SEMUA garis oranye satu per satu, bolak-balik. Jangan skip, telurnya kesebar di sepanjang garis.",
      },
      {
        x: 582, y: 918,
        title: "Cek ujung selatan",
        text: "Pastiin garis paling bawah (ujung selatan) juga udah dilewatin. Selesai!",
      },
    ],
  },
];

