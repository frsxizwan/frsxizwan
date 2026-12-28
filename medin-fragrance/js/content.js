/* ==========================================================================
   MÉDIN FRAGRANCE: EVERYTHING YOU CAN EDIT IS IN THIS FILE
   --------------------------------------------------------------------------
   en = English, ms = Bahasa Malaysia. Change the words between the quotes.
   A "\n" inside a title starts a new line.
   Pictures live in /assets. Each product uses its slug as the file name:
     assets/bottle/harimau.webp   bottle, transparent background
     assets/tube/harimau.webp     tube, transparent background
     assets/art/harimau.webp      the portrait on the label
     assets/scene/harimau.webp    the full square artwork
   ========================================================================== */
window.MEDIN = {

  /* ---------- 1. Business details ---------- */
  settings: {
    brand: "MÉDIN Fragrance",
    startLanguage: "en",
    email: "medinfragrance@gmail.com",
    price: "RM89",
    size: "50 ml",
    boutique: { name: "Medin Boutique 2.0", lines: ["StarParc Point, Setapak", "Kuala Lumpur"], map: "https://www.google.com/maps/search/?api=1&query=Medin+Boutique+StarParc+Point+Setapak" },
    shops: [
      { name: "TikTok Shop", url: "https://www.tiktok.com/@medinfragrance" },
      { name: "Shopee", url: "https://shopee.com.my/search?keyword=medin%20fragrance" }
    ],
    social: [
      { name: "Instagram", url: "https://www.instagram.com/medinfragrance" },
      { name: "TikTok", url: "https://www.tiktok.com/@medinfragrance" },
      { name: "Threads", url: "https://www.threads.com/@medinfragrance" },
      { name: "Facebook", url: "https://www.facebook.com/medinfragrance/" }
    ]
  },

  /* ---------- 2. Menu and small labels ---------- */
  ui: {
    menu: { en: "Menu", ms: "Menu" },
    close: { en: "Close", ms: "Tutup" },
    home: { en: "Home", ms: "Utama" },
    collection: { en: "Collection", ms: "Koleksi" },
    notes: { en: "Notes", ms: "Nota" },
    experience: { en: "Experience", ms: "Pengalaman" },
    about: { en: "About", ms: "Tentang" },
    contact: { en: "Contact", ms: "Hubungi" },
    shop: { en: "Shop", ms: "Beli" },
    privacy: { en: "Privacy and cookies", ms: "Privasi dan kuki" },
    skip: { en: "Skip to content", ms: "Terus ke kandungan" },
    language: { en: "Language", ms: "Bahasa" },
    discover: { en: "Discover the scent", ms: "Kenali haruman" },
    drag: { en: "Drag", ms: "Tarik" },
    previous: { en: "Previous", ms: "Sebelum" },
    next: { en: "Next", ms: "Seterusnya" },
    size: { en: "Size", ms: "Saiz" },
    scent: { en: "Scent", ms: "Haruman" },
    note: { en: "Note", ms: "Nota" },
    foundIn: { en: "Found in", ms: "Terdapat dalam" },
    wear: { en: "How to wear it", ms: "Cara pakai" },
    buy: { en: "Where to buy", ms: "Tempat beli" },
    follow: { en: "Follow us", ms: "Ikuti kami" },
    boutique: { en: "Boutique", ms: "Butik" },
    online: { en: "Online", ms: "Dalam talian" },
    where: { en: "Where", ms: "Di mana" },
    visit: { en: "The visit", ms: "Kunjungan" },
    find: { en: "What you'll find", ms: "Apa yang ada" },
    female: { en: "Female", ms: "Wanita" },
    male: { en: "Male", ms: "Lelaki" },
    unisex: { en: "Unisex", ms: "Uniseks" },
    others: { en: "The other\nscents", ms: "Haruman\nyang lain" },
    question: {
      en: "Do you have a question, or would you like to know more about a scent? Drop us a line and we'll be glad to help.",
      ms: "Ada soalan, atau ingin tahu lebih lanjut tentang sesuatu haruman? Hantarkan e-mel dan kami sedia membantu."
    },
    wearText: {
      en: "Spray on the wrists, neck and collar, then let it dry on its own. Keep the bottle in its tube, away from heat and sunlight.",
      ms: "Sembur pada pergelangan tangan, leher dan kolar, kemudian biarkan kering sendiri. Simpan botol di dalam tiubnya, jauh dari haba dan cahaya matahari."
    }
  },

  /* ---------- 3. Pages ---------- */
  pages: {

    home: {
      ring: "Jenama lokal haruman terpaling Malaysia",
      hint: { en: "Scroll to discover", ms: "Skrol untuk teroka" },
      /* the scents that ride on the flower, in order */
      slider: ["harimau", "dayang", "agogo", "bidasari", "helang", "tunteja", "bujang", "musang", "mahsuri", "teruna", "gajah", "prameswari", "jefri", "kirana", "beruang"]
    },

    collection: {
      title: { en: "Collection", ms: "Koleksi" },
      cover: "srikandi",
      statement: { en: "Our stories,\none bottle\nat a time.", ms: "Kisah kita,\nsebotol\ndemi sebotol." },
      intro: {
        en: "Every MÉDIN scent begins with someone, or something, Malaysians already know: a heroine from the old tales, a face from the silver screen, an animal from the rainforest. Each bottle comes in its own illustrated tube.",
        ms: "Setiap haruman MÉDIN bermula dengan sesuatu yang rakyat Malaysia sudah kenal: srikandi dari kisah lama, wajah dari layar perak, haiwan dari hutan hujan. Setiap botol hadir dalam tiub berilustrasi tersendiri."
      },
      outro: "teruna"
    },

    notes: {
      title: { en: "Notes", ms: "Nota" },
      cover: "garden",
      statement: { en: "What the\nbottle holds", ms: "Isi di\ndalam botol" },
      intro: {
        en: "Kesidang and jasmine, civet and oakmoss, dragon fruit and coconut water. Start with a note you love and see which scents carry it.",
        ms: "Kesidang dan melur, civet dan lumut oak, buah naga dan air kelapa. Mulakan dengan nota kegemaran anda dan lihat haruman yang membawanya."
      },
      /* "notes" must be spelled exactly as in the products below.
         The list of scents for each note is worked out for you. */
      families: [
        {
          id: "fruit", label: { en: "Fruit", ms: "Buah" }, title: { en: "Citrus\n& fruit", ms: "Sitrus\n& buah" },
          text: {
            en: "The bright opening. Bergamot, lemon and orange lift a scent in its first minutes; mango, pineapple and pitahaya bring the fruit stall home.",
            ms: "Pembukaan yang cerah. Bergamot, lemon dan oren menaikkan haruman pada minit pertama; mangga, nanas dan buah naga membawa pulang gerai buah."
          },
          notes: ["Bergamot", "Lemon", "Orange", "Bitter orange", "Strawberry", "Raspberry", "Peach", "Pear", "Pineapple", "Mango"],
          gallery: ["ratna", "kesuma", "lelamanja", "beruk", "agogo"]
        },
        {
          id: "flowers", label: { en: "Flowers", ms: "Bunga" }, title: { en: "Flowers", ms: "Bunga" },
          text: {
            en: "Garden and kampung flowers sit at the heart of the SriKandi scents, from tuberose and magnolia to hibiscus, the flower in our mark.",
            ms: "Bunga taman dan bunga kampung menjadi jantung haruman SriKandi, dari sundal malam dan magnolia hingga bunga raya, bunga pada logo kami."
          },
          notes: ["Jasmine", "Kesidang", "Magnolia", "Rose", "Tuberose", "Lily", "Gardenia", "Freesia", "Neroli", "Honeysuckle", "Lavender", "Hibiscus"],
          gallery: ["prameswari", "ratu", "tunfatimah", "bidasari", "baiduri"]
        },
        {
          id: "woods", label: { en: "Woods", ms: "Kayu" }, title: { en: "Woods\n& musk", ms: "Kayu\n& kasturi" },
          text: {
            en: "What stays on the collar at the end of the day. Oakmoss, leather and civet give Zoo Malaya its animal side; sandalwood and amber keep it warm.",
            ms: "Yang tinggal pada kolar di hujung hari. Lumut oak, kulit dan civet memberi Zoo Malaya sisi haiwannya; cendana dan ambar mengekalkan kehangatan."
          },
          notes: ["Musk", "White musk", "Civet", "Oakmoss", "Sandalwood", "Amber", "Ambroxan", "Leather", "Tobacco"],
          gallery: ["kuda", "harimau", "nona", "gajah", "musang"]
        },
        {
          id: "sweet", label: { en: "Sweet", ms: "Manis" }, title: { en: "Sweet\n& spice", ms: "Manis\n& rempah" },
          text: {
            en: "Vanilla, caramel and praline from the dessert table; star anise, cardamom and cinnamon from the kitchen shelf.",
            ms: "Vanila, karamel dan praline dari meja pencuci mulut; bunga lawang, buah pelaga dan kayu manis dari rak dapur."
          },
          notes: ["Vanilla", "Caramel", "Chocolate", "Praline", "Honey", "Coffee", "Black tea", "Star anise", "Cardamom", "Cinnamon"],
          gallery: ["danganum", "bujang", "dayang", "antara", "primadona"]
        }
      ]
    },

    experience: {
      title: { en: "Experience", ms: "Pengalaman" },
      cover: "shop",
      statement: { en: "Come in,\nsmell\neverything.", ms: "Masuklah,\nhidu\nsemuanya." },
      intro: {
        en: "A label tells you the notes. Your skin tells you the rest. Try the scents at the boutique in Setapak, find us at a fair, or order online and open the tube at home.",
        ms: "Label memberitahu notanya. Kulit anda menceritakan selebihnya. Cuba haruman di butik kami di Setapak, jumpa kami di pameran, atau pesan dalam talian dan buka tiubnya di rumah."
      },
      bandTitle: { en: "Three ways\nto find\nyour scent", ms: "Tiga cara\nmencari\nharuman" },
      bandLabels: [{ en: "Try it\non skin", ms: "Cuba\npada kulit" }, { en: "Take the\ntube home", ms: "Bawa pulang\ntiubnya" }],
      cards: [
        {
          title: { en: "Medin Boutique 2.0", ms: "Medin Boutique 2.0" },
          image: "assets/cover/shop.webp",
          where: { en: "StarParc Point, Setapak, Kuala Lumpur", ms: "StarParc Point, Setapak, Kuala Lumpur" },
          visit: { en: "Walk in and try the scents side by side. Bring a memory, an occasion or just a mood, and work from there.", ms: "Singgah dan cuba haruman sebelah-menyebelah. Bawa kenangan, majlis atau sekadar suasana hati, dan mulakan dari situ." },
          find: { en: "The current series in 50 ml, each in its own illustrated tube.", ms: "Siri semasa dalam saiz 50 ml, setiap satu dalam tiub berilustrasi tersendiri." }
        },
        {
          title: { en: "Online, to your door", ms: "Dalam talian, ke pintu rumah" },
          image: "assets/cover/poster-bidasari.webp",
          where: { en: "TikTok Shop and Shopee Malaysia", ms: "TikTok Shop dan Shopee Malaysia" },
          visit: { en: "A 50 ml bottle is around RM89 on TikTok Shop. Shopee also carries smaller sizes when you want to try before you commit.", ms: "Sebotol 50 ml sekitar RM89 di TikTok Shop. Shopee turut menawarkan saiz lebih kecil jika anda ingin mencuba dahulu." },
          find: { en: "The latest releases, and smaller 15 to 30 ml sizes on Shopee.", ms: "Keluaran terkini, serta saiz kecil 15 hingga 30 ml di Shopee." }
        },
        {
          title: { en: "Pop-ups and fairs", ms: "Pop-up dan pameran" },
          image: "assets/cover/poster-flanker.webp",
          where: { en: "Dates on Instagram @medinfragrance", ms: "Tarikh di Instagram @medinfragrance" },
          visit: { en: "We set up at fragrance expos and pop-ups. Come and meet the people behind the bottles.", ms: "Kami membuka gerai di ekspo haruman dan pop-up. Datang bertemu mereka di sebalik botol-botol ini." },
          find: { en: "New series to smell in person, and the full set of illustrations up close.", ms: "Siri baharu untuk dihidu sendiri, dan ilustrasi penuh dari dekat." }
        }
      ]
    },

    about: {
      title: { en: "About", ms: "Tentang" },
      cover: "sja",
      statement: { en: "Perfume with\na Malaysian\naccent, since 2015", ms: "Haruman\nberloghat Malaysia\nsejak 2015" },
      intro: {
        en: "Fitri Pahimi founded MÉDIN in 2015. The scents take their names, their stories and their pictures from Malaysia: its folklore, its films, its landmarks and its wildlife.",
        ms: "Fitri Pahimi mengasaskan MÉDIN pada tahun 2015. Nama, kisah dan gambarnya datang dari Malaysia: cerita rakyat, filem, mercu tanda dan hidupan liarnya."
      },
      scatter: { en: "It isn't only a perfume,\nit's a story\nyou can wear.", ms: "Bukan sekadar minyak wangi,\nini kisah\nyang boleh dipakai." },
      shapes: ["hornbill", "hibiscus", "rose", "honey"],
      story: {
        en: "One series brings back the heroines: Mahsuri, Tun Teja, Tun Fatimah, Dang Anum. Another returns to the studio at Jalan Ampas and the golden age of Malay cinema. A third dresses the tiger, the elephant and the eagle in batik and opens a zoo. Each has its own cast, its own colours and its own hand-drawn world.",
        ms: "Satu siri menghidupkan semula para srikandi: Mahsuri, Tun Teja, Tun Fatimah, Dang Anum. Satu lagi kembali ke studio di Jalan Ampas dan zaman kegemilangan filem Melayu. Yang ketiga memakaikan batik pada harimau, gajah dan helang lalu membuka sebuah zoo. Setiap satu ada watak, warna dan dunia lukisan tangannya sendiri."
      },
      band: "flanker",
      bandCaption: { en: "SriKandi,\nthe women of legend.", ms: "SriKandi,\nwanita dalam lagenda." },
      closing: {
        en: "The bottle is clear and the tube is white, so the drawing does the talking. Keep the tube: it's half the story.",
        ms: "Botolnya jernih dan tiubnya putih supaya lukisan yang berbicara. Simpan tiubnya: ia separuh daripada cerita."
      },
      closingImage: "poster-zoo"
    },

    contact: {
      title: { en: "Contact", ms: "Hubungi" },
      lead: { en: "Every scent starts\nwith a conversation.", ms: "Setiap haruman bermula\ndengan perbualan." },
      /* what falls into the pile: bottle:, tube:, art: or cut: + file name */
      pile: ["bottle:harimau", "art:dayang", "cut:rose", "tube:agogo", "art:musang", "bottle:helang", "cut:hibiscus", "art:tunteja", "cut:lemon", "bottle:gajah", "art:kirana", "tube:bidasari", "cut:honey", "art:jefri"]
    },

    privacy: {
      title: { en: "Privacy", ms: "Privasi" },
      text: {
        en: ["This website sets no cookies, runs no analytics and has no forms, so it collects nothing about you.", "Links to TikTok, Shopee, Instagram, Threads, Facebook and Google Maps open those services, which follow their own privacy policies.", "Questions about privacy? Write to medinfragrance@gmail.com."],
        ms: ["Laman web ini tidak menggunakan kuki, tidak menjalankan analitik dan tiada borang, jadi ia tidak mengumpul apa-apa tentang anda.", "Pautan ke TikTok, Shopee, Instagram, Threads, Facebook dan Google Maps membuka perkhidmatan tersebut, yang mengikut dasar privasi masing-masing.", "Ada soalan tentang privasi? Tulis kepada medinfragrance@gmail.com."]
      }
    }
  },

  /* ---------- 4. Series, in the order they appear on the Collection page ----------
     layout: "cover" = picture + text, then a row of cards
             "pair"  = two cards + text
             "band"  = full-width picture with the title behind the people
             "table" = centred text, wide picture, table, then a row of cards */
  series: [
    {
      id: "srikandi", layout: "cover", image: "flanker",
      label: { en: "SriKandi", ms: "SriKandi" }, name: "SriKandi", title: { en: "SriKandi", ms: "SriKandi" },
      text: {
        en: "Heroines, princesses and court beauties of Malay history and legend, each on her own postage stamp. Fifteen scents, from Mahsuri's coconut and musk to Dang Anum's chocolate and violet, and every label carries a line of verse.",
        ms: "Srikandi, puteri dan jelitawan istana dalam sejarah dan lagenda Melayu, setiap seorang di atas setemnya sendiri. Lima belas haruman, dari kelapa dan kasturi Mahsuri hingga coklat dan violet Dang Anum, dengan sebaris puisi pada setiap label."
      }
    },
    {
      id: "teruna-dara", layout: "pair",
      label: { en: "Teruna & Dara", ms: "Teruna & Dara" }, name: "Teruna & Dara", title: { en: "Teruna\n& Dara", ms: "Teruna\n& Dara" },
      text: {
        en: "A young man, a young woman and a garden in full bloom. Teruna opens on pear and lavender, then settles into cinnamon and vanilla.",
        ms: "Seorang teruna, seorang dara dan taman yang sedang mekar. Teruna dibuka dengan pir dan lavender, lalu reda menjadi kayu manis dan vanila."
      }
    },
    {
      id: "jalanampas", layout: "band", image: "sja-cast",
      label: { en: "Jalan Ampas", ms: "Jalan Ampas" }, name: "Studio Jalan Ampas", title: { en: "Jalan\nAmpas", ms: "Jalan\nAmpas" },
      text: {
        en: "Nine scents for the golden age of Malay cinema and the studio at Jalan Ampas. Hand-lettered titles, matinee colours and a cast you can recognise from across the room, in a lighter Eau de Toilette.",
        ms: "Sembilan haruman untuk zaman kegemilangan filem Melayu dan studio di Jalan Ampas. Tajuk bertulisan tangan, warna panggung dan barisan pelakon yang mudah dikenali, dalam Eau de Toilette yang lebih ringan."
      }
    },
    {
      id: "zoo", layout: "table", image: "zoo-top",
      label: { en: "Zoo Malaya", ms: "Zoo Malaya" }, name: "Zoo Malaya", title: { en: "Zoo\nMalaya", ms: "Zoo\nMalaya" },
      text: {
        en: "Malaysian wildlife in batik and floral shirts. The tiger wears bergamot and civet, the elephant lavender and oakmoss, and the bear, of course, honey.",
        ms: "Hidupan liar Malaysia berbaju batik dan kemeja berbunga. Harimau memakai bergamot dan civet, gajah lavender dan lumut oak, dan beruang, sudah tentu, madu."
      }
    }
  ],

  /* ---------- 5. Products ----------
     style: "unisex", "female" or "male".   color: the background behind the bottle.
     quote: the verse printed on the label (leave out if there is none). */
  products: [
    /* SriKandi, limited edition */
    { slug: "mayangsari", name: "Mayang Sari", series: "srikandi", type: "Eau de Parfum", style: "female", color: "#F08A2C", notes: ["Lemon", "Bergamot", "Black tea", "White tea", "Amber"],
      quote: "Di negaraku, kamulah ibu kotanya. Kota paling tepat untuk kamu jatuh cinta.",
      text: { en: "Lemon and bergamot poured over black and white tea, with amber at the bottom of the cup.", ms: "Lemon dan bergamot dituang ke atas teh hitam dan teh putih, dengan ambar di dasar cawan." } },
    { slug: "danganum", name: "Dang Anum", series: "srikandi", type: "Eau de Parfum", style: "female", color: "#7A3320", notes: ["Chocolate", "Violet", "Magnolia", "Musk"],
      quote: "Suatu hari ku hantar rindu pergi bekendara, melewati lintasan asmara, untuk menuju muaranya cinta.",
      text: { en: "Dark chocolate under a veil of violet and magnolia, resting on musk.", ms: "Coklat pekat di sebalik selendang violet dan magnolia, bersandar pada kasturi." } },
    { slug: "baiduri", name: "Baiduri", series: "srikandi", type: "Eau de Parfum", style: "female", color: "#C7A26B", notes: ["Lemon", "Lily", "Vanilla", "White floral", "Musk"],
      quote: "Aku adalah aksara tanpa makna, dan kamu adalah metafora yang fana.",
      text: { en: "A clear drop of lemon, then lilies and white flowers softened by vanilla.", ms: "Setitik lemon yang jernih, kemudian lili dan bunga putih yang dilembutkan vanila." } },
    { slug: "tunfatimah", name: "Tun Fatimah", series: "srikandi", type: "Eau de Parfum", style: "female", color: "#5C3B8F", notes: ["Strawberry", "Raspberry", "Rose", "Gardenia", "Sandalwood"],
      quote: "Aku menuju pada suatu masa, di mana di sana ada kita bertiga: Aku, Kamu dan Bahagia.",
      text: { en: "Red berries and rose, a white gardenia, and sandalwood that stands its ground.", ms: "Beri merah dan mawar, sekuntum gardenia putih, dan cendana yang teguh berdiri." } },
    /* SriKandi */
    { slug: "dayang", name: "Dayang", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#8C1D4F", notes: ["Caramel", "Chocolate", "Vanilla", "Cranberry", "Ambroxan"],
      quote: "Dia sederhana, tapi entah mengapa dia membuatku tersenyum tanpa alasan.",
      text: { en: "Caramel, chocolate and vanilla, kept awake by a handful of cranberries.", ms: "Karamel, coklat dan vanila, disegarkan dengan segenggam kranberi." } },
    { slug: "mahsuri", name: "Mahsuri", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#35265E", notes: ["Dewberry", "Magnolan", "Coconut", "Musk"],
      quote: "Senyummu adalah belantara hutan dan aku menikmati ketersesatanku di dalamnya.",
      text: { en: "Dewberry and white blossom over coconut and clean musk.", ms: "Beri dan bunga putih di atas kelapa dan kasturi yang bersih." } },
    { slug: "tunteja", name: "Tun Teja", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#F39A1E", notes: ["Bitter orange", "Pear", "Freesia", "Ambroxan"],
      quote: "Siapa kamu? Detak jantungku kencang tatkala memikirkanmu.",
      text: { en: "Bitter orange and ripe pear with a quick heartbeat of freesia.", ms: "Oren pahit dan pir ranum dengan degupan pantas freesia." } },
    { slug: "ratna", name: "Ratna", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#D9412B", notes: ["Mango", "Red apple", "Vanilla", "Musk"],
      quote: "Meski matahari bersinar terik, kamu tetap paling menarik.",
      text: { en: "Mango at midday and crisp red apple, cooled down with vanilla and musk.", ms: "Mangga tengah hari dan epal merah yang rangup, diredakan vanila dan kasturi." } },
    { slug: "primadona", name: "Primadona", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#C98A1B", notes: ["Orange", "Cherry", "Black tea", "Vanilla"],
      quote: "Kerna engkau adalah batas antara imaginasi dan realiti.",
      text: { en: "Orange and cherry stirred into black tea, with vanilla for the encore.", ms: "Oren dan ceri dikacau ke dalam teh hitam, dengan vanila sebagai penutup." } },
    { slug: "ratu", name: "Ratu", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#7B9A2D", notes: ["Ginger", "Bergamot", "Tuberose", "Musk"],
      quote: "Memilikimu adalah halusinasi, kamu objek yang nyata namun terasa fatamorgana.",
      text: { en: "Ginger and bergamot make the entrance. Tuberose keeps the throne.", ms: "Halia dan bergamot membuka laluan. Sundal malam kekal di takhta." } },
    { slug: "prameswari", name: "Prameswari", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#1E8A66", notes: ["Orange", "Tuberose", "Lily", "Amber"],
      quote: "Cinta adalah semesta bagi semua yang fana, maka aku akan jatuh cinta sekali sahaja, kepadamu yang mencintai kekuranganku.",
      text: { en: "Orange peel, tuberose and lily, gilded with amber.", ms: "Kulit oren, sundal malam dan lili, disaluti ambar." } },
    { slug: "nona", name: "Nona", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#5A3A22", notes: ["Grapefruit", "Tobacco", "Vanilla", "Oakmoss"],
      quote: "Membelah malam membelah sunyi, yang menyapa kalbu, dengan sejuta rindu, buatmu.",
      text: { en: "Grapefruit first, then late-night tobacco, vanilla and oakmoss.", ms: "Grapefruit dahulu, kemudian tembakau lewat malam, vanila dan lumut oak." } },
    { slug: "kirana", name: "Kirana", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#D8336B", notes: ["Raspberry", "Peach", "Lotus", "Sandalwood"],
      quote: "Dimindaku, kamu adalah bima sakti, pusat rindu-rindu berpaksi.",
      text: { en: "Raspberry and peach floating on lotus water, anchored by sandalwood.", ms: "Raspberi dan pic terapung di air teratai, berpaut pada cendana." } },
    { slug: "kesuma", name: "Kesuma", series: "srikandi", type: "Eau de Parfum", style: "unisex", color: "#B5371F", notes: ["Pineapple", "Mango", "Papaya", "Hibiscus"],
      quote: "Aku ingin menjadi akhir dari kisah panjang pencarianmu.",
      text: { en: "Pineapple, mango and papaya from the fruit stall, with a hibiscus behind the ear.", ms: "Nanas, mangga dan betik dari gerai buah, dengan sekuntum bunga raya di telinga." } },
    { slug: "bidasari", name: "Bidasari", series: "srikandi", type: "Eau de Parfum", style: "female", color: "#F0A9C6", notes: ["Neroli", "Honeysuckle", "Rose", "Marshmallow", "Caramel"],
      quote: "Mukanya tenang, fikirannya perang.",
      text: { en: "Neroli, honeysuckle and rose on the surface; marshmallow and caramel underneath.", ms: "Neroli, honeysuckle dan mawar di permukaan; marshmallow dan karamel di bawahnya." } },
    /* Teruna & Dara */
    { slug: "teruna", name: "Teruna", series: "teruna-dara", type: "Eau de Parfum", style: "male", color: "#1B2C52", notes: ["Pear", "Lavender", "Bergamot", "Cinnamon", "Vanilla"],
      quote: "Sentuhanmu bukan datang dari dunia materi, terasa ini pernah mengusikku, bagai de ja vu.",
      text: { en: "Pear, lavender and bergamot in a pressed collar, with warm cinnamon and vanilla close to the skin.", ms: "Pir, lavender dan bergamot pada kolar yang kemas, dengan kayu manis dan vanila yang hangat di kulit." } },
    /* Studio Jalan Ampas */
    { slug: "indera", name: "Indera Bangsawan", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#D9722A", notes: ["Pitahaya", "Pineapple", "Coconut water", "Praline"],
      text: { en: "Dragon fruit, pineapple and coconut water, with a praline ending.", ms: "Buah naga, nanas dan air kelapa, dengan penamat praline." } },
    { slug: "agogo", name: "A Go Go '67", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#27A3D9", notes: ["Strawberry", "Cupcake", "Whipped cream"],
      text: { en: "Strawberries, cupcake and whipped cream, straight from the party.", ms: "Strawberi, kek cawan dan krim putar, terus dari pesta." } },
    { slug: "lelamanja", name: "Lela Manja", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#17806B", notes: ["Tangerine", "Strawberry", "Peach", "Caramel"],
      text: { en: "Tangerine, strawberry and peach dipped in caramel.", ms: "Limau mandarin, strawberi dan pic dicelup karamel." } },
    { slug: "megat", name: "Megat Terawis", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#1F7FC0", notes: ["Gardenia", "Mountain air", "Jasmine"],
      text: { en: "Mountain air blowing through gardenia and jasmine.", ms: "Udara gunung yang bertiup melalui gardenia dan melur." } },
    { slug: "bidasarisja", name: "Bidasari", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#6B2D84", notes: ["Raspberry", "Pear", "Freesia", "Pea"],
      text: { en: "Raspberry and pear with freesia and a green snap of pea.", ms: "Raspberi dan pir dengan freesia dan kesegaran hijau kacang pea." } },
    { slug: "jefri", name: "Jefri Zain", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#8DBB2F", notes: ["Neroli", "Bitter orange", "Peach", "Vanilla"],
      text: { en: "Neroli and bitter orange in a dinner jacket. Peach and vanilla off duty.", ms: "Neroli dan oren pahit bersut kemas. Pic dan vanila selepas waktu bertugas." } },
    { slug: "sazali", name: "Anak-Ku Sazali", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#E0642B", notes: ["Mirabelle", "Chestnut", "Sandalwood"],
      text: { en: "Golden plum and roasted chestnut settling into sandalwood.", ms: "Plum keemasan dan berangan panggang yang reda ke dalam cendana." } },
    { slug: "antara", name: "Antara Dua Darjat", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#C3272B", notes: ["Cherry", "Black vanilla musk", "Tonka bean"],
      text: { en: "Cherry above, black vanilla musk and tonka bean below.", ms: "Ceri di atas, kasturi vanila hitam dan kacang tonka di bawah." } },
    { slug: "bujang", name: "Bujang Lapok", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#8E6FA8", notes: ["Coffee", "Lavender", "Cardamom", "Grapefruit"],
      text: { en: "Morning coffee with cardamom, lavender and a squeeze of grapefruit.", ms: "Kopi pagi dengan buah pelaga, lavender dan perahan grapefruit." } },
    /* Zoo Malaya */
    { slug: "harimau", name: "Harimau", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#F2B705", notes: ["Bergamot", "Lemon", "Civet", "Musk"],
      text: { en: "The tiger, in a flowered black shirt. Bergamot and lemon to greet you, civet and musk to stay.", ms: "Sang harimau berkemeja hitam berbunga. Bergamot dan lemon menyambut, civet dan kasturi menetap." } },
    { slug: "gajah", name: "Gajah", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#E8662A", notes: ["Lavender", "Lemon", "Oakmoss", "Wood", "Animalic"],
      text: { en: "The elephant, wrapped in batik. Lavender and lemon on a wide base of oakmoss and wood.", ms: "Sang gajah berselimut batik. Lavender dan lemon di atas tapak luas lumut oak dan kayu." } },
    { slug: "kuda", name: "Kuda", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#23212B", notes: ["Bergamot", "Lavender", "Leather", "Dry grass", "Oakmoss"],
      text: { en: "The white horse. Saddle leather, dry grass and oakmoss, with bergamot in the wind.", ms: "Sang kuda putih. Kulit pelana, rumput kering dan lumut oak, dengan bergamot dibawa angin." } },
    { slug: "musang", name: "Musang", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#5B2A86", notes: ["Jasmine", "Kesidang", "Magnolia", "Civet", "Musk"],
      text: { en: "The civet comes out at night, through jasmine, kesidang and magnolia.", ms: "Sang musang keluar pada waktu malam, meredah melur, kesidang dan magnolia." } },
    { slug: "helang", name: "Helang", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#0F7A6C", notes: ["Ozone", "Rose", "Ice", "Frangipani", "White musk"],
      text: { en: "The eagle, high up. Ozone and ice, then rose and frangipani on the way down.", ms: "Sang helang di awan. Ozon dan ais, kemudian mawar dan kemboja ketika turun." } },
    { slug: "badak", name: "Badak Sumbu", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#0D7A5F", notes: ["Bergamot", "Honeysuckle", "Star anise", "Neroli", "Labdanum", "Sandalwood"],
      text: { en: "The rhino in a pink shirt. Honeysuckle and neroli, star anise, then labdanum and sandalwood.", ms: "Sang badak berkemeja merah jambu. Honeysuckle dan neroli, bunga lawang, kemudian labdanum dan cendana." } },
    { slug: "beruang", name: "Beruang", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#176B45", notes: ["Citrus", "Floral", "Honey", "Jasmine", "Musk"],
      text: { en: "The sun bear, found the honey. Citrus and jasmine around it, musk underneath.", ms: "Sang beruang sudah jumpa madu. Sitrus dan melur di sekelilingnya, kasturi di bawah." } },
    { slug: "beruk", name: "Beruk", series: "zoo", type: "Eau de Parfum", style: "unisex", color: "#B3261E", notes: ["Orange", "Apple", "Hyacinth", "Vanilla", "Sugar", "Musk"],
      text: { en: "The macaque raids the fruit bowl: orange, apple, sugar and vanilla.", ms: "Sang beruk menyelongkar mangkuk buah: oren, epal, gula dan vanila." } }
  ],

  /* ---------- 6. Bahasa Malaysia names for the notes ---------- */
  noteNames: {
    "Musk": "Kasturi", "White musk": "Kasturi putih", "Black vanilla musk": "Kasturi vanila hitam", "Oakmoss": "Lumut oak", "Wood": "Kayu", "Animalic": "Animalik", "Leather": "Kulit", "Dry grass": "Rumput kering",
    "Jasmine": "Melur", "Rose": "Mawar", "Ice": "Ais", "Ozone": "Ozon", "Frangipani": "Kemboja", "Star anise": "Bunga lawang", "Sandalwood": "Cendana", "Citrus": "Sitrus", "Floral": "Bunga-bungaan", "White floral": "Bunga putih", "Honey": "Madu",
    "Orange": "Oren", "Bitter orange": "Oren pahit", "Apple": "Epal", "Red apple": "Epal merah", "Vanilla": "Vanila", "Sugar": "Gula", "Black tea": "Teh hitam", "White tea": "Teh putih", "Amber": "Ambar", "Chocolate": "Coklat", "Lily": "Lili",
    "Strawberry": "Strawberi", "Raspberry": "Raspberi", "Caramel": "Karamel", "Cranberry": "Kranberi", "Coconut": "Kelapa", "Coconut water": "Air kelapa", "Pear": "Pir", "Mango": "Mangga", "Cherry": "Ceri", "Ginger": "Halia", "Tuberose": "Sundal malam",
    "Tobacco": "Tembakau", "Peach": "Pic", "Lotus": "Teratai", "Pineapple": "Nanas", "Papaya": "Betik", "Hibiscus": "Bunga raya", "Cinnamon": "Kayu manis", "Pitahaya": "Buah naga", "Cupcake": "Kek cawan", "Whipped cream": "Krim putar",
    "Tangerine": "Limau mandarin", "Mountain air": "Udara gunung", "Pea": "Kacang pea", "Chestnut": "Berangan", "Tonka bean": "Kacang tonka", "Coffee": "Kopi", "Cardamom": "Buah pelaga"
  }
};
