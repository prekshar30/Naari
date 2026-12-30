import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { CycleHarmony3D } from '../../assets/illustrations';
import { PeriodRecord } from '../../types';
import {
  CalendarHeart,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  Droplets,
  Flame,
  Sparkles,
  Info,
  Clock,
  HeartPulse,
  ShieldCheck,
  AlertCircle,
  Check,
  X,
  Thermometer,
  CalendarDays,
  AlertTriangle
} from 'lucide-react';

const COMMON_SYMPTOMS = [
  'Cramps',
  'Bloating',
  'Headache',
  'Fatigue',
  'Mood Changes',
  'Acne',
  'Lower Back Pain',
  'Breast Tenderness',
  'Food Cravings',
  'Insomnia',
  'Nausea'
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CycleTrackerPage: React.FC = () => {
  const {
    user,
    cycleDay,
    currentCyclePhase,
    daysUntilNextPeriod,
    todayLog,
    logToday,
    periodRecords,
    addPeriodRecord,
    updatePeriodRecord,
    deletePeriodRecord,
    dynamicCycleStats,
    addToast
  } = useNaari();

  // Calendar Navigation State (Default to November 2026 based on Naari application context)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(10); // 0-indexed: 10 is November

  // Modal States
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<PeriodRecord | null>(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // Period Form State
  const [formStartDate, setFormStartDate] = useState<string>('2026-11-20');
  const [formEndDate, setFormEndDate] = useState<string>('2026-11-24');
  const [formFlow, setFormFlow] = useState<'light' | 'medium' | 'heavy'>('medium');
  const [formSymptoms, setFormSymptoms] = useState<string[]>(['Cramps']);
  const [formNotes, setFormNotes] = useState<string>('');
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  // Companion Biomarker State
  const [cramps, setCramps] = useState<number>(todayLog.cramps || 0);
  const [painLevel, setPainLevel] = useState<number>(todayLog.painLevel || 1);
  const [flow, setFlow] = useState<string>(todayLog.flow || 'none');
  const [spotting, setSpotting] = useState<boolean>(todayLog.spottingIntermenstrual || false);
  const [mucus, setMucus] = useState<string>(todayLog.cervicalMucus || 'creamy');
  const [bbt, setBbt] = useState<number>(todayLog.temperature || 36.4);
  const [painLocations, setPainLocations] = useState<string[]>(todayLog.painLocations || []);
  const [activeTrackingSection, setActiveTrackingSection] = useState<'calendar' | 'biomarkers'>('calendar');

  // Month Navigation Handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleToday = () => {
    // Return quickly to November 2026 (Naari base time)
    setCurrentYear(2026);
    setCurrentMonth(10);
  };

  // Open Form to Add New Period
  const handleOpenAddModal = (defaultStart?: string) => {
    setEditingRecordId(null);
    const start = defaultStart || '2026-11-28';
    // Default 5 days duration
    const startDateObj = new Date(start + 'T00:00:00');
    const endDateObj = new Date(startDateObj);
    endDateObj.setDate(startDateObj.getDate() + 4);
    const end = `${endDateObj.getFullYear()}-${String(endDateObj.getMonth() + 1).padStart(2, '0')}-${String(endDateObj.getDate()).padStart(2, '0')}`;

    setFormStartDate(start);
    setFormEndDate(end);
    setFormFlow('medium');
    setFormSymptoms(['Cramps']);
    setFormNotes('');
    setFormValidationError(null);
    setIsRecordModalOpen(true);
  };

  // Open Form to Edit Existing Period
  const handleOpenEditModal = (record: PeriodRecord) => {
    setEditingRecordId(record.id);
    setFormStartDate(record.startDate);
    setFormEndDate(record.endDate);
    setFormFlow(record.flowIntensity);
    setFormSymptoms(record.symptoms || []);
    setFormNotes(record.notes || '');
    setFormValidationError(null);
    setIsRecordModalOpen(true);
  };

  // Form Submission
  const handleSavePeriodRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidationError(null);

    if (!formStartDate || !formEndDate) {
      setFormValidationError('Please enter both start date and end date.');
      return;
    }

    if (formStartDate > formEndDate) {
      setFormValidationError('End date cannot be earlier than start date.');
      return;
    }

    if (editingRecordId) {
      const result = updatePeriodRecord(editingRecordId, {
        startDate: formStartDate,
        endDate: formEndDate,
        flowIntensity: formFlow,
        symptoms: formSymptoms,
        notes: formNotes,
      });

      if (!result.success) {
        setFormValidationError(result.error || 'Failed to update record.');
        return;
      }
    } else {
      const result = addPeriodRecord({
        startDate: formStartDate,
        endDate: formEndDate,
        flowIntensity: formFlow,
        symptoms: formSymptoms,
        notes: formNotes,
      });

      if (!result.success) {
        setFormValidationError(result.error || 'Failed to add record.');
        return;
      }
    }

    setIsRecordModalOpen(false);
  };

  // Delete Record Handlers
  const handleConfirmDelete = () => {
    if (recordToDelete) {
      deletePeriodRecord(recordToDelete.id);
      setRecordToDelete(null);
      if (selectedCalendarDate) {
        setSelectedCalendarDate(null);
      }
    }
  };

  // Calendar Grid Generation
  const generateCalendarDays = () => {
    // Days in current month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    // First day of current month (0: Sun, 1: Mon, ..., 6: Sat)
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    // Convert so Monday is 0, Sunday is 6
    const startingPadding = (firstDayIndex + 6) % 7;

    const days = [];

    // Padding from previous month
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startingPadding - 1; i >= 0; i--) {
      const prevDate = prevMonthDays - i;
      const prevM = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevY = currentMonth === 0 ? currentYear - 1 : currentYear;
      const dateStr = `${prevY}-${String(prevM + 1).padStart(2, '0')}-${String(prevDate).padStart(2, '0')}`;
      days.push({ dayNumber: prevDate, isCurrentMonth: false, dateStr });
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNumber: d, isCurrentMonth: true, dateStr });
    }

    // Trailing days for 7-column grid completion
    const totalSlots = Math.ceil(days.length / 7) * 7;
    let nextDay = 1;
    while (days.length < totalSlots) {
      const nextM = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextY = currentMonth === 11 ? currentYear + 1 : currentYear;
      const dateStr = `${nextY}-${String(nextM + 1).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`;
      days.push({ dayNumber: nextDay, isCurrentMonth: false, dateStr });
      nextDay++;
    }

    return days;
  };

  const calendarDays = generateCalendarDays();

  // Date Classification Helper
  const getDateClassification = (dateStr: string) => {
    const isToday = dateStr === '2026-11-28';

    // 1. Check if inside any actual recorded period
    const matchedRecord = periodRecords.find(
      r => dateStr >= r.startDate && dateStr <= r.endDate
    );

    // 2. Check if inside predicted upcoming period
    const isPredictedPeriod =
      dateStr >= dynamicCycleStats.nextPredictedPeriodStartDate &&
      dateStr <= dynamicCycleStats.nextPredictedPeriodEndDate;

    // 3. Check if predicted ovulation date
    const isOvulationDay = dateStr === dynamicCycleStats.predictedOvulationDate;

    // 4. Check if inside fertile window
    const isFertileWindow =
      dateStr >= dynamicCycleStats.fertileWindowStart &&
      dateStr <= dynamicCycleStats.fertileWindowEnd;

    return {
      isToday,
      matchedRecord,
      isPredictedPeriod,
      isOvulationDay,
      isFertileWindow,
    };
  };

  // Selected Day Details for Inspector Modal
  const selectedDayInfo = selectedCalendarDate ? getDateClassification(selectedCalendarDate) : null;

  // Toggle symptom chip
  const toggleSymptom = (symptom: string) => {
    setFormSymptoms(prev =>
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSaveBiomarkers = () => {
    logToday({
      cramps,
      painLevel,
      painLocations,
      flow: flow as any,
      spottingIntermenstrual: spotting,
      cervicalMucus: mucus as any,
      temperature: bbt,
    });
    addToast('success', 'Biomarkers Logged', 'Daily clinical markers updated.');
  };

  return (
    <div className="space-y-6 pb-16 relative animate-in fade-in bg-transparent">
      {/* Top Banner with 3D Tilt */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/80 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="hidden sm:block shrink-0">
            <CycleHarmony3D size={95} interactive={true} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 to-rose-500 text-white flex items-center justify-center shadow-soft-sm">
                <CalendarHeart className="w-5 h-5" />
              </div>
              <h1 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
                Menstrual Cycle & Precision Period Architecture
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Complete menstrual calendar with dynamic history calculations, predicted flow forecasting, fertility windows, and symptom tracking.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleOpenAddModal()}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-naari-lavender-600 to-purple-600 text-white font-bold text-xs uppercase tracking-wider shadow-soft hover:shadow-soft-lg transition btn-shimmer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Period Dates</span>
          </button>
        </div>
      </Card3DTilt>

      {/* 4 Dynamic Predictive Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Average Cycle Length */}
        <Card3DTilt>
          <div className="p-5 rounded-3xl glass-card bg-white/85 border border-purple-100 shadow-soft flex flex-col justify-between h-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Avg Cycle Length</span>
              <span className="w-7 h-7 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif font-black text-3xl text-slate-900 font-mono">
                  {dynamicCycleStats.averageCycleLength}
                </span>
                <span className="text-xs font-bold text-purple-700 uppercase">Days</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 inline-block mt-2">
                {dynamicCycleStats.cycleRegularity}
              </span>
            </div>
          </div>
        </Card3DTilt>

        {/* Metric 2: Average Period Bleed */}
        <Card3DTilt>
          <div className="p-5 rounded-3xl glass-card bg-white/85 border border-rose-100 shadow-soft flex flex-col justify-between h-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Avg Period Bleed</span>
              <span className="w-7 h-7 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif font-black text-3xl text-slate-900 font-mono">
                  {dynamicCycleStats.averagePeriodLength}
                </span>
                <span className="text-xs font-bold text-rose-600 uppercase">Days</span>
              </div>
              <span className="text-[10px] font-bold text-slate-500 block mt-2">
                Calculated from {dynamicCycleStats.recordedCyclesCount} recorded cycles
              </span>
            </div>
          </div>
        </Card3DTilt>

        {/* Metric 3: Next Predicted Period */}
        <Card3DTilt>
          <div className="p-5 rounded-3xl glass-card bg-white/85 border border-amber-100 shadow-soft flex flex-col justify-between h-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Next Period</span>
              <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <CalendarDays className="w-4 h-4" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif font-black text-2xl text-slate-900">
                  {new Date(dynamicCycleStats.nextPredictedPeriodStartDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <span className="text-xs font-bold text-rose-600 font-mono">
                  ({daysUntilNextPeriod}d away)
                </span>
              </div>
              <span className="text-[10px] font-bold text-purple-700 block mt-2">
                Phase: {currentCyclePhase} (Day {cycleDay})
              </span>
            </div>
          </div>
        </Card3DTilt>

        {/* Metric 4: Estimated Ovulation */}
        <Card3DTilt>
          <div className="p-5 rounded-3xl glass-card bg-white/85 border border-indigo-100 shadow-soft flex flex-col justify-between h-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Est. Ovulation</span>
              <span className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif font-black text-2xl text-slate-900">
                  {new Date(dynamicCycleStats.predictedOvulationDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <span className="text-[10px] font-bold text-indigo-700 block mt-2">
                Fertile Window: {new Date(dynamicCycleStats.fertileWindowStart + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – {new Date(dynamicCycleStats.fertileWindowEnd + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        </Card3DTilt>
      </div>

      {/* Main Monthly Calendar Section */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_16px_36px_rgba(168,85,247,0.08)] space-y-6">
        {/* Calendar Navigation Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-xl bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 transition shadow-sm"
                title="Previous Month"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-xl bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 transition shadow-sm"
                title="Next Month"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Month & Year Display & Selectors */}
            <div className="flex items-center gap-2">
              <select
                value={currentMonth}
                onChange={e => setCurrentMonth(Number(e.target.value))}
                className="px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 cursor-pointer shadow-soft-sm"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>{name}</option>
                ))}
              </select>

              <select
                value={currentYear}
                onChange={e => setCurrentYear(Number(e.target.value))}
                className="px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 cursor-pointer shadow-soft-sm"
              >
                {[2024, 2025, 2026, 2027, 2028].map(yr => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleToday}
              className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold transition shadow-soft-sm"
            >
              Today (Nov 2026)
            </button>
            <button
              onClick={() => handleOpenAddModal()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition shadow-soft"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Period</span>
            </button>
          </div>
        </div>

        {/* 7-Day Calendar Grid */}
        <div>
          {/* Day Names Header */}
          <div className="grid grid-cols-7 gap-2 mb-2 text-center">
            {DAY_NAMES.map(name => (
              <div key={name} className="py-2 text-xs font-black uppercase tracking-wider text-slate-400">
                {name}
              </div>
            ))}
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map(({ dayNumber, isCurrentMonth, dateStr }) => {
              const {
                isToday,
                matchedRecord,
                isPredictedPeriod,
                isOvulationDay,
                isFertileWindow,
              } = getDateClassification(dateStr);

              // Cell Styling
              let cellStyle = 'bg-white border-slate-200 text-slate-700 hover:border-purple-300 hover:bg-purple-50/40';

              if (!isCurrentMonth) {
                cellStyle = 'bg-slate-50/60 border-slate-100 text-slate-300 opacity-60';
              } else if (matchedRecord) {
                // Actual recorded period: distinct pink
                cellStyle = 'bg-rose-500 text-white font-bold border-rose-600 shadow-sm shadow-rose-200 ring-2 ring-rose-300';
              } else if (isPredictedPeriod) {
                // Predicted upcoming period: lighter shade with dashed border
                cellStyle = 'bg-rose-100/90 text-rose-900 border-2 border-dashed border-rose-300 font-bold hover:bg-rose-200/80';
              } else if (isOvulationDay) {
                // Ovulation day: deep violet
                cellStyle = 'bg-purple-600 text-white font-bold border-purple-700 ring-2 ring-purple-300 shadow-soft';
              } else if (isFertileWindow) {
                // Fertile window: soft lavender
                cellStyle = 'bg-purple-100 text-purple-900 border border-purple-200 font-semibold hover:bg-purple-200/60';
              }

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedCalendarDate(dateStr)}
                  className={`min-h-[76px] sm:min-h-[88px] p-2 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${cellStyle} ${
                    isToday ? 'ring-2 ring-amber-400 ring-offset-2' : ''
                  }`}
                >
                  {/* Top Row: Date Number and Status Dots */}
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs sm:text-sm font-black ${matchedRecord || isOvulationDay ? 'text-white' : ''}`}>
                      {dayNumber}
                    </span>

                    {isToday && (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-amber-950 font-black text-[9px] uppercase tracking-tighter">
                        Today
                      </span>
                    )}
                  </div>

                  {/* Badges / Indicators inside the cell */}
                  <div className="space-y-1 mt-1">
                    {matchedRecord && (
                      <div className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-white/20 text-white flex items-center gap-1">
                        <Droplets className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">Period ({matchedRecord.flowIntensity.slice(0, 1).toUpperCase()})</span>
                      </div>
                    )}

                    {isPredictedPeriod && !matchedRecord && (
                      <div className="text-[9px] font-bold text-rose-800 bg-rose-200/70 px-1 py-0.5 rounded flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                        <span className="truncate">Predicted</span>
                      </div>
                    )}

                    {isOvulationDay && !matchedRecord && (
                      <div className="text-[9px] font-black uppercase text-white bg-white/20 px-1 py-0.5 rounded flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">Ovulation</span>
                      </div>
                    )}

                    {isFertileWindow && !isOvulationDay && !matchedRecord && !isPredictedPeriod && (
                      <div className="text-[9px] font-semibold text-purple-800 bg-purple-200/50 px-1 py-0.5 rounded truncate">
                        Fertile
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Calendar Legend */}
        <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-lg bg-rose-500 border border-rose-600 shadow-sm" />
              <span className="font-bold text-slate-800">Recorded Period (Actual Logged)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-lg bg-rose-100 border-2 border-dashed border-rose-300" />
              <span className="font-bold text-rose-900">Predicted Upcoming Period</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-lg bg-purple-600 shadow-sm" />
              <span className="font-bold text-purple-900">Estimated Ovulation Day</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-lg bg-purple-100 border border-purple-200" />
              <span className="font-bold text-purple-800">Estimated Fertile Window</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-lg ring-2 ring-amber-400 bg-white" />
              <span className="font-bold text-amber-900">Today's Date</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400 italic">Click any calendar date to view details or log</span>
        </div>

        {/* Clinical Disclaimer */}
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Clinical Safety Disclaimer:</strong> Fertility and ovulation windows are biological algorithmic estimates derived from historical cycle intervals. Individual menstrual timing varies due to stress, travel, illness, and metabolic shifts. These predictions should <strong>never</strong> be used as contraception guarantees or as replacements for clinical advice.
          </div>
        </div>
      </Card3DTilt>

      {/* Period Records Management & History Log */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_16px_36px_rgba(168,85,247,0.08)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-100">
          <div>
            <h3 className="font-serif font-black text-xl text-slate-900">
              Period Records & Cycle History ({periodRecords.length})
            </h3>
            <p className="text-xs text-slate-500">
              Logged periods are saved persistently in your browser and account. Edit or remove any record at any time.
            </p>
          </div>
          <button
            onClick={() => handleOpenAddModal()}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition shadow-soft self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Period Record</span>
          </button>
        </div>

        <div className="space-y-3">
          {periodRecords.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No periods logged yet. Click "Add Period Record" to establish your first baseline!
            </div>
          ) : (
            [...periodRecords].reverse().map((record, index) => {
              const startObj = new Date(record.startDate + 'T00:00:00');
              const endObj = new Date(record.endDate + 'T00:00:00');
              const durationDays = Math.round((endObj.getTime() - startObj.getTime()) / (1000 * 60 * 60 * 24)) + 1;

              return (
                <div
                  key={record.id}
                  className="p-4 rounded-2xl bg-white border border-purple-100 shadow-soft-sm hover:border-purple-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                        <Droplets className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-slate-900">
                          {startObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} – {endObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-rose-700">{durationDays} Days Duration</span>
                          <span>•</span>
                          <span className="capitalize font-medium">Flow: <strong>{record.flowIntensity}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Symptoms Tag Pills */}
                    {record.symptoms && record.symptoms.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-11">
                        {record.symptoms.map(sym => (
                          <span
                            key={sym}
                            className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-semibold border border-purple-200"
                          >
                            {sym}
                          </span>
                        ))}
                      </div>
                    )}

                    {record.notes && (
                      <p className="text-xs text-slate-600 pl-11 italic">
                        "{record.notes}"
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                    <button
                      onClick={() => handleOpenEditModal(record)}
                      className="p-2.5 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50 transition shadow-soft-sm"
                      title="Edit Period Record"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setRecordToDelete(record)}
                      className="p-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition shadow-soft-sm"
                      title="Delete Period Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card3DTilt>

      {/* Date Click Inspector Modal */}
      {selectedCalendarDate && selectedDayInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl glass-card bg-white p-6 border border-purple-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-base text-slate-900">
                    {new Date(selectedCalendarDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                  </h3>
                  <p className="text-[11px] text-slate-500">Date Inspector & Biomarker View</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCalendarDate(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Classification Card */}
            <div className="space-y-3">
              {selectedDayInfo.matchedRecord ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-rose-900 uppercase tracking-wide flex items-center gap-1.5">
                      <Droplets className="w-4 h-4 text-rose-600" />
                      Recorded Menstrual Day
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 text-rose-900 capitalize">
                      {selectedDayInfo.matchedRecord.flowIntensity} Flow
                    </span>
                  </div>
                  <p className="text-xs text-rose-800">
                    Part of period logged from {selectedDayInfo.matchedRecord.startDate} to {selectedDayInfo.matchedRecord.endDate}.
                  </p>
                  {selectedDayInfo.matchedRecord.symptoms.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {selectedDayInfo.matchedRecord.symptoms.map(s => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-white text-rose-800 text-[10px] font-bold border border-rose-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {selectedDayInfo.matchedRecord.notes && (
                    <p className="text-xs text-slate-600 italic mt-1">
                      Note: "{selectedDayInfo.matchedRecord.notes}"
                    </p>
                  )}
                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => {
                        handleOpenEditModal(selectedDayInfo.matchedRecord!);
                        setSelectedCalendarDate(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-bold hover:bg-rose-100 transition"
                    >
                      Edit This Period
                    </button>
                    <button
                      onClick={() => {
                        setRecordToDelete(selectedDayInfo.matchedRecord!);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : selectedDayInfo.isPredictedPeriod ? (
                <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-1.5">
                  <span className="text-xs font-black text-rose-900 uppercase tracking-wide flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-rose-600" />
                    Predicted Period Window
                  </span>
                  <p className="text-xs text-rose-800">
                    Calculated based on your personal cycle rhythm ({dynamicCycleStats.averageCycleLength} days). Expected to start around {dynamicCycleStats.nextPredictedPeriodStartDate}.
                  </p>
                </div>
              ) : selectedDayInfo.isOvulationDay ? (
                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-1.5">
                  <span className="text-xs font-black text-purple-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    Estimated Ovulation Day
                  </span>
                  <p className="text-xs text-purple-800">
                    Highest conception likelihood. Luteinizing hormone (LH) surge usually triggers egg release around this date.
                  </p>
                </div>
              ) : selectedDayInfo.isFertileWindow ? (
                <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-1.5">
                  <span className="text-xs font-black text-purple-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    Fertile Window
                  </span>
                  <p className="text-xs text-purple-800">
                    High conception probability during this 6-day window leading up to ovulation.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-xs font-bold text-slate-700">No Period Logged on This Date</span>
                  <p className="text-xs text-slate-500">
                    Did your period start or continue on this date? You can record it right now.
                  </p>
                </div>
              )}

              {!selectedDayInfo.matchedRecord && (
                <button
                  onClick={() => {
                    handleOpenAddModal(selectedCalendarDate);
                    setSelectedCalendarDate(null);
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold text-xs uppercase tracking-wider shadow-soft hover:shadow-soft-lg transition"
                >
                  Log Period Starting on This Date
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Period Record Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl glass-card bg-white p-6 sm:p-8 border border-purple-200 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-rose-500 text-white flex items-center justify-center">
                  <CalendarHeart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-lg text-slate-900">
                    {editingRecordId ? 'Edit Period Record' : 'Log Menstrual Period'}
                  </h3>
                  <p className="text-xs text-slate-500">Accurately record your cycle start and finish dates</p>
                </div>
              </div>
              <button
                onClick={() => setIsRecordModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePeriodRecord} className="space-y-4">
              {formValidationError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formValidationError}</span>
                </div>
              )}

              {/* Start Date & End Date Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Period Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formStartDate}
                    onChange={e => setFormStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-xs font-semibold text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-400 cursor-pointer shadow-soft-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Period End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formEndDate}
                    onChange={e => setFormEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-xs font-semibold text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-400 cursor-pointer shadow-soft-sm"
                  />
                </div>
              </div>

              {/* Flow Intensity */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Flow Intensity
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['light', 'medium', 'heavy'] as const).map(flowLevel => (
                    <button
                      key={flowLevel}
                      type="button"
                      onClick={() => setFormFlow(flowLevel)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold capitalize transition flex items-center justify-center gap-1.5 ${
                        formFlow === flowLevel
                          ? 'bg-rose-500 text-white border-rose-600 shadow-soft-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Droplets className="w-3.5 h-3.5" />
                      <span>{flowLevel}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Common Symptoms Checklist */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Symptoms Experienced (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-2">
                  {COMMON_SYMPTOMS.map(sym => {
                    const isSelected = formSymptoms.includes(sym);
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => toggleSymptom(sym)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-purple-100 text-purple-900 border-purple-300 font-bold shadow-soft-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Personal Health Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="e.g. Took evening ginger tea and magnesium, resting comfortably on day 1..."
                  className="w-full p-3 rounded-xl border border-purple-200 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-purple-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold text-xs uppercase tracking-wider shadow-soft hover:shadow-soft-lg transition"
                >
                  {editingRecordId ? 'Update Record' : 'Save Period Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {recordToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl glass-card bg-white p-6 border border-rose-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-black text-lg text-slate-900">
                Delete Period Record?
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete the period record for <strong>{recordToDelete.startDate}</strong> to <strong>{recordToDelete.endDate}</strong>? Your dynamic cycle length and future period forecasts will immediately recalculate.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => setRecordToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition shadow-soft"
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
