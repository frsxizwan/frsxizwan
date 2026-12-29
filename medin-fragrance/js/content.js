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
   Films use one name for both files:  assets/film/srikandi.mp4  and its still  assets/film/srikandi.webp
   No bottle picture yet? Add  bottle: false  to the product and leave that file out.
   Bottle and box in one picture? Save it as the tube and add  bottle: false, set: true
   A real photo of the product goes in  assets/photo/  and is named with  photo: "file"
   Prices are in section 4, in ringgit:  price: 89  and  sizes: { "15 ml": 39 }  on a series, or on a single product in section 5.
   These are the starting prices. Once the shop is running, change prices, stock and promotions in the admin (#admin).
   Background music goes in  assets/sound/  and is named at  music  in section 1. Visitors hear it only after they press the sound button.
   Customers' pictures are in  assets/review/  and the pop-up pictures in  assets/popup/
   ========================================================================== */
window.MEDIN = {

  /* ---------- 1. Business details ---------- */
  settings: {
    brand: "MÉDIN Fragrance",
    startLanguage: "en",
    email: "medinfragrance@gmail.com",
    size: "50 ml",
    music: "baju-kurung.mp3",   /* the file in assets/sound/; leave it empty for no music */
    boutique: { name: "Medin Boutique 2.0", lines: ["StarParc Point, Setapak", "Kuala Lumpur"], map: "https://www.google.com/maps/search/?api=1&query=3.204725,101.721961", waze: "https://waze.com/ul/hw2864xrsv" },
    shops: [
      { name: "TikTok Shop", url: "https://www.tiktok.com/@medin_fragrance" },
      { name: "Shopee", url: "https://shopee.com.my/search?keyword=medin%20fragrance" }
    ],
    social: [
      { name: "Instagram", url: "https://www.instagram.com/medinfragrance" },
      { name: "TikTok", url: "https://www.tiktok.com/@medin_fragrance" },
      { name: "Threads", url: "https://www.threads.com/@medinfragrance" },
      { name: "Facebook", url: "https://www.facebook.com/medinfragrance/" },
      { name: "WhatsApp", url: "https://wa.me/60126996196" }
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
    reviews: { en: "Reviews", ms: "Ulasan" },
    said: { en: "What customers say", ms: "Kata pelanggan" },
    allReviews: { en: "All reviews", ms: "Semua ulasan" },
    moreReviews: { en: "Show more reviews", ms: "Lihat lagi ulasan" },
    translated: { en: "translated from Malay", ms: "diterjemah" },
    stars: { en: "5 out of 5 stars", ms: "5 daripada 5 bintang" },
    customerPhoto: { en: "A customer's photo", ms: "Gambar pelanggan" },
    pairs: { en: "Two scents in one", ms: "Dua haruman dalam satu" },
    and: { en: "and", ms: "dan" },
    shop: { en: "Shop", ms: "Kedai" },
    privacy: { en: "Privacy and cookies", ms: "Privasi dan kuki" },
    delivery: { en: "Delivery and returns", ms: "Penghantaran dan pemulangan" },
    skip: { en: "Skip to content", ms: "Terus ke kandungan" },
    language: { en: "Language", ms: "Bahasa" },
    discover: { en: "Discover the scent", ms: "Kenali haruman" },
    drag: { en: "Drag", ms: "Tarik" },
    more: { en: "Also in this series", ms: "Turut dalam siri ini" },
    watch: { en: "Watch the film", ms: "Tonton filem" },
    previous: { en: "Previous", ms: "Sebelum" },
    next: { en: "Next", ms: "Seterusnya" },
    size: { en: "Size", ms: "Saiz" },
    price: { en: "Price", ms: "Harga" },
    sizePrice: { en: "Size and price", ms: "Saiz dan harga" },
    scent: { en: "Scent", ms: "Haruman" },
    note: { en: "Note", ms: "Nota" },
    foundIn: { en: "Found in", ms: "Terdapat dalam" },
    wear: { en: "How to wear it", ms: "Cara pakai" },
    buy: { en: "Also sold on", ms: "Juga dijual di" },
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
      en: "Spray on the wrists, neck and collar, then let it dry on its own. Keep the bottle in its tube or box, away from heat and sunlight.",
      ms: "Sembur pada pergelangan tangan, leher dan kolar, kemudian biarkan kering sendiri. Simpan botol di dalam tiub atau kotaknya, jauh dari haba dan cahaya matahari."
    }
  },

  /* ---------- 3. Pages ---------- */
  pages: {

    home: {
      ring: "Jenama lokal haruman terpaling Malaysia",
      /* the scents that ride on the flower, in order */
      slider: ["harimau", "dayang", "jamek", "rajamahkota", "bidasari", "langkasuka", "alor", "tunteja", "ratna-kesuma", "bujang", "musang", "mahsuri", "teruna", "laksamana", "gajah", "saloma", "prameswari", "jefri", "kirana", "helang"]
    },

    collection: {
      title: { en: "Collection", ms: "Koleksi" },
      cover: "srikandi",
      statement: { en: "Our stories,\none bottle\nat a time.", ms: "Kisah kita,\nsebotol\ndemi sebotol." },
      intro: {
        en: "Every MÉDIN scent begins with someone, or something, Malaysians already know: a street in Kuala Lumpur, a heroine from the old tales, a face from the silver screen, an animal from the rainforest. Each bottle comes in its own illustrated tube or box.",
        ms: "Setiap haruman MÉDIN bermula dengan sesuatu yang rakyat Malaysia sudah kenal: jalan di Kuala Lumpur, srikandi dari kisah lama, wajah dari layar perak, haiwan dari hutan hujan. Setiap botol hadir dalam tiub atau kotak berilustrasi tersendiri."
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
          notes: ["Bergamot", "Lemon", "Orange", "Bitter orange", "Strawberry", "Raspberry", "Peach", "Pear", "Pineapple", "Mango", "Apricot", "Passionfruit", "Cherry", "Pitahaya", "Pomelo", "Grapefruit"],
          gallery: ["ratna", "kesuma", "lelamanja", "beruk", "agogo"]
        },
        {
          id: "flowers", label: { en: "Flowers", ms: "Bunga" }, title: { en: "Flowers", ms: "Bunga" },
          text: {
            en: "Garden and kampung flowers sit at the heart of the SriKandi scents, from tuberose and magnolia to hibiscus, the flower in our mark.",
            ms: "Bunga taman dan bunga kampung menjadi jantung haruman SriKandi, dari sundal malam dan magnolia hingga bunga raya, bunga pada logo kami."
          },
          notes: ["Jasmine", "Kesidang", "Magnolia", "Rose", "Tuberose", "Lily", "Gardenia", "Freesia", "Neroli", "Honeysuckle", "Lavender", "Frangipani", "Ylang-ylang", "Hibiscus", "Geranium", "Lily of the valley"],
          gallery: ["prameswari", "ratu", "tunfatimah", "bidasari", "baiduri"]
        },
        {
          id: "woods", label: { en: "Woods", ms: "Kayu" }, title: { en: "Woods\n& musk", ms: "Kayu\n& kasturi" },
          text: {
            en: "What stays on the collar at the end of the day. Oakmoss, leather and civet give Zoo Malaya its animal side; sandalwood and amber keep it warm.",
            ms: "Yang tinggal pada kolar di hujung hari. Lumut oak, kulit dan civet memberi Zoo Malaya sisi haiwannya; cendana dan ambar mengekalkan kehangatan."
          },
          notes: ["Musk", "White musk", "Civet", "Oakmoss", "Sandalwood", "Amber", "Ambroxan", "Leather", "Tobacco", "Oud", "Vetiver", "Patchouli", "Ambergris"],
          gallery: ["kuda", "harimau", "nona", "gajah", "musang"]
        },
        {
          id: "sweet", label: { en: "Sweet", ms: "Manis" }, title: { en: "Sweet\n& spice", ms: "Manis\n& rempah" },
          text: {
            en: "Vanilla, caramel and praline from the dessert table; star anise, cardamom and cinnamon from the kitchen shelf.",
            ms: "Vanila, karamel dan praline dari meja pencuci mulut; bunga lawang, buah pelaga dan kayu manis dari rak dapur."
          },
          notes: ["Vanilla", "Caramel", "Chocolate", "Praline", "Honey", "Coffee", "Black tea", "Star anise", "Cardamom", "Cinnamon", "Pink pepper", "Tonka bean", "Marshmallow", "Benzoin"],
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
          image: "assets/cover/boutique.webp",
          where: { en: "StarParc Point, Setapak, Kuala Lumpur", ms: "StarParc Point, Setapak, Kuala Lumpur" },
          visit: { en: "Walk in and try the scents side by side. Bring a memory, an occasion or just a mood, and work from there.", ms: "Singgah dan cuba haruman sebelah-menyebelah. Bawa kenangan, majlis atau sekadar suasana hati, dan mulakan dari situ." },
          find: { en: "The current series in 50 ml, with Armada and Hybrid in 30 ml, each in its own illustrated tube or box.", ms: "Siri semasa dalam saiz 50 ml, serta Armada dan Hybrid dalam 30 ml, setiap satu dalam tiub atau kotak berilustrasi tersendiri." }
        },
        {
          title: { en: "Online, to your door", ms: "Dalam talian, ke pintu rumah" },
          image: "assets/cover/poster-bidasari.webp",
          where: { en: "Here, TikTok Shop and Shopee Malaysia", ms: "Di sini, TikTok Shop dan Shopee Malaysia" },
          visit: { en: "Pick your scents in our shop, become a member and pay by online banking, card or e-wallet. We send them across Malaysia.", ms: "Pilih haruman di kedai kami, jadi ahli dan bayar melalui perbankan dalam talian, kad atau e-dompet. Kami hantar ke seluruh Malaysia." },
          find: { en: "Every scent we have in stock, member offers, and smaller 15 to 30 ml sizes on Shopee.", ms: "Setiap haruman yang ada dalam stok, tawaran ahli, serta saiz kecil 15 hingga 30 ml di Shopee." },
          link: { to: "shop", text: { en: "Go to the shop", ms: "Ke kedai" } }
        },
        {
          title: { en: "Pop-ups and fairs", ms: "Pop-up dan pameran" },
          image: "assets/popup/01.webp",
          where: { en: "Dates on Instagram @medinfragrance", ms: "Tarikh di Instagram @medinfragrance" },
          visit: { en: "We set up at fragrance expos and pop-ups. Try the scents, step into our life-size box for a photo, and meet the people behind the bottles.", ms: "Kami membuka gerai di ekspo haruman dan pop-up. Cuba harumannya, masuk ke dalam kotak gergasi kami untuk bergambar, dan temui mereka di sebalik botol-botol ini." },
          find: { en: "New series to smell in person, and the full set of illustrations up close.", ms: "Siri baharu untuk dihidu sendiri, dan ilustrasi penuh dari dekat." },
          link: { to: "reviews", text: { en: "See who stopped by", ms: "Lihat siapa yang singgah" } }
        }
      ]
    },

    about: {
      title: { en: "About", ms: "Tentang" },
      cover: "sja",
      statement: { en: "Perfume with\na Malaysian\naccent, since 2015", ms: "Haruman\nberloghat Malaysia\nsejak 2015" },
      intro: {
        en: "Fitri Pahimi founded MÉDIN in 2015. The scents take their names, their stories and their pictures from Malaysia: its folklore, its films, its landmarks and its wildlife. They are made with local perfumers, and they are light enough to wear every day.",
        ms: "Fitri Pahimi mengasaskan MÉDIN pada tahun 2015. Nama, kisah dan gambarnya datang dari Malaysia: cerita rakyat, filem, mercu tanda dan hidupan liarnya. Ia dihasilkan bersama pereka wangian tempatan, dan cukup ringan untuk dipakai setiap hari."
      },
      film: {
        file: "founder", width: 1278, height: 720, length: "4 min",
        title: { en: "Fitri Pahimi, founder", ms: "Fitri Pahimi, pengasas" },
        text: { en: "Filmed for the grand launching of Medin Boutique 2.0 at StarParc Point, Setapak. Fitri on starting in 2015, on the Kuala Lumpur Series, and on keeping Malaysian art and culture in every bottle.", ms: "Dirakam untuk majlis pelancaran Medin Boutique 2.0 di StarParc Point, Setapak. Fitri bercerita tentang permulaan pada tahun 2015, Siri Kuala Lumpur, dan seni serta budaya Malaysia dalam setiap botol." },
        /* subtitles: "at" is the second each line appears */
        captions: [
          { at: 0, ms: "Hai, nama saya Fitri. Saya founder kepada Medin Fragrance.", en: "Hi, my name is Fitri. I'm the founder of Medin Fragrance." },
          { at: 9.3, ms: "Fragrance ini kita tubuhkan pada tahun 2015.", en: "We founded it in 2015." },
          { at: 12.8, ms: "Medin Fragrance ambil satu cabaran untuk wujudkan satu identiti yang baru.", en: "Medin Fragrance took on the challenge of creating a new identity." },
          { at: 17.8, ms: "Sebab itu kita blend kultur dan seni, dan kita masukkan ke dalam packaging,", en: "That is why we blend culture and art, and put them into the packaging," },
          { at: 24.5, ms: "supaya nampak lebih Nusantara, lebih Malaysia.", en: "so it looks more Nusantara, more Malaysian." },
          { at: 29.1, ms: "Kita mulakan pada tahun 2023: KL Series, Kuala Lumpur Series.", en: "We began in 2023 with the KL Series, the Kuala Lumpur Series." },
          { at: 34.6, ms: "Pada mulanya memang susah orang nak terima, sebab dia tak tahu wangian itu similar dengan apa.", en: "At first it was hard for people to accept, because they didn't know what the scent was similar to." },
          { at: 40.7, ms: "Jadi Medin Fragrance ambil cabaran ini untuk melabur,", en: "So Medin Fragrance took the challenge and invested," },
          { at: 44.9, ms: "memberi inspirasi kepada pengguna perfume di Malaysia untuk mencuba jenama lokal.", en: "to inspire perfume lovers in Malaysia to try a local brand." },
          { at: 49.7, ms: "Dengan adanya sentimental value pada packaging kita itu, barulah timbul emosi.", en: "The sentimental value in our packaging is what brings out the emotion." },
          { at: 55.8, ms: "Seni dan kebudayaan itu diblend untuk menarik minat orang ramai", en: "Art and culture are blended in to draw people in" },
          { at: 64.5, ms: "untuk cuba Medin Fragrance itu sendiri.", en: "to try Medin Fragrance for themselves." },
          { at: 66.7, ms: "Alhamdulillah, dari 2023 sampai sekarang, 2025, dah hampir dua tahun lebih", en: "Alhamdulillah, from 2023 until now, 2025, it has been just over two years" },
          { at: 73.5, ms: "kami rebranding balik Medin Fragrance, supaya lebih ramai mencuba wangian yang unik.", en: "since we rebranded Medin Fragrance, so more people would try something unique." },
          { at: 81.6, ms: "Kita juga berkolaborasi dengan local perfumer untuk menghasilkan wangian mengikut tema kita.", en: "We also work with local perfumers to create scents around our themes." },
          { at: 88.5, ms: "Di Medin Fragrance, apa yang penting, asas kita, adalah untuk mengetengahkan seni dan kebudayaan", en: "At Medin Fragrance, what matters, our foundation, is to put art and culture forward" },
          { at: 95.8, ms: "supaya kita tak hilang identiti.", en: "so that we don't lose our identity." },
          { at: 99.9, ms: "Untuk pengetahuan semua, perfume kita tak adalah terlalu deep, untuk wangian klasik semata-mata.", en: "And just so you know, our perfumes aren't too deep, or only for classic scents." },
          { at: 110, ms: "Kita juga ada kategori modern, supaya wangian ini relevan dan wearable,", en: "We have a modern category too, so the scents stay relevant and wearable," },
          { at: 118.5, ms: "boleh untuk daily wear, hari-hari boleh pakai.", en: "for daily wear, something you can put on every day." },
          { at: 121.8, ms: "Memang nampak macam berat, tapi sebenarnya wangian ini tak berat.", en: "It may look heavy, but these scents really aren't." },
          { at: 126.2, ms: "Bila kita kata seni dan kebudayaan, first impression orang mesti wangian yang klasik.", en: "When we say art and culture, people's first impression is a classic scent." },
          { at: 132.4, ms: "Tapi bagi Medin Fragrance, kita dah memahami sendiri pengguna nakkan wangian yang macam mana.", en: "But at Medin Fragrance, we have come to understand what kind of scent people want." },
          { at: 142.2, ms: "Sebab itu bila kita keluarkan Zoo Malaya, ada 10 wangian,", en: "That is why, when we released Zoo Malaya, there were 10 scents," },
          { at: 146.5, ms: "dengan pecahan untuk peminat-peminat tertentu.", en: "split up for different kinds of fans." },
          { at: 150.8, ms: "Contohnya peminat vanilla, peminat floral, peminat fruity, ataupun peminat woody.", en: "Fans of vanilla, for example, of florals, of fruity scents, or of woody ones." },
          { at: 157.5, ms: "Banyak pilihan dan variasi yang kita ketengahkan, bukan semata-mata wangian yang keras saja.", en: "There is a lot of choice and variety, not only strong scents." },
          { at: 165.3, ms: "Kami pun ada wangian yang wearable, yang boleh pakai untuk jalan-jalan.", en: "We have wearable scents too, ones you can put on just to go out." },
          { at: 168.6, ms: "Target kami adalah supaya produk wangian jenama lokal ini ada di mana-mana, di setiap daerah.", en: "Our target is for this local brand's perfumes to be everywhere, in every district." },
          { at: 178.9, ms: "Untuk visi dan misi, kita punya hashtag, kita punya tagline: Jenama lokal haruman terpaling Malaysia.", en: "For our vision and mission we have a hashtag, a tagline: the most Malaysian local fragrance brand." },
          { at: 187.1, ms: "Memang kami bawa kultur dan semua kebudayaan Malaysia, untuk semua orang boleh cuba wangian lokal kita.", en: "We carry the culture of Malaysia, so that everyone can try our local scents." },
          { at: 194.3, ms: "Dua tahun kebelakangan ini, ramai yang dah mula support jenama lokal, especially dalam bidang wangian.", en: "These past two years, many people have started to support local brands, especially in fragrance." },
          { at: 201.1, ms: "Seperti yang kita tahu, dulu dalam bidang wangian ini tak ramai orang yang nak ceburi,", en: "As we know, not many people used to venture into fragrance," },
          { at: 207.4, ms: "dan tak ramai yang willing to invest, untuk educate dan memberi inspirasi kepada jenama-jenama lain.", en: "and not many were willing to invest, to educate and to inspire other brands." },
          { at: 216.2, ms: "Kami harap Medin Fragrance terus bagi inspirasi, memperoleh ilham,", en: "We hope Medin Fragrance keeps giving inspiration, and finding it," },
          { at: 222.1, ms: "dan contribute semula kepada masyarakat Malaysia.", en: "and gives back to the people of Malaysia." },
          { at: 226.3, ms: "Kita boleh buka peluang pekerjaan, dan peluang dunia kreatif yang lebih ada asas.", en: "We can open up jobs, and a creative world with a stronger foundation." },
          { at: 235.6, ms: "Saya harap Medin Fragrance sendiri boleh terus menghidupkan inspirasi di dalam wangian kami sendiri.", en: "I hope Medin Fragrance can keep inspiration alive in our own scents." },
          { at: 245.4, ms: " ", en: " " }
        ]
      },
      opening: {
        image: "grand-opening",
        title: { en: "Grand opening", ms: "Majlis perasmian" },
        text: { en: "The boutique at StarParc Point, Setapak, opened its doors on Saturday, 9 August 2025. The cast of Zoo Malaya put on their best suits for the poster.", ms: "Butik di StarParc Point, Setapak, membuka pintunya pada hari Sabtu, 9 Ogos 2025. Barisan Zoo Malaya mengenakan sut terbaik untuk posternya." }
      },
      scatter: { en: "It isn't only a perfume,\nit's a story\nyou can wear.", ms: "Bukan sekadar minyak wangi,\nini kisah\nyang boleh dipakai." },
      shapes: ["hornbill", "hibiscus", "rose", "honey"],
      story: {
        en: "The Kuala Lumpur Series, our signature since 2023, walks the city from Dataran Merdeka to Jalan Alor. SriKandi brings back the heroines: Mahsuri, Tun Teja, Tun Fatimah, Dang Anum. Another series returns to the studio at Jalan Ampas and the golden age of Malay cinema, and another dresses the tiger, the elephant and the eagle in batik and opens a zoo. Each has its own cast, its own colours and its own hand-drawn world.",
        ms: "Siri Kuala Lumpur, siri utama kami sejak 2023, menyusuri kota dari Dataran Merdeka ke Jalan Alor. SriKandi menghidupkan semula para srikandi: Mahsuri, Tun Teja, Tun Fatimah, Dang Anum. Satu siri lagi kembali ke studio di Jalan Ampas dan zaman kegemilangan filem Melayu, dan satu lagi memakaikan batik pada harimau, gajah dan helang lalu membuka sebuah zoo. Setiap satu ada watak, warna dan dunia lukisan tangannya sendiri."
      },
      band: "flanker",
      bandCaption: { en: "SriKandi,\nthe women of legend.", ms: "SriKandi,\nwanita dalam lagenda." },
      closing: {
        en: "The bottle is clear and the tube is white, so the drawing does the talking. Keep the tube: it's half the story.",
        ms: "Botolnya jernih dan tiubnya putih supaya lukisan yang berbicara. Simpan tiubnya: ia separuh daripada cerita."
      },
      closingImage: "poster-zoo"
    },

    /* The reviews themselves are in section 6. */
    reviews: {
      title: { en: "Reviews", ms: "Ulasan" },
      rating: { en: "12.1K five-star reviews on TikTok Shop", ms: "12.1K ulasan lima bintang di TikTok Shop" },
      popup: {
        title: { en: "At our\npop-up booth", ms: "Di gerai\npop-up kami" },
        text: {
          en: "Kuala Lumpur Series, August 2024. People stopped by, tried the scents, stepped into our life-size box and went home with a tube of their own.",
          ms: "Siri Kuala Lumpur, Ogos 2024. Pengunjung singgah, mencuba haruman, masuk ke dalam kotak gergasi kami dan pulang dengan tiub masing-masing."
        },
        alt: { en: "Visitors at the MÉDIN pop-up booth", ms: "Pengunjung di gerai pop-up MÉDIN" },
        /* file names in assets/popup */
        photos: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"]
      },
      shelf: {
        title: { en: "Home with\nyou", ms: "Di rumah\nanda" },
        text: { en: "Tubes that found a home, photographed by the customers who bought them.", ms: "Tiub yang sudah bertemu tuan, dirakam sendiri oleh pelanggan yang membelinya." },
        alt: { en: "A customer's photo of the MÉDIN tubes they bought", ms: "Gambar pelanggan bersama tiub MÉDIN yang dibeli" },
        /* file names in assets/photo */
        photos: ["armada-tubes", "rajamahkota", "laksamana", "panglima", "satria", "gombang", "megat-bidasari"]
      }
    },

    contact: {
      title: { en: "Contact", ms: "Hubungi" },
      lead: { en: "Every scent starts\nwith a conversation.", ms: "Setiap haruman bermula\ndengan perbualan." },
      /* what falls into the pile: bottle:, tube:, art: or cut: + file name */
      pile: ["bottle:harimau", "art:dayang", "cut:rose", "tube:agogo", "art:musang", "bottle:helang", "cut:hibiscus", "art:tunteja", "cut:lemon", "bottle:gajah", "art:kirana", "tube:bidasari", "cut:honey", "art:jefri"]
    },

    /* {west}, {east} and {free} are the delivery fees from the admin. A line with {free} only shows while free delivery is on. */
    delivery: {
      title: { en: "Delivery", ms: "Hantaran" },
      parts: [
        { title: { en: "Sending your order", ms: "Menghantar pesanan anda" },
          text: {
            en: [
              "We pack your order and hand it to the courier within 1 to 2 working days after you pay. You get the tracking number by email when it leaves.",
              "After that it usually takes 2 to 4 days in West Malaysia, and 5 to 8 days in Sabah, Sarawak and Labuan, depending on the courier.",
              "Delivery costs {west} in West Malaysia and {east} in Sabah, Sarawak and Labuan.",
              "It is free when you spend {free} or more.",
              "We deliver within Malaysia only."
            ],
            ms: [
              "Kami membungkus pesanan anda dan menyerahkannya kepada kurier dalam masa 1 hingga 2 hari bekerja selepas anda membayar. Nombor penjejakan dihantar melalui e-mel apabila ia bertolak.",
              "Selepas itu, penghantaran biasanya mengambil masa 2 hingga 4 hari di Semenanjung Malaysia, dan 5 hingga 8 hari di Sabah, Sarawak dan Labuan, bergantung pada kurier.",
              "Kos penghantaran ialah {west} di Semenanjung Malaysia dan {east} di Sabah, Sarawak dan Labuan.",
              "Penghantaran percuma untuk pembelian {free} ke atas.",
              "Kami menghantar di dalam Malaysia sahaja."
            ]
          } },
        { title: { en: "Returns", ms: "Pemulangan" },
          text: {
            en: [
              "If a bottle arrives damaged or leaking, or it isn't the one you ordered, message us within 7 days of receiving it. Send a photo and your order number. We'll send you a new one or give your money back, at no cost to you.",
              "We can't take a scent back because you changed your mind. Not sure yet? Most of our scents also come in a 15 ml bottle.",
              "None of this limits your rights under Malaysia's Consumer Protection Act 1999."
            ],
            ms: [
              "Jika botol tiba dalam keadaan rosak atau bocor, atau bukan yang anda pesan, hantar mesej kepada kami dalam masa 7 hari selepas menerimanya. Sertakan gambar dan nombor pesanan anda. Kami akan menghantar botol baharu atau memulangkan wang anda, tanpa sebarang kos.",
              "Kami tidak dapat menerima pemulangan kerana anda bertukar fikiran. Belum pasti? Kebanyakan haruman kami juga ada dalam botol 15 ml.",
              "Semua ini tidak mengehadkan hak anda di bawah Akta Perlindungan Pengguna 1999."
            ]
          } }
      ]
    },

    privacy: {
      title: { en: "Privacy", ms: "Privasi" },
      text: {
        en: [
          "This notice explains what MÉDIN Fragrance does with your personal data, under Malaysia's Personal Data Protection Act 2010.",
          "What we keep: your name, email, phone number, delivery address and orders. Your password is stored scrambled, so nobody here can read it. We never see your card or bank details: you give those to our payment partner, HitPay, on its own page.",
          "What it is for: your account, packing and delivering your orders, receipts, and answering you. We only send news and offers if you tick that box, and you can untick it in your account at any time.",
          "Who else sees it: the payment partner, the courier that delivers your parcel, and the companies that run our website, database and email. We do not sell your data.",
          "Your choices: you can see your orders and delete your account on the account page. Order records stay for our tax accounts after an account is deleted. To see, correct or limit anything else, write to us. Without a name, phone number and address we cannot deliver an order.",
          "Cookies: we set one kind, which keeps you logged in. Your language, your bag and whether you want sound are remembered in your own browser. There is no advertising or tracking.",
          "Links to TikTok, Shopee, Instagram, Threads, Facebook, WhatsApp, Google Maps and Waze open those services, which follow their own privacy policies.",
          "Questions or requests about your data: medinfragrance@gmail.com."
        ],
        ms: [
          "Notis ini menerangkan apa yang MÉDIN Fragrance lakukan dengan data peribadi anda, di bawah Akta Perlindungan Data Peribadi 2010.",
          "Apa yang kami simpan: nama, e-mel, nombor telefon, alamat penghantaran dan pesanan anda. Kata laluan anda disimpan dalam bentuk yang tidak boleh dibaca oleh sesiapa. Kami tidak pernah melihat butiran kad atau bank anda: anda memberikannya kepada rakan pembayaran kami, HitPay, di halaman mereka sendiri.",
          "Kegunaannya: akaun anda, pembungkusan dan penghantaran pesanan, resit, dan menjawab pertanyaan anda. Kami hanya menghantar berita dan tawaran jika anda menanda kotak itu, dan anda boleh membatalkannya pada bila-bila masa di halaman akaun.",
          "Siapa lagi yang melihatnya: rakan pembayaran, syarikat kurier yang menghantar bungkusan anda, dan syarikat yang mengendalikan laman web, pangkalan data dan e-mel kami. Kami tidak menjual data anda.",
          "Pilihan anda: anda boleh melihat pesanan dan memadam akaun di halaman akaun. Rekod pesanan disimpan untuk akaun cukai kami selepas akaun dipadam. Untuk melihat, membetulkan atau mengehadkan perkara lain, tulis kepada kami. Tanpa nama, nombor telefon dan alamat, kami tidak dapat menghantar pesanan.",
          "Kuki: kami menggunakan satu jenis sahaja, untuk mengekalkan log masuk anda. Bahasa, beg dan pilihan bunyi anda diingati dalam pelayar anda sendiri. Tiada pengiklanan atau penjejakan.",
          "Pautan ke TikTok, Shopee, Instagram, Threads, Facebook, WhatsApp, Google Maps dan Waze membuka perkhidmatan tersebut, yang mengikut dasar privasi masing-masing.",
          "Soalan atau permintaan tentang data anda: medinfragrance@gmail.com."
        ]
      }
    }
  },

  /* ---------- 4. Series, in the order they appear on the Collection page ----------
     layout: "cover" = picture + text, then a row of cards
             "pair"  = two cards + text
             "band"  = full-width picture with the title behind the people
             "table" = centred text, wide picture, table, then a row of cards
             "duo"   = centred text, a poster beside a line-up of bottles ("fleet", from left to right), then a row of cards
             "map"   = centred text, a list of scents beside a picture you can click, then a row of cards
     tall:   only for "cover". Shows the whole poster instead of a wide crop.
     emblem: only for "table". The picture is a logo on white, so it blends into the page.
     price:  in ringgit. stock: 0 shows "Ask on WhatsApp" in place of "Add to bag"; leave it out if you don't count bottles.
     size:   optional. The usual size, which "price" belongs to. Leave it out for the usual size in section 1.
     sizes:  optional. Other sizes and their prices:  sizes: { "15 ml": 39, "30 ml": 69 }  One scent can have its own prices in section 5.
     picks:  optional. Shows these scents from other series instead of its own.
     film:   optional, for any series. "ambient: true" plays it silently until someone presses the button.
     more:   optional. Scents without pictures yet, shown as a plain list of names and notes.
     spots:  only for "map". Where each scent sits on the picture, in percent: [left, top, width, height] */
  series: [
    {
      id: "kl", layout: "map", image: "kl-map", price: 159, sizes: { "15 ml": 65, "30 ml": 109 },
      label: { en: "Kuala Lumpur", ms: "Kuala Lumpur" }, name: "Kuala Lumpur Series", title: { en: "Kuala\nLumpur", ms: "Kuala\nLumpur" },
      text: {
        en: "Our signature line-up since 2023: the city, one landmark at a time. Some of these scents became bestsellers and some are still underrated. Which one is your favourite?",
        ms: "Barisan utama kami sejak 2023: kota ini, satu mercu tanda demi satu. Ada haruman yang menjadi paling laris dan ada yang masih kurang diberi perhatian. Yang mana satu kegemaran anda?"
      },
      more: [
        { name: "Jalan Bukit Bintang", notes: ["Blackcurrant", "Tobacco", "Frankincense", "Agarwood"] },
        { name: "Jalan Hang Kasturi", notes: ["Orange", "Gardenia", "Jasmine"] },
        { name: "Jalan Tangsi", notes: ["Bergamot", "Lavender", "Neroli", "Musk mallow"] },
        { name: "Jalan Tuanku Abdul Halim", notes: ["Watery", "Rose", "Oud", "Patchouli"] },
        { name: "Kuala Lumpur City Centre", notes: ["Fresh spicy", "Chocolate", "Leather"] }
      ],
      hint: { en: "Choose a landmark on the map, or a name below", ms: "Pilih mercu tanda pada peta, atau nama di bawah" },
      alt: { en: "Hand-drawn map of Kuala Lumpur with the landmarks behind the Kuala Lumpur Series", ms: "Peta Kuala Lumpur lukisan tangan dengan mercu tanda di sebalik Siri Kuala Lumpur" },
      spots: { merdeka: [41.1, 82.8, 17.4, 8.6],
               pramlee: [35.8, 25.3, 15.5, 10.2],
               rajalaut: [25.0, 56.8, 15.8, 11.0],
               jamek: [39.1, 49.4, 14.5, 5.3],
               bukitnanas: [49.5, 55.4, 18.3, 8.4],
               brickfields: [20.5, 33.0, 13.9, 16.6],
               majestic: [50.0, 16.7, 16.4, 10.4],
               titiwangsa: [71.4, 27.6, 22.5, 8.6],
               alor: [54.5, 41.1, 13.1, 9.7],
               saloma: [75.6, 15.7, 19.7, 8.3] }
    },
    {
      id: "srikandi", layout: "cover", image: "flanker", price: 89, sizes: { "15 ml": 39, "30 ml": 69 },
      more: [
        { name: "Purnama", notes: ["Lychee", "Peach", "Peony", "Musk"] }
      ],
      film: {
        file: "srikandi", width: 1024, height: 576, length: "1 min", ambient: true,
        title: { en: "SriKandi, the film", ms: "SriKandi, sebuah filem" },
        text: { en: "Masmera, Purnama, Kirana, Nona, Tun Teja and Kesuma step out of their stamps, each with her own line of verse. With The Art of Mahsuri and Wirama Dansa.", ms: "Masmera, Purnama, Kirana, Nona, Tun Teja dan Kesuma melangkah keluar dari setem masing-masing, setiap seorang dengan sebaris puisinya. Bersama The Art of Mahsuri dan Wirama Dansa." }
      },
      label: { en: "SriKandi", ms: "SriKandi" }, name: "SriKandi", title: { en: "SriKandi", ms: "SriKandi" },
      text: {
        en: "Heroines, princesses and court beauties of Malay history and legend, each on her own postage stamp. Fifteen scents, from Mahsuri's coconut and musk to Dang Anum's chocolate and violet, and every label carries a line of verse.",
        ms: "Srikandi, puteri dan jelitawan istana dalam sejarah dan lagenda Melayu, setiap seorang di atas setemnya sendiri. Lima belas haruman, dari kelapa dan kasturi Mahsuri hingga coklat dan violet Dang Anum, dengan sebaris puisi pada setiap label."
      }
    },
    {
      id: "teruna-dara", layout: "pair", price: 89, sizes: { "15 ml": 39, "30 ml": 69 },
      label: { en: "Teruna & Dara", ms: "Teruna & Dara" }, name: "Teruna & Dara", title: { en: "Teruna\n& Dara", ms: "Teruna\n& Dara" },
      text: {
        en: "A young man, a young woman and a garden in full bloom. Teruna opens on pear and lavender, then settles into cinnamon and vanilla.",
        ms: "Seorang teruna, seorang dara dan taman yang sedang mekar. Teruna dibuka dengan pir dan lavender, lalu reda menjadi kayu manis dan vanila."
      },
      more: [
        { name: "Dara", notes: ["Coconut", "Plum", "Apricot", "Tuberose", "Vanilla"] }
      ]
    },
    {
      id: "jalanampas", layout: "band", image: "sja-cast", price: 89, sizes: { "15 ml": 39, "30 ml": 69 },
      label: { en: "Jalan Ampas", ms: "Jalan Ampas" }, name: "Studio Jalan Ampas", title: { en: "Jalan\nAmpas", ms: "Jalan\nAmpas" },
      text: {
        en: "Nine scents for the golden age of Malay cinema and the studio at Jalan Ampas. Hand-lettered titles, matinee colours and a cast you can recognise from across the room, in a lighter Eau de Toilette.",
        ms: "Sembilan haruman untuk zaman kegemilangan filem Melayu dan studio di Jalan Ampas. Tajuk bertulisan tangan, warna panggung dan barisan pelakon yang mudah dikenali, dalam Eau de Toilette yang lebih ringan."
      }
    },
    {
      id: "zoo", layout: "table", image: "zoo-top", price: 159, sizes: { "15 ml": 65, "30 ml": 109 },
      label: { en: "Zoo Malaya", ms: "Zoo Malaya" }, name: "Zoo Malaya", title: { en: "Zoo\nMalaya", ms: "Zoo\nMalaya" },
      text: {
        en: "Ten animals in batik and floral shirts, by two local perfumers: Fayzi of Bebunga and Fida Sabihim of Bunga & Rimba. The tiger wears bergamot and civet, the elephant lavender and oakmoss, and the bear, of course, honey.",
        ms: "Sepuluh haiwan berbaju batik dan kemeja berbunga, hasil dua pereka wangian tempatan: Fayzi dari Bebunga dan Fida Sabihim dari Bunga & Rimba. Harimau memakai bergamot dan civet, gajah lavender dan lumut oak, dan beruang, sudah tentu, madu."
      },
      more: [
        { name: "Enggang", notes: ["Lychee", "Kesidang", "Rice", "Jasmine", "Floral"] },
        { name: "Seladang", notes: ["Dill", "Oregano", "Mimosa", "Vetiver", "Oakmoss", "Jasmine"] }
      ]
    },
    {
      id: "warisan", layout: "cover", image: "warisan", price: 329,
      label: { en: "Warisan", ms: "Warisan" }, name: "Warisan Series", title: { en: "Warisan", ms: "Warisan" },
      text: {
        en: "Warisan means heritage. Four scents carry names from the old Malay world: Inderaloka, Langkasuka, Temasek and Majapahit. Each was made with a local perfumer and has its own carved frame on the label.",
        ms: "Empat haruman membawa nama dari alam Melayu lama: Inderaloka, Langkasuka, Temasek dan Majapahit. Setiap satu dihasilkan bersama pereka wangian tempatan dan berbingkai ukiran tersendiri pada labelnya."
      }
    },
    {
      id: "armada", layout: "duo", image: "armada", fleet: ["satria", "gombang", "rajamahkota", "panglima", "laksamana"], size: "30 ml", price: 89,
      label: { en: "Armada", ms: "Armada" }, name: "Armada Series", title: { en: "Armada", ms: "Armada" },
      text: {
        en: "Five men of the old Malay court and its ships: a king, an admiral, a sea captain, a warrior and a knight. Each one stands in a gold frame above his own line of verse, in a 30 ml Eau de Parfum.",
        ms: "Lima lelaki dari istana Melayu lama dan bahteranya: raja, laksamana, panglima, gombang dan satria. Setiap seorang berdiri dalam bingkai emas di atas sebaris puisinya sendiri, dalam Eau de Parfum 30 ml."
      }
    },
    {
      id: "hybrid", layout: "table", image: "hybrid", emblem: true, size: "30 ml", price: 89,
      label: { en: "Hybrid", ms: "Hybrid" }, name: "Hybrid Series", title: { en: "Hybrid", ms: "Hybrid" },
      text: {
        en: "Two scents from our other series, blended into one bottle. There are eight pairs, each drawn as a playing card with both characters on the label.",
        ms: "Dua haruman daripada siri kami yang lain, diadun dalam sebuah botol. Ada lapan pasangan, setiap satu dilukis seperti daun terup dengan kedua-dua wataknya pada label."
      }
    },
    {
      id: "greatest-hits", layout: "cover", tall: true, image: "greatest-hits", picks: ["primadona", "mahsuri", "bukitnanas", "prameswari", "ratna"],
      label: { en: "Greatest Hits", ms: "Greatest Hits" }, name: "The Greatest Hits", title: { en: "Greatest\nHits", ms: "Greatest\nHits" },
      text: {
        en: "The scents people keep coming back for, gathered under two tigers and an armful of hibiscus. This is Volume 2, 28 December 2025.",
        ms: "Haruman yang sentiasa dicari semula, dihimpunkan di bawah dua ekor harimau dan sejambak bunga raya. Inilah Volume 2, 28 Disember 2025."
      }
    }
  ],

  /* ---------- 5. Products ----------
     style: "unisex", "female" or "male".   color: the background behind the bottle.
     quote: the verse printed on the label (leave out if there is none).   quoteLang: "en" if that verse is in English.
     type: leave out if the label does not say.   bottle: false if there is no bottle picture, so the tube is shown.
     photo: a real photo from assets/photo.   set: true if one picture shows the bottle and the box together.
     parents: the two scents a Hybrid is made from.   size, sizes: only if they differ from its series. */
  products: [
    /* Kuala Lumpur Series, oldest label first */
    { slug: "merdeka", name: "Dataran Merdeka", series: "kl", type: "Extrait de Parfum", style: "unisex", color: "#E58A66", bottle: false, notes: ["Sweet", "Woody", "Tobacco"],
      quote: "A scent that reminisces the world-renowned glorious and illustrious Malaysian history.", quoteLang: "en",
      text: { en: "Something sweet, something woody and a curl of tobacco, under the copper domes across the square.", ms: "Sedikit manis, sedikit kayu-kayuan dan sehelai asap tembakau, di bawah kubah tembaga di seberang dataran." } },
    { slug: "pramlee", name: "Jalan P. Ramlee", series: "kl", type: "Extrait de Parfum", style: "unisex", color: "#5E2C7E", bottle: false, notes: ["Boozy", "White floral", "Cacao", "Animalic"],
      quote: "The rhythms of Tan Sri P. Ramlee, iconic and timeless.", quoteLang: "en",
      text: { en: "A saxophone after dark: a boozy first note, then white flowers and cacao, with an animalic growl to close the set.", ms: "Saksofon selepas senja: nota pertama yang boozy, kemudian bunga putih dan kakao, dengan dengusan animalik sebagai penutup." } },
    { slug: "rajalaut", name: "Jalan Raja Laut", series: "kl", style: "unisex", color: "#2F6FB5", bottle: false, notes: ["Apricot", "Lemon zest", "Ginger", "Ambroxan"],
      quote: "This fragrance encapsulates the essence of a distinguished leader named Raja Laut from the year 1880, capturing the city’s freshness.", quoteLang: "en",
      text: { en: "Raja Laut was a Selangor nobleman, called \"laut\", the sea, because he is said to have been born on the water off Lukut. So the scent is sea-fresh: apricot, lemon zest and a spark of ginger, with ambroxan down the line.", ms: "Raja Laut ialah pembesar Selangor yang mendapat gelaran \"Laut\" kerana dikatakan lahir di perairan Lukut. Maka haruman ini sesegar laut: aprikot, parutan kulit lemon dan percikan halia, dengan ambroxan di hujungnya." } },
    { slug: "jamek", name: "Masjid Jamek", series: "kl", style: "unisex", color: "#4A46A8", bottle: false, notes: ["Rose", "Oakmoss", "Amber", "Oud"],
      quote: "The fragrance resembles the scenario of Mosque as the heart of the city and the unity of the community.", quoteLang: "en",
      text: { en: "Rose and oud under a painted sky, with oakmoss and amber as steady as the riverbank.", ms: "Mawar dan gaharu di bawah langit berwarna-warni, dengan lumut oak dan ambar yang teguh seperti tebing sungai." } },
    { slug: "bukitnanas", name: "Bukit Nanas", series: "kl", sizes: { "15 ml": 39 }, style: "unisex", color: "#4F7A2E", bottle: false, notes: ["Pineapple", "Smoky", "Chestnut", "Musk"],
      quote: "Embrace the wonderful tropical vibes in a reserve lush forest.", quoteLang: "en",
      text: { en: "Pineapple beside the waterfall, then smoke, chestnut and musk from deeper in the forest.", ms: "Nanas di tepi air terjun, kemudian asap, berangan dan kasturi dari dalam hutan." } },
    { slug: "brickfields", name: "Brickfields", series: "kl", style: "unisex", color: "#7F9C9F", bottle: false, notes: ["Frangipani", "Tea", "Jasmine"],
      quote: "A harmonious trail of unity within the community, gracefully merging the traditions between the residents in Brickfields.", quoteLang: "en",
      text: { en: "Frangipani and jasmine beneath the archways, and a glass of hot tea to talk over.", ms: "Kemboja dan melur di bawah gerbang, dan segelas teh panas untuk berbual." } },
    { slug: "majestic", name: "Hotel Majestic", series: "kl", style: "unisex", color: "#8FB2CC", bottle: false, notes: ["Blackberry", "Orchid", "Vetiver", "Musk"],
      quote: "A timeless scent of elegance and opulence, evoking the old-world grandeur of Hotel Majestic.", quoteLang: "en",
      text: { en: "Jalan Sultan Hishamuddin, dressed for dinner. Blackberry and orchid at the door, vetiver and musk on the stairs.", ms: "Jalan Sultan Hishamuddin, bergaya untuk makan malam. Beri hitam dan orkid di pintu, vetiver dan kasturi di anak tangga." } },
    { slug: "titiwangsa", name: "Tasik Titiwangsa", series: "kl", style: "unisex", color: "#B9716A", bottle: false, notes: ["Lemon", "Seaweed", "Ambroxan", "Cedar"],
      quote: "A serene euphoria amidst the urban landscape of Kuala Lumpur, reflected in the significance of Tasik Titiwangsa.", quoteLang: "en",
      text: { en: "Lemon and seaweed off the water, then ambroxan and cedar as the skyline turns pink.", ms: "Lemon dan rumpai laut dari permukaan air, kemudian ambroxan dan cedar ketika langit kota bertukar merah jambu." } },
    { slug: "alor", name: "Jalan Alor", series: "kl", style: "unisex", color: "#26336F", bottle: false, notes: ["Pineapple", "Ylang-ylang", "Amber"],
      quote: "A bright and vibrant culmination that symbolises a district that never sleeps.", quoteLang: "en",
      text: { en: "Pineapple from the fruit stall and ylang-ylang under the lanterns, with amber until the last table leaves.", ms: "Nanas dari gerai buah dan kenanga di bawah tanglung, dengan ambar hingga meja terakhir beredar." } },
    { slug: "saloma", name: "Pintasan Saloma", series: "kl", style: "unisex", color: "#1F6093", bottle: false, notes: ["Passionfruit", "Geranium", "Tuberose", "Jasmine"],
      quote: "An aromatic bridge, a scent of heritage and innovation inspired by Pintasan Saloma intertwining the old and the new.", quoteLang: "en",
      text: { en: "Lorong Raja Muda Musa 3, by the bridge. Passionfruit on one side, tuberose and jasmine on the other, geranium in between.", ms: "Lorong Raja Muda Musa 3, di tepi jambatan. Markisa di satu sisi, sundal malam dan melur di sisi lain, geranium di tengah-tengah." } },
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
    { slug: "megat", name: "Megat Terawis", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#1F7FC0", photo: "megat-bidasari", notes: ["Gardenia", "Mountain air", "Jasmine"],
      text: { en: "Mountain air blowing through gardenia and jasmine.", ms: "Udara gunung yang bertiup melalui gardenia dan melur." } },
    { slug: "bidasarisja", name: "Bidasari", series: "jalanampas", type: "Eau de Toilette", style: "unisex", color: "#6B2D84", photo: "megat-bidasari", notes: ["Raspberry", "Pear", "Freesia", "Pea"],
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
      text: { en: "The macaque raids the fruit bowl: orange, apple, sugar and vanilla.", ms: "Sang beruk menyelongkar mangkuk buah: oren, epal, gula dan vanila." } },

    /* Warisan Series */
    { slug: "temasek", name: "Temasek", series: "warisan", type: "Extrait de Parfum", style: "unisex", color: "#0B7276", notes: ["Vetiver", "Grapefruit", "Pink pepper", "Sandalwood"],
      text: { en: "A junk in full sail, a lighthouse and the Merlion. Grapefruit and pink pepper on the wind, vetiver and sandalwood in the hold.", ms: "Sebuah tongkang dengan layar terkembang, rumah api dan Merlion. Grapefruit dan lada merah jambu dibawa angin, vetiver dan cendana di dalam palkanya." } },
    { slug: "inderaloka", name: "Inderaloka", series: "warisan", type: "Extrait de Parfum", style: "unisex", color: "#2C5B3A", notes: ["Kesidang", "Rose", "Musk", "Floral"],
      text: { en: "A timber house among the palms, with the garden just watered. Kesidang and rose at the steps, soft musk indoors.", ms: "Rumah kayu di celah pohon palma, dengan taman yang baru disiram. Kesidang dan mawar di anak tangga, kasturi yang lembut di dalam rumah." } },
    { slug: "langkasuka", name: "Langkasuka", series: "warisan", type: "Extrait de Parfum", style: "unisex", color: "#20295E", notes: ["Tuberose", "Rose", "Benzoin", "Vetiver"],
      text: { en: "Tuberose opens at night, and so does this garden. Rose beside it, then benzoin and vetiver under the full moon.", ms: "Sundal malam mekar pada waktu malam, begitu juga taman ini. Mawar di sisinya, kemudian kemenyan dan vetiver di bawah bulan penuh." } },
    { slug: "majapahit", name: "Majapahit", series: "warisan", type: "Extrait de Parfum", style: "unisex", color: "#8E9420", notes: ["Black tea", "Jasmine", "Musk wood"],
      text: { en: "Red temples in a lime-green sky. Black tea and jasmine, over musk wood as old as the stones.", ms: "Candi merah di bawah langit hijau limau. Teh hitam dan melur, di atas kayu kasturi setua batunya." } },
    /* Armada Series */
    { slug: "rajamahkota", name: "Raja Mahkota", series: "armada", type: "Eau de Parfum", style: "unisex", color: "#1C2768", photo: "rajamahkota", notes: ["Boozy", "Raspberry", "Tonka bean", "Sandalwood"],
      quote: "Tuah tidak datang bergolek, daulat tidak datang meminta.",
      text: { en: "The king, in profile, under a tall orange headdress. A boozy opening and raspberry, then tonka bean and sandalwood.", ms: "Sang raja dari sisi, dengan tengkolok jingga yang tinggi. Dibuka dengan nota boozy dan raspberi, kemudian kacang tonka dan cendana." } },
    { slug: "laksamana", name: "Laksamana Sikap", series: "armada", type: "Eau de Parfum", style: "unisex", color: "#07502A", photo: "laksamana", notes: ["Chlorophyll", "Bergamot", "Pomelo", "Mandarin orange"],
      quote: "Dibentuk oleh badai, dipimpin oleh hati, harum pada nama, luhur pada jiwa.",
      text: { en: "The admiral, dressed in gold. Green chlorophyll first, then bergamot, pomelo and mandarin, like citrus cut open on deck.", ms: "Sang laksamana berbaju emas. Klorofil yang hijau dahulu, kemudian bergamot, limau bali dan limau mandarin, seperti limau yang baru dibelah di geladak." } },
    { slug: "panglima", name: "Panglima Laut", series: "armada", type: "Eau de Parfum", style: "male", color: "#6B0C12", photo: "panglima", notes: ["Juniper berries", "Ginger", "Sage", "Geranium"],
      quote: "Gagah bukan pada keris di pinggang, tetapi pada hati yang tenang.",
      text: { en: "The sea captain, one hand on his keris. Juniper berries and ginger, cooled by sage and geranium.", ms: "Panglima laut, tangan di hulu keris. Beri juniper dan halia, disejukkan oleh sage dan geranium." } },
    { slug: "gombang", name: "Gombang Setia", series: "armada", type: "Eau de Parfum", style: "male", color: "#3B322A", photo: "gombang", notes: ["Bergamot", "Violet leaf", "Vetiver", "Leather"],
      quote: "Gagahnya tidak ditunjuk, gerunnya tidak diumum.",
      text: { en: "A black baju, a red headcloth and very few words. Bergamot and violet leaf on top, vetiver and leather underneath.", ms: "Berbaju hitam, bertanjak merah dan sedikit bicara. Bergamot dan daun violet di atas, vetiver dan kulit di bawahnya." } },
    { slug: "satria", name: "Satria Tetampan", series: "armada", type: "Eau de Parfum", style: "unisex", color: "#4A2911", photo: "satria", notes: ["Lily of the valley", "Patchouli", "Bourbon vanilla", "Ambergris"],
      quote: "Berani tanpa angkuh, gagah tanpa riuh.",
      text: { en: "The best-dressed knight at court. Lily of the valley over patchouli, bourbon vanilla and ambergris.", ms: "Satria paling segak di istana. Lili lembah di atas nilam, vanila bourbon dan ambergris." } },
    /* Hybrid Series */
    { slug: "primadona-brickfields", name: "Primadona & Brickfields", series: "hybrid", style: "unisex", color: "#5E9F5C", bottle: false, set: true, parents: ["primadona", "brickfields"], notes: ["Tea", "Jasmine", "Vanilla", "Nutty"],
      text: { en: "Ace of spades. Both parents take tea, so there is plenty of it here, with jasmine from Brickfields, Primadona's vanilla and something nutty on the saucer.", ms: "Kedua-duanya minum teh, jadi tehnya cukup banyak di sini, dengan melur dari Brickfields, vanila Primadona dan sedikit rasa kekacang di pinggir piring." } },
    { slug: "ratna-kesuma", name: "Ratna & Kesuma", series: "hybrid", style: "unisex", color: "#734521", bottle: false, set: true, parents: ["ratna", "kesuma"], notes: ["Hibiscus", "Mango", "Coconut", "Vanilla"],
      text: { en: "Queen of hearts. They already shared a mango; now there is hibiscus, coconut and vanilla to go with it.", ms: "Mereka memang sudah berkongsi mangga; kini ada bunga raya, kelapa dan vanila sebagai teman." } },
    { slug: "megat-titiwangsa", name: "Megat Terawis & Tasik Titiwangsa", series: "hybrid", style: "unisex", color: "#103864", bottle: false, set: true, parents: ["megat", "titiwangsa"], notes: ["Gardenia", "Jasmine", "Seaweed", "Ambroxan"],
      text: { en: "Ace of spades. Megat's gardenia and jasmine carried across the lake on seaweed and ambroxan.", ms: "Gardenia dan melur Megat dibawa merentasi tasik bersama rumpai laut dan ambroxan." } },
    { slug: "bidasari-alor", name: "Bidasari & Jalan Alor", series: "hybrid", style: "unisex", color: "#B8942C", bottle: false, set: true, parents: ["bidasarisja", "alor"], notes: ["Raspberry", "Pear", "Pineapple", "Ylang-ylang"],
      text: { en: "Jack of diamonds. Bidasari goes out for supper: her raspberry and pear, the street's pineapple and ylang-ylang.", ms: "Bidasari keluar makan malam: raspberi dan pir miliknya, nanas dan kenanga dari jalan itu." } },
    { slug: "antara-indera", name: "Antara Dua Darjat & Indera Bangsawan", series: "hybrid", style: "unisex", color: "#722B22", bottle: false, set: true, parents: ["antara", "indera"], notes: ["Pitahaya", "Pineapple", "Cherry", "Vanilla"],
      text: { en: "King of clubs. Two film classics share a table of dragon fruit, pineapple and cherries, with vanilla for dessert.", ms: "Dua filem klasik berkongsi hidangan buah naga, nanas dan ceri, dengan vanila sebagai pencuci mulut." } },
    { slug: "prameswari-kirana", name: "Prameswari & Kirana", series: "hybrid", style: "unisex", color: "#552F61", bottle: false, set: true, parents: ["prameswari", "kirana"], notes: ["Raspberry", "Nectarine", "White floral", "Amber"],
      text: { en: "Queen of hearts. Kirana's raspberry with nectarine, then white flowers and Prameswari's amber.", ms: "Raspberi Kirana bersama nektarin, kemudian bunga putih dan ambar Prameswari." } },
    { slug: "bidasari-merdeka", name: "Bidasari & Dataran Merdeka", series: "hybrid", style: "unisex", color: "#A42359", bottle: false, set: true, parents: ["bidasari", "merdeka"], notes: ["Floral", "Honeysuckle", "Marshmallow", "Tobacco"],
      text: { en: "Ace of spades. Honeysuckle and marshmallow, taken for a walk across the square under a curl of tobacco.", ms: "Honeysuckle dan marshmallow, dibawa berjalan merentasi dataran di bawah sehelai asap tembakau." } },
    { slug: "ratu-jamek", name: "Ratu & Masjid Jamek", series: "hybrid", style: "unisex", color: "#6B6F40", bottle: false, set: true, parents: ["ratu", "jamek"], notes: ["Citrus", "Rose", "Patchouli", "Oakmoss"],
      text: { en: "King of clubs. Ratu's citrus on the riverbank, then rose, patchouli and oakmoss.", ms: "Sitrus Ratu di tebing sungai, kemudian mawar, nilam dan lumut oak." } }
  ],

  /* ---------- 6. Customer reviews ----------
     text:  the customer's own words. "…" marks where a longer review was cut.
     en:    a translation for reviews written in Malay. The English site shows it in place of text.
     scent: a product slug. For anything without a page, write  item: "Name", to: "series id"  instead.
     photo: a picture from assets/review. Leave it out to show the label picture.
     big:   true puts the review in the large slider at the top of the page, so give it a good photo.
     Reviews also appear on the page of the scent they are about. */
  reviews: [
    { by: "k**n", scent: "mayangsari", photo: "mayangsari", big: true, text: "Energetic yet calming scent. Easy to wear…" },
    { by: "k**n", scent: "sazali", photo: "sazali", big: true, text: "This is my first purchase. And I will invest for this brand… Strong fragrance." },
    { by: "s** k**t n**s", item: "SriKandi discovery set", to: "srikandi", photo: "discovery", big: true, text: "I love all the scents!! Tidak dapat pilih which one yg paling sya suka.", en: "I love all the scents! I can't choose the one I like most." },
    { by: "-**-", scent: "brickfields", photo: "brickfields", big: true, text: "Product quality: Excellent. Brickfields is my favourite one…" },
    { by: "n**n", item: "Purnama", to: "srikandi", photo: "purnama", big: true, text: "Totally worth it sebab semua bau dia sedap…", en: "Totally worth it, because every one of them smells good." },

    { by: "M**", scent: "primadona", photo: "primadona-2", text: "Packaging was very secure, perfume smells AMAZING… hints of tea that makes it calming. Elegant vibe." },
    { by: "l**l", scent: "mahsuri", photo: "mahsuri", text: "Suka bau mahsuri sebab ada hint vanilla and musky tapi tak peningkan kepala & tahan lama.", en: "I like Mahsuri for its hint of vanilla and musk. It gives me no headache, and it lasts." },
    { by: "k**n", item: "Jalan Tuanku Abdul Halim", to: "kl", photo: "halim", text: "Strong and bold, but not harsh. Smells fresh like water, with rose and oud combination." },
    { by: "G**u", scent: "lelamanja", photo: "lelamanja", text: "One word: impressive. Bau yang very fresh tapi hint of sweet… From packaging to product I gave 100/10.", en: "One word: impressive. Very fresh with a hint of sweet… From packaging to product, 100/10." },
    { by: "M**o", scent: "prameswari", photo: "prameswari", text: "First scent is fruity like berries, then baru fresh floral… officemate i yg hidung sensitif pun approved.", en: "Fruity like berries first, then a fresh floral… even my officemate with the sensitive nose approved." },
    { by: "i**a", scent: "ratna", photo: "ratna", text: "Very nice perfume, high quality… the mango is very well blend and ada bau tersendiri yang unik.", en: "Very nice perfume, high quality… the mango is very well blended, with a character of its own." },
    { by: "a**h", scent: "teruna", photo: "teruna", text: "Aku perempuan & aku suka bau TERUNA ni… Overall, a very good scent for men.", en: "I'm a woman and I love this Teruna… Overall, a very good scent for men." },
    { by: "d**", item: "Dara", to: "teruna-dara", photo: "dara", text: "Finally I blind buy je and it was so worth it. My pov is flowery + powdery + manis buah.", en: "I finally just blind-bought it, and it was so worth it. To me it's flowery, powdery and fruity-sweet." },
    { by: "s**h", scent: "primadona", photo: "primadona-4", text: "Bau primadona paling top favorite antara tiga2 perfume, sbb ada bau vanilla with almond and nutty.", en: "Primadona is my top favourite of the three, because of the vanilla with almond and nuts." },
    { by: "j**a", scent: "prameswari", text: "Another fav. Deep, warm and floral. Ramai rakan sekerja kata bau perfume mahal.", en: "Another favourite. Deep, warm and floral. Many colleagues say it smells expensive." },
    { by: "B**a", scent: "primadona", photo: "primadona-1", text: "Bau creamy nutty mcmtu luveee! Thankyou cute seller for the suggestion and cute little notes.", en: "I love that creamy, nutty smell! Thank you, cute seller, for the suggestion and the cute little notes." },
    { by: "a**h", scent: "rajamahkota", text: "This not for someone looking for simple or soft scent… the opening kinda incensey…" }
  ],

  /* ---------- 7. Bahasa Malaysia names for the notes ---------- */
  noteNames: {
    "Musk": "Kasturi", "White musk": "Kasturi putih", "Black vanilla musk": "Kasturi vanila hitam", "Oakmoss": "Lumut oak", "Wood": "Kayu", "Animalic": "Animalik", "Leather": "Kulit", "Dry grass": "Rumput kering",
    "Jasmine": "Melur", "Rose": "Mawar", "Ice": "Ais", "Ozone": "Ozon", "Frangipani": "Kemboja", "Star anise": "Bunga lawang", "Sandalwood": "Cendana", "Citrus": "Sitrus", "Floral": "Bunga-bungaan", "White floral": "Bunga putih", "Honey": "Madu",
    "Orange": "Oren", "Bitter orange": "Oren pahit", "Apple": "Epal", "Red apple": "Epal merah", "Vanilla": "Vanila", "Sugar": "Gula", "Black tea": "Teh hitam", "White tea": "Teh putih", "Amber": "Ambar", "Chocolate": "Coklat", "Lily": "Lili",
    "Strawberry": "Strawberi", "Raspberry": "Raspberi", "Caramel": "Karamel", "Cranberry": "Kranberi", "Coconut": "Kelapa", "Coconut water": "Air kelapa", "Pear": "Pir", "Mango": "Mangga", "Cherry": "Ceri", "Ginger": "Halia", "Tuberose": "Sundal malam",
    "Tobacco": "Tembakau", "Peach": "Pic", "Lotus": "Teratai", "Pineapple": "Nanas", "Papaya": "Betik", "Hibiscus": "Bunga raya", "Cinnamon": "Kayu manis", "Pitahaya": "Buah naga", "Cupcake": "Kek cawan", "Whipped cream": "Krim putar",
    "Tangerine": "Limau mandarin", "Mountain air": "Udara gunung", "Pea": "Kacang pea", "Chestnut": "Berangan", "Tonka bean": "Kacang tonka", "Coffee": "Kopi", "Cardamom": "Buah pelaga",
    "Sweet": "Manis", "Woody": "Kayu-kayuan", "Cacao": "Kakao", "Apricot": "Aprikot", "Lemon zest": "Parutan kulit lemon", "Oud": "Gaharu", "Smoky": "Asap", "Tea": "Teh", "Blackberry": "Beri hitam", "Orchid": "Orkid", "Seaweed": "Rumpai laut", "Ylang-ylang": "Kenanga", "Passionfruit": "Markisa",
    "Blackcurrant": "Beri hitam kecil", "Frankincense": "Kemenyan Arab", "Agarwood": "Gaharu", "Orange blossom": "Bunga oren", "Watery": "Air", "Patchouli": "Nilam", "Fresh spicy": "Rempah segar", "Almond": "Badam", "Lychee": "Laici", "Peony": "Peoni", "Rice": "Beras",
    "Violet leaf": "Daun violet", "Chlorophyll": "Klorofil", "Pomelo": "Limau bali", "Mandarin orange": "Limau mandarin", "Juniper berries": "Beri juniper", "Lily of the valley": "Lili lembah", "Bourbon vanilla": "Vanila bourbon", "Nutty": "Rasa kekacang", "Nectarine": "Nektarin", "Pink pepper": "Lada merah jambu", "Benzoin": "Kemenyan", "Musk wood": "Kayu kasturi"
  },

  /* ---------- 8. The shop: words on the buttons, bag, login and checkout ---------- */
  shop: {
    /* Used once, when the shop is first set up. After that, change these in the admin. ship is in sen: 800 = RM8. */
    start: {
      ship: { west: 800, east: 1500, free: 15000 },
      promos: [
        { name: { en: "10% off your first order", ms: "Diskaun 10% untuk pesanan pertama" }, text: { en: "Become a member and it comes off by itself at checkout. No code to remember.", ms: "Jadi ahli dan potongan dibuat secara automatik semasa pembayaran. Tiada kod perlu diingat." }, kind: "percent", value: 10, scope: [], first: true, active: true, popup: true, look: "hibiscus" }
      ]
    },
    title: { en: "Shop", ms: "Kedai" },
    account: { en: "Account", ms: "Akaun" },
    login: { en: "Log in", ms: "Log masuk" },
    logout: { en: "Log out", ms: "Log keluar" },
    checkout: { en: "Checkout", ms: "Pembayaran" },
    admin: { en: "Admin", ms: "Admin" },
    thanks: { en: "Thank you", ms: "Terima kasih" },
    unpaid: { en: "Not paid yet", ms: "Belum dibayar" },
    all: { en: "All", ms: "Semua" },
    search: { en: "Search a name or a note", ms: "Cari nama atau nota" },
    none: { en: "No scent matches that. Try a note such as rose, vanilla or musk.", ms: "Tiada haruman yang sepadan. Cuba nota seperti ros, vanila atau kasturi." },
    count: { en: "{n} scents", ms: "{n} haruman" },
    add: { en: "Add to bag", ms: "Masukkan ke beg" },
    addName: { en: "Add {name} to your bag", ms: "Masukkan {name} ke dalam beg" },
    pickSize: { en: "Choose a size of {name}", ms: "Pilih saiz {name}" },
    sound: { en: "Sound", ms: "Bunyi" },
    added: { en: "{name} is in your bag", ms: "{name} sudah dalam beg" },
    ask: { en: "Ask on WhatsApp", ms: "Tanya di WhatsApp" },
    askText: { en: "Hi MÉDIN, when can I get {name}?", ms: "Hai MÉDIN, bila saya boleh dapatkan {name}?" },
    askNote: { en: "Message us and we'll tell you when the next bottles are ready.", ms: "Hantar mesej dan kami akan beritahu bila botol seterusnya sedia." },
    left: { en: "Only {n} left", ms: "Tinggal {n} sahaja" },
    bag: { en: "Your bag", ms: "Beg anda" },
    openBag: { en: "Open your bag, {n} items", ms: "Buka beg anda, {n} barang" },
    empty: { en: "Your bag is empty.", ms: "Beg anda kosong." },
    browse: { en: "Browse the shop", ms: "Lihat kedai" },
    drop: { en: "Remove", ms: "Buang" },
    remove: { en: "Remove {name}", ms: "Buang {name}" },
    fewer: { en: "One fewer {name}", ms: "Kurangkan satu {name}" },
    extra: { en: "One more {name}", ms: "Tambah satu {name}" },
    qty: { en: "Quantity", ms: "Kuantiti" },
    view: { en: "View bag", ms: "Lihat beg" },
    close: { en: "Close", ms: "Tutup" },
    code: { en: "Promo code", ms: "Kod promosi" },
    apply: { en: "Apply", ms: "Guna" },
    codeOn: { en: "Code applied.", ms: "Kod digunakan." },
    codeBetter: { en: "You already have a better offer, so we kept that one.", ms: "Anda sudah mendapat tawaran yang lebih baik, jadi kami kekalkan." },
    codeUnknown: { en: "That code isn't valid. Check the spelling and the dates.", ms: "Kod itu tidak sah. Semak ejaan dan tarikhnya." },
    codeMin: { en: "Spend {n} or more to use this code.", ms: "Belanja {n} atau lebih untuk menggunakan kod ini." },
    codeFirst: { en: "This code is for a first order.", ms: "Kod ini untuk pesanan pertama sahaja." },
    codeItems: { en: "This code doesn't cover the scents in your bag.", ms: "Kod ini tidak meliputi haruman dalam beg anda." },
    sub: { en: "Subtotal", ms: "Jumlah kecil" },
    delivery: { en: "Delivery", ms: "Penghantaran" },
    sendNote: { en: "Sent within 1 to 2 working days. Delivery is {west}, or {east} to Sabah, Sarawak and Labuan.", ms: "Dihantar dalam masa 1 hingga 2 hari bekerja. Penghantaran {west}, atau {east} ke Sabah, Sarawak dan Labuan." },
    sendFree: { en: "Free from {free}.", ms: "Percuma dari {free}." },
    sendSafe: { en: "Damaged, leaking or the wrong bottle? Send us a photo within 7 days and we'll replace or refund it.", ms: "Rosak, bocor atau tersilap botol? Hantar gambar dalam masa 7 hari dan kami akan ganti atau pulangkan wang anda." },
    soldBy: { en: "Sold by {name} ({number})", ms: "Dijual oleh {name} ({number})" },
    deliveryFrom: { en: "from {n}", ms: "dari {n}" },
    free: { en: "Free", ms: "Percuma" },
    total: { en: "Total", ms: "Jumlah" },
    freeFrom: { en: "Free delivery from {n}", ms: "Penghantaran percuma dari {n}" },
    joinSave: { en: "Become a member and save {n} on this order.", ms: "Jadi ahli dan jimat {n} untuk pesanan ini." },
    toCheckout: { en: "Go to checkout", ms: "Terus ke pembayaran" },
    soon: { en: "Online orders open soon. Until then, find us on TikTok Shop and Shopee.", ms: "Pesanan dalam talian akan dibuka tidak lama lagi. Buat masa ini, dapatkan kami di TikTok Shop dan Shopee." },
    until: { en: "Until {d}", ms: "Hingga {d}" },
    claim: { en: "Become a member", ms: "Jadi ahli" },
    later: { en: "Not now", ms: "Lain kali" },
    see: { en: "See the scents", ms: "Lihat haruman" },
    joinTitle: { en: "Become a member", ms: "Jadi ahli" },
    joinText: { en: "One account for your orders, your address and member offers.", ms: "Satu akaun untuk pesanan, alamat dan tawaran ahli." },
    loginTitle: { en: "Welcome back", ms: "Selamat kembali" },
    name: { en: "Name", ms: "Nama" },
    email: { en: "Email", ms: "E-mel" },
    password: { en: "Password", ms: "Kata laluan" },
    passwordHint: { en: "8 characters or more", ms: "8 aksara atau lebih" },
    newPassword: { en: "New password", ms: "Kata laluan baharu" },
    oldPassword: { en: "Current password", ms: "Kata laluan sekarang" },
    show: { en: "Show", ms: "Papar" },
    hide: { en: "Hide", ms: "Sorok" },
    news: { en: "Email me about new scents and offers", ms: "E-mel saya tentang haruman baharu dan tawaran" },
    agree: { en: "By joining you accept our", ms: "Dengan menyertai, anda menerima" },
    agreeLink: { en: "privacy notice", ms: "notis privasi kami" },
    join: { en: "Join", ms: "Sertai" },
    haveAccount: { en: "Already a member?", ms: "Sudah menjadi ahli?" },
    noAccount: { en: "New here?", ms: "Baru di sini?" },
    forgot: { en: "Forgot your password?", ms: "Lupa kata laluan?" },
    forgotTitle: { en: "Reset your password", ms: "Tetapkan semula kata laluan" },
    forgotText: { en: "Type your email and we'll send you a link to choose a new one.", ms: "Taip e-mel anda dan kami akan hantar pautan untuk memilih yang baharu." },
    sendLink: { en: "Send the link", ms: "Hantar pautan" },
    linkSent: { en: "If that email has an account, a link is on its way. It works for one hour.", ms: "Jika e-mel itu mempunyai akaun, pautan sedang dihantar. Ia sah selama satu jam." },
    savePassword: { en: "Save the new password", ms: "Simpan kata laluan baharu" },
    passwordSaved: { en: "Password saved. Log in with the new one.", ms: "Kata laluan disimpan. Log masuk dengan yang baharu." },
    stepTitle: { en: "Enter your code", ms: "Masukkan kod" },
    stepText: { en: "Open your authenticator app and type the 6 numbers for MÉDIN Admin. Lost your phone? Type one of your backup codes.", ms: "Buka aplikasi pengesah anda dan taip 6 nombor untuk MÉDIN Admin. Telefon hilang? Taip salah satu kod sandaran anda." },
    stepCode: { en: "Code", ms: "Kod" },
    confirm: { en: "Confirm", ms: "Sahkan" },
    hello: { en: "Hello, {name}", ms: "Hai, {name}" },
    welcome: { en: "Welcome, {name}", ms: "Selamat datang, {name}" },
    whereTo: { en: "Where should we send it?", ms: "Ke mana patut kami hantar?" },
    phone: { en: "Mobile number", ms: "Nombor telefon bimbit" },
    phoneHint: { en: "The courier calls this number", ms: "Kurier akan menghubungi nombor ini" },
    address: { en: "Address", ms: "Alamat" },
    addressHint: { en: "Unit, building, street", ms: "Unit, bangunan, jalan" },
    postcode: { en: "Postcode", ms: "Poskod" },
    city: { en: "City", ms: "Bandar" },
    state: { en: "State", ms: "Negeri" },
    choose: { en: "Choose", ms: "Pilih" },
    note: { en: "Note for us (optional)", ms: "Nota untuk kami (pilihan)" },
    pay: { en: "Pay {n}", ms: "Bayar {n}" },
    payNote: { en: "You pay on HitPay's secure page by online banking, card, e-wallet, Alipay or Atome. We never see your card or bank details.", ms: "Anda membayar di halaman selamat HitPay melalui perbankan dalam talian, kad, e-dompet, Alipay atau Atome. Kami tidak pernah melihat butiran kad atau bank anda." },
    opening: { en: "Opening the payment page…", ms: "Membuka halaman pembayaran…" },
    thanksText: { en: "Order M{n} is confirmed. We'll email you the tracking number when it ships.", ms: "Pesanan M{n} disahkan. Kami akan e-melkan nombor penjejakan apabila ia dihantar." },
    unpaidText: { en: "The payment didn't go through and nothing was charged. Your bag is still here.", ms: "Pembayaran tidak berjaya dan tiada caj dikenakan. Beg anda masih di sini." },
    tryAgain: { en: "Try again", ms: "Cuba lagi" },
    seeOrders: { en: "See your orders", ms: "Lihat pesanan anda" },
    orders: { en: "Your orders", ms: "Pesanan anda" },
    noOrders: { en: "No orders yet.", ms: "Belum ada pesanan." },
    orderNo: { en: "Order M{n}", ms: "Pesanan M{n}" },
    st_pending: { en: "Waiting for payment", ms: "Menunggu bayaran" },
    st_paid: { en: "Paid, being prepared", ms: "Dibayar, sedang disediakan" },
    st_packed: { en: "Packed", ms: "Sudah dibungkus" },
    st_shipped: { en: "On its way", ms: "Dalam perjalanan" },
    st_cancelled: { en: "Cancelled", ms: "Dibatalkan" },
    tracking: { en: "Tracking number", ms: "Nombor penjejakan" },
    payNow: { en: "Pay now", ms: "Bayar sekarang" },
    again: { en: "Buy again", ms: "Beli semula" },
    details: { en: "Your details", ms: "Butiran anda" },
    change: { en: "Change password", ms: "Tukar kata laluan" },
    erase: { en: "Delete my account", ms: "Padam akaun saya" },
    eraseText: { en: "This removes your account for good. Type your password to confirm.", ms: "Akaun anda akan dipadam selama-lamanya. Taip kata laluan untuk mengesahkan." },
    erased: { en: "Your account has been deleted.", ms: "Akaun anda telah dipadam." },
    needLogin: { en: "Log in to see your orders and details.", ms: "Log masuk untuk melihat pesanan dan butiran anda." },
    saved: { en: "Saved", ms: "Disimpan" },
    err: {
      server: { en: "Something went wrong on our side. Please try again in a minute.", ms: "Ada masalah di pihak kami. Sila cuba lagi sebentar." },
      offline: { en: "We can't reach the shop. Check your connection and try again.", ms: "Kami tidak dapat menghubungi kedai. Semak sambungan anda dan cuba lagi." },
      slow: { en: "Too many tries. Wait a few minutes, then try again.", ms: "Terlalu banyak percubaan. Tunggu beberapa minit, kemudian cuba lagi." },
      wrong: { en: "That email and password don't match.", ms: "E-mel dan kata laluan itu tidak sepadan." },
      taken: { en: "That email already has an account. Log in instead.", ms: "E-mel itu sudah mempunyai akaun. Sila log masuk." },
      email: { en: "Check the email address.", ms: "Semak alamat e-mel." },
      password: { en: "Use 8 characters or more.", ms: "Gunakan 8 aksara atau lebih." },
      oldPassword: { en: "That isn't your current password.", ms: "Itu bukan kata laluan semasa anda." },
      link: { en: "This link has expired. Ask for a new one.", ms: "Pautan ini telah tamat tempoh. Minta yang baharu." },
      stepCode: { en: "That code isn't right. Try the newest one.", ms: "Kod itu tidak betul. Cuba yang terbaharu." },
      name: { en: "Type your name.", ms: "Taip nama anda." },
      phone: { en: "Type a Malaysian number, such as 012 345 6789.", ms: "Taip nombor Malaysia, contohnya 012 345 6789." },
      address: { en: "Type your address.", ms: "Taip alamat anda." },
      postcode: { en: "Type the 5-number postcode.", ms: "Taip poskod 5 nombor." },
      city: { en: "Type your city.", ms: "Taip bandar anda." },
      state: { en: "Choose your state.", ms: "Pilih negeri anda." },
      stock: { en: "Some bottles just sold. We've updated your bag, so please check it.", ms: "Sesetengah botol baru sahaja dijual. Beg anda telah dikemas kini, sila semak." },
      changed: { en: "A price or an offer changed. Check the new total, then pay.", ms: "Harga atau tawaran telah berubah. Semak jumlah baharu, kemudian bayar." },
      closed: { en: "Online orders are closed right now.", ms: "Pesanan dalam talian ditutup buat masa ini." },
      gateway: { en: "The payment page didn't open. Nothing was charged. Please try again.", ms: "Halaman pembayaran tidak dapat dibuka. Tiada caj dikenakan. Sila cuba lagi." }
    }
  }
};
