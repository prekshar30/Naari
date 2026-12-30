import React, { useState } from 'react';
import { sampleRewards } from '../../data/mockData';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { FloatingGem3D } from '../../assets/illustrations';
import { ProductImage } from '../../components/ProductImage';
import {
  Gift,
  Sparkles,
  Award,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingUp,
  Tag,
  Building,
  HeartHandshake,
  Check,
  BookOpen,
  MapPin,
  ExternalLink,
  HelpCircle,
  Copy
} from 'lucide-react';

interface ExtendedRewardItem {
  id: string;
  title: string;
  brand: string;
  gemsRequired: number;
  category: 'Menstrual Care' | 'Supplements' | 'Diagnostic Testing' | 'Rural Subsidized' | 'NGO & Hygiene Kits';
  discountText: string;
  partnerType: 'Jan Aushadhi' | 'NGO Partner' | 'Pharmacy' | 'Organic Brand';
  description: string;
  ruralFriendly: boolean;
  image: string;
}

const EXTENDED_REWARDS: ExtendedRewardItem[] = [
  {
    id: 'rew_suvidha_jan_aushadhi',
    title: 'Jan Aushadhi Suvidha Oxo-Biodegradable Pad Pack (10 Pads)',
    brand: 'Pradhan Mantri Jan Aushadhi Pariyojana (PMBJP)',
    gemsRequired: 80,
    category: 'Rural Subsidized',
    discountText: '100% Free at 9,000+ Jan Aushadhi Kendras',
    partnerType: 'Jan Aushadhi',
    description: 'Subsidized oxo-biodegradable sanitary napkins designed for affordable menstrual hygiene across rural and urban centers nationwide.',
    ruralFriendly: true,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'rew_goonj_cloth_kit',
    title: 'Goonj "MyPad" Reusable Cloth Pad & Hygiene Kit',
    brand: 'Goonj Not Just a Piece of Cloth (NJPC)',
    gemsRequired: 150,
    category: 'NGO & Hygiene Kits',
    discountText: 'Free Sustainable Kit Dispatched',
    partnerType: 'NGO Partner',
    description: 'Triple-layer washable cotton pads crafted by rural women self-help groups (SHGs). Reusable for 24 months, zero waste.',
    ruralFriendly: true,
    image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'rew_carmesi_cup',
    title: 'Sirona Medical-Grade Silicone Menstrual Cup + Sterilizer Cup',
    brand: 'Sirona Hygiene Sanctuary',
    gemsRequired: 450,
    category: 'Menstrual Care',
    discountText: '₹350 OFF voucher code',
    partnerType: 'Organic Brand',
    description: '100% medical-grade, toxin-free silicone cup providing 8-hour leakproof protection and 10-year reusability.',
    ruralFriendly: true,
    image: 'https://images.unsplash.com/photo-1512290900672-1f55b9e0237e?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'rew_apollo_iron',
    title: 'Liposomal Gentle Iron Bisglycinate + Vitamin C Supplement',
    brand: 'Apollo Pharmacy & Wellness',
    gemsRequired: 300,
    category: 'Supplements',
    discountText: 'Flat 30% OFF at Apollo Pharmacy',
    partnerType: 'Pharmacy',
    description: 'Non-constipating chelated iron with Indian gooseberry (amla) bioflavonoids for rapid ferritin replenishment.',
    ruralFriendly: true,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'rew_lalpath_thyroid',
    title: 'Comprehensive Thyroid & Iron Profile at Home',
    brand: 'Dr. Lal PathLabs',
    gemsRequired: 600,
    category: 'Diagnostic Testing',
    discountText: '₹600 OFF Home Collection Test',
    partnerType: 'Pharmacy',
    description: 'Includes TSH, Free T3, Free T4, Serum Ferritin, Hemoglobin, and TIBC. Home phlebotomist collection.',
    ruralFriendly: false,
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'rew_nua_pads',
    title: 'Nua Ultra-Thin Chemical-Free Rash-Free Pads (Multipack)',
    brand: 'Nua Care India',
    gemsRequired: 220,
    category: 'Menstrual Care',
    discountText: '₹200 OFF on 24-pad box',
    partnerType: 'Organic Brand',
    description: 'Individually wrapped without chlorine or artificial fragrance. Tailored absorbency for heavy flow days.',
    ruralFriendly: true,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
  },
];

export const RewardsPage: React.FC = () => {
  const { user, redeemReward, setActiveWomensPage, addToast } = useNaari();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [redeemedVouchers, setRedeemedVouchers] = useState<{ id: string; title: string; code: string; partner: string }[]>([
    {
      id: 'vouch_prev_01',
      title: 'Jan Aushadhi Suvidha Oxo-Biodegradable Pad Pack',
      code: 'NAARI-JAN-7842',
      partner: 'Jan Aushadhi Kendra (Koramangala, Bengaluru)',
    },
  ]);

  // Interactive Health Education Quiz State
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);

  const categories = ['All', 'Rural Subsidized', 'NGO & Hygiene Kits', 'Menstrual Care', 'Supplements', 'Diagnostic Testing'];

  const filteredRewards =
    selectedCategory === 'All'
      ? EXTENDED_REWARDS
      : EXTENDED_REWARDS.filter(r => r.category === selectedCategory);

  const handleRedeem = (item: ExtendedRewardItem) => {
    const success = redeemReward(item.gemsRequired, item.title);
    if (success) {
      const code = `NAARI-${item.brand.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setRedeemedVouchers(prev => [
        { id: item.id, title: item.title, code, partner: item.brand },
        ...prev,
      ]);
      addToast('success', 'Voucher Generated', `Redeemed ${item.title}. Voucher code: ${code}`);
    }
  };

  const handleCompleteQuiz = (optionIdx: number) => {
    setQuizSelectedOption(optionIdx);
    setQuizAnswered(true);
    if (optionIdx === 1) {
      addToast('success', 'Gems Awarded (+50 Gems)', 'Correct! Serum ferritin is the primary storage form of iron.');
    }
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16 bg-transparent">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-purple-200/50 shadow-soft-xl bg-gradient-to-r from-amber-50/80 via-white/80 to-purple-50/90 backdrop-blur-xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-amber-300/20 to-purple-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100/70 border border-amber-300 text-amber-900 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-spin-very-slow" />
              <span>CycleCare Loyalty Sanctuary</span>
            </div>
            <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
              CycleCare Rewards & Essential Access
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Every daily mission logged, period cycle tracked, and vagus breathwork completed earns Naari Gems. Redeem for subsidized Suvidha pads at 9,000+ Jan Aushadhi Kendras, NGO hygiene kits, and testing vouchers.
            </p>
          </div>

          {/* Gems Balance Badge with Card3DTilt */}
          <div className="shrink-0">
            <Card3DTilt>
              <div className="p-6 rounded-3xl bg-white/95 border border-purple-200 shadow-soft-xl flex flex-col items-center justify-center text-center min-w-[230px]">
                <span className="text-[10px] font-black text-purple-700 uppercase tracking-widest">
                  YOUR REWARD GEMS
                </span>
                <div className="flex items-center gap-2.5 my-1.5">
                  <FloatingGem3D size={52} />
                  <span className="font-serif font-black text-4xl text-slate-900 font-mono">
                    {user.gemsBalance}
                  </span>
                </div>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-0.5 rounded-full border border-emerald-200">
                  +50 Gems Available Today
                </span>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </div>

      {/* HEALTH EDUCATION QUIZ */}
      <Card3DTilt>
        <div className="p-6 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-sm">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-black text-base text-slate-900">
                  Daily Women’s Health Education Quiz (+50 Gems)
                </h3>
                <p className="text-xs text-slate-500">
                  Voluntary micro-learning to debunk menstrual myths and earn organic products.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200 uppercase tracking-wider">
              Educational Micro-Challenge
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-purple-50/30 border border-purple-100 space-y-3">
            <p className="text-xs font-bold text-slate-800">
              <strong>Question:</strong> Why is Serum Ferritin more informative for chronic menstrual fatigue than basic Hemoglobin alone?
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                'A) It measures calcium in bones',
                'B) It reflects cellular iron storage before anemia shows in blood (Correct)',
                'C) It indicates progesterone production',
              ].map((option, idx) => {
                const isSelected = quizSelectedOption === idx;
                return (
                  <button
                    key={idx}
                    disabled={quizAnswered}
                    onClick={() => handleCompleteQuiz(idx)}
                    className={`p-3.5 rounded-xl border text-left transition-all text-xs font-medium ${
                      quizAnswered
                        ? idx === 1
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-sm'
                          : isSelected
                          ? 'bg-rose-50 border-rose-300 text-rose-800'
                          : 'border-slate-200 text-slate-400'
                        : 'border-slate-200 hover:border-purple-400 hover:bg-white text-slate-700'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {quizAnswered && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Accurate! Serum Ferritin acts as your cellular iron bank. Replenishing it above 40 ng/mL shields against luteal fatigue. +50 Naari Gems credited.
                </span>
              </div>
            )}
          </div>
        </div>
      </Card3DTilt>

      {/* ACTIVE REDEEMED VOUCHERS */}
      {redeemedVouchers.length > 0 && (
        <Card3DTilt>
          <div className="p-6 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft-lg space-y-4">
            <h3 className="font-serif font-black text-lg text-slate-900">
              Active Vouchers Ready for Redemption ({redeemedVouchers.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {redeemedVouchers.map(vouch => (
                <div
                  key={vouch.code}
                  className="p-4 rounded-2xl bg-gradient-to-r from-purple-50/80 via-pink-50/50 to-amber-50/50 border border-purple-200 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold text-purple-700 uppercase tracking-wider block">
                      {vouch.partner}
                    </span>
                    <h4 className="text-xs font-black text-slate-900 truncate mt-0.5">{vouch.title}</h4>
                    <span className="font-mono font-black text-sm text-purple-900 bg-white px-2.5 py-1 rounded-lg border border-purple-200 inline-block mt-2 shadow-sm">
                      {vouch.code}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(vouch.code);
                      addToast('success', 'Copied to Clipboard', vouch.code);
                    }}
                    className="p-2.5 rounded-xl bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 transition shadow-sm"
                    title="Copy Voucher Code"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Card3DTilt>
      )}

      {/* REWARDS CATALOG & CATEGORY FILTER */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-black text-xl text-slate-900">
            Available Rewards Catalog
          </h3>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-soft'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRewards.map(item => {
            const canAfford = user.gemsBalance >= item.gemsRequired;
            return (
              <Card3DTilt key={item.id}>
                <div className="rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg hover:shadow-soft-xl hover:border-purple-300 transition-all p-5 flex flex-col justify-between space-y-4 h-full">
                  <div className="space-y-3">
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100">
                      <ProductImage
                        productId={item.id}
                        category={item.category}
                        name={item.title}
                        src={item.image}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-purple-900 font-extrabold text-[10px] shadow-sm">
                        {item.category}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        {item.brand}
                      </span>
                      <h4 className="font-serif font-black text-sm text-slate-900 line-clamp-1 mt-0.5">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-purple-50 text-purple-900 text-[11px] font-bold border border-purple-100">
                      {item.discountText}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-purple-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span className="font-serif font-black text-lg text-slate-900 font-mono">
                        {item.gemsRequired}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Gems</span>
                    </div>

                    <button
                      onClick={() => handleRedeem(item)}
                      disabled={!canAfford}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-soft ${
                        canAfford
                          ? 'bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                      }`}
                    >
                      {canAfford ? 'Redeem Voucher' : `Need ${item.gemsRequired - user.gemsBalance} more`}
                    </button>
                  </div>
                </div>
              </Card3DTilt>
            );
          })}
        </div>
      </div>
    </div>
  );
};
