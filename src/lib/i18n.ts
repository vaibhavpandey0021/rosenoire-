import type { OrderStatus, RefundStatus } from './sizing.ts';

export type LanguageCode = 'en' | 'fr' | 'it' | 'es' | 'ja' | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français' },
  { code: 'it', shortLabel: 'IT', nativeName: 'Italiano' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español' },
  { code: 'ja', shortLabel: 'JA', nativeName: '日本語' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文' },
];

export const LANG_STORAGE_KEY = 'rosenoire_lang_v2';

export function isValidLanguage(val: unknown): val is LanguageCode {
  return (
    val === 'en' ||
    val === 'fr' ||
    val === 'it' ||
    val === 'es' ||
    val === 'ja' ||
    val === 'zh'
  );
}

export interface StorefrontCopy {
  nav: {
    collection: string;
    maison: string;
    surMesure: string;
    trackOrder: string;
    refundRequest: string;
    signIn: string;
    account: string;
    bag: string;
    languageLabel: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    discoverCta: string;
    sizingCta: string;
    trackCta: string;
    refundCta: string;
    codes: Array<{ numeral: string; title: string; detail: string }>;
  };
  collection: {
    eyebrow: string;
    title: string;
    categories: Record<'All' | 'Tailoring' | 'Outerwear' | 'Shirting' | 'Trousers', string>;
    surMesureTag: string;
    selectMeasure: string;
    retry: string;
  };
  atelier: {
    eyebrow: string;
    title: string;
    p1: string;
    p2: string;
    pillars: Array<{ title: string; detail: string }>;
  };
  sizingGuide: {
    eyebrow: string;
    title: string;
    intro: string;
    steps: Array<{ term: string; desc: string }>;
    diagramCaption: string;
  };
  footer: {
    tagline: string;
  };
  modal: {
    dimensionsTitle: string;
    widthShort: string;
    lengthShort: string;
    unitLabel: string;
    cmOption: string;
    inOption: string;
    garmentWidth: string;
    garmentLength: string;
    acceptedRange: string;
    tailorNote: string;
    addedSuccess: string;
    addToBag: string;
  };
  bag: {
    receivedTitle: string;
    selectionTitle: string;
    emptyCount: string;
    pieceSingle: string;
    piecePlural: string;
    privateEnquiryTag: string;
    orderRefLabel: string;
    statusLabel: string;
    statusReceived: string;
    thankYouPrefix: string;
    thankYouMid: string;
    thankYouSuffix: string;
    recordedPieces: string;
    estimatedTotal: string;
    returnToCollection: string;
    emptyHeading: string;
    emptyBody: string;
    exploreCollection: string;
    widthLabel: string;
    lengthLabel: string;
    subtotal: string;
    enquiryHeading: string;
    enquiryNotice: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveProfileLabel: string;
    submitting: string;
    submitEnquiry: string;
    trackThisOrder: string;
  };
  tracker: {
    eyebrow: string;
    trackTab: string;
    refundTab: string;
    trackIntro: string;
    refundIntro: string;
    refLabel: string;
    refPlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    reasonLabel: string;
    reasonPlaceholder: string;
    trackSubmit: string;
    tracking: string;
    refundSubmit: string;
    submittingRefund: string;
    orderFoundHeading: string;
    placedOn: string;
    clientLabel: string;
    piecesLabel: string;
    totalLabel: string;
    refundStatusHeading: string;
    requestRefundBtn: string;
    refundSuccessBanner: string;
    orderStatuses: Record<OrderStatus, string>;
    refundStatuses: Record<RefundStatus, string>;
  };
  accountModal: {
    eyebrow: string;
    signInTitle: string;
    signInBody: string;
    continueGoogle: string;
    signingIn: string;
    profileTitle: string;
    signOut: string;
    measurementsHeading: string;
    noMeasurements: string;
    addMeasurementTitle: string;
    fitLabelPlaceholder: string;
    saveMeasurement: string;
    saving: string;
    enquiriesHeading: string;
    noEnquiries: string;
    trackBtn: string;
    refundBtn: string;
  };
}

const COPY: Record<LanguageCode, StorefrontCopy> = {
  en: {
    nav: {
      collection: 'Collection',
      maison: 'Our House',
      surMesure: 'Made to Measure',
      trackOrder: 'Track Order',
      refundRequest: 'Refund Request',
      signIn: 'Sign In',
      account: 'Account',
      bag: 'Bag',
      languageLabel: 'Select language',
    },
    hero: {
      eyebrow: 'Parisian Couture House · Place Vendôme, Paris',
      headline: 'Quiet confidence. Unforgettable presence.',
      subtitle:
        'Architectural outerwear and tailoring conceived in Paris. Woven in signature RN rosette jacquards, European virgin wools, and supple calf-suede, each piece is cut to two flat garment dimensions and confirmed privately with our concierge.',
      discoverCta: 'Discover the Collection',
      sizingCta: 'Made-to-Measure Guide',
      trackCta: 'Track Order',
      refundCta: 'Refund Request',
      codes: [
        {
          numeral: 'I',
          title: 'Parisian Craftsmanship',
          detail: 'Pattern blocks drafted and balanced in our Paris tailoring studio.',
        },
        {
          numeral: 'II',
          title: 'Signature RN Monogram',
          detail: 'Custom-loomed virgin wool jacquards and antique champagne thread.',
        },
        {
          numeral: 'III',
          title: 'Made-to-Measure Cut',
          detail: 'Tailored from your flat width and length in centimetres or inches.',
        },
        {
          numeral: 'IV',
          title: 'Private Client Concierge',
          detail: 'Direct fitting review, order tracking, and concierge support.',
        },
      ],
    },
    collection: {
      eyebrow: 'Private Collection · Edition I',
      title: 'Considered Silhouettes',
      categories: {
        All: 'All',
        Tailoring: 'Tailoring',
        Outerwear: 'Outerwear',
        Shirting: 'Shirting',
        Trousers: 'Trousers',
      },
      surMesureTag: 'Made to Measure · cm / in',
      selectMeasure: 'Select & Measure',
      retry: 'Retry',
    },
    atelier: {
      eyebrow: 'Our House · Paris',
      title: 'Restraint in silhouette, permanence in craft.',
      p1: 'ROSENOIRE was founded in Paris for wardrobes built with discernment. Rather than holding vast seasonal stock, each garment is woven and cut to order in small atelier runs—uniting custom RN rosette jacquards, high-twist European virgin wools, Lyon silk-satin collars, and supple calf-suede.',
      p2: 'Our enquiry-led salon model honours the tradition of Paris couture houses. Once your selection and flat garment dimensions are submitted, our Paris concierge and pattern cutters review your proportions, verify mill yardage, and arrange private settlement and white-glove worldwide dispatch directly.',
      pillars: [
        {
          title: 'Private Concierge',
          detail: 'Personal fitting and cloth confirmation before settlement or cutting.',
        },
        {
          title: 'European Looms',
          detail: 'Virgin wool jacquards, Lyon silk trims, and cognac calf-suede.',
        },
        {
          title: 'Master Cutters',
          detail: 'Pattern makers verify ease, drape, and shoulder balance per piece.',
        },
      ],
    },
    sizingGuide: {
      eyebrow: 'Made to Measure · Paris',
      title: 'How to measure a garment laid flat',
      intro:
        'Our debut edition captures two foundational garment dimensions—not body circumferences. Lay a jacket or coat you already enjoy wearing flat on a smooth table, gently uncreased without pulling the cloth.',
      steps: [
        {
          term: '01. Garment Width (A)',
          desc: 'For jackets, blazers, and blousons, fasten the buttons or centre zip and measure straight across the chest from pit to pit.',
        },
        {
          term: '02. Garment Length (B)',
          desc: 'Measure vertically from the high shoulder point beside the collar down to the bottom hem. Submit figures in centimetres or inches.',
        },
        {
          term: '03. Atelier Fit Verification',
          desc: 'Two dimensions establish your starting block, not an automated guarantee. Our Paris pattern cutters confirm ease allowance and drape with you prior to cutting.',
        },
      ],
      diagramCaption: 'Flat garment reference · Preserved in cm or inches per piece',
    },
    footer: {
      tagline: 'Founded in Paris · Private Client Enquiries · EUR (€)',
    },
    modal: {
      dimensionsTitle: 'Garment dimensions (measured laid flat)',
      widthShort: 'Width',
      lengthShort: 'Length',
      unitLabel: 'Measurement unit',
      cmOption: 'Centimetres (cm)',
      inOption: 'Inches (in)',
      garmentWidth: 'Garment Width',
      garmentLength: 'Garment Length',
      acceptedRange: 'Accepted range',
      tailorNote:
        'Before cutting begins, Maison ROSENOIRE master cutters in Paris review measurement interpretation, ease allowance, and fit feasibility with you directly.',
      addedSuccess: 'Added to your enquiry bag with custom dimensions.',
      addToBag: 'Add to Bag',
    },
    bag: {
      receivedTitle: 'Enquiry Received',
      selectionTitle: 'Your Selection',
      emptyCount: 'No pieces selected yet',
      pieceSingle: 'piece',
      piecePlural: 'pieces',
      privateEnquiryTag: 'Private order enquiry',
      orderRefLabel: 'Order Enquiry Reference',
      statusLabel: 'Status',
      statusReceived: 'Enquiry Received',
      thankYouPrefix: 'Thank you,',
      thankYouMid: 'Our Paris private client concierge will write to',
      thankYouSuffix:
        'to review garment proportions, confirm cloth availability, and arrange shipping and private settlement.',
      recordedPieces: 'Recorded Pieces',
      estimatedTotal: 'Estimated Total',
      returnToCollection: 'Return to Collection',
      emptyHeading: 'Your bag is currently empty',
      emptyBody:
        'Select any piece from the collection and enter flat garment width and length measurements to begin a private enquiry.',
      exploreCollection: 'Explore Collection',
      widthLabel: 'Width',
      lengthLabel: 'Length',
      subtotal: 'Subtotal',
      enquiryHeading: 'Private Client Enquiry',
      enquiryNotice:
        'No payment is taken online. Submit your selection and our Paris concierge will contact you to confirm fit feasibility, lead time, and settlement.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Camille Laurent',
      emailLabel: 'Email Address',
      emailPlaceholder: 'camille@example.com',
      notesLabel: 'Fitting or Delivery Notes (optional)',
      notesPlaceholder:
        'Preferred delivery city (Paris, London, New York...), sleeve preference, or occasion date...',
      saveProfileLabel:
        'Save my primary garment dimensions as a named fitting profile for future orders.',
      submitting: 'Submitting Enquiry…',
      submitEnquiry: 'Submit Private Enquiry',
      trackThisOrder: 'Track This Order',
    },
    tracker: {
      eyebrow: 'Private Concierge · Paris',
      trackTab: 'Track Order',
      refundTab: 'Refund Request',
      trackIntro:
        'Enter your Maison ROSENOIRE order reference and email address to view real-time atelier progress, garment measurements, and concierge status.',
      refundIntro:
        'Need to amend or request a refund for a private order? Provide your order reference, email address, and reason below for priority concierge review.',
      refLabel: 'Order Reference',
      refPlaceholder: 'e.g. RN-261215-A1B2',
      emailLabel: 'Client Email Address',
      emailPlaceholder: 'camille@example.com',
      reasonLabel: 'Reason for Refund Request',
      reasonPlaceholder:
        'Describe your refund or cancellation request (sizing adjustment, delivery change, etc.)...',
      trackSubmit: 'Track Order',
      tracking: 'Locating Order…',
      refundSubmit: 'Submit Refund Request',
      submittingRefund: 'Submitting Request…',
      orderFoundHeading: 'Order Summary',
      placedOn: 'Recorded on',
      clientLabel: 'Client',
      piecesLabel: 'Commissioned Pieces',
      totalLabel: 'Estimated Total',
      refundStatusHeading: 'Refund Concierge Status',
      requestRefundBtn: 'Request a Refund',
      refundSuccessBanner:
        'Your refund request has been logged with our Paris concierge team.',
      orderStatuses: {
        enquiry_received: 'Enquiry Received',
        fit_confirmed: 'Fit Confirmed',
        in_production: 'In Atelier Production',
        completed: 'Completed & Dispatched',
        cancelled: 'Cancelled',
      },
      refundStatuses: {
        none: 'No refund requested',
        requested: 'Refund Requested — Concierge Review',
        approved: 'Refund Approved',
        declined: 'Declined by Concierge',
        refunded: 'Refund Completed',
      },
    },
    accountModal: {
      eyebrow: 'Private Client Salon · Paris',
      signInTitle: 'Client Sign In',
      signInBody:
        'Sign in with Google to save custom garment measurements, pre-fill private order enquiries, and track every commission from your salon profile.',
      continueGoogle: 'Continue with Google',
      signingIn: 'Signing In…',
      profileTitle: 'Your Private Salon',
      signOut: 'Sign Out',
      measurementsHeading: 'Saved Measurement Blocks',
      noMeasurements: 'No measurement blocks saved yet.',
      addMeasurementTitle: 'Save a new measurement block',
      fitLabelPlaceholder: 'e.g. Tailored Evening Jacket',
      saveMeasurement: 'Save Fit',
      saving: 'Saving…',
      enquiriesHeading: 'Private Order Enquiries',
      noEnquiries: 'Enquiries submitted while signed in will appear here.',
      trackBtn: 'Track',
      refundBtn: 'Refund',
    },
  },
  fr: {
    nav: {
      collection: 'Collection',
      maison: 'La Maison',
      surMesure: 'Sur-Mesure',
      trackOrder: 'Suivi de Commande',
      refundRequest: 'Demande de Remboursement',
      signIn: 'Connexion',
      account: 'Compte',
      bag: 'Sélection',
      languageLabel: 'Choisir la langue',
    },
    hero: {
      eyebrow: 'Maison de Couture · Place Vendôme, Paris',
      headline: 'Assurance discrète. Présence inoubliable.',
      subtitle:
        'Pièces d’extérieur et tailleurs d’architecture imaginés à Paris. Tissées en jacquard signature à rosette RN, laines vierges européennes et veau velours plongé, chaque création est coupée selon deux mesures à plat.',
      discoverCta: 'Découvrir la Collection',
      sizingCta: 'Guide Sur-Mesure',
      trackCta: 'Suivre ma Commande',
      refundCta: 'Demander un Remboursement',
      codes: [
        {
          numeral: 'I',
          title: 'Savoir-Faire Parisien',
          detail: 'Patronages dessinés et équilibrés au cœur de notre atelier parisien.',
        },
        {
          numeral: 'II',
          title: 'Rosette & Monogramme RN',
          detail: 'Jacquards de laine vierge tissés sur métier et fil champagne antique.',
        },
        {
          numeral: 'III',
          title: 'Coupe Sur-Mesure',
          detail: 'Taillée selon votre largeur et longueur à plat en cm ou pouces.',
        },
        {
          numeral: 'IV',
          title: 'Conciergerie Privée',
          detail: 'Validation personnelle des proportions, suivi et assistance dédiée.',
        },
      ],
    },
    collection: {
      eyebrow: 'Collection Privée · Édition I',
      title: 'Silhouettes d’Exception',
      categories: {
        All: 'Tout Voir',
        Tailoring: 'Tailleur',
        Outerwear: 'Manteaux & Blousons',
        Shirting: 'Chemiserie',
        Trousers: 'Pantalons',
      },
      surMesureTag: 'Sur-Mesure · cm / in',
      selectMeasure: 'Choisir & Mesurer',
      retry: 'Réessayer',
    },
    atelier: {
      eyebrow: 'La Maison · Paris',
      title: 'Sobriété de la ligne, pérennité du geste.',
      p1: 'Fondée à Paris, la Maison ROSENOIRE conçoit des garde-robes intemporelles. Sans stocks saisonniers superflus, chaque pièce est tissée et coupée sur commande en séries confidentielles : jacquards RN, laines vierges haute torsion, cols en satin de soie de Lyon et veau velours.',
      p2: 'Notre modèle sur demande perpétue l’esprit des maisons de la rue Saint-Honoré. Dès réception de votre sélection et de vos mesures à plat, nos maîtres coupeurs et notre conciergerie parisienne valident le tombé et organisent l’envoi privé international.',
      pillars: [
        {
          title: 'Conciergerie Privée',
          detail: 'Validation du métrage et des proportions avant toute coupe.',
        },
        {
          title: 'Métiers Européens',
          detail: 'Laines vierges jacquard, soie de Lyon et daim plongé.',
        },
        {
          title: 'Maîtres Coupeurs',
          detail: 'Vérification de l’aisance et de l’aplomb sur chaque pièce.',
        },
      ],
    },
    sizingGuide: {
      eyebrow: 'Atelier Sur-Mesure · Paris',
      title: 'Mesurer un vêtement posé à plat',
      intro:
        'Notre première édition relève deux dimensions essentielles du vêtement — et non vos mensurations corporelles. Posez une veste que vous aimez porter bien à plat sur une table lisse sans tirer le tissu.',
      steps: [
        {
          term: '01. Largeur du Vêtement (A)',
          desc: 'Pour les vestes, blazers et blousons, fermez les boutons ou le zip puis mesurez d’aisselle à aisselle en ligne droite.',
        },
        {
          term: '02. Longueur du Vêtement (B)',
          desc: 'Mesurez verticalement du point haut de l’épaule jusqu’au bas de l’ourlet, en centimètres ou en pouces.',
        },
        {
          term: '03. Contrôle par l’Atelier',
          desc: 'Ces deux mesures servent de base à notre patronage. Nos tailleurs parisiens confirment toujours l’aisance souhaitée avec vous avant la coupe.',
        },
      ],
      diagramCaption: 'Gabarit à plat · Enregistré en cm ou pouces par pièce',
    },
    footer: {
      tagline: 'Maison Fondée à Paris · Clientèle Privée · EUR (€)',
    },
    modal: {
      dimensionsTitle: 'Dimensions du vêtement (mesurées à plat)',
      widthShort: 'Largeur',
      lengthShort: 'Longueur',
      unitLabel: 'Unité de mesure',
      cmOption: 'Centimètres (cm)',
      inOption: 'Pouces (in)',
      garmentWidth: 'Largeur Poitrine',
      garmentLength: 'Longueur Totale',
      acceptedRange: 'Plage acceptée',
      tailorNote:
        'Avant la coupe, nos maîtres coupeurs parisiens vérifient avec vous l’aisance et l’équilibre de votre pièce.',
      addedSuccess: 'Ajouté à votre sélection avec vos mesures.',
      addToBag: 'Ajouter à la Sélection',
    },
    bag: {
      receivedTitle: 'Demande Enregistrée',
      selectionTitle: 'Votre Sélection',
      emptyCount: 'Aucune pièce sélectionnée',
      pieceSingle: 'pièce',
      piecePlural: 'pièces',
      privateEnquiryTag: 'Commande privée sur demande',
      orderRefLabel: 'Référence de Commande',
      statusLabel: 'Statut',
      statusReceived: 'Demande Reçue',
      thankYouPrefix: 'Merci,',
      thankYouMid: 'Notre conciergerie parisienne vous contactera à l’adresse',
      thankYouSuffix:
        'pour confirmer les proportions, la disponibilité des étoffes et organiser le règlement privé.',
      recordedPieces: 'Pièces Retenues',
      estimatedTotal: 'Estimation Totale',
      returnToCollection: 'Retour à la Collection',
      emptyHeading: 'Votre sélection est vide',
      emptyBody:
        'Choisissez une pièce de la collection et saisissez ses dimensions à plat pour initier une demande privée.',
      exploreCollection: 'Découvrir la Collection',
      widthLabel: 'Largeur',
      lengthLabel: 'Longueur',
      subtotal: 'Sous-total',
      enquiryHeading: 'Demande de Clientèle Privée',
      enquiryNotice:
        'Aucun paiement en ligne. Soumettez votre sélection pour une validation personnalisée par notre atelier parisien.',
      fullNameLabel: 'Nom Complet',
      fullNamePlaceholder: 'ex. Camille Laurent',
      emailLabel: 'Adresse E-mail',
      emailPlaceholder: 'camille@exemple.fr',
      notesLabel: 'Notes de Coupe ou de Livraison (optionnel)',
      notesPlaceholder:
        'Ville de livraison (Paris, Genève, Londres...), préférence de manches ou date...',
      saveProfileLabel:
        'Conserver mes dimensions principales comme profil de coupe pour mes futures commandes.',
      submitting: 'Envoi en cours…',
      submitEnquiry: 'Envoyer la Demande Privée',
      trackThisOrder: 'Suivre Cette Commande',
    },
    tracker: {
      eyebrow: 'Conciergerie Privée · Paris',
      trackTab: 'Suivi de Commande',
      refundTab: 'Demande de Remboursement',
      trackIntro:
        'Saisissez votre référence ROSENOIRE et votre adresse e-mail pour consulter l’avancement en atelier.',
      refundIntro:
        'Souhaitez-vous annuler ou demander un remboursement ? Indiquez votre référence, votre e-mail et votre motif ci-dessous.',
      refLabel: 'Référence de Commande',
      refPlaceholder: 'ex. RN-261215-A1B2',
      emailLabel: 'Adresse E-mail Client',
      emailPlaceholder: 'camille@exemple.fr',
      reasonLabel: 'Motif du Remboursement',
      reasonPlaceholder:
        'Précisez le motif de votre demande (ajustement, délai, annulation)...',
      trackSubmit: 'Rechercher la Commande',
      tracking: 'Recherche en cours…',
      refundSubmit: 'Envoyer la Demande',
      submittingRefund: 'Envoi en cours…',
      orderFoundHeading: 'Détail de la Commande',
      placedOn: 'Enregistrée le',
      clientLabel: 'Client',
      piecesLabel: 'Pièces Commandées',
      totalLabel: 'Total Estimé',
      refundStatusHeading: 'Statut du Remboursement',
      requestRefundBtn: 'Demander un Remboursement',
      refundSuccessBanner:
        'Votre demande de remboursement a bien été transmise à notre conciergerie parisienne.',
      orderStatuses: {
        enquiry_received: 'Demande Reçue',
        fit_confirmed: 'Coupe Confirmée',
        in_production: 'En Confection à l’Atelier',
        completed: 'Terminée & Expédiée',
        cancelled: 'Annulée',
      },
      refundStatuses: {
        none: 'Aucune demande',
        requested: 'Remboursement Demandé — À l’étude',
        approved: 'Remboursement Approuvé',
        declined: 'Refusé par la Conciergerie',
        refunded: 'Remboursement Effectué',
      },
    },
    accountModal: {
      eyebrow: 'Salon Client Privé · Paris',
      signInTitle: 'Connexion Client',
      signInBody:
        'Connectez-vous avec Google pour enregistrer vos mesures à plat, pré-remplir vos demandes privées et suivre chaque commande.',
      continueGoogle: 'Continuer avec Google',
      signingIn: 'Connexion…',
      profileTitle: 'Votre Salon Privé',
      signOut: 'Déconnexion',
      measurementsHeading: 'Mesures Enregistrées',
      noMeasurements: 'Aucune mesure enregistrée pour le moment.',
      addMeasurementTitle: 'Enregistrer de nouvelles dimensions',
      fitLabelPlaceholder: 'ex. Veste de Soirée',
      saveMeasurement: 'Enregistrer',
      saving: 'Enregistrement…',
      enquiriesHeading: 'Mes Demandes Privées',
      noEnquiries: 'Vos demandes envoyées en étant connecté apparaîtront ici.',
      trackBtn: 'Suivre',
      refundBtn: 'Rembourser',
    },
  },
  it: {
    nav: {
      collection: 'Collezione',
      maison: 'La Maison',
      surMesure: 'Su Misura',
      trackOrder: 'Traccia Ordine',
      refundRequest: 'Richiesta Rimborso',
      signIn: 'Accedi',
      account: 'Profilo',
      bag: 'Selezione',
      languageLabel: 'Seleziona lingua',
    },
    hero: {
      eyebrow: 'Maison de Couture · Place Vendôme, Parigi',
      headline: 'Sicurezza discreta. Presenza indimenticabile.',
      subtitle:
        'Capospalla e sartoria architettonica concepiti a Parigi. Tessuti in jacquard firmato RN, lane vergini europee e morbida pelle scamosciata, ogni capo è tagliato su due misure in piano.',
      discoverCta: 'Scopri la Collezione',
      sizingCta: 'Guida Su Misura',
      trackCta: 'Traccia Ordine',
      refundCta: 'Richiedi Rimborso',
      codes: [
        {
          numeral: 'I',
          title: 'Savoir-Faire Parigino',
          detail: 'Cartamodelli disegnati e bilanciati nel nostro atelier di Parigi.',
        },
        {
          numeral: 'II',
          title: 'Rosetta & Monogramma RN',
          detail: 'Jacquard in lana vergine su telaio e ricami color champagne antico.',
        },
        {
          numeral: 'III',
          title: 'Taglio Su Misura',
          detail: 'Realizzato da larghezza e lunghezza in piano in cm o pollici.',
        },
        {
          numeral: 'IV',
          title: 'Concierge Privato',
          detail: 'Verifica sartoriale, tracciamento ordine e assistenza diretta.',
        },
      ],
    },
    collection: {
      eyebrow: 'Collezione Privata · Edizione I',
      title: 'Silhouette d’Autore',
      categories: {
        All: 'Tutto',
        Tailoring: 'Sartoria',
        Outerwear: 'Capospalla',
        Shirting: 'Camiceria',
        Trousers: 'Pantaloni',
      },
      surMesureTag: 'Su Misura · cm / in',
      selectMeasure: 'Seleziona & Misura',
      retry: 'Riprova',
    },
    atelier: {
      eyebrow: 'La Maison · Parigi',
      title: 'Rigore nella forma, eternità nell’arte.',
      p1: 'Maison ROSENOIRE nasce a Parigi per guardaroba essenziali e duraturi. Senza eccessi stagionali, ogni capo è prodotto su richiesta in piccole serie con jacquard RN, lane vergini ad alta torsione, colletti in raso di seta di Lione e camoscio plongé.',
      p2: 'Il nostro approccio privato onora le grandi maison di Rue Saint-Honoré. Ricevute le dimensioni in piano, i nostri tagliatori confermano proporzioni, disponibilità dei tessuti e spedizione dedicata.',
      pillars: [
        {
          title: 'Concierge Privato',
          detail: 'Conferma personale di vestibilità e tessuto prima del taglio.',
        },
        {
          title: 'Telai Europei',
          detail: 'Lane jacquard, seta di Lione e pelle scamosciata cognac.',
        },
        {
          title: 'Maestri Tagliatori',
          detail: 'Verifica di agio, caduta e bilanciamento delle spalle.',
        },
      ],
    },
    sizingGuide: {
      eyebrow: 'Atelier Su Misura · Parigi',
      title: 'Come misurare un capo in piano',
      intro:
        'La prima edizione rileva due misure fondamentali del capo, non le circonferenze del corpo. Stendi una giacca che già ami indossare su un tavolo liscio senza tendere il tessuto.',
      steps: [
        {
          term: '01. Larghezza del Capo (A)',
          desc: 'Chiudi bottoni o zip e misura in linea retta da ascella ad ascella attraverso il petto.',
        },
        {
          term: '02. Lunghezza del Capo (B)',
          desc: 'Misura verticalmente dal punto più alto della spalla fino all’orlo inferiore in cm o pollici.',
        },
        {
          term: '03. Verifica in Atelier',
          desc: 'Due misure offrono la base sartoriale; i nostri tagliatori parigini confermano tolleranze e vestibilità prima del taglio.',
        },
      ],
      diagramCaption: 'Riferimento in piano · Salvato in cm o pollici per capo',
    },
    footer: {
      tagline: 'Maison Fondée à Paris · Clientela Privata · EUR (€)',
    },
    modal: {
      dimensionsTitle: 'Dimensioni del capo (misurate in piano)',
      widthShort: 'Larghezza',
      lengthShort: 'Lunghezza',
      unitLabel: 'Unità di misura',
      cmOption: 'Centimetri (cm)',
      inOption: 'Pollici (in)',
      garmentWidth: 'Larghezza Petto',
      garmentLength: 'Lunghezza Capo',
      acceptedRange: 'Intervallo consentito',
      tailorNote:
        'Prima del taglio, i maestri sarti ROSENOIRE a Parigi verificano personalmente vestibilità ed equilibrio.',
      addedSuccess: 'Aggiunto alla tua selezione con misure personalizzate.',
      addToBag: 'Aggiungi alla Selezione',
    },
    bag: {
      receivedTitle: 'Richiesta Ricevuta',
      selectionTitle: 'La Tua Selezione',
      emptyCount: 'Nessun capo selezionato',
      pieceSingle: 'capo',
      piecePlural: 'capi',
      privateEnquiryTag: 'Ordine privato su richiesta',
      orderRefLabel: 'Riferimento Ordine',
      statusLabel: 'Stato',
      statusReceived: 'Richiesta Ricevuta',
      thankYouPrefix: 'Grazie,',
      thankYouMid: 'Il nostro concierge parigino scriverà a',
      thankYouSuffix:
        'per confermare proporzioni, tessuti e organizzare spedizione e pagamento privato.',
      recordedPieces: 'Capi Registrati',
      estimatedTotal: 'Totale Stimato',
      returnToCollection: 'Torna alla Collezione',
      emptyHeading: 'La selezione è attualmente vuota',
      emptyBody:
        'Seleziona un capo dalla collezione e inserisci larghezza e lunghezza in piano per iniziare una richiesta privata.',
      exploreCollection: 'Esplora la Collezione',
      widthLabel: 'Larghezza',
      lengthLabel: 'Lunghezza',
      subtotal: 'Subtotale',
      enquiryHeading: 'Richiesta Cliente Privato',
      enquiryNotice:
        'Nessun addebito online. Invia la tua selezione per la verifica sartoriale diretta del nostro atelier di Parigi.',
      fullNameLabel: 'Nome Completo',
      fullNamePlaceholder: 'es. Giulia Conti',
      emailLabel: 'Indirizzo E-mail',
      emailPlaceholder: 'giulia@esempio.it',
      notesLabel: 'Note di Vestibilità o Consegna (opzionale)',
      notesPlaceholder:
        'Città di consegna (Milano, Parigi, Roma...), lunghezza maniche o data...',
      saveProfileLabel:
        'Salva le misure principali come profilo sartoriale per i prossimi ordini.',
      submitting: 'Invio in corso…',
      submitEnquiry: 'Invia Richiesta Privata',
      trackThisOrder: 'Traccia Questo Ordine',
    },
    tracker: {
      eyebrow: 'Concierge Privato · Parigi',
      trackTab: 'Traccia Ordine',
      refundTab: 'Richiesta Rimborso',
      trackIntro:
        'Inserisci il riferimento ordine ROSENOIRE e l’indirizzo e-mail per seguire lo stato della lavorazione in atelier.',
      refundIntro:
        'Desideri richiedere un rimborso o annullamento? Inserisci riferimento ordine, e-mail e motivazione qui sotto.',
      refLabel: 'Riferimento Ordine',
      refPlaceholder: 'es. RN-261215-A1B2',
      emailLabel: 'E-mail Cliente',
      emailPlaceholder: 'giulia@esempio.it',
      reasonLabel: 'Motivo della Richiesta di Rimborso',
      reasonPlaceholder:
        'Indica il motivo del rimborso o della modifica desiderata...',
      trackSubmit: 'Cerca Ordine',
      tracking: 'Ricerca in corso…',
      refundSubmit: 'Invia Richiesta di Rimborso',
      submittingRefund: 'Invio in corso…',
      orderFoundHeading: 'Dettagli Ordine',
      placedOn: 'Registrato il',
      clientLabel: 'Cliente',
      piecesLabel: 'Capi Ordinati',
      totalLabel: 'Totale Stimato',
      refundStatusHeading: 'Stato Richiesta Rimborso',
      requestRefundBtn: 'Richiedi un Rimborso',
      refundSuccessBanner:
        'La richiesta di rimborso è stata registrata dal nostro concierge di Parigi.',
      orderStatuses: {
        enquiry_received: 'Richiesta Ricevuta',
        fit_confirmed: 'Taglio Confermato',
        in_production: 'In Lavorazione in Atelier',
        completed: 'Completato & Spedito',
        cancelled: 'Annullato',
      },
      refundStatuses: {
        none: 'Nessuna richiesta',
        requested: 'Rimborso Richiesto — In Revisione',
        approved: 'Rimborso Approvato',
        declined: 'Rifiutato dal Concierge',
        refunded: 'Rimborso Completato',
      },
    },
    accountModal: {
      eyebrow: 'Salotto Cliente Privato · Parigi',
      signInTitle: 'Accesso Cliente',
      signInBody:
        'Accedi con Google per salvare le tue misure sartoriali, compilare automaticamente le richieste e seguire ogni ordine.',
      continueGoogle: 'Continua con Google',
      signingIn: 'Accesso…',
      profileTitle: 'Il Tuo Profilo Privato',
      signOut: 'Esci',
      measurementsHeading: 'Misure Salvate',
      noMeasurements: 'Nessuna misura salvata al momento.',
      addMeasurementTitle: 'Salva nuove dimensioni',
      fitLabelPlaceholder: 'es. Giacca da Sera',
      saveMeasurement: 'Salva',
      saving: 'Salvataggio…',
      enquiriesHeading: 'Richieste Private',
      noEnquiries: 'Le richieste inviate dopo l’accesso appariranno qui.',
      trackBtn: 'Traccia',
      refundBtn: 'Rimborso',
    },
  },
  es: {
    nav: {
      collection: 'Colección',
      maison: 'La Maison',
      surMesure: 'A Medida',
      trackOrder: 'Seguir Pedido',
      refundRequest: 'Solicitar Reembolso',
      signIn: 'Iniciar Sesión',
      account: 'Cuenta',
      bag: 'Selección',
      languageLabel: 'Cambiar idioma',
    },
    hero: {
      eyebrow: 'Maison de Couture · Place Vendôme, París',
      headline: 'Confianza serena. Presencia inolvidable.',
      subtitle:
        'Prendas exteriores y sastrería arquitectónica concebidas en París. Tejidas en jacquard RN de autor, lanas vírgenes europeas y ante plongé, cada pieza se corta según dos medidas planas.',
      discoverCta: 'Descubrir la Colección',
      sizingCta: 'Guía A Medida',
      trackCta: 'Seguir Pedido',
      refundCta: 'Solicitar Reembolso',
      codes: [
        {
          numeral: 'I',
          title: 'Savoir-Faire Parisino',
          detail: 'Patrones trazados y equilibrados en nuestro taller de París.',
        },
        {
          numeral: 'II',
          title: 'Roseta y Monograma RN',
          detail: 'Jacquards de lana virgen tejidos en telar e hilo champán antiguo.',
        },
        {
          numeral: 'III',
          title: 'Corte A Medida',
          detail: 'Confeccionado con tu ancho y largo plano en centímetros o pulgadas.',
        },
        {
          numeral: 'IV',
          title: 'Conserjería Privada',
          detail: 'Revisión personal de tallaje, seguimiento y atención directa.',
        },
      ],
    },
    collection: {
      eyebrow: 'Colección Privada · Edición I',
      title: 'Siluetas Esenciales',
      categories: {
        All: 'Todo',
        Tailoring: 'Sastrería',
        Outerwear: 'Prendas Exteriores',
        Shirting: 'Camisería',
        Trousers: 'Pantalones',
      },
      surMesureTag: 'A Medida · cm / in',
      selectMeasure: 'Seleccionar y Medir',
      retry: 'Reintentar',
    },
    atelier: {
      eyebrow: 'La Maison · París',
      title: 'Sobriedad en la forma, permanencia en el oficio.',
      p1: 'Maison ROSENOIRE fue fundada en París para guardarropas concebidos con criterio. Sin excedentes de temporada, cada prenda se confecciona bajo pedido en pequeñas series: jacquards RN, lanas vírgenes europeas, cuellos en satén de seda de Lyon y ante plongé.',
      p2: 'Nuestro salón privado rinde homenaje a las casas de la Rue Saint-Honoré. Al recibir tus medidas planas, nuestros maestros cortadores validan proporciones y coordinan la entrega privada internacional.',
      pillars: [
        {
          title: 'Conserjería Privada',
          detail: 'Confirmación personal de corte y tejido antes de confeccionar.',
        },
        {
          title: 'Telares Europeos',
          detail: 'Lanas jacquard, seda de Lyon y ante en tono coñac o espresso.',
        },
        {
          title: 'Maestros Cortadores',
          detail: 'Verificación de holgura, caída y equilibrio en cada pieza.',
        },
      ],
    },
    sizingGuide: {
      eyebrow: 'Atelier A Medida · París',
      title: 'Cómo medir una prenda en plano',
      intro:
        'Nuestra primera edición registra dos medidas esenciales de la prenda, no del cuerpo. Extiende una chaqueta que te siente bien sobre una mesa lisa sin estirar el tejido.',
      steps: [
        {
          term: '01. Ancho de la Prenda (A)',
          desc: 'Abotona o cierra la cremallera y mide en línea recta de sisa a sisa por el pecho.',
        },
        {
          term: '02. Largo de la Prenda (B)',
          desc: 'Mide verticalmente desde el punto más alto del hombro hasta el bajo en centímetros o pulgadas.',
        },
        {
          term: '03. Validación del Atelier',
          desc: 'Dos medidas establecen tu patrón base; nuestros sastres en París confirman holgura y caída antes de cortar.',
        },
      ],
      diagramCaption: 'Referencia plana · Guardado en cm o pulgadas por prenda',
    },
    footer: {
      tagline: 'Maison Fondée à Paris · Clientela Privada · EUR (€)',
    },
    modal: {
      dimensionsTitle: 'Dimensiones de la prenda (medidas en plano)',
      widthShort: 'Ancho',
      lengthShort: 'Largo',
      unitLabel: 'Unidad de medida',
      cmOption: 'Centímetros (cm)',
      inOption: 'Pulgadas (in)',
      garmentWidth: 'Ancho de Pecho',
      garmentLength: 'Largo Total',
      acceptedRange: 'Rango aceptado',
      tailorNote:
        'Antes de cortar, los maestros cortadores de Maison ROSENOIRE en París revisan contigo holgura y viabilidad.',
      addedSuccess: 'Añadido a tu bolsa de consulta con medidas personalizadas.',
      addToBag: 'Añadir a la Selección',
    },
    bag: {
      receivedTitle: 'Solicitud Recibida',
      selectionTitle: 'Tu Selección',
      emptyCount: 'Aún no hay piezas seleccionadas',
      pieceSingle: 'pieza',
      piecePlural: 'piezas',
      privateEnquiryTag: 'Solicitud privada bajo pedido',
      orderRefLabel: 'Referencia del Pedido',
      statusLabel: 'Estado',
      statusReceived: 'Solicitud Recibida',
      thankYouPrefix: 'Gracias,',
      thankYouMid: 'Nuestra conserjería privada en París escribirá a',
      thankYouSuffix:
        'para revisar proporciones, confirmar disponibilidad del tejido y coordinar envío y pago privado.',
      recordedPieces: 'Piezas Registradas',
      estimatedTotal: 'Total Estimado',
      returnToCollection: 'Volver a la Colección',
      emptyHeading: 'Tu selección está vacía',
      emptyBody:
        'Elige una prenda de la colección e introduce ancho y largo plano para iniciar una consulta privada.',
      exploreCollection: 'Explorar Colección',
      widthLabel: 'Ancho',
      lengthLabel: 'Largo',
      subtotal: 'Subtotal',
      enquiryHeading: 'Consulta de Cliente Privado',
      enquiryNotice:
        'Sin cobros online. Envía tu selección y nuestro taller en París te contactará para confirmar medidas y plazo.',
      fullNameLabel: 'Nombre Completo',
      fullNamePlaceholder: 'ej. Sofía Mendoza',
      emailLabel: 'Correo Electrónico',
      emailPlaceholder: 'sofia@ejemplo.es',
      notesLabel: 'Notas de Corte o Entrega (opcional)',
      notesPlaceholder:
        'Ciudad de entrega (Madrid, París, Londres...), preferencia de manga o fecha...',
      saveProfileLabel:
        'Guardar mis medidas principales como perfil de corte para futuros pedidos.',
      submitting: 'Enviando Consulta…',
      submitEnquiry: 'Enviar Consulta Privada',
      trackThisOrder: 'Seguir Este Pedido',
    },
    tracker: {
      eyebrow: 'Conserjería Privada · París',
      trackTab: 'Seguir Pedido',
      refundTab: 'Solicitar Reembolso',
      trackIntro:
        'Introduce tu referencia de pedido ROSENOIRE y tu correo electrónico para consultar el estado en el taller.',
      refundIntro:
        '¿Necesitas cancelar o solicitar un reembolso? Indica tu referencia, correo electrónico y el motivo a continuación.',
      refLabel: 'Referencia del Pedido',
      refPlaceholder: 'ej. RN-261215-A1B2',
      emailLabel: 'Correo del Cliente',
      emailPlaceholder: 'sofia@ejemplo.es',
      reasonLabel: 'Motivo del Reembolso',
      reasonPlaceholder:
        'Describe el motivo de tu solicitud de reembolso o cancelación...',
      trackSubmit: 'Consultar Pedido',
      tracking: 'Buscando Pedido…',
      refundSubmit: 'Enviar Solicitud de Reembolso',
      submittingRefund: 'Enviando Solicitud…',
      orderFoundHeading: 'Resumen del Pedido',
      placedOn: 'Registrado el',
      clientLabel: 'Cliente',
      piecesLabel: 'Piezas Solicitadas',
      totalLabel: 'Total Estimado',
      refundStatusHeading: 'Estado del Reembolso',
      requestRefundBtn: 'Solicitar un Reembolso',
      refundSuccessBanner:
        'Tu solicitud de reembolso ha sido registrada por nuestra conserjería de París.',
      orderStatuses: {
        enquiry_received: 'Solicitud Recibida',
        fit_confirmed: 'Corte Confirmado',
        in_production: 'En Confección',
        completed: 'Completado y Enviado',
        cancelled: 'Cancelado',
      },
      refundStatuses: {
        none: 'Sin solicitud de reembolso',
        requested: 'Reembolso Solicitado — En Revisión',
        approved: 'Reembolso Aprobado',
        declined: 'Rechazado por Conserjería',
        refunded: 'Reembolso Completado',
      },
    },
    accountModal: {
      eyebrow: 'Salón de Cliente Privado · París',
      signInTitle: 'Acceso de Cliente',
      signInBody:
        'Inicia sesión con Google para guardar tus medidas planas, completar automáticamente tus consultas y seguir cada pedido.',
      continueGoogle: 'Continuar con Google',
      signingIn: 'Iniciando sesión…',
      profileTitle: 'Tu Perfil Privado',
      signOut: 'Cerrar Sesión',
      measurementsHeading: 'Medidas Guardadas',
      noMeasurements: 'Aún no hay medidas guardadas.',
      addMeasurementTitle: 'Guardar nuevas medidas',
      fitLabelPlaceholder: 'ej. Chaqueta de Noche',
      saveMeasurement: 'Guardar',
      saving: 'Guardando…',
      enquiriesHeading: 'Consultas Privadas',
      noEnquiries: 'Las consultas enviadas con tu sesión aparecerán aquí.',
      trackBtn: 'Seguir',
      refundBtn: 'Reembolso',
    },
  },
  ja: {
    nav: {
      collection: 'コレクション',
      maison: 'メゾンについて',
      surMesure: 'シュール・ムジュール',
      trackOrder: '注文追跡',
      refundRequest: '返金リクエスト',
      signIn: 'ログイン',
      account: 'アカウント',
      bag: 'セレクション',
      languageLabel: '言語を選択',
    },
    hero: {
      eyebrow: 'Maison de Couture · パリ・ヴァンドーム広場',
      headline: '静かなる自信。忘れがたい存在感。',
      subtitle:
        'パリで構想された構築的なアウターウェアとテーラリング。RNロゼット・ジャカード、欧州バージンウール、しなやかなスエードを用い、平置き2箇所の採寸をもとに一点ずつお仕立ていたします。',
      discoverCta: 'コレクションを見る',
      sizingCta: '採寸ガイド',
      trackCta: '注文を追跡',
      refundCta: '返金を申請',
      codes: [
        {
          numeral: 'I',
          title: 'パリのサヴォワールフェール',
          detail: 'パリのクチュールアトリエで引かれる精密なパターン。',
        },
        {
          numeral: 'II',
          title: 'RNロゼット＆モノグラム',
          detail: '特注織機のヴァージンウールと気品あるシャンパン刺繍。',
        },
        {
          numeral: 'III',
          title: 'シュール・ムジュール',
          detail: 'cmまたはインチの平置き身幅・着丈から最適にお仕立て。',
        },
        {
          numeral: 'IV',
          title: 'プライベートコンシェルジュ',
          detail: '裁断前のフィッティング確認から注文追跡・返金対応まで専任担当。',
        },
      ],
    },
    collection: {
      eyebrow: 'Collection Privée · 第1章',
      title: '洗練されたシルエット',
      categories: {
        All: 'すべて',
        Tailoring: 'テーラリング',
        Outerwear: 'アウターウェア',
        Shirting: 'シャツ',
        Trousers: 'トラウザーズ',
      },
      surMesureTag: 'オーダー採寸 · cm / in',
      selectMeasure: '選択して採寸する',
      retry: '再試行',
    },
    atelier: {
      eyebrow: 'La Maison · パリ',
      title: '抑制の美学、永続するクラフツマンシップ。',
      p1: 'メゾン ROSENOIRE は、見識あるワードローブのためにパリで創設されました。大量の季節在庫を持たず、特注のRNジャカード、欧州バージンウール、リヨン産シルクサテン衿、極上カーフスエードを用いて少量ずつ受注製作しています。',
      p2: 'サントノーレ通りの伝統を継ぐプライベートサロン方式により、ご注文と平置き寸法をお預かりした後、パリの専任コンシェルジュとカッターがシルエットと生地在庫を確認し、お届けまで丁寧にご案内いたします。',
      pillars: [
        {
          title: '専任コンシェルジュ',
          detail: 'お支払い・裁断前にフィット感と生地を個別確認。',
        },
        {
          title: '欧州の織元',
          detail: 'バージンウールジャカード、リヨンシルク、上質スエード。',
        },
        {
          title: 'マスターカッター',
          detail: '一着ごとにゆとりとドレープのバランスを検証。',
        },
      ],
    },
    sizingGuide: {
      eyebrow: 'アトリエ採寸 · パリ',
      title: '平置きでの採寸方法',
      intro:
        'ファーストエディションでは身体の周囲径ではなく、お手持ちの衣服を平らに置いた2箇所の寸法をお伺いします。お気に入りのジャケットを平らな台に自然に広げてください。',
      steps: [
        {
          term: '01. 身幅 (A)',
          desc: 'ボタンまたはファスナーを閉じた状態で、左右の脇下の付け根を直線で測ります。',
        },
        {
          term: '02. 着丈 (B)',
          desc: '襟横の肩の一番高い位置から裾までを垂直に測り、cmまたはインチでご入力ください。',
        },
        {
          term: '03. パリアトリエによる確認',
          desc: '2つの数値をもとに基礎パターンを組んだ後、裁断前にパリのカッターがゆとり分をご確認いたします。',
        },
      ],
      diagramCaption: '平置き基準図 · 一着ごとにcmまたはインチで保存',
    },
    footer: {
      tagline: 'Maison Fondée à Paris · プライベートクライアント窓口 · EUR (€)',
    },
    modal: {
      dimensionsTitle: '平置き寸法（フラット採寸）',
      widthShort: '身幅',
      lengthShort: '着丈',
      unitLabel: '計測単位',
      cmOption: 'センチメートル (cm)',
      inOption: 'インチ (in)',
      garmentWidth: '身幅',
      garmentLength: '着丈',
      acceptedRange: '入力可能範囲',
      tailorNote:
        '裁断開始前にパリのマスターカッターが寸法の解釈とゆとり設計を直接確認いたします。',
      addedSuccess: 'ご指定の寸法でセレクションに追加されました。',
      addToBag: 'セレクションに追加',
    },
    bag: {
      receivedTitle: 'オーダー受付完了',
      selectionTitle: 'ご選択アイテム',
      emptyCount: '選択されたアイテムはありません',
      pieceSingle: '点',
      piecePlural: '点',
      privateEnquiryTag: 'プライベートオーダー照会',
      orderRefLabel: 'ご注文番号',
      statusLabel: 'ステータス',
      statusReceived: '受付完了',
      thankYouPrefix: 'ありがとうございます、',
      thankYouMid: 'パリ専任コンシェルジュより',
      thankYouSuffix:
        '宛に、寸法・生地在庫・お届け方法および決済のご案内をお送りいたします。',
      recordedPieces: 'ご依頼アイテム',
      estimatedTotal: 'お見積り合計',
      returnToCollection: 'コレクションへ戻る',
      emptyHeading: 'セレクションは空です',
      emptyBody:
        'コレクションからお好みの作品を選び、平置きの身幅・着丈をご入力ください。',
      exploreCollection: 'コレクションを見る',
      widthLabel: '身幅',
      lengthLabel: '着丈',
      subtotal: '小計',
      enquiryHeading: 'プライベートオーダー照会',
      enquiryNotice:
        'この段階ではオンライン決済は行われません。送信後、パリのコンシェルジュよりフィット確認と納期をご連絡いたします。',
      fullNameLabel: 'お名前',
      fullNamePlaceholder: '例：佐藤 美咲',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'misaki@example.jp',
      notesLabel: 'フィッティング・配送に関するご要望（任意）',
      notesPlaceholder: 'お届け先都市（東京、パリ等）、袖丈のご希望など...',
      saveProfileLabel:
        '今回の主要寸法を次回注文用のサイズプロフィールとして保存する',
      submitting: '送信中…',
      submitEnquiry: 'プライベートオーダーを送信',
      trackThisOrder: 'この注文を追跡する',
    },
    tracker: {
      eyebrow: 'プライベートコンシェルジュ · パリ',
      trackTab: '注文追跡',
      refundTab: '返金リクエスト',
      trackIntro:
        'ご注文番号（RN-…）とご登録のメールアドレスをご入力いただくと、現在の制作状況をご確認いただけます。',
      refundIntro:
        'キャンセルまたは返金をご希望の場合は、ご注文番号・メールアドレス・理由を下記よりご申請ください。',
      refLabel: 'ご注文番号',
      refPlaceholder: '例：RN-261215-A1B2',
      emailLabel: 'ご登録メールアドレス',
      emailPlaceholder: 'misaki@example.jp',
      reasonLabel: '返金リクエストの理由',
      reasonPlaceholder:
        '返金またはキャンセルの理由をご記入ください（サイズ調整、日程変更など）...',
      trackSubmit: '注文状況を照会',
      tracking: '照会中…',
      refundSubmit: '返金リクエストを送信',
      submittingRefund: '送信中…',
      orderFoundHeading: 'ご注文概要',
      placedOn: '受付日時',
      clientLabel: 'お客様名',
      piecesLabel: 'ご注文アイテム',
      totalLabel: 'お見積り合計',
      refundStatusHeading: '返金申請ステータス',
      requestRefundBtn: '返金をリクエストする',
      refundSuccessBanner:
        '返金リクエストを受け付けました。パリのコンシェルジュが確認いたします。',
      orderStatuses: {
        enquiry_received: '受付完了',
        fit_confirmed: 'フィッティング確認済',
        in_production: 'アトリエにて制作中',
        completed: '完成・発送完了',
        cancelled: 'キャンセル済',
      },
      refundStatuses: {
        none: '申請なし',
        requested: '返金申請中 — コンシェルジュ確認中',
        approved: '返金承認済',
        declined: '対象外',
        refunded: '返金完了',
      },
    },
    accountModal: {
      eyebrow: 'プライベートサロン · パリ',
      signInTitle: 'クライアントログイン',
      signInBody:
        'Googleでログインすると、採寸プロフィールの保存、オーダー入力の自動補完、注文状況の確認をご利用いただけます。',
      continueGoogle: 'Googleで続行',
      signingIn: 'ログイン中…',
      profileTitle: 'マイアカウント',
      signOut: 'ログアウト',
      measurementsHeading: '保存済みの採寸データ',
      noMeasurements: '保存された採寸データはまだありません。',
      addMeasurementTitle: '新しい採寸データを保存',
      fitLabelPlaceholder: '例：テーラードジャケット',
      saveMeasurement: '保存',
      saving: '保存中…',
      enquiriesHeading: 'ご注文履歴',
      noEnquiries: 'ログイン中に送信したオーダーがここに表示されます。',
      trackBtn: '追跡',
      refundBtn: '返金',
    },
  },
  zh: {
    nav: {
      collection: '臻选系列',
      maison: '巴黎世家',
      surMesure: '高级定制',
      trackOrder: '订单追踪',
      refundRequest: '退款申请',
      signIn: '登录',
      account: '账户',
      bag: '臻选袋',
      languageLabel: '切换语言',
    },
    hero: {
      eyebrow: 'Maison de Couture · 巴黎旺多姆广场',
      headline: '沉静自信。难以忘怀的风范。',
      subtitle:
        '诞生于巴黎的建筑感外套与高级剪裁。甄选标志性 RN 玫瑰徽章提花、欧洲初剪羊毛与柔润小牛皮麂皮，每件作品均依两项平铺成衣尺寸私属裁制。',
      discoverCta: '探索臻选系列',
      sizingCta: '量体指南',
      trackCta: '订单追踪',
      refundCta: '申请退款',
      codes: [
        {
          numeral: 'I',
          title: '巴黎高定工艺',
          detail: '于巴黎工坊精雕细琢并平衡成衣版型。',
        },
        {
          numeral: 'II',
          title: 'RN 玫瑰徽章提花',
          detail: '专属织机精纺初剪羊毛与复古香槟金丝线刺绣。',
        },
        {
          numeral: 'III',
          title: '私属量体剪裁',
          detail: '支持厘米或英寸平铺胸宽与衣长精准定制。',
        },
        {
          numeral: 'IV',
          title: '私人礼宾服务',
          detail: '剪裁前专人复核尺寸、全程订单追踪及专属售后。',
        },
      ],
    },
    collection: {
      eyebrow: 'Collection Privée · 第一章',
      title: '匠心廓形',
      categories: {
        All: '全部作品',
        Tailoring: '高级西装',
        Outerwear: '典藏外套',
        Shirting: '衬衫',
        Trousers: '长裤',
      },
      surMesureTag: '私属定制 · cm / in',
      selectMeasure: '选择并量体',
      retry: '重试',
    },
    atelier: {
      eyebrow: 'La Maison · 巴黎',
      title: '廓形内敛，匠艺永恒。',
      p1: 'Maison ROSENOIRE 创立于巴黎，为品位独具的衣橱而生。我们摒弃大批量季节库存，每件成衣皆由小批量工坊按需织造剪裁：融合定制 RN 玫瑰提花、欧洲高捻初剪羊毛、里昂真丝缎领与小牛皮麂皮。',
      p2: '我们的私密预约制传承巴黎圣奥诺雷街高定精神。收到您的平铺尺寸后，巴黎首席剪裁师与私人礼宾将亲自复核版型余量与面料库存，并协调专属结算与全球礼宾递送。',
      pillars: [
        {
          title: '私人礼宾',
          detail: '在确认结算或裁剪前提供一对一版型与面料确认。',
        },
        {
          title: '欧洲织坊',
          detail: '精纺初剪羊毛提花、里昂真丝及柔润麂皮。',
        },
        {
          title: '首席剪裁师',
          detail: '逐件校验松量、垂坠感与肩线平衡。',
        },
      ],
    },
    sizingGuide: {
      eyebrow: '巴黎高级定制工坊',
      title: '如何平铺测量成衣尺寸',
      intro:
        '首发系列采集两项成衣平铺核心尺寸，而非贴身围度。请将一件您平时穿着合身的夹克平铺在光滑桌面上，抚平褶皱但勿拉扯面料。',
      steps: [
        {
          term: '01. 成衣胸宽 (A)',
          desc: '扣好纽扣或拉上拉链后，沿双侧腋下最宽处水平直线测量。',
        },
        {
          term: '02. 成衣衣长 (B)',
          desc: '从领口旁的肩部最高点垂直向下量至下摆边缘，可选厘米或英寸。',
        },
        {
          term: '03. 工坊版型复核',
          desc: '两项平铺尺寸仅作为制版基准，巴黎剪裁师将在动剪前与您确认最终余量。',
        },
      ],
      diagramCaption: '成衣平铺示意 · 按件保存厘米或英寸数据',
    },
    footer: {
      tagline: 'Maison Fondée à Paris · 私人客户定制 · EUR (€)',
    },
    modal: {
      dimensionsTitle: '成衣平铺尺寸',
      widthShort: '胸宽',
      lengthShort: '衣长',
      unitLabel: '计量单位',
      cmOption: '厘米 (cm)',
      inOption: '英寸 (in)',
      garmentWidth: '成衣胸宽',
      garmentLength: '成衣衣长',
      acceptedRange: '有效范围',
      tailorNote:
        '动剪前，Maison ROSENOIRE 巴黎首席剪裁师将直接与您确认尺寸解读与宽松度。',
      addedSuccess: '已按自定义尺寸加入您的臻选袋。',
      addToBag: '加入臻选袋',
    },
    bag: {
      receivedTitle: '预约已受理',
      selectionTitle: '您的臻选',
      emptyCount: '尚未选择作品',
      pieceSingle: '件',
      piecePlural: '件',
      privateEnquiryTag: '私人定制预约',
      orderRefLabel: '订单编号',
      statusLabel: '当前状态',
      statusReceived: '已受理预约',
      thankYouPrefix: '感谢您，',
      thankYouMid: '我们的巴黎私人礼宾将致信',
      thankYouSuffix: '与您核对成衣比例、面料余量并安排礼宾配送与结算。',
      recordedPieces: '已登记作品',
      estimatedTotal: '预估总计',
      returnToCollection: '返回系列浏览',
      emptyHeading: '臻选袋目前为空',
      emptyBody:
        '请从系列中挑选任意作品，并输入平铺胸宽与衣长尺寸以发起私人预约。',
      exploreCollection: '浏览臻选系列',
      widthLabel: '胸宽',
      lengthLabel: '衣长',
      subtotal: '小计',
      enquiryHeading: '私人客户预约',
      enquiryNotice:
        '线上暂不扣款。提交后，巴黎礼宾团队将联系您确认尺寸可行性、工期与结算方式。',
      fullNameLabel: '您的姓名',
      fullNamePlaceholder: '例如：林知夏',
      emailLabel: '电子邮箱',
      emailPlaceholder: 'zhixia@example.com',
      notesLabel: '量体或配送备注（选填）',
      notesPlaceholder: '期望收货城市（巴黎、上海、香港等）、袖长偏好或重要场合日期...',
      saveProfileLabel: '保存我的主要成衣尺寸作为档案，方便日后再次定制。',
      submitting: '正在提交预约…',
      submitEnquiry: '提交私人定制预约',
      trackThisOrder: '追踪此订单',
    },
    tracker: {
      eyebrow: '巴黎私人礼宾 · 客户服务',
      trackTab: '订单追踪',
      refundTab: '退款申请',
      trackIntro:
        '输入您的 ROSENOIRE 订单编号与预留邮箱，实时查看工坊制衣进度与尺寸详情。',
      refundIntro:
        '如需取消订单或申请退款，请在下方填写订单编号、预留邮箱与具体原因，巴黎礼宾将优先处理。',
      refLabel: '订单编号',
      refPlaceholder: '例如：RN-261215-A1B2',
      emailLabel: '客户电子邮箱',
      emailPlaceholder: 'zhixia@example.com',
      reasonLabel: '退款申请原因',
      reasonPlaceholder: '请简要说明退款或取消原因（尺寸调整、行程变更等）...',
      trackSubmit: '查询订单进度',
      tracking: '正在查询…',
      refundSubmit: '提交退款申请',
      submittingRefund: '正在提交…',
      orderFoundHeading: '订单详情',
      placedOn: '创建于',
      clientLabel: '尊贵客户',
      piecesLabel: '定制作品',
      totalLabel: '预估总金额',
      refundStatusHeading: '退款处理状态',
      requestRefundBtn: '申请退款',
      refundSuccessBanner: '您的退款申请已成功提交至巴黎礼宾团队。',
      orderStatuses: {
        enquiry_received: '已受理预约',
        fit_confirmed: '尺寸已确认',
        in_production: '巴黎工坊制作中',
        completed: '已完工并寄出',
        cancelled: '已取消',
      },
      refundStatuses: {
        none: '无退款记录',
        requested: '已申请退款 — 礼宾审核中',
        approved: '退款已批准',
        declined: '礼宾未予批准',
        refunded: '已完成退款',
      },
    },
    accountModal: {
      eyebrow: '私人客户沙龙 · 巴黎',
      signInTitle: '客户登录',
      signInBody:
        '使用 Google 登录后，可保存您的专属成衣尺寸档案、自动预填定制预约，并随时追踪您的私人订单。',
      continueGoogle: '使用 Google 登录',
      signingIn: '正在登录…',
      profileTitle: '私人账户空间',
      signOut: '退出登录',
      measurementsHeading: '已保存尺寸档案',
      noMeasurements: '暂无已保存的尺寸档案。',
      addMeasurementTitle: '保存新尺寸档案',
      fitLabelPlaceholder: '例如：晚宴定制西装',
      saveMeasurement: '保存',
      saving: '保存中…',
      enquiriesHeading: '私人定制记录',
      noEnquiries: '登录后提交的私人定制预约将显示于此。',
      trackBtn: '追踪',
      refundBtn: '退款',
    },
  },
};

export function getTranslations(lang: LanguageCode): StorefrontCopy {
  return COPY[lang] ?? COPY.en;
}
