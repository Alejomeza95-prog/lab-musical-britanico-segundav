import { useEffect, useState } from 'react';
import { getInventory } from '../../lib/inventoryService';
import { LaboratoryItem } from '../../types';
import { Beaker, FlaskConical, Package, CheckCircle, Wrench, AlertTriangle, ArchiveX, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [items, setItems] = useState<LaboratoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getInventory();
      setItems(data);
    } catch (error) {
      console.error("Error loading inventory:", error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="p-8 text-center text-blue-900">Cargando dashboard...</div>;
  }

  const stats = {
    total: items.length,
    fisica: items.filter(i => i.area === 'Física' || i.area === 'Ambos').length,
    quimica: items.filter(i => i.area === 'Química' || i.area === 'Ambos').length,
    requiereAtencion: items.filter(i => i.estado === 'En mantenimiento' || i.estado === 'Dañado').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Total Elementos</p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-blue-900">{stats.total}</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Área Física</p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-blue-900">{stats.fisica}</span>
            {stats.total > 0 && (
              <span className="text-gray-400 text-xs">{Math.round((stats.fisica / stats.total) * 100)}% del total</span>
            )}
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Área Química</p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-blue-900">{stats.quimica}</span>
            {stats.total > 0 && (
              <span className="text-gray-400 text-xs">{Math.round((stats.quimica / stats.total) * 100)}% del total</span>
            )}
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm border-l-4 border-red-500">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Requiere Atención</p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-red-600">{stats.requiereAtencion}</span>
            <span className="text-red-400 text-xs font-bold">Mantenimiento</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 h-auto xl:h-[480px]">
        <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
          <div className="p-5 border-b flex justify-between items-center bg-white">
            <h3 className="font-bold text-gray-700">Últimos Registros</h3>
            <Link to="/admin/inventario" className="text-xs text-blue-600 font-bold hover:underline">Ver todos</Link>
          </div>
          <div className="flex-1 overflow-x-auto overflow-y-auto">
            <table className="w-full text-left min-w-[600px]">
              <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-wider sticky top-0">
                <tr className="border-b">
                  <th className="px-6 py-3">Cód</th>
                  <th className="px-6 py-3">Elemento</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3">Ubicación</th>
                  <th className="px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-600">
                {items.slice(0, 5).map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-xs text-blue-800">
                      <Link to="/admin/inventario" className="hover:underline">{item.codigoInterno}</Link>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-800 truncate max-w-[200px]" title={item.nombre}>{item.nombre}</td>
                    <td className="px-6 py-4">{item.categoria}</td>
                    <td className="px-6 py-4 truncate max-w-[150px]">{item.laboratorio || '-'} {item.estante ? `> ${item.estante}` : ''}</td>
                    <td className="px-6 py-4">
                      <span className={`status-chip
                        ${item.estado === 'Disponible' ? 'bg-green-100 text-green-700' : 
                          item.estado === 'Dañado' ? 'bg-red-100 text-red-700' : 
                          item.estado === 'En préstamo' ? 'bg-amber-100 text-amber-700' :
                          'bg-gray-100 text-gray-700'}`}>
                        {item.estado}
                      </span>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No hay elementos registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right side info cards */}
        <div className="w-full xl:w-80 space-y-6 flex flex-col">
          <div className="bg-blue-900 text-white rounded-xl p-6 shadow-lg flex-1">
            <h4 className="text-sm font-bold border-b border-white/20 pb-2 mb-4">Información del Sistema</h4>
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="opacity-80">Total Registros:</span>
                <span className="font-bold text-lg">{stats.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="opacity-80">Elementos Disponibles:</span>
                <span className="font-bold text-green-400">{items.filter(i => i.estado === 'Disponible').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="opacity-80">En Préstamo:</span>
                <span className="font-bold text-amber-400">{items.filter(i => i.estado === 'En préstamo').length}</span>
              </div>
            </div>
            <Link to="/admin/inventario" className="block text-center w-full mt-8 bg-amber-400 text-blue-900 font-bold py-3 rounded text-[11px] uppercase tracking-wide hover:bg-amber-500 transition">
              Ir al Inventario Completo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
