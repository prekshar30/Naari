import React, { useState } from 'react';
import { sampleMeals, seedCyclingProtocols } from '../../data/mockData';
import { useNaari } from '../../context/NaariContext';
import { IndianFoodItem, FoodLogEntry } from '../../types';
import { Card3DTilt } from '../../components/Card3DTilt';
import { IndianSuperfoods3D } from '../../assets/illustrations';
import {
  UtensilsCrossed,
  Sparkles,
  Apple,
  Droplets,
  Heart,
  Flame,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Clock,
  Plus,
  Trash2,
  Search,
  Filter,
  DollarSign,
  Tag,
  Leaf,
  Activity,
  Award,
  Zap,
  Info
} from 'lucide-react';

export const NutritionIntelPage: React.FC = () => {
  const {
    currentCyclePhase,
    user,
    todayLog,
    logToday,
    indianFoodCatalog,
    loggedFoods,
    logIndianFood,
    deleteLoggedFood,
    addToast
  } = useNaari();

  const [activeTab, setActiveTab] = useState<'indian_food_logger' | 'seed_cycling' | 'meal_recipes'>('indian_food_logger');
  const [waterAmount, setWaterAmount] = useState<number>(todayLog.waterIntakeLiters || 2.2);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMealType, setSelectedMealType] = useState<FoodLogEntry['mealType']>('Lunch');

  const isFollicularOrMenstrual = currentCyclePhase === 'Menstrual' || currentCyclePhase === 'Follicular';

  const categories = [
    'All',
    'Rotis & Millets',
    'Dals & Lentils',
    'Sabzis & Greens',
    'Herbal Waters & Tonics',
    'Nourishing Snacks',
  ];

  const filteredFoods = indianFoodCatalog.filter(f => {
    const matchesCat = selectedCategory === 'All' || f.category === selectedCategory;
    const matchesQuery =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.hindiName.includes(searchQuery) ||
      f.region.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleAddWater = (delta: number) => {
    const updated = Math.min(4.0, Math.max(0, Number((waterAmount + delta).toFixed(1))));
    setWaterAmount(updated);
    logToday({ waterIntakeLiters: updated });
    addToast('success', 'Hydration Logged', `Logged ${updated}L of ${user.lifestyle.waterGoalLiters}L goal.`);
  };

  // Calculate Today's Nutrients from Logged Foods
  const totalCalories = loggedFoods.reduce((acc, f) => acc + f.foodItem.calories * f.quantity, 0);
  const totalProtein = Number(loggedFoods.reduce((acc, f) => acc + f.foodItem.proteinG * f.quantity, 0).toFixed(1));
  const totalIron = Number(loggedFoods.reduce((acc, f) => acc + f.foodItem.ironMg * f.quantity, 0).toFixed(1));
  const totalCalcium = Math.round(loggedFoods.reduce((acc, f) => acc + f.foodItem.calciumMg * f.quantity, 0));

  const waterPercent = Math.min(100, Math.round((waterAmount / (user.lifestyle.waterGoalLiters || 2.7)) * 100));
  const ironPercent = Math.min(100, Math.round((totalIron / 18) * 100));
  const proteinPercent = Math.min(100, Math.round((totalProtein / 55) * 100));
  const calciumPercent = Math.min(100, Math.round((totalCalcium / 800) * 100));

  return (
    <div className="relative min-h-screen space-y-8 pb-16 bg-transparent">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] bg-white/70 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-emerald-300/30 to-purple-300/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="hidden lg:block shrink-0">
              <IndianSuperfoods3D size={110} interactive={true} />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/70 border border-emerald-300 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
                <UtensilsCrossed className="w-3.5 h-3.5 text-emerald-600" />
                <span>Bio-Individual Dietary Intelligence</span>
              </div>
              <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
                Nutrition Intel & Regional Food Logger
              </h1>
              <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                Calibrated for women's hormonal rhythms with regional Indian heritage foods like <strong className="text-purple-900">Ragi, Amla, Moringa, and Sattu</strong>.
              </p>
            </div>
          </div>

          {/* Navigation Pill Tabs */}
          <div className="flex p-1.5 bg-white/80 backdrop-blur-md border border-purple-200/60 rounded-2xl shadow-soft self-start md:self-auto overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('indian_food_logger')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
                activeTab === 'indian_food_logger'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              <span>Indian Food Logger</span>
            </button>
            <button
              onClick={() => setActiveTab('seed_cycling')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
                activeTab === 'seed_cycling'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Seed Cycling Protocol</span>
            </button>
            <button
              onClick={() => setActiveTab('meal_recipes')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
                activeTab === 'meal_recipes'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Cycle-Synced Plates</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hydration 3D Interactive Card */}
      <Card3DTilt>
        <div className="p-6 rounded-3xl glass-card border border-cyan-200/60 shadow-soft bg-gradient-to-br from-cyan-50/60 via-white to-blue-50/40 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-cyan-200">
              <Droplets className="w-8 h-8 stroke-[1.75] animate-pulse" />
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-cyan-700 text-[10px] font-black flex items-center justify-center shadow-sm">
                H₂O
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-700 bg-cyan-100/70 px-2.5 py-0.5 rounded-full">
                  Cellular Hydration Status
                </span>
                <span className="text-xs font-bold text-slate-500">{waterPercent}% of target</span>
              </div>
              <h3 className="font-serif font-extrabold text-2xl text-slate-900">
                {waterAmount}L <span className="text-sm font-semibold text-slate-500">/ {user.lifestyle.waterGoalLiters}L Goal</span>
              </h3>
              <p className="text-xs text-slate-600 max-w-lg">
                Adequate hydration stimulates liver Phase-II estrogen methylation and reduces water retention and pelvic bloating during the luteal phase.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            <button
              onClick={() => handleAddWater(0.25)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white text-xs font-bold shadow-soft transition-all transform hover:-translate-y-0.5 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+250 ml Glass</span>
            </button>
            <button
              onClick={() => handleAddWater(0.5)}
              className="px-4 py-2.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-bold border border-cyan-200 shadow-soft-sm transition-all"
            >
              +500 ml Bottle
            </button>
            <button
              onClick={() => handleAddWater(-0.25)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 text-xs font-bold transition"
              title="Decrease by 250ml"
            >
              -250 ml
            </button>
          </div>
        </div>
      </Card3DTilt>

      {/* TAB 1: INDIAN FOOD DATABASE & INTERACTIVE LOGGER */}
      {activeTab === 'indian_food_logger' && (
        <div className="space-y-6">
          {/* Today's Logged Macros Dashboard */}
          <div className="p-7 rounded-3xl glass-card border border-purple-200/50 shadow-soft-lg bg-white/90 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[10px] uppercase font-extrabold tracking-wider text-purple-700">Real-Time Daily Intake</span>
                </div>
                <h3 className="font-serif font-black text-xl text-slate-900">
                  Today’s Calibrated Macro & Micronutrients
                </h3>
                <p className="text-xs text-slate-500">
                  {loggedFoods.length} meal entries recorded today • Hormonally targeted for {currentCyclePhase} Phase
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 text-right">
                  <span className="text-[10px] text-slate-500 block font-semibold">Total Energy</span>
                  <span className="font-serif font-extrabold text-lg text-purple-900">{totalCalories} <span className="text-xs font-normal">kcal</span></span>
                </div>
              </div>
            </div>

            {/* Nutrients Progress Visual Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Iron */}
              <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/80 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-rose-900 uppercase text-[10px] tracking-wider">Iron (RDA 18mg)</span>
                  <span className="font-bold text-rose-700">{ironPercent}%</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif font-black text-2xl text-rose-950">{totalIron}</span>
                  <span className="text-xs font-semibold text-rose-700">/ 18 mg</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-rose-200/70 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full transition-all duration-700"
                    style={{ width: `${ironPercent}%` }}
                  />
                </div>
                <p className="text-[10px] text-rose-800 font-medium">
                  {totalIron >= 18 ? 'Target reached — maintains ferritin reserves' : `${(18 - totalIron).toFixed(1)}mg needed (try Palak or Ragi)`}
                </p>
              </div>

              {/* Protein */}
              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-900 uppercase text-[10px] tracking-wider">Protein (Goal 55g)</span>
                  <span className="font-bold text-emerald-700">{proteinPercent}%</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif font-black text-2xl text-emerald-950">{totalProtein}</span>
                  <span className="text-xs font-semibold text-emerald-700">/ 55 g</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-emerald-200/70 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-700"
                    style={{ width: `${proteinPercent}%` }}
                  />
                </div>
                <p className="text-[10px] text-emerald-800 font-medium">
                  {totalProtein >= 55 ? 'Target achieved — supports muscle & hormone synthesis' : `${(55 - totalProtein).toFixed(1)}g needed (Sattu, Moong Dal)`}
                </p>
              </div>

              {/* Calcium */}
              <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-purple-900 uppercase text-[10px] tracking-wider">Calcium (RDA 800mg)</span>
                  <span className="font-bold text-purple-700">{calciumPercent}%</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif font-black text-2xl text-purple-950">{totalCalcium}</span>
                  <span className="text-xs font-semibold text-purple-700">/ 800 mg</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-purple-200/70 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-700"
                    style={{ width: `${calciumPercent}%` }}
                  />
                </div>
                <p className="text-[10px] text-purple-800 font-medium">
                  Abundant in Ragi flour, Til (sesame), and fresh curd
                </p>
              </div>

              {/* Hydration */}
              <div className="p-4 rounded-2xl bg-cyan-50/80 border border-cyan-200/80 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-cyan-900 uppercase text-[10px] tracking-wider">Water Intake</span>
                  <span className="font-bold text-cyan-700">{waterPercent}%</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif font-black text-2xl text-cyan-950">{waterAmount}</span>
                  <span className="text-xs font-semibold text-cyan-700">/ 2.7 L</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-cyan-200/70 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${waterPercent}%` }}
                  />
                </div>
                <p className="text-[10px] text-cyan-800 font-medium">
                  Optimal lymphatic flow and cellular detox
                </p>
              </div>
            </div>

            {/* Logged Foods List */}
            <div className="space-y-3 pt-3 border-t border-purple-100">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Logged Meals & Snacks ({loggedFoods.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {loggedFoods.map(entry => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-purple-300 transition-all shadow-sm flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 truncate">{entry.foodItem.name}</span>
                        <span className="text-[10px] text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded-md font-bold uppercase shrink-0">
                          {entry.mealType}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {entry.quantity} portion • {entry.foodItem.calories * entry.quantity} kcal • {entry.foodItem.proteinG * entry.quantity}g Pro • {entry.foodItem.ironMg * entry.quantity}mg Fe
                      </p>
                    </div>

                    <button
                      onClick={() => deleteLoggedFood(entry.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Search, Filter & Log New Food Section */}
          <div className="p-7 rounded-3xl glass-card border border-purple-200/50 shadow-soft-lg bg-white space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">Native Bioavailability Database</span>
                </div>
                <h3 className="font-serif font-black text-xl text-slate-900">
                  Regional Indian Nutrient Database
                </h3>
                <p className="text-xs text-slate-500">
                  Select authentic local preparations and add directly to your diary:
                </p>
              </div>

              {/* Meal Selector for Logging */}
              <div className="flex items-center gap-2 text-xs bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
                <span className="font-bold text-slate-600 pl-2">Meal:</span>
                <select
                  value={selectedMealType}
                  onChange={e => setSelectedMealType(e.target.value as any)}
                  className="px-3 py-1.5 rounded-xl border-none bg-white font-bold text-purple-900 shadow-sm focus:outline-none"
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Nourishing Snack">Nourishing Snack</option>
                  <option value="Herbal Water">Herbal Water</option>
                </select>
              </div>
            </div>

            {/* Search Bar & Categories */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search Ragi, Moong Khichdi, Palak, Amla, Sattu, Methi..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-xs text-slate-800 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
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

            {/* Foods Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {filteredFoods.map(food => (
                <div
                  key={food.id}
                  className="p-5 rounded-3xl border border-slate-200/90 bg-white hover:border-purple-300 hover:shadow-soft-lg transition-all duration-300 flex flex-col justify-between space-y-4 group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        {food.region} • GI: {food.glycemicIndex}
                      </span>
                      <span className="text-xs font-black text-slate-800 font-mono bg-slate-100 px-2.5 py-0.5 rounded-lg">
                        {food.calories} kcal ({food.portion})
                      </span>
                    </div>

                    <h4 className="font-serif font-black text-base text-slate-900 group-hover:text-purple-700 transition">
                      {food.name}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">{food.hindiName}</p>

                    <div className="flex items-center gap-3 my-3 text-xs font-bold">
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">{food.proteinG}g Protein</span>
                      <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">{food.ironMg}mg Iron</span>
                      <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">{food.calciumMg}mg Calcium</span>
                    </div>

                    <p className="text-xs text-slate-600 bg-purple-50/40 p-3 rounded-2xl border border-purple-100/60 leading-relaxed">
                      <strong className="text-purple-900">Hormone Benefit: </strong>
                      {food.hormoneBenefit}
                    </p>

                    {/* Affordability Highlight */}
                    <div className="flex items-start gap-2 mt-3 text-[11px] text-emerald-800 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100">
                      <Leaf className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Affordable Alternative:</strong> {food.affordableLocalAlternative}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => logIndianFood(food, selectedMealType, 1)}
                    className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white text-xs font-bold shadow-soft transition-all transform group-hover:scale-[1.01] flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Log as {selectedMealType}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SEED CYCLING (RETAINED & ELEVATED) */}
      {activeTab === 'seed_cycling' && (
        <div className="p-8 rounded-3xl glass-card border border-purple-200/50 shadow-soft-xl bg-white space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-bold shadow-lg shadow-purple-200">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-purple-700 uppercase tracking-widest block">
                Naturopathic Endocrine Synchronization
              </span>
              <h3 className="font-serif font-black text-2xl text-slate-900">
                The Science of Seed Cycling
              </h3>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            Seed cycling harnesses dietary lignans, essential fatty acids, and trace minerals (Zinc & Selenium) to naturally modulate estrogen during the follicular phase and support corpus luteum progesterone synthesis during the luteal phase.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card3DTilt>
              <div className={`p-6 rounded-3xl border transition-all ${isFollicularOrMenstrual ? 'border-pink-400 bg-pink-50/50 ring-2 ring-pink-200 shadow-md' : 'border-slate-200 bg-slate-50/50'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black text-pink-700 uppercase tracking-wider">
                    Phase 1: Days 1 – 14 (Follicular & Menstrual)
                  </span>
                  {isFollicularOrMenstrual && (
                    <span className="text-[10px] font-extrabold bg-gradient-to-r from-pink-500 to-rose-500 text-white px-3 py-1 rounded-full shadow-sm animate-pulse">
                      ACTIVE PHASE NOW
                    </span>
                  )}
                </div>
                <h4 className="font-serif font-black text-xl text-slate-900 mb-1">
                  Flaxseeds + Raw Pumpkin Seeds
                </h4>
                <p className="text-xs text-slate-600 mb-3">
                  1 tbsp freshly ground organic flaxseed + 1 tbsp raw pumpkin seeds daily.
                </p>
                <div className="text-xs text-slate-600 bg-white/90 p-4 rounded-2xl border border-pink-100 space-y-2">
                  <p><strong className="text-slate-900">Key Nutrients:</strong> Lignans, Zinc, Omega-3 ALA</p>
                  <p><strong className="text-slate-900">Mechanism:</strong> Lignans gently bind excess circulating xenoestrogens to prevent estrogen dominance while Zinc primes healthy ovarian follicle maturation.</p>
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt>
              <div className={`p-6 rounded-3xl border transition-all ${!isFollicularOrMenstrual ? 'border-purple-400 bg-purple-50/50 ring-2 ring-purple-200 shadow-md' : 'border-slate-200 bg-slate-50/50'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black text-purple-700 uppercase tracking-wider">
                    Phase 2: Days 15 – 28 (Luteal Phase)
                  </span>
                  {!isFollicularOrMenstrual && (
                    <span className="text-[10px] font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-3 py-1 rounded-full shadow-sm animate-pulse">
                      ACTIVE PHASE NOW
                    </span>
                  )}
                </div>
                <h4 className="font-serif font-black text-xl text-slate-900 mb-1">
                  Sunflower Seeds + White Sesame Seeds
                </h4>
                <p className="text-xs text-slate-600 mb-3">
                  1 tbsp raw sunflower seeds + 1 tbsp ground sesame seeds (Til) daily.
                </p>
                <div className="text-xs text-slate-600 bg-white/90 p-4 rounded-2xl border border-purple-100 space-y-2">
                  <p><strong className="text-slate-900">Key Nutrients:</strong> Vitamin E, Selenium, Calcium, Zinc</p>
                  <p><strong className="text-slate-900">Mechanism:</strong> Selenium and natural Vitamin E directly stimulate corpus luteum progesterone production, mitigating PMDD mood swings and breast tenderness.</p>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      )}

      {/* TAB 3: MEALS (RETAINED & ELEVATED) */}
      {activeTab === 'meal_recipes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sampleMeals.map((meal, idx) => (
            <Card3DTilt key={idx}>
              <div className="p-6 rounded-3xl glass-card border border-purple-100 shadow-soft bg-white/90 space-y-4 hover:border-purple-300 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full uppercase tracking-wider">
                    {meal.meal}
                  </span>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                    <span className="bg-slate-100 px-2 py-0.5 rounded-md">{meal.calories} kcal</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">{meal.proteinG}g Pro</span>
                    <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">{meal.ironMg}mg Fe</span>
                  </div>
                </div>

                <h4 className="font-serif font-black text-lg text-slate-900 leading-snug">
                  {meal.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                  {meal.description}
                </p>
              </div>
            </Card3DTilt>
          ))}
        </div>
      )}
    </div>
  );
};
