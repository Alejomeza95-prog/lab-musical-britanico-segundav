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
import { ChevronLeft, ChevronRight, Plus, Trash2, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { LabPractice, getPractices, addPractice, deletePractice } from '../../lib/practiceService';
import { useAuth } from '../../contexts/AuthContext';

export default function CalendarPage() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [practices, setPractices] = useState<LabPractice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:00');
  const [subject, setSubject] = useState<'Física' | 'Química' | 'Biología' | 'Otro'>('Física');
  const [isHoliday, setIsHoliday] = useState(false);
  const [teacher, setTeacher] = useState(user?.displayName || user?.email || 'Docente');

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

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addPractice({
        title: isHoliday ? 'Festivo' : title,
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime,
        endTime,
        subject,
        teacher,
        isHoliday
      });
      setShowModal(false);
      setTitle('');
      setIsHoliday(false);
      loadPractices();
    } catch (error) {
      console.error("Error adding practice", error);
      alert("Error al agendar.");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("¿Seguro que deseas eliminar esto?")) {
      await deletePractice(id);
      loadPractices();
    }
  };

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
      // Filter out holiday from regular rendering if we want, or just leave it inside.
      // Let's leave it in the list but color the whole day.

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
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if(p.id) handleDelete(p.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-md text-gray-400 hover:text-red-600 hover:bg-white opacity-0 group-hover/event:opacity-100 transition-all backdrop-blur-sm shadow-sm"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            
            {dayPractices.length === 0 && (
              <div className="h-full min-h-[100px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Plus className="w-6 h-6 text-gray-300 mb-1" />
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Agendar</span>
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
    <div className="flex flex-col gap-4 sm:gap-6">
      
      {/* Calendar Area */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 w-full max-w-full overflow-hidden">
        {renderHeader()}
        {renderWeekGrid()}
      </div>

      {/* Detail / Action Area */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 items-start">
        <div className="flex-1 w-full">
          <h3 className="text-lg font-bold text-gray-900 mb-1 capitalize">
            {format(selectedDate, 'EEEE', { locale: es })}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}
          </p>

          <button 
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto bg-institutional text-white px-5 py-2.5 rounded-lg font-medium flex items-center justify-center hover:bg-blue-900 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5 mr-2" />
            Agendar Práctica
          </button>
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
              No hay actividades agendadas para este día.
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

      {/* Modal Add */}
      {showModal && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-900 opacity-40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
            </div>
            
            <div className="relative z-10 inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    Nueva Práctica
                  </h3>
                  <div className="text-sm font-medium text-institutional bg-blue-50 px-3 py-1 rounded-full">
                    {format(selectedDate, 'dd/MM/yyyy')}
                  </div>
                </div>
              </div>
              
              <form onSubmit={handleAddSubmit} className="px-4 py-5 sm:p-6">
                
                <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <label className="flex items-center text-sm font-medium text-gray-700 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="mr-3 w-5 h-5 rounded border-gray-300 text-institutional focus:ring-institutional"
                      checked={isHoliday}
                      onChange={(e) => setIsHoliday(e.target.checked)}
                    />
                    Marcar como Día Festivo / Inhabilitado
                  </label>
                </div>

                {!isHoliday && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre de la Práctica</label>
                      <input 
                        type="text" 
                        required
                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-institutional focus:ring-institutional sm:text-sm p-2.5 border"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Ej. Titulación Ácido-Base"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hora Inicio</label>
                        <input 
                          type="time" 
                          required
                          className="w-full border-gray-300 rounded-lg shadow-sm focus:border-institutional focus:ring-institutional sm:text-sm p-2.5 border"
                          value={startTime}
                          onChange={e => setStartTime(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hora Fin</label>
                        <input 
                          type="time" 
                          required
                          className="w-full border-gray-300 rounded-lg shadow-sm focus:border-institutional focus:ring-institutional sm:text-sm p-2.5 border"
                          value={endTime}
                          onChange={e => setEndTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Materia</label>
                      <select 
                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-institutional focus:ring-institutional sm:text-sm p-2.5 border bg-white"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value as any)}
                      >
                        <option value="Física">Física</option>
                        <option value="Química">Química</option>
                        <option value="Biología">Biología</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Docente / Responsable</label>
                      <input 
                        type="text" 
                        required
                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-institutional focus:ring-institutional sm:text-sm p-2.5 border"
                        value={teacher}
                        onChange={e => setTeacher(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="px-5 py-2.5 bg-institutional text-white rounded-lg font-medium hover:bg-blue-900 transition-colors shadow-sm"
                  >
                    Guardar
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
