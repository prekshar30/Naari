import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Doctor } from '../../types';
import { Card3DTilt } from '../../components/Card3DTilt';
import { DoctorTelemedicine3D, Stethoscope3D } from '../../assets/illustrations';
import {
  Stethoscope,
  Star,
  Calendar,
  Clock,
  Video,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  MessageSquare,
  Award,
  Sparkles,
  MapPin,
  Languages,
  Filter,
  Search,
  FileText,
  UserCheck,
  AlertCircle,
  X,
  PhoneCall,
  Lock,
  Building,
  Zap
} from 'lucide-react';

const EXTENDED_DOCTORS: Doctor[] = [
  {
    id: 'doc_priya_01',
    name: 'Dr. Priya Sengupta',
    specialization: 'Senior Consultant OB-GYN & Reproductive Endocrinologist',
    qualification: 'MD, DNB (OBG), MRCOG (London), Fellowship in Reproductive Endocrinology',
    hospital: 'Fortis Memorial Hospital & Naari Advisory (Bengaluru)',
    experienceYears: 16,
    rating: 4.96,
    reviewCount: 384,
    consultationFee: 1200,
    avatar: 'https://images.unsplash.com/photo-1594824813637-bf1b14299b92?auto=format&fit=crop&q=80&w=400',
    badge: 'Chief Clinical Lead',
    availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    nextAvailableSlot: 'Today, 04:30 PM',
    bio: 'Dedicated to empowering women with evidence-based hormonal medicine, integrative PCOS reversal, gentle preconception support, and empathetic dysmenorrhea management.',
    city: 'Bengaluru',
    languages: ['English', 'Kannada', 'Hindi', 'Bengali'],
    categorySpecialty: 'Gynaecology',
    isDemo: true,
  },
  {
    id: 'doc_kavita_02',
    name: 'Dr. Kavita Radhakrishnan',
    specialization: 'Holistic Gynaecological Surgeon & Endometriosis Specialist',
    qualification: 'MS (OBG), Fellowship in Minimally Invasive Laparoscopic Surgery (France)',
    hospital: 'Apollo Spectra Specialty Hospital (Chennai)',
    experienceYears: 14,
    rating: 4.92,
    reviewCount: 260,
    consultationFee: 1500,
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    badge: 'MIGS Specialist',
    availableDays: ['Tue', 'Thu', 'Sat'],
    nextAvailableSlot: 'Tomorrow, 11:00 AM',
    bio: 'Pioneer in organ-preserving excision of deep infiltrating endometriosis and uterine fibroids. Advocates for multi-modal pain therapy and patient-centered autonomy.',
    city: 'Chennai',
    languages: ['English', 'Tamil', 'Hindi'],
    categorySpecialty: 'Gynaecology',
    isDemo: true,
  },
  {
    id: 'doc_meera_03',
    name: 'Dr. Meera Nambiar',
    specialization: 'Women’s Metabolic Health & Functional Endocrinologist',
    qualification: 'MBBS, MD (Medicine), DM (Endocrinology - AIIMS New Delhi)',
    hospital: 'Max Super Speciality Hospital (Delhi-NCR)',
    experienceYears: 11,
    rating: 4.89,
    reviewCount: 195,
    consultationFee: 1400,
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    badge: 'Endocrine Authority',
    availableDays: ['Mon', 'Tue', 'Fri'],
    nextAvailableSlot: 'Dec 1, 02:00 PM',
    bio: 'Specializes in insulin signaling, thyroid autoimmunity (Hashimoto’s), perimenopausal metabolic shifts, and custom micronutrient therapies.',
    city: 'Delhi-NCR',
    languages: ['English', 'Hindi', 'Malayalam'],
    categorySpecialty: 'Endocrinology',
    isDemo: true,
  },
  {
    id: 'doc_ananya_derm',
    name: 'Dr. Ananya Sundaram',
    specialization: 'Consultant Dermatologist & Hormonal Acne Trichologist',
    qualification: 'MD (Dermatology, Venereology & Leprosy), FAAD (USA)',
    hospital: 'KIMS Hospitals & Skin Sciences (Hyderabad)',
    experienceYears: 10,
    rating: 4.91,
    reviewCount: 215,
    consultationFee: 1100,
    avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=400',
    badge: 'Hormonal Skin Lead',
    availableDays: ['Mon', 'Wed', 'Sat'],
    nextAvailableSlot: 'Today, 05:30 PM',
    bio: 'PCOS-related cystic acne, androgenic alopecia, hirsutism protocols, and barrier repair without harsh retinoid stripping.',
    city: 'Hyderabad',
    languages: ['English', 'Telugu', 'Hindi'],
    categorySpecialty: 'Dermatology',
    isDemo: true,
  },
  {
    id: 'doc_deepa_nutri',
    name: 'Dt. Deepa Deshmukh, RD',
    specialization: 'Clinical Reproductive Dietitian & Insulin Resistance Specialist',
    qualification: 'M.Sc. Clinical Nutrition, CDE, Certified Functional Hormone Nutritionist',
    hospital: 'Hinduja Hospital & Metabolic Care (Mumbai)',
    experienceYears: 12,
    rating: 4.94,
    reviewCount: 310,
    consultationFee: 850,
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=400',
    badge: 'Nutrition Director',
    availableDays: ['Mon', 'Tue', 'Thu', 'Fri'],
    nextAvailableSlot: 'Tomorrow, 10:30 AM',
    bio: 'Expert in authentic regional Indian dietary modifications (millets, bioavailable iron, anti-inflammatory spices) for menstrual regularity.',
    city: 'Mumbai',
    languages: ['English', 'Hindi', 'Marathi'],
    categorySpecialty: 'Dietetics & Nutrition',
    isDemo: true,
  },
  {
    id: 'doc_radha_psych',
    name: 'Dr. Radha Kulkarni, PhD',
    specialization: 'Perinatal & Women’s Reproductive Psychologist',
    qualification: 'M.Phil, Ph.D. in Clinical Psychology (NIMHANS), Post-Doc in PMDD Therapy',
    hospital: 'NIMHANS Allied Reproductive Mental Health (Bengaluru)',
    experienceYears: 13,
    rating: 4.98,
    reviewCount: 245,
    consultationFee: 1300,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400',
    badge: 'PMDD & Perinatal Lead',
    availableDays: ['Tue', 'Wed', 'Fri', 'Sat'],
    nextAvailableSlot: 'Nov 30, 04:00 PM',
    bio: 'Compassionate somatic psychotherapy for Premenstrual Dysphoric Disorder (PMDD), postpartum baby blues, and medical trauma associated with infertility.',
    city: 'Bengaluru',
    languages: ['English', 'Kannada', 'Hindi'],
    categorySpecialty: 'Mental Health',
    isDemo: true,
  },
  {
    id: 'doc_shreya_04',
    name: 'Dr. Shreya Joshi, PT',
    specialization: 'Pelvic Health Physiotherapist & Urogynecological Rehab',
    qualification: 'MPT (Obstetrics & Gynaecological Physiotherapy), PRPC Certified (USA)',
    hospital: 'Naari Pelvic Architecture Center (Bengaluru)',
    experienceYears: 9,
    rating: 4.95,
    reviewCount: 178,
    consultationFee: 950,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    badge: 'Pelvic Floor Lead',
    availableDays: ['Mon', 'Wed', 'Thu', 'Sat'],
    nextAvailableSlot: 'Today, 06:15 PM',
    bio: 'Specialist in pelvic muscle down-training for vaginismus, dyspareunia, hypertonic pelvic pain syndromes, and postnatal rectus diastasis recovery.',
    city: 'Bengaluru',
    languages: ['English', 'Kannada', 'Hindi'],
    categorySpecialty: 'Pelvic Health',
    isDemo: true,
  },
  {
    id: 'doc_tanya_gyn',
    name: 'Dr. Tanya Mukherjee',
    specialization: 'Adolescent Gynaecologist & Menstrual Disorders Lead',
    qualification: 'MD (OB-GYN - Kolkata Medical College), DNB, Fellowship in Adolescent Gynaecology',
    hospital: 'AMRI Hospitals (Kolkata)',
    experienceYears: 15,
    rating: 4.88,
    reviewCount: 220,
    consultationFee: 1000,
    avatar: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=400',
    badge: 'Adolescent Care',
    availableDays: ['Mon', 'Wed', 'Fri'],
    nextAvailableSlot: 'Dec 2, 05:00 PM',
    bio: 'Specializing in adolescent irregular menses, juvenile PCOS education, dysmenorrhea management, and destigmatizing pubertal health.',
    city: 'Kolkata',
    languages: ['English', 'Bengali', 'Hindi'],
    categorySpecialty: 'Gynaecology',
    isDemo: true,
  },
];

export const DoctorConnectPage: React.FC = () => {
  const { bookConsultation, consultations, user, cycleDay, currentCyclePhase, addToast } = useNaari();
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(EXTENDED_DOCTORS[0].id);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [consultDate, setConsultDate] = useState('2026-11-29');
  const [consultSlot, setConsultSlot] = useState('04:30 PM');
  const [consultMode, setConsultMode] = useState<'Video' | 'In-Clinic'>('Video');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([
    'Routine PCOS follow-up',
    'Review hormone panel (LH:FSH & Ferritin)',
  ]);
  const [approveAISummary, setApproveAISummary] = useState(true);
  const [activeVideoCall, setActiveVideoCall] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [maxFeeFilter, setMaxFeeFilter] = useState<number>(3000);

  const selectedDoctor = EXTENDED_DOCTORS.find(d => d.id === selectedDoctorId) || EXTENDED_DOCTORS[0];

  const filteredDoctors = EXTENDED_DOCTORS.filter(doc => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.hospital.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSpecialty =
      specialtyFilter === 'All' || doc.categorySpecialty === specialtyFilter;

    const matchesCity = cityFilter === 'All' || doc.city === cityFilter;

    const matchesLanguage =
      languageFilter === 'All' || (doc.languages && doc.languages.includes(languageFilter));

    const matchesFee = doc.consultationFee <= maxFeeFilter;

    return matchesSearch && matchesSpecialty && matchesCity && matchesLanguage && matchesFee;
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    bookConsultation(selectedDoctorId, consultDate, consultSlot, selectedSymptoms);
    setIsBookingModalOpen(false);
    addToast(
      'success',
      'Appointment Confirmed',
      `Booked ${consultMode} consultation with ${selectedDoctor.name} on ${consultDate} at ${consultSlot}.`
    );
  };

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(s) ? prev.filter(item => item !== s) : [...prev, s]
    );
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16 bg-transparent">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(99,102,241,0.12)] bg-white/70 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-pink-400/20 to-purple-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100/70 border border-pink-300 text-pink-900 text-[11px] font-bold uppercase tracking-wider">
              <Stethoscope className="w-3.5 h-3.5 text-pink-600" />
              <span>Verified Clinical Telemedicine Network</span>
            </div>
            <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
              Doctor Connect & Clinical Specialists
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Consult with verified Senior OB-GYNs, Reproductive Endocrinologists, Dermatologists, Functional Nutritionists, and Pelvic Health Specialists. Book encrypted video visits with patient-consented AI summary sharing.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden lg:block">
              <DoctorTelemedicine3D size={110} interactive={true} />
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center gap-2 bg-white/90 px-4 py-2.5 rounded-2xl border border-purple-200 text-xs font-bold text-emerald-700 shadow-soft">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>NABH & GMC Certified Roster</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card3DTilt>
        <div className="p-6 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft-lg space-y-4">
          <div className="flex flex-col lg:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-purple-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by specialist name, hospital, condition (e.g. Endometriosis, PCOS, Thyroid)..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-xs text-slate-800 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto text-xs">
              {/* Specialty */}
              <select
                value={specialtyFilter}
                onChange={e => setSpecialtyFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50"
              >
                <option value="All">All Specialities</option>
                <option value="Gynaecology">Gynaecologists</option>
                <option value="Endocrinology">Endocrinologists</option>
                <option value="Dermatology">Dermatologists</option>
                <option value="Dietetics & Nutrition">Dietitians & Nutrition</option>
                <option value="Mental Health">Mental Health & PMDD</option>
                <option value="Pelvic Health">Pelvic Physiotherapy</option>
              </select>

              {/* City */}
              <select
                value={cityFilter}
                onChange={e => setCityFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50"
              >
                <option value="All">All Cities</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi-NCR">Delhi-NCR</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Chennai">Chennai</option>
                <option value="Kolkata">Kolkata</option>
              </select>

              {/* Language */}
              <select
                value={languageFilter}
                onChange={e => setLanguageFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50"
              >
                <option value="All">All Languages</option>
                <option value="English">English</option>
                <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
              </select>
            </div>
          </div>
        </div>
      </Card3DTilt>

      {/* Active Consultations Alert */}
      {consultations.length > 0 && (
        <Card3DTilt>
          <div className="rounded-3xl glass-card p-6 border border-pink-200 shadow-soft-lg bg-white space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-black text-lg text-slate-900">
                Scheduled Consultations ({consultations.filter(c => c.status === 'upcoming').length} Active)
              </h3>
              <span className="text-[10px] text-emerald-800 font-black bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Zero-Waiting Telemedicine Protocol
              </span>
            </div>

            <div className="space-y-3">
              {consultations.map(consult => (
                <div
                  key={consult.id}
                  className="p-5 rounded-2xl border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-purple-50/30"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold shadow-sm">
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{consult.doctorName}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {consult.date} at {consult.timeSlot} • Status:{' '}
                        <span className="font-bold text-emerald-600 capitalize">
                          {consult.status}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setActiveVideoCall(consult.id)}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-soft transition flex items-center gap-2"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join Video Room</span>
                    </button>
                    <button
                      onClick={() =>
                        addToast(
                          'info',
                          'AI Summary Shared',
                          'Synthesized clinical brief was pre-transmitted with your explicit consent.'
                        )
                      }
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-white text-xs"
                      title="View Shared Summary"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card3DTilt>
      )}

      {/* Interactive Telemedicine Video Room Simulation */}
      {activeVideoCall && (
        <div className="p-8 rounded-3xl bg-slate-950 text-white shadow-2xl space-y-6 border border-purple-500/30 animate-in zoom-in-95">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping"></span>
              <h3 className="font-serif font-black text-xl text-white">
                Secure Encrypted Telemedicine Session with Dr. Priya Sengupta
              </h3>
            </div>
            <button
              onClick={() => setActiveVideoCall(null)}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-md"
            >
              End Consultation
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 aspect-video bg-slate-900 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden border border-slate-800 shadow-xl">
              <img
                src={selectedDoctor.avatar}
                alt="Doctor Video"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md px-4 py-1.5 rounded-xl text-xs font-bold border border-slate-700">
                Dr. Priya Sengupta, MD (OB-GYN) • Live
              </div>
            </div>

            <div className="bg-slate-900/90 p-6 rounded-3xl text-xs space-y-4 border border-slate-800">
              <span className="font-black uppercase tracking-wider text-[10px] text-purple-400 block">
                Consented Clinical Dossier Pre-Loaded
              </span>
              <p className="text-slate-300 leading-relaxed font-mono text-[11px] space-y-1">
                • Day {cycleDay} ({currentCyclePhase})<br />
                • Rotterdam PCOS: Managed<br />
                • LH:FSH: 1.4:1 (Normalized)<br />
                • Ferritin: 38.5 ng/mL<br />
                • Vitals: 64 bpm, BP 118/74
              </p>
              <div className="p-3 rounded-xl bg-slate-800 text-emerald-400 font-mono text-[11px] border border-slate-700 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5" />
                <span>WebRTC 256-Bit Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map(doctor => (
          <Card3DTilt key={doctor.id}>
            <div className="rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg hover:shadow-soft-xl hover:border-purple-300 transition-all p-6 flex flex-col justify-between space-y-5 h-full">
              <div className="space-y-4">
                {/* Specialty Badge */}
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-800 font-black text-[10px] border border-purple-100 uppercase tracking-wider">
                    {doctor.categorySpecialty}
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    {doctor.badge}
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  <img
                    src={doctor.avatar}
                    alt={doctor.name}
                    className="w-16 h-16 rounded-2xl object-cover shadow-soft shrink-0 border-2 border-purple-100"
                  />
                  <div className="min-w-0">
                    <h4 className="font-serif font-black text-base text-slate-900 truncate">
                      {doctor.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{doctor.qualification}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-xs">
                      <span className="flex items-center gap-1 text-amber-500 font-black">
                        <Star className="w-3.5 h-3.5 fill-current" /> {doctor.rating}
                      </span>
                      <span className="text-slate-400 font-medium">({doctor.reviewCount})</span>
                      <span className="text-slate-400">• {doctor.experienceYears} yrs</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  {doctor.bio}
                </p>

                {/* City & Languages */}
                <div className="pt-2 border-t border-purple-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-purple-500" /> {doctor.city}
                  </span>
                  <span className="flex items-center gap-1 truncate max-w-[150px]">
                    <Languages className="w-3.5 h-3.5 text-slate-400" /> {doctor.languages?.join(', ')}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-purple-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Consultation</span>
                  <span className="font-serif font-black text-lg text-slate-900">
                    ₹{doctor.consultationFee}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setSelectedDoctorId(doctor.id);
                    setIsBookingModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white text-xs font-black shadow-soft hover:shadow-soft-lg transition-all"
                >
                  Book Visit
                </button>
              </div>
            </div>
          </Card3DTilt>
        ))}
      </div>

      {/* BOOKING MODAL WITH USER-APPROVED AI SUMMARY PREVIEW */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-7 shadow-2xl border border-purple-200 space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-md">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-lg text-slate-900">
                    Schedule Consultation
                  </h3>
                  <p className="text-xs text-slate-500">with {selectedDoctor.name}</p>
                </div>
              </div>
              <button
                onClick={() => setIsBookingModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBook} className="space-y-4 text-xs">
              {/* Mode Selection */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Consultation Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setConsultMode('Video')}
                    className={`p-3 rounded-2xl border text-center transition flex items-center justify-center gap-2 ${
                      consultMode === 'Video'
                        ? 'border-purple-500 bg-purple-50 text-purple-900 font-bold shadow-sm'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Video className="w-4 h-4 text-purple-600" />
                    <span>HD Tele-Video Visit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsultMode('In-Clinic')}
                    className={`p-3 rounded-2xl border text-center transition flex items-center justify-center gap-2 ${
                      consultMode === 'In-Clinic'
                        ? 'border-purple-500 bg-purple-50 text-purple-900 font-bold shadow-sm'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Building className="w-4 h-4 text-slate-500" />
                    <span>In-Clinic ({selectedDoctor.city})</span>
                  </button>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={consultDate}
                    onChange={e => setConsultDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Available Slot
                  </label>
                  <select
                    value={consultSlot}
                    onChange={e => setConsultSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white"
                  >
                    <option value="10:30 AM">10:30 AM (Morning)</option>
                    <option value="02:00 PM">02:00 PM (Afternoon)</option>
                    <option value="04:30 PM">04:30 PM (Evening)</option>
                    <option value="06:15 PM">06:15 PM (Evening)</option>
                  </select>
                </div>
              </div>

              {/* Chief Symptoms Checklist */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Chief Discussion Topics
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Routine PCOS follow-up',
                    'Review hormone panel',
                    'Dysmenorrhea & cramps',
                    'Fertility & preconception',
                    'Acne & hair fall',
                    'Pelvic muscle tightness',
                  ].map((symptom, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => toggleSymptom(symptom)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition ${
                        selectedSymptoms.includes(symptom)
                          ? 'bg-pink-50 border-pink-300 text-pink-900 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {selectedSymptoms.includes(symptom) ? '✓ ' : '+ '}
                      {symptom}
                    </button>
                  ))}
                </div>
              </div>

              {/* USER-APPROVED AI CONSULTATION SUMMARY CARD */}
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2">
                <div className="flex items-center gap-2 text-purple-950 font-bold">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>Synthesized AI Consultation Brief (Pre-Visit)</span>
                </div>
                <p className="text-xs text-purple-900 leading-relaxed">
                  To save appointment time, NAARI compiles a brief for {selectedDoctor.name}:
                </p>
                <div className="p-3 rounded-xl bg-white/95 border border-purple-100 text-[11px] text-slate-700 font-mono space-y-1">
                  <p>• Baseline: 28.2d cycle • Day {cycleDay} ({currentCyclePhase})</p>
                  <p>• Rotterdam PCOS: In lifestyle remission</p>
                  <p>• Verified Labs: Ferritin 38.5 ng/mL, LH:FSH 1.4:1, TSH 1.82</p>
                  <p>• Current: Myo-Inositol 2000mg, Iron Bisglycinate</p>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-xs text-purple-950 pt-1">
                  <input
                    type="checkbox"
                    checked={approveAISummary}
                    onChange={e => setApproveAISummary(e.target.checked)}
                    className="accent-purple-600 w-4 h-4"
                  />
                  <span>I review and approve transmitting this clinical summary to the doctor</span>
                </label>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-purple-100">
                <span className="font-serif font-black text-base text-slate-900">
                  Total Fee: ₹{selectedDoctor.consultationFee}
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsBookingModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!approveAISummary}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-black shadow-soft hover:shadow-soft-lg transition disabled:opacity-50"
                  >
                    Confirm & Transmit Brief
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
