import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { sampleDoctors, sampleConsultations } from '../../data/mockData';
import { ConsultationRecord } from '../../types';
import { Card3DTilt } from '../../components/Card3DTilt';
import { DoctorTelemedicine3D, Stethoscope3D } from '../../assets/illustrations';
import {
  Stethoscope,
  ShieldCheck,
  UserCheck,
  Calendar,
  Clock,
  Video,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Activity,
  HeartPulse,
  Send,
  Sparkles,
  Search,
  Filter,
  Award
} from 'lucide-react';

export const DoctorPortal: React.FC = () => {
  const { user, labReports, consultations, updateConsultation, addToast } = useNaari();
  const [selectedPatientId, setSelectedPatientId] = useState<string>('usr_ananya_01');
  const [activeTab, setActiveTab] = useState<'clinical-chart' | 'consultation-summary' | 'telehealth'>('clinical-chart');

  // Consultation Note Editor State for active patient
  const activeConsultation = consultations.find(c => c.patientId === selectedPatientId) || consultations[0];
  const [observations, setObservations] = useState(activeConsultation.clinicalObservations);
  const [diagnosis, setDiagnosis] = useState(activeConsultation.diagnosis);
  const [followUpDate, setFollowUpDate] = useState(activeConsultation.followUpDate || '2027-02-28');
  const [prescriptions, setPrescriptions] = useState(activeConsultation.prescriptions);

  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedDuration, setNewMedDuration] = useState('');
  const [newMedInstructions, setNewMedInstructions] = useState('');

  const doctor = sampleDoctors[0]; // Dr. Priya Sengupta

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName) return;
    setPrescriptions(prev => [
      ...prev,
      {
        medicine: newMedName,
        dosage: newMedDosage || '1 tablet daily',
        duration: newMedDuration || '30 days',
        instructions: newMedInstructions || 'Take after meals',
      },
    ]);
    setNewMedName('');
    setNewMedDosage('');
    setNewMedDuration('');
    setNewMedInstructions('');
  };

  const handleRemoveMedicine = (idx: number) => {
    setPrescriptions(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveConsultationSummary = () => {
    updateConsultation(activeConsultation.id, {
      clinicalObservations: observations,
      diagnosis,
      prescriptions,
      followUpDate,
    });
    addToast('success', 'Clinical Note & Prescription Saved', `Patient ${user.name} chart updated in real-time.`);
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 bg-transparent">
      {/* Doctor Header Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-purple-200/50 shadow-soft-xl bg-gradient-to-r from-purple-50/90 via-white/80 to-pink-50/90 backdrop-blur-xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <img
                src={doctor.avatar}
                alt={doctor.name}
                className="w-20 h-20 rounded-3xl object-cover border-2 border-white shadow-xl shadow-purple-200"
              />
              <div className="absolute -bottom-2 -right-2">
                <Stethoscope3D size={38} interactive={false} />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-serif font-black text-3xl text-slate-900 tracking-tight">
                  {doctor.name}
                </h1>
                <span className="text-[10px] font-black text-purple-800 bg-purple-100 px-3 py-1 rounded-full border border-purple-200 uppercase tracking-wider">
                  Clinical OB-GYN Lead
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {doctor.qualification} • {doctor.hospital}
              </p>
            </div>
          </div>

          {/* Doctor Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-white/90 border border-purple-100 text-center shadow-soft min-w-[110px]">
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">Patients Today</span>
              <span className="text-lg font-black text-slate-900 font-mono">8 Scheduled</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 border border-purple-100 text-center shadow-soft min-w-[110px]">
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">Consent Verified</span>
              <span className="text-lg font-black text-emerald-700 flex items-center justify-center gap-1 font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Clinical Console Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Consented Patient Roster */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-serif font-black text-base text-slate-900">
              Consented Patient Roster
            </h3>
            <span className="text-xs text-slate-400 font-medium">HIPAA Protected</span>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'usr_ananya_01',
                name: user.name,
                age: user.age,
                diagnosis: 'Mild PCOS (Remission) • Ferritin Replenished',
                phase: 'Follicular (Day 9)',
                time: '04:30 PM',
                consent: true,
              },
              {
                id: 'usr_tanya_02',
                name: 'Tanya Mehra',
                age: 31,
                diagnosis: 'Endometriosis Stage III • Laparoscopy Follow-up',
                phase: 'Luteal (Day 22)',
                time: '05:30 PM',
                consent: true,
              },
              {
                id: 'usr_divya_03',
                name: 'Divya Pillai',
                age: 44,
                diagnosis: 'Perimenopause Vasomotor Symptoms',
                phase: 'Menstrual (Day 2)',
                time: 'Tomorrow, 10:00 AM',
                consent: true,
              },
            ].map(patient => {
              const isSelected = patient.id === selectedPatientId;
              return (
                <div
                  key={patient.id}
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-purple-500 bg-white shadow-soft-lg translate-x-1.5 ring-2 ring-purple-100'
                      : 'border-slate-200/80 bg-white/80 hover:bg-white hover:border-purple-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-black text-slate-900">{patient.name}</span>
                    <span className="text-[11px] text-slate-500 font-medium">Age {patient.age}</span>
                  </div>
                  <p className="text-xs font-bold text-purple-800 truncate">
                    {patient.diagnosis}
                  </p>
                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium">Cycle: {patient.phase}</span>
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Consent Active
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clinical Assistant Note */}
          <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 space-y-1.5">
            <span className="font-black flex items-center gap-1.5 text-purple-900">
              <Sparkles className="w-4 h-4 text-purple-600" /> AI Clinical Scribe Active
            </span>
            <p className="text-slate-600 text-xs leading-relaxed">
              Diagnostic correlations from patient self-logged BBT and recent Apollo pathology panels are auto-synthesized into your consultation draft.
            </p>
          </div>
        </div>

        {/* Right Column: Clinical Workspace & Patient Details */}
        <div className="lg:col-span-8">
          <Card3DTilt>
            <div className="rounded-3xl glass-card border border-purple-100 shadow-soft-xl bg-white p-7 space-y-6">
              {/* Workspace Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-black text-base shadow-md">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-serif font-black text-lg text-slate-900">
                      {user.name} — Clinical Electronic Chart
                    </h3>
                    <p className="text-xs text-slate-500">
                      DOB: Nov 1999 • Age {user.age} • Blood Group: {user.bloodGroup} • BMI: {user.bmi}
                    </p>
                  </div>
                </div>

                <div className="flex p-1 bg-slate-100 rounded-2xl text-xs font-bold self-start sm:self-auto">
                  <button
                    onClick={() => setActiveTab('clinical-chart')}
                    className={`px-4 py-2 rounded-xl transition-all ${
                      activeTab === 'clinical-chart'
                        ? 'bg-white text-purple-900 shadow-sm font-black'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Vitals & Labs
                  </button>
                  <button
                    onClick={() => setActiveTab('consultation-summary')}
                    className={`px-4 py-2 rounded-xl transition-all ${
                      activeTab === 'consultation-summary'
                        ? 'bg-white text-purple-900 shadow-sm font-black'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Clinical Note & Rx
                  </button>
                </div>
              </div>

              {activeTab === 'clinical-chart' ? (
                /* Vitals, Cycles & Lab Panels */
                <div className="space-y-6">
                  {/* Vitals Summary Pill Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-black block uppercase tracking-wider">Cycle Stage</span>
                      <span className="font-serif font-black text-sm text-pink-700">Day 9 (Follicular)</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-black block uppercase tracking-wider">LH:FSH Ratio</span>
                      <span className="font-serif font-black text-sm text-emerald-700">1.4 : 1 (Normal)</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-black block uppercase tracking-wider">Serum Ferritin</span>
                      <span className="font-serif font-black text-sm text-slate-900">38.5 ng/mL</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-black block uppercase tracking-wider">Fasting Insulin</span>
                      <span className="font-serif font-black text-sm text-slate-900">7.8 µIU/mL</span>
                    </div>
                  </div>

                  {/* Patient's Stated Chief Complaints */}
                  <div className="p-4 rounded-2xl bg-pink-50/50 border border-pink-200">
                    <h5 className="text-xs font-black text-pink-900 mb-1.5">
                      Chief Complaints Logged By Patient:
                    </h5>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc pl-5">
                      {activeConsultation.chiefComplaints.map((comp, i) => (
                        <li key={i}>{comp}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Lab Panel Snapshot */}
                  <div>
                    <h5 className="text-xs font-black text-slate-900 mb-3">
                      Apollo Endocrine Pathology Panel (Validated)
                    </h5>
                    <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="p-3">Biomarker</th>
                            <th className="p-3">Observed Value</th>
                            <th className="p-3">Standard Ref Range</th>
                            <th className="p-3">Clinical Evaluation</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                          {labReports[0].biomarkers.slice(0, 4).map((bm, i) => (
                            <tr key={i} className="hover:bg-purple-50/20">
                              <td className="p-3 font-bold text-slate-900">{bm.marker}</td>
                              <td className="p-3 font-mono font-bold">{bm.value} {bm.unit}</td>
                              <td className="p-3 text-slate-500">{bm.refRange}</td>
                              <td className="p-3">
                                <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                  {bm.status.toUpperCase()}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                /* Clinical Note & Prescription Builder */
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-black text-slate-900 mb-2">
                      Clinical Observations & Examination Findings
                    </label>
                    <textarea
                      rows={3}
                      value={observations}
                      onChange={e => setObservations(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-900 mb-2">
                      Confirmed Diagnostic Assessment
                    </label>
                    <input
                      type="text"
                      value={diagnosis}
                      onChange={e => setDiagnosis(e.target.value)}
                      className="w-full p-3 rounded-2xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>

                  {/* Prescription List */}
                  <div>
                    <h5 className="text-xs font-black text-slate-900 mb-2">
                      Active Medical & Nutraceutical Prescriptions ({prescriptions.length})
                    </h5>
                    <div className="space-y-2 mb-4">
                      {prescriptions.map((rx, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-purple-50/40 border border-purple-200 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-black text-purple-900">{rx.medicine}</span>
                            <span className="text-slate-500 ml-2 font-medium">({rx.dosage} • {rx.duration})</span>
                            <p className="text-[11px] text-slate-600 mt-0.5">{rx.instructions}</p>
                          </div>
                          <button
                            onClick={() => handleRemoveMedicine(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Medicine Form */}
                    <form onSubmit={handleAddMedicine} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                      <input
                        type="text"
                        placeholder="Medication name..."
                        value={newMedName}
                        onChange={e => setNewMedName(e.target.value)}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                      />
                      <input
                        type="text"
                        placeholder="Dosage (e.g. 500mg)..."
                        value={newMedDosage}
                        onChange={e => setNewMedDosage(e.target.value)}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                      />
                      <input
                        type="text"
                        placeholder="Duration (e.g. 30 days)..."
                        value={newMedDuration}
                        onChange={e => setNewMedDuration(e.target.value)}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                      />
                      <button
                        type="submit"
                        className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition flex items-center justify-center gap-1"
                      >
                        <Plus className="w-4 h-4" /> Add Rx
                      </button>
                    </form>
                  </div>

                  <div className="pt-4 border-t border-purple-100 flex items-center justify-between">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">Recommended Follow-up:</label>
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={e => setFollowUpDate(e.target.value)}
                        className="p-2 rounded-xl border border-slate-200 text-xs font-bold"
                      />
                    </div>

                    <button
                      onClick={handleSaveConsultationSummary}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-black text-xs uppercase tracking-wider shadow-soft hover:shadow-soft-lg transition-all"
                    >
                      Save & Sign Clinical Note
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Card3DTilt>
        </div>
      </div>
    </div>
  );
};
