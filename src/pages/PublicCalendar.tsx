import React, { useState, useEffect } from 'react';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  isSameDay, 
  addDays,
  addWeeks,
  subWeeks
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ArrowLeft, Clock } from 'lucide-react';
import { LabPractice, getPractices } from '../lib/practiceService';
import { Link } from 'react-router-dom';

export default function PublicCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [practices, setPractices] = useState<LabPractice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPractices();
  }, []);

  const loadPractices = async () => {
    try {
      setLoading(true);
      const data = await getPractices();
      setPractices(data);
    } catch (error) {
      console.error("Error loading practices", error);
    } finally {
      setLoading(false);
    }
  };

  const nextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const prevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const onDateClick = (day: Date) => setSelectedDate(day);

  // Week Header
  const renderHeader = () => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });
    
    return (
      <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight flex flex-wrap items-center">
          <CalendarIcon className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-institutional" />
          <span className="capitalize">{format(start, 'MMMM', { locale: es })}</span>
          <span className="text-gray-400 mx-2">|</span>
          <span className="text-gray-600 font-medium text-sm sm:text-base">
            {format(start, 'd', { locale: es })} - {format(end, 'd', { locale: es })} {format(end, 'yyyy', { locale: es })}
          </span>
        </h2>
        <div className="flex space-x-2 w-full sm:w-auto justify-end">
          <button onClick={prevWeek} className="p-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex-1 sm:flex-none flex justify-center">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors flex-[2] sm:flex-none">
            Hoy
          </button>
          <button onClick={nextWeek} className="p-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex-1 sm:flex-none flex justify-center">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    );
  };

  // Weekly Grid
  const renderWeekGrid = () => {
    let startDate = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
    const days = [];

    for (let i = 0; i < 7; i++) {
      const day = addDays(startDate, i);
      const isSelected = isSameDay(day, selectedDate);
      const isToday = isSameDay(day, new Date());
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayPractices = practices.filter(p => p.date === dayStr).sort((a, b) => a.startTime.localeCompare(b.startTime));

      const hasHoliday = dayPractices.some(p => p.isHoliday);

      days.push(
        <div 
          key={day.toString()} 
          onClick={() => onDateClick(day)}
          className={`flex-none w-[85vw] sm:w-72 lg:w-auto snap-center flex flex-col rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 min-h-[350px] lg:min-h-[450px] relative group
            ${isSelected 
              ? 'bg-blue-50/50 ring-2 ring-institutional ring-inset shadow-sm' 
              : hasHoliday 
                ? 'bg-yellow-50 hover:bg-yellow-100 border border-yellow-200'
                : 'bg-gray-50/30 hover:bg-gray-50 border border-gray-100'}
          `}
        >
          {/* Day Header */}
          <div className={`p-4 text-center ${isSelected ? 'bg-white/60' : hasHoliday ? 'bg-yellow-100/50' : 'bg-white'}`}>
            <div className={`text-[11px] font-bold uppercase tracking-widest mb-1.5 ${hasHoliday ? 'text-yellow-700' : 'text-gray-400'}`}>
              {format(day, 'EEEE', { locale: es })}
            </div>
            <div className={`text-2xl font-bold flex items-center justify-center mx-auto w-10 h-10 rounded-full transition-colors
              ${isToday ? 'bg-institutional text-white shadow-md' : hasHoliday ? 'text-yellow-800' : 'text-gray-800 group-hover:text-institutional'}
            `}>
              {format(day, 'd')}
            </div>
          </div>

          {/* Events */}
          <div className="flex-1 p-2.5 overflow-y-auto space-y-2.5">
            {dayPractices.map((p, idx) => {
              const theme = p.isHoliday 
                ? { bg: 'bg-red-50', border: 'border-l-red-500', text: 'text-red-700', label: 'bg-red-100 text-red-700' }
                : p.subject === 'Química' 
                  ? { bg: 'bg-green-50', border: 'border-l-green-500', text: 'text-green-800', label: 'bg-green-100 text-green-700' }
                  : p.subject === 'Biología'
                    ? { bg: 'bg-emerald-50', border: 'border-l-emerald-500', text: 'text-emerald-800', label: 'bg-emerald-100 text-emerald-700' }
                    : { bg: 'bg-blue-50', border: 'border-l-blue-500', text: 'text-blue-800', label: 'bg-blue-100 text-blue-700' };

              return (
                <div 
                  key={p.id || idx} 
                  className={`p-2.5 rounded-r-lg border-l-4 text-sm relative group/event transition-all shadow-sm hover:shadow ${theme.bg} ${theme.border}`}
                >
                  {p.isHoliday ? (
                    <div className={`font-semibold text-center py-2 ${theme.text}`}>Día Festivo</div>
                  ) : (
                    <>
                      <div className={`flex items-center text-[11px] font-bold mb-1 opacity-80 ${theme.text}`}>
                        <Clock className="w-3 h-3 mr-1" />
                        {p.startTime} - {p.endTime}
                      </div>
                      <div className="font-bold text-gray-900 leading-tight mb-2 text-sm">{p.title}</div>
                      <div className="flex flex-wrap gap-1">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${theme.label}`}>
                          {p.subject}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
            
            {dayPractices.length === 0 && (
              <div className="h-full min-h-[100px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider text-center px-4">Libre</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    
    return (
      <div className="flex overflow-x-auto lg:grid lg:grid-cols-7 gap-4 pb-4 snap-x hide-scrollbar">
        {days}
      </div>
    );
  };

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const selectedPractices = practices.filter(p => p.date === selectedDateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-institutional">Disponibilidad del Laboratorio</h1>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex flex-col gap-4 sm:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 w-full max-w-full overflow-hidden">
            {renderHeader()}
            {renderWeekGrid()}
          </div>

          {/* Detail / Action Area */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1 w-full max-w-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-1 capitalize">
                {format(selectedDate, 'EEEE', { locale: es })}
              </h3>
              <p className="text-sm text-gray-500">
                {format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}
              </p>
            </div>

            <div className="flex-1 w-full border-t md:border-t-0 md:border-l pt-6 md:pt-0 md:pl-6 border-gray-100">
              <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" />
                Resumen del Día
              </h4>
              
              {loading ? (
                <p className="text-sm text-gray-500 animate-pulse">Cargando...</p>
              ) : selectedPractices.length === 0 ? (
                <p className="text-sm text-gray-500 italic bg-gray-50 p-4 rounded-lg border border-gray-100">
                  No hay actividades agendadas para este día. El laboratorio está libre.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedPractices.map(p => (
                    <div key={p.id} className="flex items-center gap-4 p-3 rounded-lg border border-gray-100 bg-gray-50/50">
                       <div className="text-sm font-semibold text-gray-600 w-24 text-right">
                         {p.startTime}
                       </div>
                       <div className="w-1 h-8 rounded-full bg-institutional"></div>
                       <div className="flex-1">
                         {p.isHoliday ? (
                           <span className="font-bold text-red-600">Día Festivo</span>
                         ) : (
                           <>
                             <div className="font-bold text-gray-900">{p.title}</div>
                             <div className="text-xs text-gray-500">{p.teacher} • {p.subject}</div>
                           </>
                         )}
                       </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
