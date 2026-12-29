const CHILICARE_DATA = {
  confidenceOptions: [
    { value: 0, label: "0,0 · Tidak mengalami" },
    { value: 0.4, label: "0,4 · Rendah" },
    { value: 0.6, label: "0,6 · Sedang" },
    { value: 0.8, label: "0,8 · Tinggi" }
  ],
  symptoms: [
    { id: "G01", text: "Akar busuk dan berwarna kecokelatan", expert: 0.6 },
    { id: "G02", text: "Buah dan bunga berguguran", expert: 0.2 },
    { id: "G03", text: "Batang dan daun berwarna gelap", expert: 0.8 },
    { id: "G04", text: "Batang menguning", expert: 0.8 },
    { id: "G05", text: "Bercak cokelat keabu-abuan pada daun", expert: 0.4 },
    { id: "G06", text: "Bercak bulat pada daun dan berlubang", expert: 0.8 },
    { id: "G07", text: "Bercak kering pada daun", expert: 0.6 },
    { id: "G08", text: "Buah mengering dan keriput", expert: 0.6 },
    { id: "G09", text: "Buah memiliki bercak hitam dan membusuk", expert: 0.8 },
    { id: "G10", text: "Daun mati", expert: 0.2 },
    { id: "G11", text: "Daun berwarna hijau tua dan hijau muda", expert: 0.8 },
    { id: "G12", text: "Daun hijau dan mengilap", expert: 0.2 },
    { id: "G13", text: "Daun menggulung ke atas", expert: 0.6 },
    { id: "G14", text: "Daun menguning", expert: 0.4 },
    { id: "G15", text: "Kulit batang mudah terkelupas", expert: 0.8 },
    { id: "G16", text: "Tanaman kerdil", expert: 0.2 },
    { id: "G17", text: "Tanaman tiba-tiba layu", expert: 0.8 },
    { id: "G18", text: "Tanaman tidak berbuah", expert: 0.2 },
    { id: "G19", text: "Batang berwarna cokelat kehitaman", expert: 0.4 },
    { id: "G20", text: "Daun memutih dan menebal", expert: 0.2 },
    { id: "G21", text: "Tulang daun menguning", expert: 0.4 },
    { id: "G22", text: "Ukuran daun lebih kecil", expert: 0.6 }
  ],
  diseases: [
    {
      id: "K001",
      name: "Antraknosa (Patek)",
      shortName: "Antraknosa",
      image: "assets/images/chilli-fruit.jpg",
      imageAlt: "Buah cabai yang tumbuh pada tanaman",
      credit: "Pascal Kings · CC BY-SA 3.0",
      creditUrl: "https://commons.wikimedia.org/wiki/File:Chilli_pepper_plant_2.jpg",
      symptoms: ["G07", "G08", "G09", "G10", "G14"],
      cause: "Jamur Colletotrichum capsici. Menurut Agus et al. (2017), penyakit ini berkembang sangat cepat pada kelembapan udara tinggi (>80%) dengan suhu sekitar 32°C.",
      treatment: "Pisahkan dan musnahkan buah atau bagian tanaman yang terinfeksi agar tidak menular. Jaga jarak tanam agar sirkulasi udara baik dan hindari kelembapan berlebih di area kebun. Untuk pengendalian lanjutan atau fungisida yang tepat, konsultasikan dengan penyuluh atau ahli pertanian."
    },
    {
      id: "K002",
      name: "Bercak Daun Cercospora",
      shortName: "Cercospora",
      image: "assets/images/chilli-plant.jpg",
      imageAlt: "Tanaman cabai dalam pot",
      credit: "Challiyan · CC BY-SA 4.0",
      creditUrl: "https://commons.wikimedia.org/wiki/File:Chilli_plant_2.jpg",
      symptoms: ["G05", "G06", "G07", "G10", "G12"],
      cause: "Jamur Cercospora capsici. Menurut Agus et al. (2017), serangan jamur ini membuat kondisi daun memburuk hingga akhirnya mengering dan gugur.",
      treatment: "Bersihkan daun yang berbercak dan gugur di sekitar tanaman untuk memutus sumber infeksi. Kurangi kelembapan berlebih pada tajuk dengan penyiraman langsung ke pangkal tanah dan atur sirkulasi udara. Konsultasikan ke penyuluh pertanian bila serangan meluas."
    },
    {
      id: "K003",
      name: "Layu Fusarium",
      shortName: "Fusarium",
      image: "assets/images/chilli-kerala.jpg",
      imageAlt: "Tanaman cabai tumbuh di Kerala",
      credit: "Challiyan · CC BY-SA 4.0",
      creditUrl: "https://commons.wikimedia.org/wiki/File:Chilli_in_kerala.jpg",
      symptoms: ["G01", "G14", "G17", "G20"],
      cause: "Jamur Fusarium oxysporum. Menurut Agus et al. (2017), penyebarannya dibantu oleh air, peralatan pertanian, dan aktivitas manusia.",
      treatment: "Isolasi atau cabut tanaman yang layu parah beserta tanah di sekitarnya agar jamur tidak menyebar. Bersihkan dan sterilkan peralatan pertanian setelah digunakan, perbaiki drainase tanah, dan lakukan rotasi tanaman. Konsultasikan penanganan tanah dengan penyuluh setempat."
    },
    {
      id: "K004",
      name: "Virus Gemini / Virus Kuning",
      shortName: "Gemini Virus",
      image: "assets/images/chilli-flower.jpg",
      imageAlt: "Bunga pada tanaman cabai",
      credit: "Miguel Angel Omaña Rojas · CC BY 4.0",
      creditUrl: "https://commons.wikimedia.org/wiki/File:Chilli_plant_flower.jpg",
      symptoms: ["G04", "G13", "G14", "G16", "G18", "G20"],
      cause: "Virus Gemini yang ditularkan oleh kutu kebul (Bemisia tabaci). Menurut Agus et al. (2017), serangga dewasa pembawa virus dapat menularkannya sepanjang hidup saat menghisap tanaman sehat.",
      treatment: "Kendalikan vektor kutu kebul sedini mungkin (misalnya dengan perangkap kuning atau jaring pelindung di pembibitan), bersihkan gulma inang di sekitar lahan, dan pisahkan tanaman yang terinfeksi berat agar tidak menular ke tanaman sehat. Gunakan benih sehat dan konsultasikan ke ahli pertanian."
    },
    {
      id: "K005",
      name: "Busuk Phytophthora",
      shortName: "Phytophthora",
      image: "assets/images/chilli-paper.jpg",
      imageAlt: "Buah cabai yang tumbuh pada tanaman",
      credit: "Pascal Kings · CC BY-SA 3.0",
      creditUrl: "https://commons.wikimedia.org/wiki/File:Chilli_pepper_plant_2.jpg",
      symptoms: ["G01", "G02", "G03", "G15", "G19"],
      cause: "Jamur Phytophthora capsici dan Phytophthora infestans. Menurut Agus et al. (2017), penyakit ini berkembang cepat pada kelembapan tinggi (seperti musim hujan) dan suhu relatif rendah (16–24°C).",
      treatment: "Pastikan drainase lahan baik agar air tidak menggenang di sekitar perakaran, pangkas bagian tanaman yang busuk, dan musnahkan sisa tanaman yang terinfeksi. Hindari penyiraman berlebihan pada sore/malam hari. Konsultasikan ke penyuluh pertanian untuk penanganan lanjutan."
    },
    {
      id: "K006",
      name: "Mosaik",
      shortName: "Mosaik",
      image: "assets/images/chilli-pot.jpg",
      imageAlt: "Tanaman cabai dalam pot",
      credit: "Netha Hussain · CC BY-SA 4.0",
      creditUrl: "https://commons.wikimedia.org/wiki/File:Chilli_plant_in_a_pot_20.jpg",
      symptoms: ["G11", "G16", "G21", "G22"],
      cause: "Mosaic Virus (MV). Menurut Agus et al. (2017), virus ini masuk ke jaringan tanaman melalui luka, lalu berkembang biak dan menyebar secara sistemik ke seluruh jaringan.",
      treatment: "Pisahkan tanaman yang menunjukkan gejala berat agar tidak menjadi sumber penularan. Hindari melukai tanaman sehat saat perawatan, cuci tangan dan alat kerja setelah menyentuh tanaman sakit, serta kendalikan serangga vektor. Gunakan benih bebas virus untuk penanaman berikutnya."
    }
  ]
};
