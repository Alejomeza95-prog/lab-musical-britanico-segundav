import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getItem } from '../lib/inventoryService';
import { LaboratoryItem } from '../types';
import { Database, AlertTriangle, Info, MapPin, Package, Shield, Calendar } from 'lucide-react';
import { getChemicalColor } from '../utils/colors';

export default function PublicFicha() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<LaboratoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadData(id);
    }
  }, [id]);

  const loadData = async (itemId: string) => {
    try {
      const data = await getItem(itemId);
      if (data) {
        setItem(data);
      } else {
        setError("Elemento no encontrado.");
      }
    } catch (err) {
      setError("Error al cargar la información.");
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-blue-900 font-medium">Cargando ficha...</div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-sm w-full">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link to="/" className="text-blue-700 font-medium hover:underline">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 bg-white px-3 py-2 rounded-md shadow-sm border border-gray-200 self-start sm:self-auto"
          >
            &larr; Volver
          </button>
          <div className="text-center w-full sm:w-auto flex-1">
            <img 
              src="/banner.png" 
              alt="Colegio Musical Británico" 
              className="mx-auto w-full max-w-xs sm:max-w-sm mb-2 shadow-sm rounded-lg"
            />
            <p className="text-xs sm:text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Laboratorio de {item.area}</p>
          </div>
          {/* Spacer for centering the banner correctly on desktop */}
          <div className="hidden sm:block w-[88px]"></div>
        </div>

        {/* Main Card */}
        <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-100">
          
          {item.imagenUrl && (
            <div className="w-full h-48 bg-gray-200">
              <img src={item.imagenUrl} alt={item.nombre} className="w-full h-full object-contain" />
            </div>
          )}

          <div className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-2 sm:gap-4">
              <div className="flex-1">
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight flex items-start gap-2">
                  {getChemicalColor(item.tipoQuimico) && (
                    <span 
                      className="w-5 h-5 mt-1 sm:mt-0 rounded-sm flex-shrink-0 border border-gray-200" 
                      style={{ backgroundColor: getChemicalColor(item.tipoQuimico) }}
                      title={item.tipoQuimico}
                    />
                  )}
                  <span className="break-words w-full">{item.nombre}</span>
                </h1>
                <p className="text-sm text-gray-500 font-mono mt-1">Cód: {item.codigoInterno}</p>
              </div>
              <span className={`status-chip whitespace-nowrap
                ${item.estado === 'Disponible' ? 'bg-green-100 text-green-700' : 
                  item.estado === 'Dañado' ? 'bg-red-100 text-red-700' : 
                  item.estado === 'En préstamo' ? 'bg-amber-100 text-amber-700' :
                  'bg-gray-100 text-gray-700'}`}>
                {item.estado}
              </span>
            </div>

            <p className="text-gray-700 text-base mb-6">{item.descripcion}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center text-sm">
                <Package className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-1">Cantidad:</span>
                <span className="font-semibold">{item.cantidad} {item.unidadMedida}</span>
              </div>
              <div className="flex items-center text-sm">
                <Info className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-1">Categoría:</span>
                <span className="font-semibold">{item.categoria}</span>
              </div>
              <div className="flex items-center text-sm sm:col-span-2">
                <MapPin className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
                <span className="text-gray-600 mr-1 shrink-0">Ubicación:</span>
                <span className="font-semibold truncate">
                  {item.laboratorio} {item.estante && `> ${item.estante}`} {item.gaveta && `> ${item.gaveta}`} {item.caja && `> ${item.caja}`}
                </span>
              </div>
            </div>

            {/* Security Section */}
            {(item.nivelRiesgo || item.requiereSupervision || item.precauciones || item.elementosProteccion || item.indicacionesUso) && (
              <div className="mt-6 border-t border-gray-100 pt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-blue-900" />
                  Seguridad y Uso
                </h3>
                
                <div className="space-y-4">
                  {item.nivelRiesgo && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-0">
                      <span className="text-sm font-medium text-gray-700 sm:w-40">Nivel de riesgo:</span>
                      <span className={`inline-block w-max px-2 py-1 text-xs font-bold rounded-md ${
                        item.nivelRiesgo === 'Alto' ? 'bg-red-100 text-red-800' :
                        item.nivelRiesgo === 'Medio' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>{item.nivelRiesgo}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-0">
                    <span className="text-sm font-medium text-gray-700 sm:w-40">Supervisión:</span>
                    <span className="text-sm">{item.requiereSupervision ? 'Requiere docente' : 'No requerida'}</span>
                  </div>

                  {item.elementosProteccion && (
                    <div>
                      <span className="text-sm font-medium text-gray-700 block mb-1">Protección requerida:</span>
                      <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{item.elementosProteccion}</p>
                    </div>
                  )}

                  {item.indicacionesUso && (
                    <div>
                      <span className="text-sm font-medium text-gray-700 block mb-1">Indicaciones:</span>
                      <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{item.indicacionesUso}</p>
                    </div>
                  )}

                  {item.precauciones && (
                    <div>
                      <span className="text-sm font-medium text-gray-700 block mb-1">Precauciones:</span>
                      <p className="text-sm text-red-700 bg-red-50 p-2 rounded border border-red-100">{item.precauciones}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-center text-xs text-gray-400">
              <Calendar className="w-4 h-4 mr-1" />
              Actualizado: {new Date(item.fechaActualizacion).toLocaleDateString()}
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
