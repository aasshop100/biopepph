// BIOPEP PH — script.js

const TELEGRAM_USER  = 'legitrche';
const VIBER_NUMBER   = '+639171132273';
const WHATSAPP_NUMBER = '639171132273';

// ─── PRODUCT DATA ─────────────────────────────
// variants: Complete Set = listed price (priceAdd:0), Vial and Bac = complete - 100 (priceAdd:-100), Vial Only = complete - 200 (priceAdd:-200)
const PRODUCTS = {

  // ── COMING SOON ───────────────────────────────
  // soon: true posts the card without making it buyable. It forces the SOON label, keeps the
  // card at its sheet Sort Order instead of the sold-out group at the bottom, blocks the
  // unlock-on-restock branch in applyCatalog, and refuses add-to-cart.
  // To launch one: delete the soon flag and give the sheet row stock.
  'pen-type-tirz15': {
    name: 'PEN TYPE - TIRZ15', price: 1999, origPrice: null, emoji: '✨',
    tag: 'SOON', tagClass: 'soon', cat: 'Weight Loss', soon: true,
    desc: 'Tirzepatide in a disposable pen — no manual reconstitution, no mixing. A simpler device format for anyone new to GLP research.',
    variants: [
      { label: 'Pen Set',                       desc: '1 GLP Disposable Pen · 6mm Needle Heads · Alcohol Pads', priceAdd: 0     },
    ],
  },
  'lumina-glow-1750mg': {
    name: '⭐ LUMINA GLOW 1750MG', price: 999, origPrice: null, emoji: '✨',
    tag: 'SOON', tagClass: 'soon', cat: 'Anti-oxidant', soon: true,
    desc: 'NAD+ 250mg with Glutathione 1500mg in one vial — cellular energy and antioxidant support together.',
    variants: [
      { label: 'Vial Only',                     desc: '',                                                      priceAdd: 0     },
    ],
  },

  // ── AVAILABLE PRODUCTS ────────────────────────
  'retro-10mg': { // card restored 2026-09-22 (sheet: Retatrutide 15mg (Avisala), P-0041)
    name: 'Retatrutide 15mg', price: 1650, origPrice: null, emoji: '💉', image: 'images/retrutide15mg.jpg',
    tag: null, tagClass: '', cat: 'Weight Loss',
    manufacturers: ['Avisala'],
    desc: 'Triple receptor agonist targeting GLP-1, GIP, and Glucagon pathways simultaneously. Clinical trials report up to 24% body weight reduction — the most advanced weight loss peptide currently available.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0 },
    ],
  },
  'tirze-10mg': {
    name: 'Tirzepatide 15mg', price: 1200, origPrice: null, emoji: '💉', image: 'images/tirzepatide15mg.jpg',
    tag: null, tagClass: '', cat: 'Weight Loss',
    desc: 'Dual GLP-1/GIP agonist from the landmark SURMOUNT trials. Reduces hunger, improves insulin sensitivity, and promotes fat oxidation. Clinical-grade weight management.',
    manufacturers: ['Jinbei', 'Avisala', 'Chongsan'],
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
    // Chongsan ships a different bundle, so it has its own option list (see variantsFor).
    mfrVariants: {
      Chongsan: [
        { label: 'Vial + 3ml Bac Water', desc: '',                                                             priceAdd: -200 },
        { label: 'Complete Set',         desc: 'Peptide vial + bac water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0 },
      ],
    },
  },
  'tirze-30mg': {
    name: 'Tirzepatide 30mg', price: 1400, origPrice: null, emoji: '💉', image: 'images/tirzepatide30mg.jpg',
    tag: 'New', tagClass: 'new', cat: 'Weight Loss',
    desc: 'Higher-dose dual GLP-1/GIP agonist for patients who have completed the 15mg titration phase. Designed for accelerated and sustained weight loss at advanced protocol stages.',
    manufacturers: ['Jinbei', 'Avisala', 'Chongsan'],
    mfrSoldOut: { Avisala: true }, // fallback only — the sheet's "Tirzepatide 30mg - <Manufacturer>" rows overwrite this
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
    // Chongsan ships a different bundle, so it has its own option list (see variantsFor).
    mfrVariants: {
      Chongsan: [
        { label: 'Vial + 3ml Bac Water', desc: '',                                                             priceAdd: -200 },
        { label: 'Complete Set',         desc: 'Peptide vial + bac water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0 },
      ],
    },
  },
  'tirze-60mg': {
    name: 'Tirzepatide 60mg', price: 1800, origPrice: null, emoji: '💉',
    tag: null, tagClass: '', cat: 'Weight Loss', soldOut: true,
    desc: 'Maximum-strength dual GLP-1/GIP agonist vial for advanced protocol stages. More doses per vial for patients already established on higher Tirzepatide doses.',
    manufacturers: ['Jinbei', 'Chongsan'],
    mfrSoldOut: { Jinbei: true, Chongsan: true }, // fallback only — the sheet's "Tirzepatide 60mg - <Manufacturer>" rows overwrite this
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
    // Chongsan ships bac water with the vial and is dearer, so it has its own option list —
    // which also keeps its prices out of `sharedMfrs`, where they would set the card's "from"
    // and the pre-pick option prices. These labels must match the sheet's option names exactly.
    mfrVariants: {
      Chongsan: [
        { label: 'Vial + 10ml Bac Water', desc: '',                                                             priceAdd: 100 },
        { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 300 },
      ],
    },
  },
  'eloralintide-10mg': {
    name: 'Eloralintide 10mg', price: 1400, origPrice: null, emoji: '💉',
    tag: null, tagClass: '', cat: 'Weight Loss', soldOut: true,
    desc: 'Next-generation selective amylin receptor agonist in clinical development for weight management. Works through the amylin pathway to increase fullness and reduce food intake.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0 },
    ],
  },
  'china-lemon-bottle': {
    name: 'China Lemon Bottle', price: 1500, origPrice: null, emoji: '🍋',
    tag: null, tagClass: '', cat: 'Weight Loss', soldOut: true,
    desc: 'Fat-dissolving solution for targeted contouring of stubborn fat areas such as the chin, arms, and belly. Formulated with riboflavin, bromelain, and lecithin.',
    variants: [
      { label: '10mL',          desc: 'Vial Only',                                                            priceAdd: -700 },
      { label: '50mL',          desc: '',                                                                     priceAdd: 0    },
    ],
  },
  'kpv-10mg': {
    name: 'KPV 10mg', price: 1200, origPrice: null, emoji: '🧬', image: 'images/kpv10mg.jpg',
    tag: null, tagClass: '', cat: 'Healing', soldOut: true,
    desc: 'Alpha-MSH tripeptide fragment with potent anti-inflammatory and antimicrobial properties. Studied for gut healing, skin conditions, and wound repair.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'kpv-30mg': {
    name: 'KPV 30mg', price: 1600, origPrice: null, emoji: '🧬',
    tag: 'New', tagClass: 'new', cat: 'Healing',
    desc: 'Alpha-MSH tripeptide fragment with potent anti-inflammatory and antimicrobial properties. Studied for gut healing, skin conditions, and wound repair. Higher-strength 30mg vial.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -300 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'semax-selank-5mg': {
    name: 'Semax 5mg + Selank 5mg', price: 1400, origPrice: null, emoji: '🧠',
    tag: 'New', tagClass: 'new', cat: 'Healing',
    desc: 'Blend of two nootropic peptides. Semax, an ACTH-derived peptide, is studied for focus, memory, and mental energy. Selank, a tuftsin analog, is studied for calm, stress relief, and mood balance.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0 },
    ],
  },
  'snap8-10mg': {
    name: 'Snap-8 10mg', price: 1200, origPrice: null, emoji: '✨', image: 'images/snap810mg.jpg',
    tag: null, tagClass: '', cat: 'Anti-Aging',
    desc: 'Octapeptide-2 — peptide alternative to Botox. Reduces the depth of expression lines by relaxing facial muscle contractions. Popular in advanced anti-aging skincare protocols.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
    ],
  },
  'aod-9604-5mg': { hidden: true, // hidden 2026-09-19 (sold out) — restore by removing this flag + re-adding its card
    name: 'AOD-9604 5mg', price: 1300, origPrice: null, emoji: '🔥', image: 'images/aod.jpg', cat: 'Weight Loss',
    tag: null, tagClass: '', soldOut: true,
    desc: 'Modified fragment of human growth hormone (HGH 176-191) studied for fat metabolism support without the growth-promoting effects of full HGH. Often paired with GLP-1/GIP therapies.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Vial and Bac',  desc: 'Peptide Vial + Bac water Only',                                        priceAdd: -100 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + insulin syringe',                priceAdd: 0    },
    ],
  },
  'ghkcu-50mg': {
    name: 'GHK-Cu 50mg', price: 1000, origPrice: null, emoji: '✨', image: 'images/ghkcu50mg.jpg',
    tag: 'Top Pick', tagClass: '', cat: 'Anti-Aging',
    desc: 'Copper Peptide naturally found in human plasma. Promotes collagen synthesis, skin renewal, and anti-inflammatory effects. Reduces fine lines and improves skin density.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'ghkcu-100mg': {
    name: 'GHK-Cu 100mg', price: 1100, origPrice: null, emoji: '✨', image: 'images/ghkcu50mg.jpg',
    tag: 'Top Pick', tagClass: '', cat: 'Anti-Aging',
    desc: 'Copper Peptide naturally found in human plasma. Promotes collagen synthesis, skin renewal, and anti-inflammatory effects. Reduces fine lines and improves skin density.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  // Chongsan line — separate cards, not manufacturers of the cards above: the sheet rows start
  // at stock 0 with Show on Site unticked, so they stay invisible until the stock lands.
  'ghkcu-50mg-chongsan': {
    name: 'GHK-Cu 50mg', brand: 'Chongsan', price: 1200, origPrice: null, emoji: '✨', image: 'images/ghkcu50mg.jpg',
    tag: null, tagClass: '', cat: 'Anti-Aging',
    desc: 'Copper Peptide naturally found in human plasma. Promotes collagen synthesis, skin renewal, and anti-inflammatory effects. Reduces fine lines and improves skin density.',
    variants: [
      { label: 'Vial + 5ml Bac Water', desc: '',                                                               priceAdd: -300 },
      { label: 'Complete Set',         desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0 },
    ],
  },
  'ghkcu-100mg-chongsan': {
    name: 'GHK-Cu 100mg', brand: 'Chongsan', price: 1300, origPrice: null, emoji: '✨', image: 'images/ghkcu50mg.jpg',
    tag: null, tagClass: '', cat: 'Anti-Aging',
    desc: 'Copper Peptide naturally found in human plasma. Promotes collagen synthesis, skin renewal, and anti-inflammatory effects. Reduces fine lines and improves skin density.',
    variants: [
      { label: 'Vial + 10ml Bac Water', desc: '',                                                              priceAdd: -300 },
      { label: 'Complete Set',          desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0 },
    ],
  },
  'nad-100mg': {
    name: 'NAD+ 100mg', price: 1000, origPrice: null, emoji: '⚡', image: 'images/nad+100mg.jpg',
    tag: null, tagClass: '', cat: 'Anti-Aging', soldOut: true,
    desc: 'Nicotinamide Adenine Dinucleotide — essential coenzyme for cellular energy production and DNA repair. Activates sirtuins for longevity benefits and supports mitochondrial function.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'NAD+ vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'nad-500mg': {
    name: 'NAD+ 500mg', price: 1600, origPrice: null, emoji: '⚡', image: 'images/nad+500mg.jpg',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'Higher-dose Nicotinamide Adenine Dinucleotide for enhanced cellular energy production and DNA repair. Activates sirtuins for longevity benefits and supports mitochondrial function.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -300 },
      { label: 'Complete Set',  desc: 'NAD+ vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'cuv-110mg': {
    name: 'GHK-CU 100mg + KPV 10mg', price: 1800, origPrice: null, emoji: '✨', image: 'images/cuv110mg.jpg',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'Combination peptide blend — GHK-Cu 100mg for collagen synthesis and skin renewal, plus KPV 10mg for anti-inflammatory and antimicrobial support. Dual-action formula for skin and gut health.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'cuv-55mg': {
    name: 'GHK-CU 50mg + KPV 5mg', price: 1300, origPrice: null, emoji: '✨', image: 'images/cuv55mg.jpg', cat: 'Anti-Aging',
    tag: 'New', tagClass: 'new',
    desc: 'Combination peptide blend — GHK-Cu 50mg for collagen synthesis and skin renewal, plus KPV 5mg for anti-inflammatory and antimicrobial support. Lower-dose dual-action formula for skin and gut health.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 25 insulin syringes + 1 needle for recon + 20 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'nad-1000mg': {
    name: 'NAD+ 1000mg', price: 1700, origPrice: null, emoji: '⚡', image: 'images/nad+1000mg.jpg',
    tag: null, tagClass: '', cat: 'Anti-Aging',
    desc: 'Highest-dose Nicotinamide Adenine Dinucleotide for maximum cellular energy production and DNA repair support.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'NAD+ vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'cagri-10mg-soon': {
    name: 'Cagrilintide 10mg', price: 1900, origPrice: null, emoji: '💉', image: 'images/cagrilintide10mg.jpg',
    tag: null, tagClass: '', cat: 'Weight Loss',
    desc: 'Amylin analog for appetite regulation and satiety enhancement. Often paired with GLP-1 therapy for synergistic weight loss.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  '5-amino-1mq-50mg': {
    name: '5-Amino-1MQ 50mg', price: 1400, origPrice: null, emoji: '🔥', image: 'images/5amino.jpg', cat: 'Weight Loss',
    tag: null, tagClass: '',
    desc: 'NNMT enzyme inhibitor that supports fat metabolism and lean muscle preservation. Popular pairing with GLP-1/GIP therapies for enhanced fat loss.',
    variants: [
      { label: 'Vial Only',     desc: '',                                                                     priceAdd: -200 },
      { label: 'Complete Set',  desc: 'Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap', priceAdd: 0    },
    ],
  },
  'pharma-bac-10ml': {
    name: 'Pharma Bac Water 10ml Ampoule', price: 60, origPrice: null, emoji: '💧', image: 'images/PharmaBac10ml.jpg',
    tag: 'New', tagClass: 'new', cat: 'Other',
    desc: 'USP pharma-grade bacteriostatic water for injection, 10mL ampoule. Single use only.',
    variants: null,
  },
  'bac-water-options': {
    name: 'Regular Bac Water Vial', price: 80, origPrice: null, emoji: '💧',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Bacteriostatic water for injection in a multi-use vial. For reconstituting lyophilized peptides — for non-stingy peps. Preserves solution for up to 4 weeks refrigerated.',
    variants: [
      { label: '3mL',           desc: 'Small-volume reconstitution',                                          priceAdd: -20 },
      { label: '5mL',           desc: 'Mid-size vial',                                                        priceAdd: -10 },
      { label: '10mL',          desc: 'Multi-use, for larger peptide vials',                                  priceAdd: 0   },
    ],
  },
  'pharma-bac-vial-chongsan': {
    name: 'Pharma Bac Water Vial (Chongsan Medical Aesthetics)', price: 100, origPrice: null, emoji: '💧',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Pharma-grade bacteriostatic water for injection by Chongsan Medical Aesthetics. Multi-use vial — for reconstituting lyophilized peptides. For stingy peps.',
    variants: [
      { label: '3mL',           desc: '',                                                                     priceAdd: -30 },
      { label: '5mL',           desc: '',                                                                     priceAdd: -10 },
      { label: '10mL',          desc: '',                                                                     priceAdd: 0   },
    ],
  },
  'bac-water-3ml': { hidden: true, // replaced 2026-09 by bac-water-options
    name: 'BAC Water 3mL', price: 60, origPrice: null, emoji: '💧', image: 'images/bacwater3ml.jpg',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Pharmaceutical-grade bacteriostatic water for injection. Ideal for small-volume peptide reconstitution. Preserves solution for up to 4 weeks refrigerated.',
    variants: null,
  },
  'bac-water': { hidden: true, // replaced 2026-09 by bac-water-options
    name: 'BAC Water 10mL', price: 80, origPrice: null, emoji: '💧', image: 'images/bacwater10ml.jpg',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Pharmaceutical-grade 0.9% benzyl alcohol water for injection. Required for reconstituting all lyophilized peptides. Preserves solution for up to 4 weeks refrigerated.',
    variants: null,
  },
  'syringe-05ml': {
    name: 'Syringe 31G 0.5mL (10 pcs)', price: 120, origPrice: null, emoji: '💉', image: 'images/Syringe31G0.5mL.jpg',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Sungshim insulin syringe 31G × 8mm, 0.5mL capacity. Ideal for precise low-volume peptide dosing. Pack of 10.',
    variants: null,
  },
  'syringe-1ml': {
    name: 'Syringe 31G 1mL (10 pcs)', price: 120, origPrice: null, emoji: '💉', image: 'images/Syringe31G1mL.jpg',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Sungshim insulin syringe 31G × 8mm, 1mL capacity. Suitable for larger volume peptide injections. Pack of 10.',
    variants: null,
  },
  'alcohol-swab': {
    name: 'Alcohol Pads (Box)', price: 90, origPrice: null, emoji: '🧴',
    tag: null, tagClass: '', cat: 'Other',
    desc: '100 individually wrapped pads\n70% Isopropyl Alcohol\n2% Chlorhexidine Gluconate',
    variants: null,
  },
  'normal-saline-20ml': {
    hidden: true,
    name: 'Korean Pharma Normal Saline 0.9% 20mL', price: 150, origPrice: null, emoji: '💧', image: 'images/Korean Pharma - Normal Saline.jpg',
    tag: null, tagClass: '', cat: 'Other',
    desc: 'Korean Pharma pharmaceutical-grade normal saline solution. 0.9% NaCl, 20mL — suitable for peptide reconstitution and injection preparation.',
    variants: null,
  },
  'pink-syringe-preorder': {
    name: 'Pink Insulin Syringe', price: 6, origPrice: null, emoji: '💉', image: 'images/Pink Insulin Syringe (10pcs).jpg',
    tag: null, tagClass: '', cat: 'Other',
    desc: '31G 1mL 8mm',
    variants: [
      { label: 'Piece',          desc: '31G 1mL 8mm',               priceAdd: 0   },
      { label: 'Box (100pcs)',  desc: '31G 1mL 8mm · 100 pieces',  priceAdd: 594 },
    ],
  },
  'glutathione-1200mg': { hidden: true, // replaced 2026-09 by korean-glutaone-1200mg / fuan-gtt-1500mg
    name: 'Korean Glutathione 1200mg', price: 700, origPrice: null, emoji: '✨', image: 'images/kgtt1200mg.jpg',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'High-dose Korean glutathione for skin brightening, antioxidant protection, and cellular detox. 1200mg pharmaceutical-grade — one of the most potent whitening formulations available.',
    variants: [
      { label: 'Complete Set - SUBQ', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 1', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 2', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 3', desc: '', priceAdd: 700  },
      { label: 'Vial Only',    desc: 'Glutathione vial only',                                                                              priceAdd: -150 },
    ],
  },
  'glutathione-1200mg-vialcase': { hidden: true, // replaced 2026-09 by korean-glutaone-1200mg / fuan-gtt-1500mg
    name: 'KGTT 1200mg w/ Vial Case', price: 900, origPrice: null, emoji: '✨', image: 'images/kgtt1200mg-vialcase.jpg',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'High-dose Korean glutathione for skin brightening, antioxidant protection, and cellular detox. 1200mg pharmaceutical-grade, now with a protective pink vial case for safer storage and travel.',
    variants: [
      { label: 'Complete Set - SUBQ - w/ Vial Case', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 1 - w/ Vial Case', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 2 - w/ Vial Case', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 3 - w/ Vial Case', desc: '', priceAdd: 700  },
      { label: 'Vial Only - w/ Vial Case', desc: 'Glutathione vial + case only',                                                            priceAdd: -150 },
    ],
  },
  'fuan-glutathione-1500mg': { hidden: true, // replaced 2026-09 by korean-glutaone-1200mg / fuan-gtt-1500mg
    name: 'Fuan Glutathione 1500mg', price: 800, origPrice: null, emoji: '✨', image: 'images/fuan.jpg', cat: 'Anti-Aging',
    tag: 'New', tagClass: 'new',
    desc: 'High-dose Fuan glutathione for skin brightening, antioxidant protection, and cellular detox. 1500mg pharmaceutical-grade formulation.',
    variants: [
      { label: 'Complete Set - SUBQ', desc: '', priceAdd: 0    },
      { label: 'Complete Set - IM - Option 1', desc: '', priceAdd: -100 },
      { label: 'Complete Set - IM - Option 2', desc: '', priceAdd: -100 },
      { label: 'Vial Only', desc: 'Glutathione vial only', priceAdd: -300 },
    ],
  },
  'fuan-glutathione-1500mg-box': { hidden: true, // replaced 2026-09 by korean-glutaone-1200mg / fuan-gtt-1500mg
    name: 'FUAN Reduced Glutathione 1500mg Box', price: 4000, origPrice: null, emoji: '✨', image: 'images/fuan1.png',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'FUAN Reduced Glutathione 1500mg\nPer Box: 10 vials\n❌ BAC Water is NOT included\n💰 ₱4,000 per box',
    variants: null,
  },
  'korean-glutaone-1200mg': {
    name: '💖 KOREAN GLUTAONE 1200MG', price: 4000, origPrice: null, emoji: '✨',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'High-dose Korean glutathione (Glutaone) for skin brightening, antioxidant protection, and cellular detox. 1200mg pharmaceutical-grade — one of the most potent whitening formulations available.',
    variants: [
      { label: 'Vial Only',     desc: 'Glutathione vial only - BAC WATER NOT INCLUDED',                       priceAdd: -3550 },
      { label: 'Box',           desc: '10 vials per box',                                                     priceAdd: 0, soldOut: true },
    ],
  },
  'fuan-gtt-1500mg': {
    name: '💖 FUAN GTT 1500MG', price: 5000, origPrice: null, emoji: '✨',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'High-dose FUAN reduced glutathione for skin brightening, antioxidant protection, and cellular detox. 1500mg pharmaceutical-grade formulation.',
    variants: [
      { label: 'Vial Only',     desc: 'Glutathione vial only - BAC WATER NOT INCLUDED',                       priceAdd: -4450 },
      { label: 'Box',           desc: '10 vials per box · BAC water NOT included',                            priceAdd: 0, soldOut: true },
    ],
  },
  'fm-gtt-1500mg': {
    name: '💖 FM GTT 1500MG', price: 699, origPrice: null, emoji: '✨',
    tag: 'New', tagClass: 'new', cat: 'Anti-oxidant',
    desc: 'FM 1500mg reduced glutathione for skin brightening, antioxidant protection, and cellular detox.',
    variants: [
      { label: 'Vial Only',             desc: 'Glutathione vial only - BAC WATER NOT INCLUDED',                priceAdd: -49   },
      { label: 'Vial with Pharma Bac',  desc: '1 Glutathione Vial & 1 Pharma Bac Water',                       priceAdd: 0     },
    ],
  },
  'generic-gtt-2500mg': {
    name: '💖 Generic GTT 2500mg', price: 5500, origPrice: null, emoji: '✨',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'High-dose 2500mg glutathione for skin brightening, antioxidant protection, and cellular detox.',
    variants: [
      { label: 'Vial Only',     desc: 'Glutathione vial only - BAC WATER NOT INCLUDED',                       priceAdd: -4900 },
      { label: 'Kit',           desc: '',                                                                     priceAdd: 0    },
    ],
  },
  'forges-gtt-1500mg': {
    name: '💖 Forges GTT 1500mg', price: 6000, origPrice: null, emoji: '✨',
    tag: null, tagClass: '', cat: 'Anti-Aging', soldOut: true,
    desc: 'Forges 1500mg glutathione for skin brightening, antioxidant protection, and cellular detox.',
    variants: [
      { label: 'Vial Set',                      desc: '1 Glutathione Vial & 1 Bac Saline 15ml',                 priceAdd: -5350 },
      { label: 'Box',                           desc: '10 gtt vial & 10 Bac Saline 15ml',                      priceAdd: 0     },
    ],
  },
  'forges-gtt-600mg': {
    name: '💖 Forges GTT 600mg', price: 450, origPrice: null, emoji: '✨',
    tag: null, tagClass: '', cat: 'Anti-Aging',
    desc: 'Forges 600mg glutathione for skin brightening, antioxidant protection, and cellular detox.',
    variants: [
      { label: 'Vial Set',                      desc: '1 Glutathione Vial & 1 Bac Saline 10ml',                 priceAdd: 0     },
    ],
  },
  'tad-600mg': {
    name: '💖 TAD 600mg', price: 450, origPrice: null, emoji: '✨',
    tag: 'New', tagClass: 'new', cat: 'Anti-oxidant',
    desc: 'FDA Approved Glutathione.\nFor IM and IV only.',
    variants: [
      { label: 'Vial Set',                      desc: '1 Vial & 4ml Diluent',                                   priceAdd: 0     },
    ],
  },
  'glutathione-1200mg-box': { hidden: true, // replaced 2026-09 by korean-glutaone-1200mg / fuan-gtt-1500mg
    name: 'Korean Glutathione 1200mg Box', price: 4000, origPrice: null, emoji: '✨', image: 'images/kgttbox.jpg',
    tag: 'New', tagClass: 'new', cat: 'Anti-Aging',
    desc: 'Premium box set of Korean Glutathione 1200mg for extended whitening protocols. Pharmaceutical-grade, high-potency formulation for skin brightening and antioxidant support.',
    variants: null,
  },
  'glutathione-1200mg-box-preorder': {
    name: 'BOX - KOREAN GLUTAONE 1200MG', price: 3500, origPrice: null, emoji: '✨', image: 'images/kgttbox.jpg',
    tag: 'Pre-Order', tagClass: 'preorder', cat: 'Anti-Aging',
    desc: 'KGTT Glutaone 1200mg\nPer Kit: 10 vials only (BAC WATER NOT INCLUDED)\n💰 ₱3,500 per kit\nAlways open, ETA: 7 days upon payment.',
    variants: null,
  },
  'fuan-glutathione-1500mg-box-preorder': {
    name: 'BOX - FUAN GLUTA 1500MG', price: 4000, origPrice: null, emoji: '✨', image: 'images/fuan1.png',
    tag: 'Pre-Order', tagClass: 'preorder', cat: 'Anti-Aging',
    desc: 'FUAN Reduced Glutathione 1500mg\nPer Kit: 10 vials only (BAC WATER NOT INCLUDED)\n💰 ₱4,000 per kit\nAlways open, ETA: 7 days upon payment.',
    variants: null,
  },

  // ── HIDDEN (not currently available) ──────────
  'sema-5mg':       { hidden: true, name: 'Semaglutide 5mg',        price: 2500, emoji: '💉', cat: 'Weight Loss', desc: '', variants: null },
  'survo-10mg':     { hidden: true, name: 'Survodutide 10mg',       price: 4200, emoji: '💉', cat: 'Weight Loss', desc: '', variants: null },
  'bpc157-5mg':     { hidden: true, name: 'BPC-157 5mg',            price: 1800, emoji: '🧬', cat: 'Healing',    desc: '', variants: null },
  'tb500-5mg':      { hidden: true, name: 'TB-500 5mg',             price: 2000, emoji: '🧬', cat: 'Healing',    desc: '', variants: null },
  'bpc-tb-blend':   { hidden: true, name: 'BPC-157 + TB-500 Blend', price: 3200, emoji: '🧬', cat: 'Healing',    desc: '', variants: null },
  'epith-10mg':     { hidden: true, name: 'Epithalon 10mg',         price: 2800, emoji: '✨', cat: 'Anti-Aging', desc: '', variants: null },
  'ta1-1.6mg':      { hidden: true, name: 'Thymosin Alpha-1',       price: 3500, emoji: '✨', cat: 'Anti-Aging', desc: '', variants: null },
  'ipa-5mg':        { hidden: true, name: 'Ipamorelin 5mg',         price: 1600, emoji: '💪', cat: 'Growth',     desc: '', variants: null },
  'cjc-2mg':        { hidden: true, name: 'CJC-1295 2mg',           price: 1800, emoji: '💪', cat: 'Growth',     desc: '', variants: null },
  'hex-2mg':        { hidden: true, name: 'Hexarelin 2mg',          price: 1500, emoji: '💪', cat: 'Growth',     desc: '', variants: null },
  'igf1lr3-1mg':    { hidden: true, name: 'IGF-1 LR3 1mg',          price: 2500, emoji: '💪', cat: 'Growth',     desc: '', variants: null },
  'stack-fat-loss': { hidden: true, name: 'Fat Loss Starter Kit',   price: 2600, emoji: '🔥', cat: 'Stacks',     desc: '', variants: null },
  'stack-recovery': { hidden: true, name: 'Recovery Pro Stack',     price: 3500, emoji: '⚡', cat: 'Stacks',     desc: '', variants: null },
  'stack-glow':     { hidden: true, name: 'Anti-Aging Glow Stack',  price: 4500, emoji: '🌸', cat: 'Stacks',     desc: '', variants: null },
  'stack-gh':       { hidden: true, name: 'GH Optimizer Stack',     price: 3100, emoji: '💥', cat: 'Stacks',     desc: '', variants: null },
  'mt2-10mg':       { hidden: true, name: 'Melanotan II 10mg',      price: 1800, emoji: '🌙', cat: 'Other',      desc: '', variants: null },
  'pt141-10mg':     { hidden: true, name: 'PT-141 10mg',            price: 2000, emoji: '🌙', cat: 'Other',      desc: '', variants: null },
};

// ─── CART STATE ───────────────────────────────
let cart = JSON.parse(localStorage.getItem('biopep_cart')) || [];

function saveCart() {
  localStorage.setItem('biopep_cart', JSON.stringify(cart));
}

// ─── ADD ITEM ─────────────────────────────────
// variantLabel is optional (e.g. "Complete Kit")
function addItem(id, name, price, variantLabel, qty = 1, optionId = null) {
  const cartId = variantLabel ? `${id}__${variantLabel}` : id;
  const displayName = variantLabel ? `${name} (${variantLabel})` : name;
  const existing = cart.find(i => i.id === cartId);
  if (existing) {
    if (existing.qty >= 20) { showToast('⚠️ Maximum 20 per item.'); return; }
    existing.qty = Math.min(20, existing.qty + qty);
    existing.price = price;
    existing.optionId = optionId;
  } else {
    cart.push({ id: cartId, baseId: id, name: displayName, price, qty: Math.min(20, qty), optionId });
  }
  saveCart();
  renderCart();
  showToast(`✓ ${displayName} added to cart!`);
}

function changeQty(cartId, delta) {
  const item = cart.find(i => i.id === cartId);
  if (!item) return;
  if (delta > 0 && item.optionId) {
    const pid = optionProductId(item.optionId);
    const stock = pid && sheetProducts[pid].stock;
    if (stock != null && inCartForProduct(pid) >= stock) { showToast(`⚠️ Only ${stock} available.`); return; }
  }
  item.qty += delta;
  if (item.qty < 1) cart = cart.filter(i => i.id !== cartId);
  saveCart();
  renderCart();
}

function removeItem(cartId) {
  cart = cart.filter(i => i.id !== cartId);
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  localStorage.removeItem('biopep_promo');
}

// ─── RENDER CART ──────────────────────────────
function renderCart() {
  const body     = document.getElementById('drawerBody');
  const emptyEl  = document.getElementById('cartEmpty');
  const foot     = document.getElementById('drawerFoot');
  const badge    = document.getElementById('cartBadge');
  const countTag = document.getElementById('drawerCount');
  const countEl  = document.getElementById('drawerItemCount');
  const totalEl  = document.getElementById('drawerTotal');

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalAmt = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (badge)    badge.textContent    = totalQty;
  if (countTag) countTag.textContent = totalQty;

  // Always clear rendered items first
  body.querySelectorAll('.cart-item').forEach(el => el.remove());

  if (totalQty === 0) {
    if (emptyEl) emptyEl.style.display = 'flex';
    if (foot)    foot.classList.remove('show');
    updateStickyBar(0, 0);
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (foot)    foot.classList.add('show');

  cart.forEach(item => {
    const lineTotal = (item.price * item.qty).toLocaleString('en-PH');
    const prod  = PRODUCTS[item.baseId || item.id] || {};
    const thumb = prod.image
      ? `<img src="${prod.image}" alt="${prod.name}" class="cart-item-img">`
      : (prod.emoji || '🧬');
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-thumb">${thumb}</div>
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">₱${item.price.toLocaleString('en-PH')} each</p>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="changeQty('${item.id}',-1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}',1)">+</button>
          <button class="remove-btn" onclick="removeItem('${item.id}')">Remove</button>
        </div>
      </div>
      <span class="cart-item-total">₱${lineTotal}</span>
    `;
    body.insertBefore(el, emptyEl);
  });

  if (countEl) countEl.textContent = totalQty;
  if (totalEl) totalEl.textContent = `₱${totalAmt.toLocaleString('en-PH')}`;

  updateStickyBar(totalQty, totalAmt);
}

function updateStickyBar(qty, total) {
  const bar     = document.getElementById('stickyBar');
  const countEl = document.getElementById('stickyCount');
  const itemsEl = document.getElementById('stickyItems');
  const totalEl = document.getElementById('stickyTotal');
  if (!bar) return;
  if (countEl) countEl.textContent = qty;
  if (itemsEl) itemsEl.textContent = `${qty} item${qty !== 1 ? 's' : ''}`;
  if (totalEl) totalEl.textContent = `₱${total.toLocaleString('en-PH')}`;
  if (qty > 0) bar.classList.add('show');
  else         bar.classList.remove('show');
}

// ─── CART OPEN / CLOSE ────────────────────────
function openCart() {
  document.getElementById('cartDrawer')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('active');
  if (!document.getElementById('checkoutPanel')?.classList.contains('open') &&
      !document.getElementById('pmodal')?.classList.contains('open')) {
    document.body.style.overflow = '';
  }
}

// ─── PRODUCT DETAIL MODAL ─────────────────────
let modalCurrentId  = null;
let modalQty        = 1;
let modalVariantIdx = 0;
let modalMfr        = null; // chosen manufacturer, for products with a `manufacturers` list

/**
 * The option list for a product, for the chosen manufacturer.
 * Most manufacturers share `variants`; one that ships a different bundle (different labels,
 * prices or contents) declares its own list in `mfrVariants`. Before a manufacturer is picked
 * the shared list is shown, so never read `prod.variants` directly once a manufacturer exists.
 */
function variantsFor(prod, mfr) {
  return (mfr && prod?.mfrVariants?.[mfr]) || prod?.variants || null;
}

/** Is this option sold out for the chosen manufacturer? Falls back to the across-all state. */
function variantSoldOut(prod, variant, mfr) {
  if (!variant) return false;
  const byMfr = mfr && prod?.mfrOptionSoldOut?.[mfr];
  if (byMfr && variant.label in byMfr) return byMfr[variant.label];
  // Returned as-is, not coerced: a string ("SOON") is the label the option row prints,
  // and `!!` would flatten it back to a plain "Sold Out".
  return variant.soldOut || false;
}

function openModal(id) {
  const prod = PRODUCTS[id];
  if (!prod) return;

  modalCurrentId  = id;
  modalQty        = 1;
  modalVariantIdx = Math.max(0, (variantsFor(prod, null) || []).findIndex(v => !v.soldOut)); // first in-stock option
  modalMfr        = null;

  const emojiEl  = document.getElementById('pmodalEmoji');
  const imgWrap  = document.getElementById('pmodalImgWrap');
  let   photoEl  = imgWrap.querySelector('.pmodal-photo');
  if (prod.image) {
    if (!photoEl) { photoEl = document.createElement('img'); photoEl.className = 'pmodal-photo'; imgWrap.prepend(photoEl); }
    photoEl.src = prod.image; photoEl.alt = prod.name;
  } else {
    emojiEl.textContent = prod.emoji;
  }
  document.getElementById('pmodalCat').textContent   = prod.cat;
  document.getElementById('pmodalName').textContent  = prod.name;
  const brandEl = document.getElementById('pmodalBrand');
  if (brandEl) {
    brandEl.textContent   = prod.brand ? `(${prod.brand})` : '';
    brandEl.style.display = prod.brand ? '' : 'none';
  }
  document.getElementById('pmodalDesc').textContent  = prod.desc;
  document.getElementById('pmodalQtyNum').textContent = 1;


  updateModalPrice();
  renderManufacturers(prod);
  renderVariants(prod);
  updateModalStockNote();

  const addBtn = document.getElementById('pmodalAddBtn');
  if (prod.soldOut) {
    addBtn.textContent = typeof prod.soldOut === 'string' ? prod.soldOut : 'Sold Out';
    addBtn.classList.add('sold-out');
    addBtn.disabled = true;
  } else {
    addBtn.textContent = 'Add to Cart';
    addBtn.classList.remove('sold-out');
    addBtn.disabled = false;
  }

  document.getElementById('pmodal').classList.add('open');
  document.getElementById('pmodalOverlay').classList.add('active');
  document.getElementById('pmodal').scrollTop = 0;
  document.body.style.overflow = 'hidden';

  renderAlsoLike(id);
}

function renderVariants(prod) {
  const wrap = document.getElementById('pmodalVariants');
  const opts = document.getElementById('pmodalVariantOpts');
  const list = variantsFor(prod, modalMfr);
  if (!list || list.length === 0) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'block';
  opts.innerHTML = '';
  list.forEach((v, i) => {
    const price = variantPrice(prod, v);
    const soldOut = variantSoldOut(prod, v, modalMfr);
    const out = soldOut ? (typeof soldOut === 'string' ? soldOut : 'Sold Out') : '';
    const div = document.createElement('label');
    div.className = 'pmodal-variant-opt' + (i === modalVariantIdx && !out ? ' selected' : '') + (out ? ' sold-out' : '');
    div.innerHTML = `
      <input type="radio" name="pmodalVariant" value="${i}" ${i === modalVariantIdx && !out ? 'checked' : ''} ${out ? 'disabled' : ''}>
      <div class="pmodal-variant-info">
        <span class="pmodal-variant-name">${v.label}</span>
        ${v.desc ? `<span class="pmodal-variant-desc">${v.desc}</span>` : ''}
      </div>
      <span class="pmodal-variant-price">₱${price.toLocaleString('en-PH')}${out ? `<small>${out}</small>` : ''}</span>
    `;
    if (!out) div.addEventListener('click', () => selectVariant(i));
    opts.appendChild(div);
  });
}

// Price of an option — once a manufacturer is picked, that manufacturer's sheet price.
function variantPrice(prod, variant) {
  const byMfr = modalMfr && prod.mfrPrices?.[modalMfr]?.[variant ? variant.label : null];
  return byMfr ?? prod.price + (variant?.priceAdd || 0);
}

// Manufacturer picker — each manufacturer is its own sheet product (own stock, own prices).
// No default: the buyer must pick one before adding to cart.
function renderManufacturers(prod) {
  const wrap = document.getElementById('pmodalMfr');
  const opts = document.getElementById('pmodalMfrOpts');
  if (!wrap || !opts) return;
  wrap.classList.remove('needs-choice');
  if (!prod.manufacturers || prod.manufacturers.length === 0) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'block';
  opts.innerHTML = '';
  prod.manufacturers.forEach(m => {
    const out = prod.mfrSoldOut?.[m];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pmodal-mfr-opt' + (out ? ' sold-out' : '');
    btn.dataset.mfr = m;
    btn.textContent = m;
    if (out) {
      btn.disabled = true;
      btn.insertAdjacentHTML('beforeend',
        `<small>${typeof out === 'string' ? out : 'Sold Out'}</small>`);
    } else {
      btn.addEventListener('click', () => selectManufacturer(m));
    }
    opts.appendChild(btn);
  });
}

function selectManufacturer(name) {
  const prod = PRODUCTS[modalCurrentId];
  if (prod?.mfrSoldOut?.[name]) return;
  modalMfr = name;
  document.getElementById('pmodalMfr')?.classList.remove('needs-choice');
  document.querySelectorAll('.pmodal-mfr-opt').forEach(el => {
    el.classList.toggle('selected', el.dataset.mfr === name);
  });
  // The option list can change with the manufacturer (own labels, own length), so the
  // selected index is meaningless across a switch — land on this maker's first in-stock option.
  const list = variantsFor(prod, name) || [];
  const first = list.findIndex(v => !variantSoldOut(prod, v, name));
  modalVariantIdx = Math.max(0, first);
  renderVariants(prod);
  updateModalPrice();
  updateModalStockNote();
}

function selectVariant(idx) {
  modalVariantIdx = idx;
  document.querySelectorAll('.pmodal-variant-opt').forEach((el, i) => {
    el.classList.toggle('selected', i === idx);
  });
  updateModalPrice();
  updateModalStockNote();
}

function updateModalPrice() {
  const prod = PRODUCTS[modalCurrentId];
  if (!prod) return;
  const variant = (variantsFor(prod, modalMfr) || [])[modalVariantIdx] || null;
  const price = variantPrice(prod, variant);
  document.getElementById('pmodalPrice').textContent = `₱${price.toLocaleString('en-PH')}`;

  const origEl = document.getElementById('pmodalOrigPrice');
  const saveEl = document.getElementById('pmodalSaveBadge');
  const origPrice = variant?.origPrice ?? prod.origPrice;
  if (origPrice) {
    origEl.textContent = `₱${origPrice.toLocaleString('en-PH')}`;
    saveEl.textContent = `Save ₱${(origPrice - price).toLocaleString('en-PH')}`;
  } else {
    origEl.textContent = '';
    saveEl.textContent = '';
  }
}

function closeModal() {
  document.getElementById('pmodal')?.classList.remove('open');
  document.getElementById('pmodalOverlay')?.classList.remove('active');
  if (!document.getElementById('cartDrawer')?.classList.contains('open') &&
      !document.getElementById('checkoutPanel')?.classList.contains('open')) {
    document.body.style.overflow = '';
  }
  modalCurrentId = null;
  modalQty = 1;
  modalVariantIdx = 0;
  modalMfr = null;
}

// ─── STOCK LIMITS (from the sheet) ────────────
// Options of one sheet product share its stock (Vial Only + Complete Set), so limits are per product.
function optionProductId(optionId) {
  for (const p of Object.values(sheetProducts || {})) if (p.options.some(o => o.id === optionId)) return p.id;
  return null;
}

function inCartForProduct(productId) {
  return cart.filter(i => i.optionId && optionProductId(i.optionId) === productId).reduce((n, i) => n + i.qty, 0);
}

function modalChoice() {
  const prod = PRODUCTS[modalCurrentId];
  if (!prod) return null;
  const v = (variantsFor(prod, modalMfr) || [])[modalVariantIdx] || null;
  return sheetChoice(modalCurrentId, v ? v.label : null, modalMfr);
}

/** How many more of the chosen option can go in the cart (20 = no stock limit known). */
function modalMaxQty() {
  const hit = modalChoice();
  if (!hit || hit.product.stock == null) return 20;
  return Math.max(0, Math.min(20, hit.product.stock - inCartForProduct(hit.product.id)));
}

/** "Only 2 left" under the quantity, and keeps the quantity within what's available. */
function updateModalStockNote() {
  const row = document.querySelector('.pmodal-qty-row');
  if (!row) return;
  let note = document.getElementById('pmodalStockNote');
  if (!note) {
    note = document.createElement('p');
    note.id = 'pmodalStockNote';
    note.style.cssText = 'margin:6px 0 0;font-size:.8rem;font-weight:600;color:#BE185D;text-align:right;';
    row.insertAdjacentElement('afterend', note);
  }
  const hit = modalChoice();
  const stock = hit?.product.stock;
  const inCart = hit ? inCartForProduct(hit.product.id) : 0;
  note.textContent = (stock != null && stock > 0 && stock <= 5)
    ? `Only ${stock} left` + (inCart ? ` · ${inCart} already in your cart` : '')
    : '';
  const max = modalMaxQty();
  if (modalQty > Math.max(1, max)) {
    modalQty = Math.max(1, max);
    document.getElementById('pmodalQtyNum').textContent = modalQty;
  }
}

function updateModalQty(delta) {
  const max = modalMaxQty();
  if (delta > 0 && modalQty >= max) {
    showToast(max === 0 ? '⚠️ All available stock is already in your cart.' : `⚠️ Only ${max} available.`);
    return;
  }
  modalQty = Math.max(1, modalQty + delta);
  document.getElementById('pmodalQtyNum').textContent = modalQty;
}

function renderAlsoLike(currentId) {
  const grid = document.getElementById('pmodalAlsoGrid');
  const wrap = document.getElementById('pmodalAlso');
  if (!grid || !wrap) return;

  const current = PRODUCTS[currentId];
  if (!current) { wrap.style.display = 'none'; return; }

  const allIds  = Object.keys(PRODUCTS).filter(id => !PRODUCTS[id].hidden);
  const sameCat = allIds.filter(id => id !== currentId && PRODUCTS[id].cat === current.cat);
  const diffCat = allIds.filter(id => id !== currentId && PRODUCTS[id].cat !== current.cat);
  const picks   = [...sameCat, ...diffCat].slice(0, 4);

  if (!picks.length) { wrap.style.display = 'none'; return; }

  grid.innerHTML = '';
  picks.forEach(id => {
    const p   = PRODUCTS[id];
    const div = document.createElement('div');
    div.className = 'pmodal-also-card';
    const thumb = p.image
      ? `<div class="pmodal-also-thumb"><img src="${p.image}" alt="${p.name}" class="pmodal-also-img"></div>`
      : `<div class="pmodal-also-thumb">${p.emoji}</div>`;
    div.innerHTML = `
      ${thumb}
      <p class="pmodal-also-name">${p.name}</p>
      <p class="pmodal-also-price">${p.variants ? '<small style="font-size:.75em;opacity:.7">from </small>' : ''}₱${(p.variants ? p.price + Math.min(...p.variants.map(v => v.priceAdd)) : p.price).toLocaleString('en-PH')}</p>
    `;
    div.addEventListener('click', () => {
      document.getElementById('pmodal').scrollTop = 0;
      openModal(id);
    });
    grid.appendChild(div);
  });
  wrap.style.display = 'block';
}

function addFromModal() {
  if (!modalCurrentId) return;
  const prod = PRODUCTS[modalCurrentId];
  if (!prod) return;
  const variant = (variantsFor(prod, modalMfr) || [])[modalVariantIdx] || null;
  // Belt and braces on an unlaunched product — the modal's button is already disabled.
  if (prod.soon) { showToast('⏳ This one is coming soon — not available to order yet.'); return; }
  if (variantSoldOut(prod, variant, modalMfr)) { showToast('⚠️ That option is sold out.'); return; }
  if (prod.manufacturers?.length && !modalMfr) {
    document.getElementById('pmodalMfr')?.classList.add('needs-choice');
    showToast('⚠️ Please choose a manufacturer.');
    return;
  }
  const hit = sheetChoice(modalCurrentId, variant ? variant.label : null, modalMfr);
  if (!hit) { showToast(sheetProducts ? '⚠️ That option is not available right now.' : '⏳ Still loading prices — please try again in a moment.'); return; }
  if (hit.product.soldOut) { showToast('⚠️ That option is sold out.'); return; }
  let qty = modalQty;
  if (hit.product.stock != null) {
    const left = hit.product.stock - inCartForProduct(hit.product.id);
    if (left <= 0) { showToast(`⚠️ Only ${hit.product.stock} left — already in your cart.`); return; }
    if (qty > left) qty = left;
  }
  const label = [modalMfr, variant?.label].filter(Boolean).join(' · ') || null;
  // A branded card shares its name with the unbranded one ("GHK-Cu 50mg"), so the brand has to
  // ride along or the cart, the proof message and the Orders tab can't tell the two apart.
  const name = prod.brand ? `${prod.name} (${prod.brand})` : prod.name;
  addItem(modalCurrentId, name, hit.option.price, label, qty, hit.option.id);
  if (qty < modalQty) showToast(`⚠️ Only ${qty} more available — added ${qty} to your cart.`);
  closeModal();
}

// ─── CATEGORY TABS ────────────────────────────
function initCategoryTabs() {
  const tabs  = document.querySelectorAll('.cat-tab');
  const items = document.querySelectorAll('#productGrid .pgrid-item');
  if (!tabs.length) return;
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.cat;
      items.forEach(item => {
        item.classList.toggle('hidden', cat !== 'all' && item.dataset.cat !== cat);
      });
    });
  });
}

function filterSearch(query) {
  const q = query.trim().toLowerCase();
  const items = document.querySelectorAll('#productGrid .pgrid-item');
  if (!q) {
    const activeTab = document.querySelector('.cat-tab.active');
    const cat = activeTab?.dataset.cat || 'all';
    filterCat(cat);
    return;
  }
  items.forEach(item => {
    const name = item.querySelector('.pcard-name')?.textContent.toLowerCase() || '';
    const desc = item.querySelector('.pcard-desc')?.textContent.toLowerCase() || '';
    item.classList.toggle('hidden', !name.includes(q) && !desc.includes(q));
  });
}

function filterCat(cat) {
  const tabs  = document.querySelectorAll('.cat-tab');
  const items = document.querySelectorAll('#productGrid .pgrid-item');
  tabs.forEach(t => t.classList.toggle('active', t.dataset.cat === cat));
  items.forEach(i => i.classList.toggle('hidden', cat !== 'all' && i.dataset.cat !== cat));
}

// ─── TOAST ────────────────────────────────────
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    if (document.body.contains(toast)) {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 350);
    }
  }, 2800);
}

// ─── MOBILE NAV ───────────────────────────────
function initMobileNav() {
  const openBtn  = document.getElementById('mnavOpen');
  const drawer   = document.getElementById('mnavDrawer');
  const overlay  = document.getElementById('mnavOverlay');
  const closeBtn = document.getElementById('mnavClose');
  if (!openBtn || !drawer) return;

  const open  = () => { drawer.classList.add('open'); overlay?.classList.add('active'); document.body.style.overflow = 'hidden'; };
  const close = () => { drawer.classList.remove('open'); overlay?.classList.remove('active'); document.body.style.overflow = ''; };

  openBtn.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', close);

  drawer.querySelectorAll('.mnav-cat').forEach(btn => {
    btn.addEventListener('click', () => {
      filterCat(btn.dataset.cat);
      close();
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.getElementById('mnavSearch')?.addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('#productGrid .pgrid-item').forEach(item => {
      const name = item.querySelector('.pcard-name')?.textContent.toLowerCase() || '';
      item.classList.toggle('hidden', !!q && !name.includes(q));
    });
    if (!q) {
      const activeTab = document.querySelector('.cat-tab.active');
      const cat = activeTab?.dataset.cat || 'all';
      filterCat(cat);
    }
  });
}

// ─── SMOOTH SCROLL ────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ─── LIVE PRICE/STOCK SYNC (Google Sheet → Apps Script web app) ─────
// The BIOPEP INVENTORY sheet's "Catalog" tab is served as JSON by ORDER_API_URL (api-config.js).
// Each website card below is wired to one or more sheet products by their hidden Product ID
// (never by name — renaming a product in the sheet can't break the site):
//   'P-0011'                                → one sheet product; its options match the card's variant labels
//   { mfr: { Jinbei: 'P-0001', … } }        → one sheet product per manufacturer (each with its own stock)
//   { variants: { 'Vial Only': 'P-0024', … } } → one sheet product per card option (e.g. vial vs box)
// A card whose sheet products are all hidden (Show on Site unticked) disappears from the site.
const SHEET_MAP = {
  // Coming soon — plain-string mappings, so the sheet Option Name must stay exactly
  // 'Pen Set' / 'Vial Only' or the option stops matching and applyCatalog hides the card.
  'pen-type-tirz15':     'P-0060',
  'lumina-glow-1750mg':  'P-0061',
  'tirze-10mg':          { mfr: { Jinbei: 'P-0001', Avisala: 'P-0002', Chongsan: 'P-0051' } },
  'tirze-30mg':          { mfr: { Jinbei: 'P-0003', Avisala: 'P-0004', Chongsan: 'P-0052' } },
  'tirze-60mg':          { mfr: { Jinbei: 'P-0005', Chongsan: 'P-0055' } },
  'eloralintide-10mg':   'P-0007',
  'cagri-10mg-soon':     'P-0008',
  'retro-10mg':          { mfr: { Avisala: 'P-0041' } },
  '5-amino-1mq-50mg':    'P-0044',
  'china-lemon-bottle':  { variants: { '10mL': 'P-0009', '50mL': 'P-0010' } },
  'kpv-10mg':            'P-0011',
  'kpv-30mg':            'P-0012',
  'semax-selank-5mg':    'P-0013',
  'ghkcu-50mg':          'P-0014',
  'ghkcu-100mg':         'P-0015',
  'ghkcu-50mg-chongsan':  'P-0053',
  'ghkcu-100mg-chongsan': 'P-0054',
  'cuv-110mg':           'P-0016',
  'cuv-55mg':            'P-0017',
  'nad-100mg':           'P-0018',
  'nad-500mg':           'P-0019',
  'nad-1000mg':          'P-0020',
  'snap8-10mg':          'P-0021',
  'korean-glutaone-1200mg': { variants: { 'Vial Only': 'P-0022', 'Box': 'P-0023' } },
  'fuan-gtt-1500mg':        { variants: { 'Vial Only': 'P-0024', 'Box': 'P-0025' } },
  'generic-gtt-2500mg':     { variants: { 'Vial Only': 'P-0026', 'Kit': 'P-0027' } },
  'forges-gtt-1500mg':      { variants: { 'Vial Set': 'P-0028', 'Box': 'P-0029' } },
  'fm-gtt-1500mg':          'P-0059',
  'forges-gtt-600mg':       'P-0057',
  'tad-600mg':              'P-0058',
  'glutathione-1200mg-box-preorder':      'P-0030',
  'fuan-glutathione-1500mg-box-preorder': 'P-0031',
  'pharma-bac-10ml':     'P-0032',
  'bac-water-options':   { variants: { '3mL': 'P-0033', '5mL': 'P-0034', '10mL': 'P-0035' } },
  'pharma-bac-vial-chongsan': { variants: { '3mL': 'P-0048', '5mL': 'P-0049', '10mL': 'P-0050' } },
  'syringe-05ml':        'P-0036',
  'syringe-1ml':         'P-0037',
  'pink-syringe-preorder': { variants: { 'Piece': 'P-0038', 'Box (100pcs)': 'P-0039' } },
  'alcohol-swab':        'P-0040',
};

// Sheet Category → the card's data-cat filter key.
const CATEGORY_KEYS = { 'Weight Loss': 'WeightLoss', 'Healing': 'Healing', 'Anti-Aging': 'AntiAging', 'Anti-oxidant': 'AntiOxidant', 'Other': 'Other' };
// Label printed on the card when it differs from the sheet's category name.
const CATEGORY_LABELS = { 'Other': 'Add-ons' };
const CATALOG_CACHE_KEY = 'biopep_catalog_v1';
const CATALOG_TIMEOUT_MS = 45000; // web-app fallback only — Apps Script can take 2–40 s

let sheetProducts = null; // Product ID → sheet product, once the catalog has loaded

/**
 * Which sheet product + option a card choice is, or null if the sheet doesn't offer it.
 * label = the card's variant label (null for single-option cards), mfr = manufacturer (or null).
 */
function sheetChoice(siteId, label, mfr) {
  const entry = SHEET_MAP[siteId];
  if (!entry || !sheetProducts) return null;
  let pid, optName = label;
  if (typeof entry === 'string') pid = entry;
  else if (entry.mfr) pid = entry.mfr[mfr];
  else if (entry.variants) { pid = entry.variants[label]; optName = null; } // one option per sheet product
  const sp = pid && sheetProducts[pid];
  if (!sp) return null;
  const opt = optName ? sp.options.find(o => o.name.toLowerCase() === optName.toLowerCase()) : sp.options[0];
  return opt ? { product: sp, option: opt } : null;
}

/** Applies the sheet catalog to PRODUCTS (prices, sold-out states, manufacturers, category) and the cards. */
function applyCatalog(catalog) {
  sheetProducts = Object.fromEntries(catalog.products.map(p => [p.id, p]));

  Object.entries(SHEET_MAP).forEach(([id, entry]) => {
    const prod = PRODUCTS[id];
    if (!prod) return;
    // Start from the card's original data every time (the catalog is applied twice: saved copy, then fresh).
    const cloneList = (l) => (l ? l.map(v => ({ ...v })) : null);
    if (!prod._orig) prod._orig = {
      hidden: !!prod.hidden,
      variants: cloneList(prod.variants),
      mfrVariants: prod.mfrVariants
        ? Object.fromEntries(Object.entries(prod.mfrVariants).map(([m, l]) => [m, cloneList(l)]))
        : null,
    };
    if (prod._orig.hidden) return;
    prod.hidden = false;
    if (prod._orig.variants) prod.variants = cloneList(prod._orig.variants);
    if (prod._orig.mfrVariants) {
      prod.mfrVariants = Object.fromEntries(Object.entries(prod._orig.mfrVariants).map(([m, l]) => [m, cloneList(l)]));
    }
    const mfrs = entry.mfr ? Object.keys(entry.mfr).filter(m => sheetProducts[entry.mfr[m]]) : [null];

    // What the sheet offers, per manufacturer — a manufacturer with its own option list
    // (mfrVariants) is asked about its OWN labels, not the shared ones.
    const perMfr = {}; // mfr -> { label -> { price, soldOut } }
    mfrs.forEach(m => {
      perMfr[m] = {};
      const list = variantsFor(prod, m);
      (list ? list.map(v => v.label) : [null]).forEach(label => {
        const hit = sheetChoice(id, label, m);
        if (hit) perMfr[m][label] = { price: hit.option.price, soldOut: hit.product.soldOut };
      });
    });

    // Manufacturers on the shared list decide what the card shows before one is picked.
    const sharedMfrs = mfrs.filter(m => !(m && prod.mfrVariants?.[m]));
    const offered = {}; // label -> [{ mfr, price, soldOut }] — shared list only
    sharedMfrs.forEach(m => Object.entries(perMfr[m]).forEach(([label, o]) => {
      (offered[label] = offered[label] || []).push({ mfr: m, ...o });
    }));

    const anyOffered = mfrs.some(m => Object.keys(perMfr[m]).length);
    const card = document.querySelector(`.pcard[data-id="${id}"]`);
    if (!anyOffered) { // nothing of it is on the sheet any more → hide the card
      prod.hidden = true;
      card?.closest('.pgrid-item')?.classList.add('sheet-hidden');
      return;
    }
    card?.closest('.pgrid-item')?.classList.remove('sheet-hidden');

    // Price shown before a manufacturer is chosen = the lowest across manufacturers.
    const priceOf = (label) => Math.min(...offered[label].map(o => o.price));
    const shown = Object.keys(offered);
    if (prod.variants && shown.length) {
      prod.variants = prod.variants.filter(v => offered[v.label]);
      prod.price = priceOf(prod.variants[prod.variants.length - 1].label);
      prod.variants.forEach(v => {
        v.priceAdd = priceOf(v.label) - prod.price;
        v.soldOut = offered[v.label].every(o => o.soldOut);
      });
    } else if (!prod.variants && shown.length) {
      prod.price = priceOf(null);
    }

    // A manufacturer with its own list: drop options the sheet no longer has, price the rest.
    mfrs.filter(m => m && prod.mfrVariants?.[m]).forEach(m => {
      prod.mfrVariants[m] = prod.mfrVariants[m].filter(v => perMfr[m][v.label]);
      prod.mfrVariants[m].forEach(v => {
        v.priceAdd = perMfr[m][v.label].price - prod.price;
        v.soldOut  = perMfr[m][v.label].soldOut;
      });
    });

    prod.soldOut = mfrs.every(m => Object.values(perMfr[m]).every(o => o.soldOut));

    if (entry.mfr) {
      prod.manufacturers = mfrs;
      prod.mfrSoldOut = Object.fromEntries(mfrs.map(m => [m, sheetProducts[entry.mfr[m]].soldOut]));
      // Per-manufacturer prices and per-option availability, used once a manufacturer is picked.
      prod.mfrPrices = Object.fromEntries(mfrs.map(m =>
        [m, Object.fromEntries(Object.entries(perMfr[m]).map(([l, o]) => [l, o.price]))]));
      prod.mfrOptionSoldOut = Object.fromEntries(mfrs.map(m =>
        [m, Object.fromEntries(Object.entries(perMfr[m]).map(([l, o]) => [l, o.soldOut]))]));
    }

    // Category comes from the sheet (first mapped product).
    const firstPid = typeof entry === 'string' ? entry : Object.values(entry.mfr || entry.variants).find(pid => sheetProducts[pid]);
    const cat = sheetProducts[firstPid]?.category;
    if (cat) {
      prod.cat = cat;
      const item = card?.closest('.pgrid-item');
      if (item && CATEGORY_KEYS[cat]) item.dataset.cat = CATEGORY_KEYS[cat];
      const catEl = card?.querySelector('.pcard-cat');
      if (catEl) catEl.textContent = CATEGORY_LABELS[cat] || cat;
    }
    prod.sheetSort = Math.min(...Object.values(typeof entry === 'string' ? { a: entry } : (entry.mfr || entry.variants))
      .map(pid => sheetProducts[pid]?.sort ?? 9999));

    // A SOON card is posted but not buyable. The sheet owns its price, category and grid
    // position; it never owns its availability. Forced last so a stray stock figure typed
    // into the sheet cannot quietly turn an unlaunched product into an orderable one.
    if (prod.soon) {
      prod.soldOut = 'SOON';
      (prod.variants || []).forEach(v => { v.soldOut = 'SOON'; });
    }

    refreshProductCardUI(id);
  });

  refreshCartFromCatalog();
  reorderUnavailableCards();
  const activeTab = document.querySelector('.cat-tab.active');
  filterCat(activeTab?.dataset.cat || 'all');
}

/** Cart lines get their sheet option id + current sheet price; lines the sheet no longer offers are removed. */
function refreshCartFromCatalog() {
  if (!sheetProducts || !cart.length) return;
  const dropped = [];
  cart = cart.filter(item => {
    const parts = item.id.includes('__') ? item.id.split('__')[1].split(' · ') : [];
    const prod = PRODUCTS[item.baseId || item.id];
    const mfr = prod?.manufacturers ? parts[0] : null;
    const label = prod?.manufacturers ? parts[1] || null : parts[0] || null;
    const hit = prod && !prod.hidden && sheetChoice(item.baseId || item.id, label, mfr);
    if (!hit) { dropped.push(item.name); return false; }
    item.optionId = hit.option.id;
    item.price = hit.option.price;
    return true;
  });
  saveCart();
  renderCart();
  if (dropped.length) showToast(`⚠️ Removed from cart (no longer available): ${dropped.join(', ')}`);
}

/** Minimal CSV parser (quoted fields, "" escapes, CRLF). */
function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\r') { /* skip */ }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/**
 * Builds the same catalog shape the web app returns, from the published Catalog tab CSV.
 * Mirrors buildCatalog_() in the Apps Script: hidden products, unticked/unpriced options dropped,
 * blank Stock = not counted (null).
 */
function catalogFromCSV(text) {
  const rows = parseCSV(text);
  const head = (rows[0] || []).map(h => h.trim());
  const col = (name) => head.indexOf(name);
  const need = ['Product ID', 'Option ID', 'Product Name', 'Category', 'Stock', 'Show on Site', 'Sort Order', 'Option Name', 'Price (₱)', 'Show Option'];
  if (need.some(h => col(h) < 0)) throw new Error('Catalog CSV is missing columns');
  const num = (v) => { const n = parseFloat(String(v || '').replace(/[₱,\s]/g, '')); return isNaN(n) ? null : n; };
  const yes = (v) => String(v || '').trim().toUpperCase() === 'TRUE';
  const products = [];
  let cur = null;
  rows.slice(1).forEach(r => {
    const get = (h) => (r[col(h)] || '').trim();
    if (get('Product Name')) {
      const stock = num(get('Stock'));
      cur = { id: get('Product ID'), name: get('Product Name'), category: get('Category'), sort: num(get('Sort Order')) ?? 9999,
        show: yes(get('Show on Site')), stock: stock === null ? null : Math.floor(stock), options: [] };
      products.push(cur);
    }
    if (cur && get('Option Name') && get('Option ID') && yes(get('Show Option')) && num(get('Price (₱)')) !== null) {
      cur.options.push({ id: get('Option ID'), name: get('Option Name'), price: num(get('Price (₱)')) });
    }
  });
  return {
    source: 'csv',
    products: products
      .filter(p => p.id && p.show && p.options.length)
      .map(({ show, ...p }) => ({ ...p, stock: p.stock === null ? null : Math.max(0, p.stock), soldOut: p.stock !== null && p.stock <= 0 }))
      .sort((a, b) => a.sort - b.sort),
  };
}

async function fetchWithTimeout(url, ms, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
  finally { clearTimeout(timer); }
}

async function syncCatalogFromSheet() {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY)); } catch (e) { /* ignore */ }
  if (cached?.products) applyCatalog(cached); // show the last good copy immediately

  const save = (catalog) => { try { localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(catalog)); } catch (e) { /* storage full / blocked */ } };
  // 1) Fast path: the published Catalog tab (Google's CDN, ~1 s; can lag sheet edits by a few minutes —
  //    stock is re-checked live when the order is placed, so that is safe).
  try {
    const res = await fetchWithTimeout(CATALOG_CSV_URL + '&t=' + Date.now(), 10000, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const catalog = catalogFromCSV(await res.text());
    if (!catalog.products.length) throw new Error('empty catalog');
    save(catalog);
    applyCatalog(catalog);
    return;
  } catch (err) {
    console.warn('Published catalog unavailable, asking the store script instead:', err.message);
  }
  // 2) Fallback: the Apps Script web app (always current, but can take 2–40 s).
  try {
    const res = await fetchWithTimeout(ORDER_API_URL, CATALOG_TIMEOUT_MS, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const catalog = await res.json();
    if (!Array.isArray(catalog.products)) throw new Error('bad catalog');
    save(catalog);
    applyCatalog(catalog);
  } catch (err) {
    console.warn('Catalog sync failed' + (cached ? ' — showing the saved copy:' : ':'), err.message);
  }
}

function refreshProductCardUI(id) {
  const prod = PRODUCTS[id];
  const card = document.querySelector(`.pcard[data-id="${id}"]`);
  if (!prod || !card) return;

  const priceEl = card.querySelector('.pcard-price');
  if (priceEl) {
    // "from" must be the cheapest thing on the card, including a manufacturer with its own
    // option list — otherwise the card can advertise a price no buyer can actually pick.
    const candidates = prod.variants ? prod.variants.map(v => prod.price + v.priceAdd) : [prod.price];
    Object.values(prod.mfrPrices || {}).forEach(byLabel =>
      Object.values(byLabel).forEach(p => { if (typeof p === 'number') candidates.push(p); }));
    const shownPrice = Math.min(...candidates);
    priceEl.innerHTML = (prod.variants
      ? '<small style="font-size:.65em;font-weight:500;opacity:.7">from </small>'
      : '') + `₱${shownPrice.toLocaleString('en-PH')}`;
  }

  const imgWrap = card.querySelector('.pcard-img');
  const btn     = card.querySelector('.btn-add');
  let overlay   = imgWrap?.querySelector('.soldout-overlay');

  if (prod.soldOut) {
    const label = typeof prod.soldOut === 'string' ? prod.soldOut : 'Sold Out';
    if (imgWrap) {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'soldout-overlay';
        overlay.innerHTML = '<span></span>';
        imgWrap.appendChild(overlay);
      }
      overlay.querySelector('span').textContent = label;
    }
    if (btn) { btn.classList.add('sold-out'); btn.disabled = true; btn.textContent = label; }
  } else {
    if (overlay) overlay.remove();
    if (btn) {
      btn.classList.remove('sold-out');
      btn.disabled = false;
      btn.textContent = prod.tag === 'Pre-Order' ? 'Pre-Order' : 'Add';
      // A button that started out disabled/sold-out (e.g. KPV) has no onclick baked in —
      // always (re)wire it here so a sold-out → in-stock flip is actually clickable.
      btn.onclick = () => openModal(id);
    }
    // Product came back in stock — unlock a previously "SOON" card for clicking
    if (card.classList.contains('pcard-locked')) {
      card.classList.remove('pcard-locked');
      const nameEl = card.querySelector('.pcard-name');
      if (imgWrap) imgWrap.onclick = () => openModal(id);
      if (nameEl)  nameEl.onclick  = () => openModal(id);
    }
  }
}

function reorderUnavailableCards() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const available = [];
  const closed = [];
  const unavailable = [];

  Array.from(grid.children).forEach(item => {
    if (!item.classList.contains('pgrid-item')) return;

    const id = item.querySelector('.pcard')?.dataset.id;
    const prod = id ? PRODUCTS[id] : null;
    const isClosed = item.classList.contains('closed') || Boolean(prod?.hidden);
    // A SOON card carries soldOut so it reads and behaves as unbuyable, but it is an
    // announcement, not a stockout — it keeps its sheet Sort Order instead of being swept
    // into the sold-out group at the bottom of the grid.
    const isUnavailable = !isClosed && !prod?.soon && Boolean(prod?.soldOut);

    if (isClosed) closed.push(item);
    else if (isUnavailable) unavailable.push(item);
    else available.push(item);
  });

  const sortKey = (item) => PRODUCTS[item.querySelector('.pcard')?.dataset.id]?.sheetSort ?? 9999;
  if (sheetProducts) { available.sort((a, b) => sortKey(a) - sortKey(b)); unavailable.sort((a, b) => sortKey(a) - sortKey(b)); }
  [...available, ...closed, ...unavailable].forEach(item => grid.appendChild(item));
}

// ─── PRE-ORDER AUTO-CLOSE ──────────────────────
// Any .pcard carrying data-deadline="YYYY-MM-DD" closes itself automatically once that
// day has ended in PH time (UTC+8). No manual cleanup needed after a cut-off passes:
// just set the attribute when you add the pre-order card.
//
// A closed card is greyed out, made unclickable, marked "Pre-Order Closed", and moved
// to the bottom of the grid — and its PRODUCTS entry is flagged hidden so it drops out
// of search, "You may also like", and the pricing-sheet sync.
const PREORDER_MONTHS = ['January','February','March','April','May','June','July',
                         'August','September','October','November','December'];

function initPreOrderDeadlines() {
  document.querySelectorAll('.pcard[data-deadline]').forEach(card => {
    const deadline = card.dataset.deadline;
    // Pre-orders stay open through the whole deadline day, PH time
    const endOfDay = new Date(`${deadline}T23:59:59+08:00`).getTime();
    if (Number.isNaN(endOfDay)) {
      console.warn('Pre-order: unreadable data-deadline on', card.dataset.id, '—', deadline);
      return;
    }
    if (Date.now() <= endOfDay) return;
    closePreOrderCard(card, deadline);
  });
}

function closePreOrderCard(card, deadline) {
  const prod = PRODUCTS[card.dataset.id];
  if (prod) prod.hidden = true;

  card.classList.add('closed');
  card.querySelectorAll('[onclick]').forEach(el => el.removeAttribute('onclick'));

  const tag = card.querySelector('.pcard-tag');
  if (tag) { tag.className = 'pcard-tag closed'; tag.textContent = 'Closed'; }

  const imgWrap = card.querySelector('.pcard-img');
  if (imgWrap && !imgWrap.querySelector('.soldout-overlay')) {
    const overlay = document.createElement('div');
    overlay.className = 'soldout-overlay';
    overlay.innerHTML = '<span>Pre-Order Closed</span>';
    imgWrap.appendChild(overlay);
  }

  const cutoff = card.querySelector('.pcard-cutoff');
  if (cutoff) {
    const [, month, day] = deadline.split('-').map(Number);
    cutoff.className = 'pcard-cutoff closed';
    cutoff.textContent = `🚫 Pre-order closed — deadline was ${PREORDER_MONTHS[month - 1]} ${day}`;
  }

  const btn = card.querySelector('.btn-add');
  if (btn) { btn.className = 'btn-add sold-out'; btn.disabled = true; btn.textContent = 'Closed'; }

  // Send it to the bottom of the grid, beside the other closed pre-orders
  const item = card.closest('.pgrid-item');
  const grid = document.getElementById('productGrid');
  if (item && grid) grid.appendChild(item);
}

// ─── RESTOCK BADGE AUTO-REVERT ──────────────────────
// Any .pcard-tag carrying data-restock-until="YYYY-MM-DDTHH:MM:SS+08:00" reverts to "New"
// automatically once that time passes, PH time. No manual cleanup needed after restock day.
function initRestockBadges() {
  document.querySelectorAll('.pcard-tag[data-restock-until]').forEach(tag => {
    const until = new Date(tag.dataset.restockUntil).getTime();
    if (Number.isNaN(until)) {
      console.warn('Restock badge: unreadable data-restock-until —', tag.dataset.restockUntil);
      return;
    }
    if (Date.now() < until) return;
    tag.textContent = 'New';
    tag.removeAttribute('data-restock-until');
  });
}

// ─── WELCOME POSTER ───────────────────────────
// Shown over the storefront once per browser session. Tapping the artwork closes it and
// scrolls to the card it advertises. Bump POSTER_KEY to show a new poster to people who
// have already seen this one.
const POSTER_KEY    = 'biopep_welcome_poster_v1';
const POSTER_TARGET = 'pen-type-tirz15'; // card the poster advertises

function initWelcomePoster() {
  const overlay = document.getElementById('wposterOverlay');
  if (!overlay) return;

  // sessionStorage throws in some in-app browsers with storage blocked — never let the
  // poster take the storefront down with it.
  let seen = false;
  try { seen = sessionStorage.getItem(POSTER_KEY) === '1'; } catch (e) { seen = false; }
  if (seen) return;

  const open = () => {
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('open'));
    document.body.style.overflow = 'hidden';
    try { sessionStorage.setItem(POSTER_KEY, '1'); } catch (e) { /* storage blocked — show once per load */ }
  };

  const close = (then) => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    // Hiding the overlay reflows the page, which cancels a smooth scroll started in the same
    // frame — let layout settle first, or the "tap to see the pen" scroll silently does nothing.
    setTimeout(() => {
      overlay.hidden = true;
      if (then) requestAnimationFrame(() => requestAnimationFrame(then));
    }, 250);
  };

  const goToProduct = () => close(() => {
    const card = document.querySelector(`.pcard[data-id="${POSTER_TARGET}"]`);
    if (!card) return;
    // Explicit scrollTo rather than scrollIntoView: the grid is re-sorted asynchronously once
    // the sheet lands, and scrollIntoView queued across that reflow arrives late or not at all.
    const box = card.getBoundingClientRect();
    const top = Math.max(0, box.top + window.scrollY - Math.max(0, (window.innerHeight - box.height) / 2));
    window.scrollTo({ top, behavior: 'smooth' });
    card.classList.add('pcard-spotlight');
    setTimeout(() => card.classList.remove('pcard-spotlight'), 2200);
  });

  document.getElementById('wposterImg')?.addEventListener('click', goToProduct);
  document.getElementById('wposterCta')?.addEventListener('click', goToProduct);
  document.getElementById('wposterClose')?.addEventListener('click', () => close());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) close();
  });

  // Let the hero paint first; the poster is an announcement, not a gate.
  setTimeout(open, 600);
}

// ─── INIT ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  initCategoryTabs();
  initMobileNav();
  initSmoothScroll();
  initPreOrderDeadlines(); // must run before the sync, so closed pre-orders are already hidden
  initRestockBadges();
  initWelcomePoster();
  reorderUnavailableCards();
  syncCatalogFromSheet();

  // Search
  const searchBar   = document.getElementById('headerSearchBar');
  const searchInput = document.getElementById('headerSearchInput');
  document.getElementById('searchToggle')?.addEventListener('click', () => {
    searchBar.classList.toggle('open');
    if (searchBar.classList.contains('open')) searchInput.focus();
    else { searchInput.value = ''; filterSearch(''); }
  });
  document.getElementById('searchClose')?.addEventListener('click', () => {
    searchBar.classList.remove('open');
    searchInput.value = '';
    filterSearch('');
  });
  searchInput?.addEventListener('input', e => filterSearch(e.target.value));

  // Cart
  document.getElementById('cartOpen')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
  document.getElementById('stickyBtn')?.addEventListener('click', openCart);

  // Product modal
  document.getElementById('pmodalClose')?.addEventListener('click', closeModal);
  document.getElementById('pmodalOverlay')?.addEventListener('click', closeModal);
  document.getElementById('pmodalAddBtn')?.addEventListener('click', addFromModal);

  // ESC key closes modal or cart
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (document.getElementById('pmodal')?.classList.contains('open')) {
        closeModal();
      } else {
        closeCart();
      }
    }
  });
});
