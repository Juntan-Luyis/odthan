/** Textes de la vitrine d'entreprise (accueil, en-tête, pied de page, pages institutionnelles). FR + Kreyòl. */
export type Item = { icon: string; title: string; text: string };
export type HomeDict = {
  top: { location: string; write: string; follow: string };
  nav: { home: string; about: string; activities: string; projects: string; news: string; careers: string; contact: string; invest: string };
  hero: { slogan1: string; slogan2: string; text: string; cta: string };
  activities: { title: string; intro: string; items: Item[] };
  about: { title: string; p1: string; p2: string; points: string[]; cta: string };
  values: { title: string; intro: string; items: Item[] };
  invest: { title: string; text: string; cta: string };
  projects: { title: string; intro: string; empty: string };
  footer: { group: string; info: string; follow: string; legal: string; privacy: string; sitemap: string; deletion: string; tagline: string };
  news: { title: string; intro: string; empty: string; cta: string };
  careers: { title: string; intro: string; text: string; points: string[]; cta: string };
  sitemap: { title: string; intro: string; account: string; sections: string };
  legal: { title: string; sections: { h: string; p: string }[] };
  subjects: { investissement: string; carriere: string };
};

export const homeFr: HomeDict = {
  top: { location: 'Haïti', write: 'Nous écrire', follow: 'Suivez-nous' },
  nav: { home: 'Accueil', about: 'À propos', activities: 'Nos Activités', projects: 'Nos Projets', news: 'Actualités', careers: 'Carrière', contact: 'Contact', invest: 'Investir avec nous' },
  hero: {
    slogan1: 'Infinite vision', slogan2: 'Global ambition',
    text: 'ODTHAN réunit commerce, construction, import-export, immobilier et investissements pour bâtir en Haïti des entreprises solides, ouvertes sur le monde.',
    cta: 'Découvrir ODTHAN',
  },
  activities: {
    title: 'Nos activités', intro: 'Cinq métiers complémentaires, un même objectif : créer de la valeur durable.',
    items: [
      { icon: 'cart', title: 'Commerce & E-Commerce', text: 'Distribution de produits et vente en ligne, pour rapprocher les marchés de leurs clients.' },
      { icon: 'building', title: 'Construction & Génie Civil', text: 'Conception et réalisation de bâtiments et d’ouvrages, de la préparation du terrain à la finition.' },
      { icon: 'globe', title: 'Import-Export', text: 'Mise en relation des marchés locaux et internationaux, de la commande à la livraison.' },
      { icon: 'estate', title: 'Immobilier', text: 'Acquisition, valorisation et gestion de biens résidentiels et commerciaux.' },
      { icon: 'landmark', title: 'Holding & Investissements', text: 'Pilotage du groupe et placement de capitaux dans des projets à fort impact local.' },
    ],
  },
  about: {
    title: 'Qui sommes-nous',
    p1: '{name} est une société qui rassemble plusieurs métiers autour d’une même conviction : Haïti a le potentiel de bâtir des entreprises solides, compétitives et ouvertes sur le monde.',
    p2: 'Nous investissons dans des activités utiles, nous nous associons à des partenaires fiables et nous gérons chaque projet avec rigueur et transparence.',
    points: ['Une vision à long terme', 'Une ambition internationale', 'Un ancrage en Haïti'],
    cta: 'Nous contacter',
  },
  values: {
    title: 'Nos valeurs', intro: 'Ce qui guide chacune de nos décisions.',
    items: [
      { icon: 'link', title: 'Partenariats solides', text: 'Des relations durables, fondées sur la confiance et des engagements tenus.' },
      { icon: 'shieldcheck', title: 'Fiabilité & Transparence', text: 'Des engagements clairs, une information honnête et des comptes lisibles.' },
      { icon: 'trend', title: 'Croissance durable', text: 'Des investissements pensés sur le long terme, au service de l’économie locale.' },
      { icon: 'briefcase', title: 'Création d’emplois', text: 'Chaque projet doit ouvrir des opportunités concrètes de travail.' },
    ],
  },
  invest: {
    title: 'Investir en Haïti, c’est croire en notre avenir !',
    text: 'Vous souhaitez vous associer à nos projets ? Parlons de votre intention d’investissement ou de partenariat.',
    cta: 'Investir avec nous',
  },
  projects: { title: 'Nos projets', intro: 'Les réalisations et projets en cours de ODTHAN.', empty: 'Nos projets seront présentés ici très prochainement.' },
  footer: { group: 'Le groupe', info: 'Informations', follow: 'Suivez-nous', legal: 'Mentions légales', privacy: 'Politique de confidentialité', sitemap: 'Plan du site', deletion: 'Suppression du compte', tagline: 'Infinite vision Global ambition' },
  news: { title: 'Actualités', intro: 'Les annonces et les nouvelles du groupe ODTHAN.', empty: 'Aucune actualité publiée pour le moment.', cta: 'Nous contacter' },
  careers: {
    title: 'Carrière', intro: 'Rejoignez une équipe qui construit l’avenir.',
    text: 'ODTHAN se développe et s’intéresse aux profils sérieux, motivés et attachés à la réussite d’Haïti. Aucune offre n’est affichée en ce moment : vous pouvez néanmoins nous adresser une candidature spontanée.',
    points: ['Des métiers variés : commerce, construction, import-export, immobilier', 'Des responsabilités réelles dans des projets concrets', 'Une culture de fiabilité et de transparence'],
    cta: 'Envoyer une candidature',
  },
  sitemap: { title: 'Plan du site', intro: 'Toutes les pages publiques d’ODTHAN.', account: 'Espace client', sections: 'Sections de l’accueil' },
  legal: {
    title: 'Mentions légales',
    sections: [
      { h: 'Éditeur du site', p: 'Le site www.odthan.com est édité par {name} (Haïti). Pour toute question, utilisez la page Contact.' },
      { h: 'Hébergement et données', p: 'Le site est hébergé sur une infrastructure cloud (Vercel) et les données du compte et des demandes sont stockées sur Supabase, avec accès restreint par rôles.' },
      { h: 'Propriété intellectuelle', p: 'Le nom, le logo et les contenus d’ODTHAN sont protégés. Toute reproduction sans autorisation écrite préalable est interdite.' },
      { h: 'Responsabilité', p: 'ODTHAN s’efforce de fournir des informations exactes et à jour, sans garantie d’exhaustivité. Les liens vers des sites tiers n’engagent pas ODTHAN.' },
      { h: 'Données personnelles', p: 'Le traitement des données personnelles est décrit dans la Politique de confidentialité.' },
    ],
  },
  subjects: { investissement: 'Investissement / partenariat', carriere: 'Candidature spontanée' },
};

export const homeHt: HomeDict = {
  top: { location: 'Ayiti', write: 'Ekri nou', follow: 'Swiv nou' },
  nav: { home: 'Akèy', about: 'Konsènan nou', activities: 'Aktivite nou yo', projects: 'Pwojè nou yo', news: 'Nouvèl', careers: 'Karyè', contact: 'Kontak', invest: 'Envesti avèk nou' },
  hero: {
    slogan1: 'Infinite vision', slogan2: 'Global ambition',
    text: 'ODTHAN rasanble komès, konstriksyon, enpòte-ekspòte, byen imobilye ak envestisman pou bati nan peyi Ayiti antrepriz solid ki louvri sou mond lan.',
    cta: 'Dekouvri ODTHAN',
  },
  activities: {
    title: 'Aktivite nou yo', intro: 'Senk metye ki konplete yo, yon sèl objektif : kreye valè ki dire.',
    items: [
      { icon: 'cart', title: 'Komès & E-Komès', text: 'Distribisyon pwodwi ak lavant sou entènèt, pou apwoche mache yo ak kliyan yo.' },
      { icon: 'building', title: 'Konstriksyon & Jeni Sivil', text: 'Konsepsyon ak reyalizasyon bilding ak ouvraj, depi preparasyon tè a jouk finisyon.' },
      { icon: 'globe', title: 'Enpòte-Ekspòte', text: 'Mete mache lokal yo an relasyon ak mache entènasyonal yo, depi kòmand lan jouk livrezon.' },
      { icon: 'estate', title: 'Byen imobilye', text: 'Akizisyon, valorizasyon ak jesyon byen rezidansyèl ak komèsyal.' },
      { icon: 'landmark', title: 'Holding & Envestisman', text: 'Dirije gwoup la epi plase kapital nan pwojè ki gen gwo enpak lokal.' },
    ],
  },
  about: {
    title: 'Ki nou ye',
    p1: '{name} se yon sosyete ki rasanble plizyè metye otou yon menm konviksyon : Ayiti gen kapasite pou bati antrepriz solid, konpetitif ki louvri sou mond lan.',
    p2: 'Nou envesti nan aktivite ki itil, nou asosye ak patnè serye epi nou jere chak pwojè ak rigè ak transparans.',
    points: ['Yon vizyon alontèm', 'Yon anbisyon entènasyonal', 'Yon rasin nan peyi Ayiti'],
    cta: 'Kontakte nou',
  },
  values: {
    title: 'Valè nou yo', intro: 'Sa ki gide chak desizyon nou pran.',
    items: [
      { icon: 'link', title: 'Patenarya solid', text: 'Relasyon ki dire, ki baze sou konfyans ak pawòl respekte.' },
      { icon: 'shieldcheck', title: 'Fyabilite & Transparans', text: 'Angajman klè, enfòmasyon onèt ak kont ki lizib.' },
      { icon: 'trend', title: 'Kwasans dirab', text: 'Envestisman ki panse pou alontèm, o sèvis ekonomi lokal la.' },
      { icon: 'briefcase', title: 'Kreyasyon djòb', text: 'Chak pwojè dwe louvri opòtinite travay reyèl.' },
    ],
  },
  invest: {
    title: 'Envesti an Ayiti, se kwè nan avni nou !',
    text: 'Ou vle asosye ak pwojè nou yo ? Ann pale sou entansyon envestisman oswa patenarya w.',
    cta: 'Envesti avèk nou',
  },
  projects: { title: 'Pwojè nou yo', intro: 'Reyalizasyon ak pwojè ODTHAN yo k ap fèt kounye a.', empty: 'N ap prezante pwojè nou yo isit la talè konsa.' },
  footer: { group: 'Gwoup la', info: 'Enfòmasyon', follow: 'Swiv nou', legal: 'Mansyon legal', privacy: 'Politik konfidansyalite', sitemap: 'Plan sit la', deletion: 'Efase kont mwen', tagline: 'Infinite vision Global ambition' },
  news: { title: 'Nouvèl', intro: 'Anons ak nouvèl gwoup ODTHAN lan.', empty: 'Pa gen okenn nouvèl pibliye pou kounye a.', cta: 'Kontakte nou' },
  careers: {
    title: 'Karyè', intro: 'Rantre nan yon ekip ki ap bati avni a.',
    text: 'ODTHAN ap grandi epi li enterese nan pwofil serye, motive ki tache ak reyisit Ayiti. Pa gen okenn òf ki afiche kounye a : men ou ka voye yon kandidati espontane.',
    points: ['Metye varye : komès, konstriksyon, enpòte-ekspòte, byen imobilye', 'Vrè responsablite nan pwojè konkrè', 'Yon kilti fyabilite ak transparans'],
    cta: 'Voye yon kandidati',
  },
  sitemap: { title: 'Plan sit la', intro: 'Tout paj piblik ODTHAN yo.', account: 'Espas kliyan', sections: 'Seksyon paj akèy la' },
  legal: {
    title: 'Mansyon legal',
    sections: [
      { h: 'Editè sit la', p: 'Sit www.odthan.com lan se {name} (Ayiti) ki edite li. Pou nenpòt kesyon, itilize paj Kontak la.' },
      { h: 'Ebèjman ak done', p: 'Sit la ebèje sou yon enfrastrikti nyaj (Vercel) epi done kont yo ak demann yo estoke sou Supabase, ak aksè limite selon wòl.' },
      { h: 'Pwopriyete entelektyèl', p: 'Non, logo ak kontni ODTHAN yo pwoteje. Se entèdi repwodui yo san otorizasyon alekri anvan.' },
      { h: 'Responsabilite', p: 'ODTHAN fè efò pou bay enfòmasyon egzat ak ajou, san garanti ke yo konplè. Lyen ki mennen nan sit twazyèm pati yo pa angaje ODTHAN.' },
      { h: 'Done pèsonèl', p: 'Tretman done pèsonèl yo dekri nan Politik konfidansyalite a.' },
    ],
  },
  subjects: { investissement: 'Envestisman / patenarya', carriere: 'Kandidati espontane' },
};
