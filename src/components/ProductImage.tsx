import React from 'react';

interface ProductImageProps {
  productId: string;
  category?: string;
  name?: string;
  src?: string;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  productId,
  category = '',
  name = '',
  className = 'w-full h-full object-contain',
}) => {
  return (
    <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-purple-50/60 via-white to-pink-50/60 flex items-center justify-center p-2">
      {renderAccurateVectorIllustration(productId, category, name)}
    </div>
  );
};

function renderAccurateVectorIllustration(productId: string, category: string, name: string = '') {
  const normalizedId = productId.toLowerCase();
  const lowerName = name.toLowerCase();
  const lowerCat = category.toLowerCase();

  // 1. SANITARY PADS
  if (
    normalizedId === 'prod_pads_organic' ||
    normalizedId === 'prod_01' ||
    (lowerName.includes('pad') && !lowerName.includes('cloth') && !lowerName.includes('suvidha')) ||
    (lowerCat.includes('pad') && !lowerCat.includes('cloth') && !lowerCat.includes('reusable'))
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-rose-50/90 via-purple-50/80 to-emerald-50/90 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          <defs>
            <linearGradient id="padGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F5F3FF" />
            </linearGradient>
            <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#9333EA" floodOpacity="0.15" />
            </filter>
          </defs>
          {/* Packaging Box in background */}
          <rect x="25" y="20" width="110" height="120" rx="12" fill="#FAF5FF" stroke="#DDD6FE" strokeWidth="2" filter="url(#softShadow)" />
          <rect x="25" y="20" width="110" height="24" rx="12" fill="#E9D5FF" />
          <text x="80" y="36" fill="#6B21A8" fontSize="8" fontWeight="900" textAnchor="middle" letterSpacing="1">NAARI PURE</text>

          {/* Left Wing */}
          <path d="M 45 75 C 28 72 26 88 45 92 Z" fill="#DDD6FE" stroke="#C4B5FD" strokeWidth="1.5" />
          {/* Right Wing */}
          <path d="M 115 75 C 132 72 134 88 115 92 Z" fill="#DDD6FE" stroke="#C4B5FD" strokeWidth="1.5" />

          {/* Contoured Pad Body */}
          <path
            d="M 58 48 C 48 65 52 75 48 95 C 44 112 60 124 80 124 C 100 124 116 112 112 95 C 108 75 112 65 102 48 C 94 38 66 38 58 48 Z"
            fill="url(#padGrad)"
            stroke="#A855F7"
            strokeWidth="2.5"
          />

          {/* Embossed Leak-Lock Channels */}
          <path d="M 70 58 C 65 72 65 92 70 108" stroke="#C084FC" strokeWidth="1.5" strokeDasharray="3,2" fill="none" />
          <path d="M 90 58 C 95 72 95 92 90 108" stroke="#C084FC" strokeWidth="1.5" strokeDasharray="3,2" fill="none" />

          {/* GOTS Organic Leaf Stamp */}
          <circle cx="80" cy="84" r="11" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.5" />
          <path d="M 80 77 C 85 77 86 86 80 90 C 74 86 75 77 80 77 Z" fill="#10B981" />
          <text x="80" y="134" fill="#6B21A8" fontSize="6.5" fontWeight="bold" textAnchor="middle">14 ORGANIC PADS</text>
        </svg>
      </div>
    );
  }

  // 2. PANTY LINERS
  if (
    normalizedId === 'prod_liners_cotton' ||
    normalizedId === 'prod_liners_cotton_09' ||
    lowerName.includes('liner') ||
    lowerCat.includes('liner')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-sky-50/90 via-purple-50/80 to-pink-50/90 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Liner Box */}
          <rect x="30" y="25" width="100" height="110" rx="10" fill="#F0F9FF" stroke="#38BDF8" strokeWidth="2" />
          <rect x="30" y="25" width="100" height="26" rx="10" fill="#BAE6FD" />
          <text x="80" y="42" fill="#0369A1" fontSize="8" fontWeight="900" textAnchor="middle">DAILY FRESH</text>
          {/* Feather Light Panty Liner Graphic */}
          <path
            d="M 64 58 C 58 72 60 85 58 98 C 55 108 68 116 80 116 C 92 116 105 108 102 98 C 100 85 102 72 96 58 C 90 52 70 52 64 58 Z"
            fill="#FFFFFF"
            stroke="#0284C7"
            strokeWidth="2"
          />
          {/* Breathable Perforation Dots */}
          <circle cx="80" cy="72" r="1.5" fill="#38BDF8" />
          <circle cx="75" cy="80" r="1.5" fill="#38BDF8" />
          <circle cx="85" cy="80" r="1.5" fill="#38BDF8" />
          <circle cx="80" cy="88" r="1.5" fill="#38BDF8" />
          <circle cx="75" cy="96" r="1.5" fill="#38BDF8" />
          <circle cx="85" cy="96" r="1.5" fill="#38BDF8" />
          <circle cx="80" cy="104" r="1.5" fill="#38BDF8" />
          <text x="80" y="128" fill="#0284C7" fontSize="6.5" fontWeight="black" textAnchor="middle">30 ULTRA-THIN LINERS</text>
        </svg>
      </div>
    );
  }

  // 3. MENSTRUAL CUPS
  if (
    normalizedId === 'prod_cup_silicone' ||
    normalizedId === 'prod_02' ||
    lowerName.includes('cup') ||
    lowerCat.includes('cup')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          <defs>
            <linearGradient id="cupSilicone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="45%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
          </defs>
          {/* Outer Sterilizer Case Silhouette in background */}
          <rect x="36" y="22" width="88" height="116" rx="20" fill="#FAF5FF" stroke="#E9D5FF" strokeWidth="2" strokeDasharray="4,3" />

          {/* Menstrual Cup Rounded Rim */}
          <ellipse cx="80" cy="40" rx="36" ry="11" fill="#E879F9" stroke="#9333EA" strokeWidth="2.5" />
          <ellipse cx="80" cy="40" rx="31" ry="8" fill="#FDF4FF" />

          {/* Bell-shaped Medical Silicone Body */}
          <path
            d="M 44 40 C 44 80 58 110 74 122 L 86 122 C 102 110 116 80 116 40 Z"
            fill="url(#cupSilicone)"
            opacity="0.95"
            stroke="#7E22CE"
            strokeWidth="1.5"
          />

          {/* Measurement Ridges */}
          <line x1="60" y1="68" x2="72" y2="68" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <line x1="64" y1="88" x2="76" y2="88" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <text x="96" y="70" fill="#FFFFFF" fontSize="5" fontWeight="bold">15ml</text>
          <text x="96" y="90" fill="#FFFFFF" fontSize="5" fontWeight="bold">25ml</text>

          {/* Easy-Loop Finger Stem */}
          <path
            d="M 74 122 C 74 144 86 144 86 122"
            fill="none"
            stroke="#9333EA"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <text x="80" y="152" fill="#6B21A8" fontSize="6.5" fontWeight="black" textAnchor="middle">MEDICAL GRADE SILICONE</text>
        </svg>
      </div>
    );
  }

  // 4. TAMPONS
  if (
    normalizedId === 'prod_tampons_organic' ||
    lowerName.includes('tampon') ||
    lowerCat.includes('tampon')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-pink-50 via-rose-50 to-amber-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Tampon Box */}
          <rect x="25" y="24" width="110" height="112" rx="10" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="2" />
          <rect x="25" y="24" width="110" height="24" rx="10" fill="#F43F5E" />
          <text x="80" y="40" fill="#FFFFFF" fontSize="8" fontWeight="black" textAnchor="middle">100% ORGANIC TAMPONS</text>

          {/* Cardboard Applicator Tube Outer */}
          <rect x="70" y="58" width="20" height="42" rx="8" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          {/* Smooth Rounded Petal Tip */}
          <path d="M 70 64 C 70 54 90 54 90 64 Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          {/* Plunger Tube */}
          <rect x="74" y="98" width="12" height="28" rx="4" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          {/* Braided Cotton Pull Cord */}
          <path d="M 80 126 C 78 132 82 136 80 142" stroke="#E11D48" strokeWidth="2" fill="none" strokeDasharray="3,2" />

          {/* Absorption Badge */}
          <circle cx="45" cy="80" r="12" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.5" />
          <text x="45" y="83" fill="#BE123C" fontSize="5.5" fontWeight="black" textAnchor="middle">REGULAR</text>
          <text x="80" y="148" fill="#BE123C" fontSize="6.5" fontWeight="bold" textAnchor="middle">16 BIODEGRADABLE PACK</text>
        </svg>
      </div>
    );
  }

  // 5. PERIOD UNDERWEAR
  if (
    normalizedId === 'prod_underwear_bamboo' ||
    normalizedId === 'prod_06' ||
    lowerName.includes('underwear') ||
    lowerName.includes('panty') ||
    lowerCat.includes('underwear')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-slate-100 via-purple-50 to-pink-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Elastic Waistband */}
          <path d="M 38 48 L 122 48 L 118 60 L 42 60 Z" fill="#9333EA" stroke="#7E22CE" strokeWidth="1.5" />
          <text x="80" y="56" fill="#FFFFFF" fontSize="5.5" fontWeight="black" textAnchor="middle">LEAKPROOF BARRIER</text>

          {/* Underwear Body Brief */}
          <path
            d="M 42 60 L 118 60 C 118 84 104 118 88 126 L 72 126 C 56 118 42 84 42 60 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="2.5"
          />

          {/* Quad-Layer Bamboo Absorbent Gusset */}
          <path
            d="M 66 88 C 66 118 94 118 94 88 Z"
            fill="#334155"
            stroke="#C084FC"
            strokeWidth="1.5"
            strokeDasharray="3,2"
          />
          <text x="80" y="104" fill="#38BDF8" fontSize="6.5" fontWeight="black" textAnchor="middle">4 TAMPON</text>
          <text x="80" y="112" fill="#38BDF8" fontSize="5" fontWeight="bold" textAnchor="middle">CAPACITY</text>
          <text x="80" y="142" fill="#475569" fontSize="6.5" fontWeight="black" textAnchor="middle">BAMBOO SPUN • 3 YEARS</text>
        </svg>
      </div>
    );
  }

  // 6. REUSABLE CLOTH PADS
  if (
    normalizedId === 'prod_cloth_pads_artisan' ||
    normalizedId === 'prod_goonj_cloth_set' ||
    lowerName.includes('cloth pad') ||
    lowerName.includes('goonj')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-amber-50 via-rose-50 to-orange-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Left Wing with Snap Button */}
          <path d="M 38 72 C 22 72 22 92 38 92 Z" fill="#F43F5E" stroke="#BE123C" strokeWidth="1.5" />
          <circle cx="32" cy="82" r="3.5" fill="#FFFFFF" stroke="#BE123C" strokeWidth="1" />

          {/* Right Wing with Snap Button */}
          <path d="M 122 72 C 138 72 138 92 122 92 Z" fill="#F43F5E" stroke="#BE123C" strokeWidth="1.5" />
          <circle cx="128" cy="82" r="3.5" fill="#FFFFFF" stroke="#BE123C" strokeWidth="1" />

          {/* Printed Fabric Cotton Pad Body */}
          <path
            d="M 52 32 C 42 54 48 74 44 98 C 40 122 62 134 80 134 C 98 134 120 122 116 98 C 112 74 118 54 108 32 C 98 22 62 22 52 32 Z"
            fill="#FFF1F2"
            stroke="#FB7185"
            strokeWidth="2.5"
          />

          {/* Hand-Stitched Quilting Lines */}
          <path d="M 64 48 C 60 72 60 98 64 120" stroke="#F43F5E" strokeWidth="1.5" strokeDasharray="3,3" fill="none" />
          <path d="M 96 48 C 100 72 100 98 96 120" stroke="#F43F5E" strokeWidth="1.5" strokeDasharray="3,3" fill="none" />
          <path d="M 80 44 L 80 124" stroke="#FB7185" strokeWidth="1.5" strokeDasharray="3,3" fill="none" />

          <text x="80" y="82" fill="#BE123C" fontSize="7" fontWeight="black" textAnchor="middle">GOONJ NJPC</text>
          <text x="80" y="90" fill="#9F1239" fontSize="5.5" fontWeight="bold" textAnchor="middle">Artisan Cotton</text>
          <text x="80" y="146" fill="#BE123C" fontSize="6.5" fontWeight="bold" textAnchor="middle">SET OF 4 REUSABLE PADS</text>
        </svg>
      </div>
    );
  }

  // 7. INTIMATE WASH
  if (
    normalizedId === 'prod_intimate_wash' ||
    lowerName.includes('wash') ||
    lowerName.includes('cleanser') ||
    lowerCat.includes('intimate')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-teal-50 via-emerald-50 to-purple-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Pump Dispenser Head */}
          <path d="M 72 18 L 88 18 L 88 28 L 72 28 Z" fill="#0D9488" />
          <path d="M 72 20 L 52 24 L 52 28 L 72 26 Z" fill="#0F766E" />
          {/* Pump Spout Nozzle */}
          <rect x="76" y="28" width="8" height="12" fill="#CCFBF1" stroke="#0D9488" strokeWidth="1" />

          {/* Ergonomic Dispenser Bottle Body */}
          <rect x="56" y="40" width="48" height="88" rx="14" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />

          {/* Lactic Acid pH 3.8 Label */}
          <rect x="58" y="56" width="44" height="60" rx="6" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="1" />
          <circle cx="80" cy="74" r="10" fill="#CCFBF1" />
          <text x="80" y="77" fill="#0F766E" fontSize="6.5" fontWeight="black" textAnchor="middle">pH 3.8</text>

          <text x="80" y="92" fill="#0D9488" fontSize="6" fontWeight="black" textAnchor="middle">INTIMATE</text>
          <text x="80" y="100" fill="#0F766E" fontSize="5" fontWeight="bold" textAnchor="middle">CLEANSER</text>
          <text x="80" y="108" fill="#6B7280" fontSize="4.5" textAnchor="middle">150ml • Tea Tree</text>
          <text x="80" y="142" fill="#0F766E" fontSize="6.5" fontWeight="bold" textAnchor="middle">GENTLE VULVAR CARE</text>
        </svg>
      </div>
    );
  }

  // 8. HYGIENE WIPES
  if (
    normalizedId === 'prod_hygiene_wipes' ||
    lowerName.includes('wipes') ||
    lowerCat.includes('wipes')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-emerald-50 via-teal-50 to-sky-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Moisture Sealed Pouch */}
          <rect x="32" y="44" width="96" height="76" rx="16" fill="#F0FDF4" stroke="#059669" strokeWidth="2.5" />

          {/* Plastic Moisture-Lock Snap Flip Lid */}
          <rect x="54" y="58" width="52" height="34" rx="8" fill="#10B981" stroke="#047857" strokeWidth="2" />
          <rect x="62" y="66" width="36" height="18" rx="4" fill="#A7F3D0" />

          {/* Soft Protruding Bamboo Wipe Sheet */}
          <path d="M 68 64 C 64 50 78 40 82 48 C 86 40 100 50 96 64 Z" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />

          <text x="80" y="104" fill="#065F46" fontSize="6.5" fontWeight="black" textAnchor="middle">BAMBOO WIPES</text>
          <text x="80" y="112" fill="#047857" fontSize="5" fontWeight="bold" textAnchor="middle">Aloe Vera & Chamomile</text>
          <text x="80" y="136" fill="#047857" fontSize="6.5" fontWeight="bold" textAnchor="middle">PACK OF 25 WIPES</text>
        </svg>
      </div>
    );
  }

  // 9. HOT WATER BAG
  if (
    normalizedId === 'prod_hot_water_bag' ||
    lowerName.includes('hot water') ||
    (lowerName.includes('bag') && !lowerName.includes('shopping'))
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-rose-50 via-pink-50 to-red-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Threaded Stopper Handle */}
          <rect x="74" y="14" width="12" height="12" rx="3" fill="#E11D48" stroke="#BE123C" strokeWidth="1.5" />
          {/* Funnel Neck with Hanging Hole */}
          <path d="M 66 26 L 94 26 L 90 42 L 70 42 Z" fill="#FB7185" stroke="#E11D48" strokeWidth="2" />
          <circle cx="80" cy="34" r="3" fill="#FFFFFF" />

          {/* Ribbed Rubber Hot Water Bag Body */}
          <path
            d="M 52 46 C 42 56 42 120 54 132 C 64 140 96 140 106 132 C 118 120 118 56 108 46 C 98 42 62 42 52 46 Z"
            fill="#E11D48"
            stroke="#9F1239"
            strokeWidth="2.5"
          />

          {/* Anti-Scald Thermal Ribs */}
          <line x1="56" y1="60" x2="104" y2="60" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="72" x2="106" y2="72" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="84" x2="106" y2="84" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="96" x2="106" y2="96" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="108" x2="106" y2="108" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="58" y1="120" x2="102" y2="120" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />

          {/* Plush Velvet Fleece Sleeve Accent */}
          <text x="80" y="93" fill="#FFFFFF" fontSize="7" fontWeight="black" textAnchor="middle">2 LITRES</text>
          <text x="80" y="150" fill="#9F1239" fontSize="6.5" fontWeight="bold" textAnchor="middle">STEADY 6-HR WARMTH</text>
        </svg>
      </div>
    );
  }

  // 10. HEATING PATCHES
  if (
    normalizedId === 'prod_heat_patches' ||
    lowerName.includes('heating') ||
    lowerName.includes('patch')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Heating Patch Contoured Adhesive Shape */}
          <rect x="36" y="42" width="88" height="76" rx="20" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />

          {/* Heat Wave Radiations */}
          <path d="M 60 34 Q 65 24 70 34" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 75 30 Q 80 20 85 30" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 90 34 Q 95 24 100 34" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" fill="none" />

          {/* Center Thermal Matrix */}
          <rect x="48" y="54" width="64" height="52" rx="12" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="80" cy="74" r="10" fill="#F59E0B" />
          <text x="80" y="78" fill="#FFFFFF" fontSize="6.5" fontWeight="black" textAnchor="middle">55°C</text>

          <text x="80" y="94" fill="#B45309" fontSize="6" fontWeight="black" textAnchor="middle">8 HOURS HEAT</text>
          <text x="80" y="100" fill="#92400E" fontSize="4.5" textAnchor="middle">Eucalyptus & Menthol</text>
          <text x="80" y="134" fill="#B45309" fontSize="6.5" fontWeight="bold" textAnchor="middle">PACK OF 5 PATCHES</text>
        </svg>
      </div>
    );
  }

  // 11. SUVIDHA MULTIPACK
  if (
    normalizedId === 'prod_suvidha_multipack' ||
    normalizedId === 'prod_suvidha_kit' ||
    lowerName.includes('suvidha')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-emerald-50 via-green-50 to-teal-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          <rect x="36" y="24" width="88" height="108" rx="10" fill="#047857" stroke="#065F46" strokeWidth="2.5" />
          <rect x="42" y="38" width="76" height="50" rx="6" fill="#FFFFFF" />
          <text x="80" y="52" fill="#065F46" fontSize="6.5" fontWeight="black" textAnchor="middle">JAN AUSHADHI</text>
          <text x="80" y="64" fill="#047857" fontSize="9" fontWeight="black" textAnchor="middle">SUVIDHA</text>
          <text x="80" y="76" fill="#10B981" fontSize="6" fontWeight="black" textAnchor="middle">100% OXO-BIO</text>

          {/* Official ₹1 Stamp */}
          <circle cx="80" cy="108" r="14" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          <text x="80" y="113" fill="#78350F" fontSize="9" fontWeight="black" textAnchor="middle">₹1/PAD</text>
          <text x="80" y="146" fill="#065F46" fontSize="6.5" fontWeight="bold" textAnchor="middle">GOVT SUBSIDIZED MULTIPACK</text>
        </svg>
      </div>
    );
  }

  // 12. ADOLESCENT HYGIENE KIT
  if (
    normalizedId === 'prod_adolescent_hygiene_kit' ||
    lowerName.includes('hygiene kit') ||
    lowerName.includes('sanctuary kit') ||
    lowerCat.includes('kits')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-purple-50 via-pink-50 to-amber-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Kit Box Body */}
          <rect x="30" y="36" width="100" height="92" rx="14" fill="#FAF5FF" stroke="#A855F7" strokeWidth="2.5" />
          {/* Ribbon Wrap */}
          <rect x="74" y="36" width="12" height="92" fill="#EC4899" />
          <rect x="30" y="74" width="100" height="12" fill="#EC4899" />

          {/* Ribbon Bow */}
          <circle cx="80" cy="74" r="8" fill="#F43F5E" />
          <path d="M 72 68 C 62 60 62 76 72 74 Z" fill="#FB7185" />
          <path d="M 88 68 C 98 60 98 76 88 74 Z" fill="#FB7185" />

          {/* Box Label */}
          <rect x="42" y="94" width="76" height="26" rx="6" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1" />
          <text x="80" y="105" fill="#6B21A8" fontSize="6" fontWeight="black" textAnchor="middle">FIRST-PERIOD SANCTUARY</text>
          <text x="80" y="114" fill="#9333EA" fontSize="5" textAnchor="middle">Pads + Roll-On + Heat Bag</text>
          <text x="80" y="142" fill="#6B21A8" fontSize="6.5" fontWeight="bold" textAnchor="middle">COMPLETE SCHOOL HYGIENE KIT</text>
        </svg>
      </div>
    );
  }

  // 13. CRAMP ROLL-ON
  if (
    normalizedId === 'prod_cramp_rollon' ||
    normalizedId === 'prod_03' ||
    lowerName.includes('roll-on')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-amber-50 via-rose-50 to-purple-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          <defs>
            <linearGradient id="amberGlass" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
          </defs>
          <rect x="68" y="22" width="24" height="26" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <rect x="70" y="24" width="4" height="22" fill="#FEF3C7" opacity="0.8" />
          <rect x="62" y="48" width="36" height="85" rx="8" fill="url(#amberGlass)" />
          <rect x="65" y="52" width="4" height="76" rx="2" fill="#FFFFFF" opacity="0.4" />
          <rect x="64" y="68" width="32" height="42" rx="3" fill="#FFFBEB" />
          <text x="80" y="82" fill="#78350F" fontSize="6" fontWeight="bold" textAnchor="middle">NAARI</text>
          <text x="80" y="90" fill="#9333EA" fontSize="5" fontWeight="bold" textAnchor="middle">CRAMP</text>
          <path d="M 73 97 Q 80 93 87 97" stroke="#10B981" strokeWidth="1.5" fill="none" />
          <text x="80" y="146" fill="#78350F" fontSize="6.5" fontWeight="bold" textAnchor="middle">MAGNESIUM ROLL-ON</text>
        </svg>
      </div>
    );
  }

  // 14. BOTANICAL WOMB TEA
  if (
    normalizedId === 'prod_womb_tea' ||
    normalizedId === 'prod_04' ||
    lowerName.includes('tea')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-emerald-50 via-teal-50 to-pink-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          <defs>
            <linearGradient id="teaCanister" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#065F46" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <rect x="58" y="28" width="44" height="14" rx="4" fill="#FB7185" stroke="#E11D48" strokeWidth="1" />
          <rect x="54" y="42" width="52" height="82" rx="8" fill="url(#teaCanister)" />
          <rect x="58" y="56" width="44" height="52" rx="4" fill="#F0FDF4" />
          <text x="80" y="72" fill="#065F46" fontSize="6.5" fontWeight="black" textAnchor="middle">WOMB TEA</text>
          <circle cx="80" cy="86" r="9" fill="#FEE2E2" />
          <path d="M 76 86 C 80 80 84 80 84 86 C 84 91 76 91 76 86 Z" fill="#E11D48" />
          <text x="80" y="138" fill="#065F46" fontSize="6.5" fontWeight="bold" textAnchor="middle">SPEARMINT & RASPBERRY</text>
        </svg>
      </div>
    );
  }

  // 15. INOSITOL SUPPLEMENT
  if (
    normalizedId === 'prod_inositol_supplement' ||
    normalizedId === 'prod_05' ||
    lowerName.includes('inositol') ||
    lowerCat.includes('supplement')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-purple-50 via-indigo-50 to-pink-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          <defs>
            <linearGradient id="bottleWhite" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect x="66" y="24" width="28" height="16" rx="3" fill="#7C3AED" stroke="#6D28D9" strokeWidth="1.5" />
          <line x1="72" y1="24" x2="72" y2="40" stroke="#A78BFA" strokeWidth="1" />
          <line x1="80" y1="24" x2="80" y2="40" stroke="#A78BFA" strokeWidth="1" />
          <line x1="88" y1="24" x2="88" y2="40" stroke="#A78BFA" strokeWidth="1" />
          <rect x="56" y="40" width="48" height="85" rx="8" fill="url(#bottleWhite)" stroke="#CBD5E1" strokeWidth="1" />
          <rect x="58" y="52" width="44" height="60" rx="3" fill="#FAF5FF" stroke="#DDD6FE" strokeWidth="1" />
          <text x="80" y="66" fill="#6B21A8" fontSize="6" fontWeight="black" textAnchor="middle">INOSITOL</text>
          <text x="80" y="74" fill="#EC4899" fontSize="5" fontWeight="bold" textAnchor="middle">40:1 RATIO</text>
          <circle cx="80" cy="88" r="8" fill="#7C3AED" />
          <text x="80" y="91" fill="#FFFFFF" fontSize="7" fontWeight="bold" textAnchor="middle">PCOS</text>
          <text x="80" y="140" fill="#6B21A8" fontSize="6.5" fontWeight="bold" textAnchor="middle">60 CLINICAL CAPSULES</text>
        </svg>
      </div>
    );
  }

  // 16. DIAGNOSTIC LAB TESTING KIT
  if (
    normalizedId.includes('diagnostic') ||
    normalizedId.includes('thyroid') ||
    normalizedId.includes('lalpath') ||
    normalizedId === 'rew_03' ||
    lowerName.includes('diagnostic') ||
    lowerName.includes('thyroid') ||
    lowerName.includes('lab test') ||
    lowerName.includes('profile') ||
    lowerCat.includes('diagnostic')
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-tr from-sky-50 via-indigo-50 to-purple-50 flex items-center justify-center p-5">
        <svg viewBox="0 0 160 160" className="w-full h-full max-h-38 drop-shadow-md">
          {/* Diagnostic Home Kit Box */}
          <rect x="26" y="32" width="108" height="96" rx="12" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
          <rect x="26" y="32" width="108" height="24" rx="12" fill="#0284C7" />
          <text x="80" y="48" fill="#FFFFFF" fontSize="7" fontWeight="black" textAnchor="middle">DIAGNOSTIC HOME TEST</text>
          {/* Vacutainer Blood Collection Tubes */}
          <rect x="48" y="66" width="12" height="40" rx="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
          <rect x="46" y="60" width="16" height="8" rx="2" fill="#EF4444" />
          <rect x="74" y="66" width="12" height="40" rx="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
          <rect x="72" y="60" width="16" height="8" rx="2" fill="#8B5CF6" />
          <rect x="100" y="66" width="12" height="40" rx="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
          <rect x="98" y="60" width="16" height="8" rx="2" fill="#EAB308" />
          <text x="80" y="118" fill="#0369A1" fontSize="6.5" fontWeight="black" textAnchor="middle">HORMONES • FERRITIN • TSH</text>
        </svg>
      </div>
    );
  }

  // Default: Elegant Naari Botanical Silhouette
  return (
    <div className="w-full h-full bg-gradient-to-tr from-purple-100/60 to-pink-100/60 flex items-center justify-center p-5">
      <svg viewBox="0 0 160 160" className="w-full h-full max-h-36 drop-shadow-sm">
        <circle cx="80" cy="80" r="48" fill="#F3E8FF" stroke="#C084FC" strokeWidth="2" />
        <path d="M 80 50 C 95 50 105 65 105 80 C 105 95 95 110 80 110 C 65 110 55 95 55 80 C 55 65 65 50 80 50 Z" fill="#E879F9" opacity="0.6" />
        <text x="80" y="85" fill="#6B21A8" fontSize="8" fontWeight="bold" textAnchor="middle">NAARI</text>
        <text x="80" y="95" fill="#7C3AED" fontSize="5.5" textAnchor="middle">ESSENTIAL</text>
      </svg>
    </div>
  );
}
