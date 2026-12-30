import React, { useState } from 'react';
import { sampleProducts } from '../../data/mockData';
import { useNaari } from '../../context/NaariContext';
import { MarketplaceProduct } from '../../types';
import { Card3DTilt } from '../../components/Card3DTilt';
import { PetalCluster3D } from '../../assets/illustrations';
import { ProductImage } from '../../components/ProductImage';
import {
  ShoppingBag,
  Star,
  ShieldCheck,
  Sparkles,
  Plus,
  Check,
  Search,
  Filter,
  Leaf,
  Calculator,
  HelpCircle,
  Truck,
  Building,
  HeartHandshake,
  AlertCircle,
  Eye,
  X
} from 'lucide-react';

const EXTENDED_MARKETPLACE_PRODUCTS: MarketplaceProduct[] = sampleProducts;

export const MarketplacePage: React.FC = () => {
  const { addToCart, cart, addToast, marketplaceCategory, setMarketplaceCategory } = useNaari();
  const selectedCategory = marketplaceCategory;
  const setSelectedCategory = setMarketplaceCategory;
  const [searchQuery, setSearchQuery] = useState('');
  const [showAffordabilityCalc, setShowAffordabilityCalc] = useState(false);
  const [calcYears, setCalcYears] = useState<number>(3);
  const [quickViewProduct, setQuickViewProduct] = useState<MarketplaceProduct | null>(null);

  const categories = [
    'All',
    'Sanitary Pads & Liners',
    'Menstrual Cups',
    'Tampons',
    'Reusable & Period Underwear',
    'Intimate Hygiene & Wipes',
    'Cramp & Pain Relief',
    'Herbal Teas & Tonics',
    'Hormone Balance Supplements',
    'Hygiene Kits & Subsidized',
  ];

  const filteredProducts = EXTENDED_MARKETPLACE_PRODUCTS.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const disposablePadsCost = calcYears * 12 * 140; // ~₹140/month
  const reusableCupCost = 450; // One-time cup
  const savings = disposablePadsCost - reusableCupCost;
  const padsSaved = calcYears * 12 * 18; // ~18 pads/month

  return (
    <div className="relative min-h-screen space-y-8 pb-16 bg-transparent">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-purple-200/50 shadow-soft-xl bg-gradient-to-r from-purple-50/90 via-pink-50/80 to-amber-50/70 backdrop-blur-xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100/70 border border-pink-300 text-pink-900 text-[11px] font-bold uppercase tracking-wider">
              <ShoppingBag className="w-3.5 h-3.5 text-pink-600" />
              <span>Conscious Menstrual & Hormonal Care</span>
            </div>
            <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
              Menstrual Essentials & Affordable Sanctuary
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              100% GOTS certified organic cotton, medical-grade silicone cups, and government-subsidized ₹1 Suvidha pads. Free from chlorine, dioxins, and synthetic perfumes.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden lg:block">
              <PetalCluster3D size={85} />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowAffordabilityCalc(!showAffordabilityCalc)}
                className="px-5 py-3 rounded-2xl bg-white/90 border border-emerald-300 text-emerald-800 text-xs font-bold shadow-soft hover:bg-emerald-50 transition-all flex items-center gap-2"
              >
                <Calculator className="w-4 h-4 text-emerald-600" />
                <span>Affordability Calculator</span>
              </button>
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-2xl text-xs font-bold text-emerald-900 shadow-soft">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>GOTS Organic Certified</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AFFORDABILITY & COST COMPARISON CALCULATOR */}
      {showAffordabilityCalc && (
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card bg-gradient-to-r from-emerald-50 via-white to-teal-50 border border-emerald-200 shadow-soft-lg space-y-5 animate-in slide-in-from-top-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Calculator className="w-6 h-6 text-emerald-700" />
                <div>
                  <h3 className="font-serif font-black text-lg text-slate-900">
                    Menstrual Affordability & Ecological ROI Calculator
                  </h3>
                  <p className="text-xs text-slate-500">Compare cumulative costs and landfill diversion metrics</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs bg-white p-1 rounded-2xl border border-emerald-200">
                <span className="text-slate-500 font-bold px-2">Horizon:</span>
                {[1, 3, 5].map(yrs => (
                  <button
                    key={yrs}
                    onClick={() => setCalcYears(yrs)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      calcYears === yrs
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : 'text-emerald-800 hover:bg-emerald-50'
                    }`}
                  >
                    {yrs} Year{yrs > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 text-slate-700 space-y-1 shadow-sm">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">
                  Standard Disposable Pads
                </span>
                <p className="font-serif font-black text-2xl text-rose-700 font-mono">₹{disposablePadsCost}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Generates {padsSaved} non-biodegradable plastic pads ending up in landfills.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-emerald-200 text-slate-700 space-y-1 shadow-sm">
                <span className="text-[10px] text-emerald-700 font-black uppercase tracking-wider block">
                  Medical Silicone Menstrual Cup
                </span>
                <p className="font-serif font-black text-2xl text-emerald-800 font-mono">₹{reusableCupCost}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  One-time purchase lasting 5 to 10 years. 100% zero-waste.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-700 text-white space-y-1 shadow-md">
                <span className="text-[10px] font-black uppercase tracking-wider block text-emerald-100">
                  Your Net Cumulative Savings
                </span>
                <p className="font-serif font-black text-3xl font-mono">₹{savings}</p>
                <p className="text-[11px] text-emerald-100 font-medium leading-relaxed">
                  Save 90% on period costs and divert {padsSaved} single-use disposables!
                </p>
              </div>
            </div>
          </div>
        </Card3DTilt>
      )}

      {/* RURAL ACCESSIBILITY & PARTNER PHARMACY NETWORK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card3DTilt>
          <div className="p-5 rounded-3xl bg-white border border-purple-100 shadow-soft-sm flex items-center gap-4 h-full">
            <Building className="w-10 h-10 text-purple-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block text-sm">Jan Aushadhi Subsidized Stock</span>
              <p className="text-slate-500 text-[11px] mt-0.5">Official ₹1/pad Suvidha supplies guaranteed at verified counters nationwide.</p>
            </div>
          </div>
        </Card3DTilt>

        <Card3DTilt>
          <div className="p-5 rounded-3xl bg-white border border-purple-100 shadow-soft-sm flex items-center gap-4 h-full">
            <Truck className="w-10 h-10 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block text-sm">Last-Mile Pin-Code Delivery</span>
              <p className="text-slate-500 text-[11px] mt-0.5">Partnered with India Post and village ASHA health workers for remote access.</p>
            </div>
          </div>
        </Card3DTilt>

        <Card3DTilt>
          <div className="p-5 rounded-3xl bg-white border border-purple-100 shadow-soft-sm flex items-center gap-4 h-full">
            <HeartHandshake className="w-10 h-10 text-pink-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block text-sm">Buy 1, Give 1 NGO Pledge</span>
              <p className="text-slate-500 text-[11px] mt-0.5">Each premium cup purchases a cloth hygiene kit for a girl in rural school.</p>
            </div>
          </div>
        </Card3DTilt>
      </div>

      {/* Search and Category Filter */}
      <Card3DTilt>
        <div className="p-6 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-purple-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search organic pads, menstrual cups, cramp relief teas, Jan Aushadhi..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-xs text-slate-800 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2.5 rounded-2xl font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-soft'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card3DTilt>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(product => {
          const inCart = (cart || []).some(item => item.product.id === product.id);
          return (
            <Card3DTilt key={product.id}>
              <div className="rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg hover:shadow-soft-xl hover:border-purple-300 transition-all flex flex-col justify-between overflow-hidden h-full">
                <div className="relative h-52 overflow-hidden bg-slate-100">
                  <ProductImage
                    productId={product.id}
                    category={product.category}
                    name={product.name}
                    src={product.image}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-slate-900 font-extrabold text-[10px] shadow-sm">
                      {product.category}
                    </span>
                    {product.ecoScore && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-[10px] shadow-sm flex items-center gap-1">
                        <Leaf className="w-3 h-3" /> Eco {product.ecoScore}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="px-3 py-1 rounded-full bg-white/90 hover:bg-white text-slate-800 font-bold text-[10px] shadow-sm flex items-center gap-1 transition"
                    >
                      <Eye className="w-3 h-3 text-purple-600" />
                      <span>Quick View</span>
                    </button>
                  </div>

                  <div className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-slate-950/85 backdrop-blur-md text-white font-serif font-black text-sm">
                    ₹{product.price}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[10px] font-extrabold text-purple-700 uppercase tracking-widest block">
                      {product.brand}
                    </span>
                    <h4 className="font-serif font-black text-base text-slate-900 mt-0.5 line-clamp-1">
                      {product.name}
                    </h4>
                    <div className="flex items-center gap-2 my-1.5 text-xs">
                      <span className="flex items-center gap-1 text-amber-500 font-black">
                        <Star className="w-3.5 h-3.5 fill-current" /> {product.rating}
                      </span>
                      <span className="text-slate-400 font-medium">({product.reviewsCount} verified reviews)</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {product.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 font-bold border border-purple-100"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      addToCart(product);
                      addToast('success', 'Added to Cart', `${product.name} added to your wellness cart.`);
                    }}
                    className={`w-full py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-soft flex items-center justify-center gap-2 ${
                      inCart
                        ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 shadow-sm'
                        : 'bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white hover:shadow-soft-lg'
                    }`}
                  >
                    {inCart ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>In Cart (Add More)</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Add to Cart • ₹{product.price}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </Card3DTilt>
          );
        })}
      </div>

      {/* Quick View Inspection Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card rounded-3xl bg-white max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-purple-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-purple-700 uppercase tracking-widest bg-purple-50 px-2.5 py-1 rounded-full">
                  {quickViewProduct.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">SKU: {quickViewProduct.id}</span>
              </div>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              {/* Product Visual */}
              <div className="relative h-64 rounded-2xl overflow-hidden border border-purple-100 bg-slate-50 flex items-center justify-center">
                <ProductImage
                  productId={quickViewProduct.id}
                  category={quickViewProduct.category}
                  name={quickViewProduct.name}
                  src={quickViewProduct.image}
                  className="w-full h-full object-cover"
                />
                {quickViewProduct.ecoScore && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-[10px] shadow-sm flex items-center gap-1">
                    <Leaf className="w-3 h-3" /> Eco {quickViewProduct.ecoScore}
                  </span>
                )}
              </div>

              {/* Product Specifications & Details */}
              <div className="space-y-4 text-xs text-slate-700">
                <div>
                  <span className="text-[10px] font-black text-purple-700 uppercase tracking-widest block">
                    {quickViewProduct.brand}
                  </span>
                  <h3 className="font-serif font-black text-lg text-slate-900 mt-0.5">
                    {quickViewProduct.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="flex items-center gap-1 text-amber-500 font-black">
                      <Star className="w-3.5 h-3.5 fill-current" /> {quickViewProduct.rating}
                    </span>
                    <span className="text-slate-400">({quickViewProduct.reviewsCount} clinical reviews)</span>
                  </div>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-serif font-black text-2xl text-slate-900 font-mono">
                    ₹{quickViewProduct.price}
                  </span>
                  {quickViewProduct.originalPrice && (
                    <span className="text-xs text-slate-400 line-through">
                      ₹{quickViewProduct.originalPrice}
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    In Stock • Ready to Dispatch
                  </span>
                </div>

                <p className="text-slate-600 leading-relaxed">
                  {quickViewProduct.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quickViewProduct.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2.5 py-1 rounded-full bg-purple-50 text-purple-900 font-bold border border-purple-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quickViewProduct);
                      addToast('success', 'Added to Cart', `${quickViewProduct.name} added to your cart.`);
                      setQuickViewProduct(null);
                    }}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-black text-xs uppercase tracking-wider shadow-soft hover:shadow-soft-lg transition flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Cart • ₹{quickViewProduct.price}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
