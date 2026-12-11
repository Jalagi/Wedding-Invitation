import type { WeddingData } from '../types/wedding';

export const ORIGINAL_MARATHI_CARD_TEXT = `|| जय भाऊराया ||
|| श्री गजानन प्रसन्न || श्री तुळजाभवानी प्रसन्न ||
स.न.वि.वि. आमच्या येथे श्री मार्कंडेय कृपेने...

चि.सौ.कां. संगिता (M.B.A)
सौ. कविता व श्री. कृष्णाहरी नारायण जालगी यांची कनिष्ठ सुकन्या, रा. सोलापूर.

चि. प्रथमेश (B.F.A)
सौ. रेखा व श्री. गणेश सायन्ना मादास यांचे ज्येष्ठ सुपुत्र, रा. संगमनेर

यांचा • || शुभविवाह || •
मित्ती माघ शु. ०५ शके १९४८ गुरुवार दि. ११/०२/२०२७ रोजी दु. १२ वा. ३० मि. या शुभमुहूर्तावर करण्याचे योजिले आहे.

ऋणानुबंध ठाऊक नव्हते, एकमेका शोधित होते,
नाते तसे जुनेच होते, आगमन झाले शुभयोगाचे, नाते जुळले दोन मनांचे,
असे हे बंध रेशमाचे अथांग हा सागर संसाराचा, विवाह होतोय नव दांपत्यांचा,
आशिर्वाद असो मान्यवरांचा, आपले पणाचे आमंत्रण आमचे आणि आपुलकीचे आगमन
तुमचे तरी नववधुवरांस शुभआशिर्वाद देण्यास उपस्थित रहावे. ही आग्रहाची विनंती.

* विवाहस्थळ *
भुमी हॉल, ढोले पाटील लॉन्स, राजापूर रोड, संगमनेर, जि. अहिल्यानगर
* प्रिती भोजन * : दुपारी १२ ते ०३ वा. पर्यंत (विवाहस्थळी)

* प्रतानम स्थळ *
श्री. कृष्णाहरी नारायण जालगी
सोमवार दि. ०८/२/२०२७ रोजी सकाळी ११ वा.
प्लॉट नं. ४८६, क्षिरलिंग नगर, जुना विडी घरकुल, सोलापूर.
प्रिती भोजन - दु. १२ ते ३ वा. पर्यंत | मो. : 9021610187, 8856022912.

* आपले विनित *
सौ. विद्याबाई | श्री. नारायण रामय्या जालगी | श्री. अंजय्या रामय्या जालगी

* निमंत्रक परिवार *
सौ. वनिता - श्री. रमेश नारायण जालगी
सौ. कविता - श्री. कृष्णाहरी नारायण जालगी
सौ. रमा - श्री. अंबादास नारायण जालगी
सौ. स्वाती - श्री. दत्तात्रय नारायण जालगी
सौ. गिता - श्री. गणेश अंजय्या जालगी
चि. पवनकुमार कृष्णाहरी जालगी, चि. विजयकुमार रमेश जालगी,
चि. वेणूगोपाल अंबादास जालगी, साईराम अंबादास जालगी, सिध्दार्थ रमेश जालगी

* स्वागतोत्सुक *
सौ. तुळशीबाई - श्री. भिक्षापती दोरनाल
सौ. शारदा - श्री. नरेश नंदाल
सौ. अंबिका - श्री. रविंद्र गड्डम
सौ. लावण्य - श्री. अंबादास चन्ना
सौ. लक्ष्मीबाई - श्री. लक्ष्मण येरगुंटला
सौ. लता - श्री. अंबादास येरगुंटला

* आधारस्तंभ *
श्री. बालराज बोल्ली, श्री. अशोक इंदापूरे, श्री. राजय्या सोमा

* छोटे निमंत्रण *
चि. केशव, ममता, श्वेता, नविन, श्रावणी, अक्षया, हर्षद

समस्त जालगी व मादास परिवार यांच्या शुभेच्छांसह...!
प्रेषक: श्री. नारायण रामय्या जालगी | फर्म: साई किराणा मर्चंट`;

export const UPLOADED_CARD_WEDDING_DATA: WeddingData = {
  id: 'sangita-prathamesh-2027',
  isSampleData: false,
  invocations: {
    en: '|| Jai Bhauraya ||  •  || Shri Gajanan Prasanna ||  •  || Shri Tuljabhavani Prasanna ||  •  By the Grace of Shri Markandeya',
    mr: '।। जय भाऊराया ।।  •  ।। श्री गजानन प्रसन्न ।।  •  ।। श्री तुळजाभवानी प्रसन्न ।।  •  श्री मार्कंडेय कृपेने',
    te: '|| జై భావురాయ ||  •  || శ్రీ గజానన ప్రసన్న ||  •  || శ్రీ తుల్జాభవాని ప్రసన్న ||  •  శ్రీ మార్కండేయ కృపతో',
  },
  bride: {
    name: 'Sangita',
    honorific: 'Chi. Sau. Kan.',
    qualification: 'M.B.A.',
    parents: 'Sau. Kavita & Shri. Krishnahari Narayan Jalagi',
    motherName: 'Sau. Kavita Jalagi',
    fatherName: 'Shri. Krishnahari Narayan Jalagi',
    relationNote: 'Youngest daughter of Sau. Kavita & Shri. Krishnahari Narayan Jalagi',
    residence: 'Solapur',
  },
  groom: {
    name: 'Prathamesh',
    honorific: 'Chi.',
    qualification: 'B.F.A.',
    parents: 'Sau. Rekha & Shri. Ganesh Sayanna Madas',
    motherName: 'Sau. Rekha Madas',
    fatherName: 'Shri. Ganesh Sayanna Madas',
    relationNote: 'Eldest son of Sau. Rekha & Shri. Ganesh Sayanna Madas',
    residence: 'Sangamner',
  },
  ceremony: {
    title: {
      en: 'Shubhavivah (Auspicious Wedding)',
      mr: '।। शुभविवाह ।।',
      te: '|| శుభవివాహం ||',
    },
    isoDateTime: '2027-02-11T12:30:00+05:30',
    displayDate: '11 February 2027',
    dayName: {
      en: 'Thursday',
      mr: 'गुरुवार',
      te: 'గురువారం',
    },
    hinduTithi: {
      en: 'Magha Shukla Panchami (05), Shaka 1948',
      mr: 'मित्ती माघ शु. ०५, शके १९४८',
      te: 'మాఘ శుక్ల పంచమి (05), శక 1948',
    },
    muhurthamTime: '12:30 PM',
    feastTime: '12:00 PM to 03:00 PM (At the Wedding Venue)',
  },
  venue: {
    name: 'Bhumi Hall, Dhole Patil Lawns',
    hall: 'Bhumi Hall',
    address: 'Dhole Patil Lawns, Rajapur Road, Sangamner, Dist. Ahilyanagar',
    city: 'Sangamner',
    district: 'Ahilyanagar',
    googleMapsQuery: 'Bhumi Hall Dhole Patil Lawns Rajapur Road Sangamner Ahilyanagar',
  },
  pratanam: {
    enabled: true,
    hostName: 'Shri. Krishnahari Narayan Jalagi',
    date: '08 February 2027',
    dayName: {
      en: 'Monday',
      mr: 'सोमवार',
      te: 'సోమవారం',
    },
    time: '11:00 AM',
    feastTime: '12:00 PM to 03:00 PM',
    address: 'Plot No. 486, Kshirling Nagar, Juna Vidi Gharkul, Solapur',
    contactNumbers: ['9021610187', '8856022912'],
  },
  reception: {
    enabled: false,
    date: '',
    time: '',
    venue: '',
    address: '',
    notes: 'Not listed separately on the uploaded card (Preeti Bhojan is 12:00 PM – 3:00 PM at the wedding venue). Enable in Admin if hosting a separate reception.',
  },
  grandparents: {
    brideGrandparents: 'Shri. Narayan Ramayya Jalagi & Sau. Vitabai Jalagi (Listed under Elders / Aaple Vinit — confirm exact relation in Admin if needed)',
    groomGrandparents: '',
    needsConfirmationNote: 'Groom-side grandparents are not explicitly named on the uploaded card. Confirm or add in Admin Dashboard if desired.',
  },
  eldersAapleVinit: [
    'Sau. Vitabai',
    'Shri. Narayan Ramayya Jalagi',
    'Shri. Anjayya Ramayya Jalagi',
  ],
  invitingFamilies: [
    { id: 'f1', wife: 'Sau. Vanita', husband: 'Shri. Ramesh Narayan Jalagi' },
    { id: 'f2', wife: 'Sau. Kavita', husband: 'Shri. Krishnahari Narayan Jalagi' },
    { id: 'f3', wife: 'Sau. Rama', husband: 'Shri. Ambadas Narayan Jalagi' },
    { id: 'f4', wife: 'Sau. Swati', husband: 'Shri. Dattatray Narayan Jalagi' },
    { id: 'f5', wife: 'Sau. Gita', husband: 'Shri. Ganesh Anjayya Jalagi' },
  ],
  youngsters: [
    'Chi. Pavankumar Krishnahari Jalagi',
    'Chi. Vijaykumar Ramesh Jalagi',
    'Chi. Venugopal Ambadas Jalagi',
    'Chi. Sairam Ambadas Jalagi',
    'Chi. Siddharth Ramesh Jalagi',
  ],
  welcomingCommittee: [
    { id: 'w1', wife: 'Sau. Tulshibai', husband: 'Shri. Bhikshapati Dornal' },
    { id: 'w2', wife: 'Sau. Sharda', husband: 'Shri. Naresh Nandal' },
    { id: 'w3', wife: 'Sau. Ambika', husband: 'Shri. Ravindra Gaddam' },
    { id: 'w4', wife: 'Sau. Lavanya', husband: 'Shri. Ambadas Channa' },
    { id: 'w5', wife: 'Sau. Laxmibai', husband: 'Shri. Laxman Yerguntla' },
    { id: 'w6', wife: 'Sau. Lata', husband: 'Shri. Ambadas Yerguntla' },
  ],
  pillarsOfSupport: [
    'Shri. Balraj Bolli',
    'Shri. Ashok Indapure',
    'Shri. Rajayya Soma',
  ],
  littleInviters: [
    'Chi. Keshav',
    'Mamta',
    'Shweta',
    'Navin',
    'Shravani',
    'Akshaya',
    'Harshad',
  ],
  senderFirm: {
    senderName: 'Shri. Narayan Ramayya Jalagi',
    firmName: 'Sai Kirana Merchant',
  },
  poeticInvitation: {
    en: 'Unaware of our destined bond, two souls were silently seeking each other. Though timeless in spirit, the auspicious moment has now arrived—uniting two hearts in silken threads of love across the vast ocean of life. With the blessings of our revered elders, we extend this heartfelt invitation and warmly await your gracious presence to bless the newlyweds.',
    mr: 'ऋणानुबंध ठाऊक नव्हते, एकमेका शोधित होते, नाते तसे जुनेच होते, आगमन झाले शुभयोगाचे, नाते जुळले दोन मनांचे, असे हे बंध रेशमाचे अथांग हा सागर संसाराचा, विवाह होतोय नव दांपत्यांचा, आशिर्वाद असो मान्यवरांचा, आपले पणाचे आमंत्रण आमचे आणि आपुलकीचे आगमन तुमचे तरी नववधुवरांस शुभआशिर्वाद देण्यास उपस्थित रहावे. ही आग्रहाची विनंती.',
    te: 'జన్మజన్మల రుణానుబంధం మౌనంగా ఒకరినొకరు వెతుకుతూ, శుభయోగం వేళ రెండు మనసులను ఒక్కటి చేసింది. పట్టుదారంలాంటి ఈ మధుర బంధంతో కొత్త జీవితాన్ని ప్రారంభిస్తున్న నూతన వధూవరులను పెద్దల ఆశీస్సులతో ఆశీర్వదించడానికి మీ ఆత్మీయ రాకను హృదయపూర్వకంగా ఆహ్వానిస్తున్నాము.',
  },
  closingWish: {
    en: 'With Warm Wishes from the Entire Jalagi & Madas Families',
    mr: 'समस्त जालगी व मादास परिवार यांच्या शुभेच्छांसह...!',
    te: 'సమస్త జాలగి మరియు మాదాస్ కుటుంబ సభ్యుల శుభాకాంక్షలతో...!',
  },
  events: [
    {
      id: 'ev-pratanam',
      type: 'pratanam',
      title: {
        en: 'Pratanam Ceremony & Preeti Bhojan',
        mr: 'प्रतानम सोहळा व प्रिती भोजन',
        te: 'ప్రతానం వేడుక & ప్రీతి భోజనం',
      },
      date: 'Monday, 08 February 2027',
      time: '11:00 AM (Feast: 12:00 PM – 03:00 PM)',
      venue: 'Shri. Krishnahari Narayan Jalagi Residence',
      address: 'Plot No. 486, Kshirling Nagar, Juna Vidi Gharkul, Solapur',
      description: {
        en: 'Sacred pre-wedding Pratanam ceremony at the bride’s family residence in Solapur, followed by Preeti Bhojan (12:00 PM to 3:00 PM). Contact: 9021610187, 8856022912.',
        mr: 'सोलापूर येथील वधूपक्षाच्या निवासस्थानी सकाळी ११ वा. प्रतानम विधी व दुपारी १२ ते ३ वा. प्रिती भोजन. संपर्क: 9021610187, 8856022912.',
        te: 'సోలాపూర్‌లోని వధువు నివాసంలో ఉదయం 11 గంటలకు ప్రతానం వేడుక, అనంతరం మధ్యాహ్నం 12 నుండి 3 గంటల వరకు ప్రీతి భోజనం.',
      },
      enabled: true,
    },
    {
      id: 'ev-haldi',
      type: 'haldi',
      title: {
        en: 'Haldi Ceremony',
        mr: 'हळदी समारंभ',
        te: 'పసుపు వేడుక (హల్దీ)',
      },
      date: '',
      time: '',
      venue: '',
      description: {
        en: '',
        mr: '',
        te: '',
      },
      enabled: false,
    },
    {
      id: 'ev-mehendi',
      type: 'mehendi',
      title: {
        en: 'Mehendi',
        mr: 'मेहंदी सोहळा',
        te: 'మెహందీ వేడుక',
      },
      date: '',
      time: '',
      venue: '',
      description: {
        en: '',
        mr: '',
        te: '',
      },
      enabled: false,
    },
    {
      id: 'ev-sangeet',
      type: 'sangeet',
      title: {
        en: 'Sangeet Evening',
        mr: 'संगीत संध्या',
        te: 'సంగీత్ వేడుక',
      },
      date: '',
      time: '',
      venue: '',
      description: {
        en: '',
        mr: '',
        te: '',
      },
      enabled: false,
    },
    {
      id: 'ev-wedding',
      type: 'wedding',
      title: {
        en: 'Shubhavivah (Wedding Muhurtham)',
        mr: 'शुभविवाह (शुभमुहूर्त)',
        te: 'శుభవివాహం (ముహూర్తం)',
      },
      date: 'Thursday, 11 February 2027',
      time: '12:30 PM (Magha Shukla 05, Shaka 1948)',
      venue: 'Bhumi Hall, Dhole Patil Lawns',
      address: 'Rajapur Road, Sangamner, Dist. Ahilyanagar',
      description: {
        en: 'The sacred Mangalashtak and wedding ceremony uniting Sangita & Prathamesh at the auspicious afternoon Muhurtham.',
        mr: 'संगीता आणि प्रथमेश यांचा मंगलाष्टक व शुभविवाह सोहळा दु. १२ वा. ३० मि. या शुभमुहूर्तावर.',
        te: 'సంగీత మరియు ప్రథమేష్‌ల పవిత్ర కళ్యాణ మహోత్సవం మధ్యాహ్నం 12:30 శుభముహూర్తమున.',
      },
      enabled: true,
    },
    {
      id: 'ev-feast',
      type: 'feast',
      title: {
        en: 'Preeti Bhojan (Wedding Feast)',
        mr: 'प्रिती भोजन (स्नेहभोजन)',
        te: 'వివాహ విందు (ప్రీతి భోజనం)',
      },
      date: 'Thursday, 11 February 2027',
      time: '12:00 PM – 03:00 PM',
      venue: 'Bhumi Hall, Dhole Patil Lawns',
      address: 'Rajapur Road, Sangamner, Dist. Ahilyanagar',
      description: {
        en: 'Traditional wedding lunch served warmly to all esteemed guests and family members at the wedding venue.',
        mr: 'विवाहस्थळी सर्व मान्यवर व नातेवाईकांसाठी स्नेहभोजन (दुपारी १२ ते ०३ वा. पर्यंत).',
        te: 'వివాహ వేదిక వద్ద బంధుమిత్రులందరికీ మధ్యాహ్నం 12 నుండి 3 గంటల వరకు విందు భోజనం.',
      },
      enabled: true,
    },
    {
      id: 'ev-reception',
      type: 'reception',
      title: {
        en: 'Grand Reception',
        mr: 'स्वागत समारंभ',
        te: 'రిసెప్షన్ వేడుక',
      },
      date: '',
      time: '',
      venue: '',
      description: {
        en: '',
        mr: '',
        te: '',
      },
      enabled: false,
    },
  ],
  originalMarathiCardText: ORIGINAL_MARATHI_CARD_TEXT,
  extractedUnclearNotes: [
    'Please confirm spelling of "सौ. लावण्य / लावण्या" (Sau. Lavanya) under Swagatotsuk if a different spelling is preferred.',
    'Groom-side grandparents are not listed on the uploaded card; add them in Admin if desired.',
    'Haldi, Mehendi, Sangeet, and separate Reception timings were not printed on the uploaded card and are hidden until populated.',
  ],
  theme: {
    accentGold: '#D4AF37',
    primaryMaroon: '#5B0E14',
    enablePetals: true,
    enableMusicByDefault: false,
  },
  updatedAt: '2026-12-11T05:55:00.000Z',
};

export const SAMPLE_WEDDING_DATA: WeddingData = {
  ...UPLOADED_CARD_WEDDING_DATA,
  id: 'sample-royal-telugu-wedding',
  isSampleData: true,
  invocations: {
    en: '|| SHREE GANESHAYA NAMAH ||  •  || SHRI VENKATESHWARAYA NAMAH ||',
    mr: '।। श्री गणेशाय नमः ।।  •  ।। श्री व्यंकटेश्वराय नमः ।।',
    te: '|| శ్రీ గణేశాయ నమః ||  •  || శ్రీ వేంకటేశ్వరాయ నమః ||',
  },
  bride: {
    name: 'Lakshmi Padmavathi (Sample)',
    honorific: 'Chi. Sau.',
    qualification: 'M.Tech',
    parents: 'Smt. Sridevi & Sri. Venkata Rao Garu',
    motherName: 'Smt. Sridevi Garu',
    fatherName: 'Sri. Venkata Rao Garu',
    relationNote: 'Beloved daughter of Smt. Sridevi & Sri. Venkata Rao Garu',
    residence: 'Vijayawada',
  },
  groom: {
    name: 'Surya Narayana (Sample)',
    honorific: 'Chi.',
    qualification: 'M.B.A.',
    parents: 'Smt. Annapurna & Sri. Raghavaiah Garu',
    motherName: 'Smt. Annapurna Garu',
    fatherName: 'Sri. Raghavaiah Garu',
    relationNote: 'Beloved son of Smt. Annapurna & Sri. Raghavaiah Garu',
    residence: 'Hyderabad',
  },
  ceremony: {
    title: {
      en: 'Kalyana Mahotsavam (Sample)',
      mr: 'शुभविवाह सोहळा (नमुना)',
      te: 'కళ్యాణ మహోత్సవం (నమూనా)',
    },
    isoDateTime: '2027-05-14T10:42:00+05:30',
    displayDate: '14 May 2027',
    dayName: { en: 'Friday', mr: 'शुक्रवार', te: 'శుక్రవారం' },
    hinduTithi: {
      en: 'Vaishakha Shukla Ashtami (Sample)',
      mr: 'वैशाख शुक्ल अष्टमी (नमुना)',
      te: 'వైశాఖ శుక్ల అష్టమి (నమూనా)',
    },
    muhurthamTime: '10:42 AM',
    feastTime: '12:00 PM onwards',
  },
  venue: {
    name: 'Sri Padmavathi Kalyana Mandapam (Sample)',
    hall: 'Main Gopuram Hall',
    address: 'Temple Road, Jubilee Hills, Hyderabad',
    city: 'Hyderabad',
    district: 'Telangana',
    googleMapsQuery: 'Jubilee Hills Hyderabad',
  },
  updatedAt: new Date().toISOString(),
};
