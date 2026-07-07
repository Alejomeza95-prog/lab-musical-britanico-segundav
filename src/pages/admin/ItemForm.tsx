import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { createItem, updateItem, getItem } from '../../lib/inventoryService';
import { useAuth } from '../../contexts/AuthContext';
import { LaboratoryItem } from '../../types';
import { ArrowLeft, Save, ImagePlus, X } from 'lucide-react';

export default function ItemForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<LaboratoryItem>>({
    codigoInterno: '', 
    nombre: '', 
    area: 'Física', 
    categoria: 'Material de vidrio',
    cantidad: 1, 
    unidadMedida: 'Unidad', 
    estado: 'Disponible',
    tipoQuimico: '',
    imagenUrl: ''
  });

  useEffect(() => {
    if (id) {
      setLoading(true);
      getItem(id)
        .then(data => {
          if (data) {
            setFormData(data);
            if (data.imagenUrl) setImagePreview(data.imagenUrl);
          } else {
            setError("Elemento no encontrado");
          }
        })
        .catch(err => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData(prev => ({ ...prev, imagenUrl: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let imageUrl = formData.imagenUrl || '';
      
      if (imageFile) {
        try {
          const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
          });
          imageUrl = await toBase64(imageFile);
        } catch (storageErr: any) {
          console.error("Error convirtiendo imagen:", storageErr);
          throw new Error("No se pudo procesar la imagen. El archivo podría ser demasiado grande o estar dañado.");
        }
      }

      const now = new Date().toISOString();
      const payload = { ...formData, imagenUrl: imageUrl, fechaActualizacion: now };
      
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, v]) => v !== undefined)
      );

      if (!id && !cleanPayload.codigoInterno) {
        cleanPayload.codigoInterno = `CMB-${Date.now().toString(36).toUpperCase()}`;
      }

      if (id) {
        await updateItem(id, cleanPayload as any);
      } else {
        await createItem({
          ...cleanPayload,
          creadoPor: user?.displayName || 'Admin',
          creadoPorEmail: user?.email || '',
          fechaRegistro: now,
          descripcion: cleanPayload.descripcion || '',
          laboratorio: cleanPayload.laboratorio || '',
          estante: cleanPayload.estante || '',
          gaveta: cleanPayload.gaveta || '',
          caja: cleanPayload.caja || '',
          observacionUbicacion: cleanPayload.observacionUbicacion || '',
          nivelRiesgo: cleanPayload.nivelRiesgo || 'Bajo',
          requiereSupervision: cleanPayload.requiereSupervision || false,
          indicacionesUso: cleanPayload.indicacionesUso || '',
          precauciones: cleanPayload.precauciones || '',
          elementosProteccion: cleanPayload.elementosProteccion || '',
          observaciones: cleanPayload.observaciones || '',
          fichaUrl: cleanPayload.fichaUrl || ''
        } as any);
      }
      navigate('/admin/inventario');
    } catch (err) {
      console.error("Error al guardar:", err);
      setError("Error al guardar el elemento. Revisa tu conexión y configuración de Firebase.");
      if (err instanceof Error) {
         setError(`Error: ${err.message}`);
      }
      setLoading(false);
    }
  };

  if (loading && id && !formData.codigoInterno) {
    return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/inventario" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {id ? 'Editar Elemento' : 'Nuevo Elemento'}
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg overflow-hidden flex flex-col md:flex-row">
        
        {/* Left column - Image Upload */}
        <div className="md:w-1/3 bg-gray-50 p-6 border-r border-gray-100 flex flex-col items-center justify-start">
          <p className="text-sm font-medium text-gray-700 mb-4 self-start">Imagen del elemento</p>
          
          <div className="w-full aspect-square bg-white border-2 border-dashed border-gray-300 rounded-lg overflow-hidden relative flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
            {imagePreview ? (
              <>
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button" 
                  onClick={clearImage}
                  className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-sm hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-4 text-center">
                <ImagePlus className="w-10 h-10 text-gray-400 mb-2" />
                <span className="text-sm font-medium text-gray-600">Subir foto</span>
                <span className="text-xs text-gray-500 mt-1">PNG, JPG hasta 5MB</span>
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/webp" 
                  className="hidden" 
                  onChange={handleImageSelect} 
                />
              </label>
            )}
          </div>
        </div>

        {/* Right column - Form Fields */}
        <div className="p-6 md:w-2/3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
              <input type="text" name="nombre" required value={formData.nombre || ''} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea name="descripcion" rows={3} value={formData.descripcion || ''} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2" placeholder="Descripción opcional del elemento..."></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Área *</label>
              <select name="area" required value={formData.area || 'Física'} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2">
                <option value="Física">Física</option>
                <option value="Química">Química</option>
                <option value="Ambos">Ambos</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoría *</label>
              <select name="categoria" required value={formData.categoria || 'Material de vidrio'} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2">
                <option value="Material de vidrio">Material de vidrio</option>
                <option value="Equipo">Equipo</option>
                <option value="Instrumento de medición">Instrumento de medición</option>
                <option value="Reactivo químico">Reactivo químico</option>
                <option value="Material metálico">Material metálico</option>
                <option value="Material plástico">Material plástico</option>
                <option value="Herramienta">Herramienta</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            {formData.categoria === 'Reactivo químico' && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Químico *</label>
                <select name="tipoQuimico" required value={formData.tipoQuimico || ''} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2">
                  <option value="" disabled>Seleccione un tipo</option>
                  <option value="Activo">Activo</option>
                  <option value="Reactivo">Reactivo</option>
                  <option value="Ácido">Ácido</option>
                  <option value="Base">Base</option>
                  <option value="Solución">Solución</option>
                  <option value="Gas (Azul)">Gas (Azul)</option>
                  <option value="Gas (Verde)">Gas (Verde)</option>
                  <option value="Gas (Rojo)">Gas (Rojo)</option>
                  <option value="Gas (Naranja)">Gas (Naranja)</option>
                  <option value="Gas (Amarillo)">Gas (Amarillo)</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad *</label>
              <input type="number" name="cantidad" required min="0" value={formData.cantidad || 1} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidad *</label>
              <select name="unidadMedida" required value={formData.unidadMedida || 'Unidad'} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2">
                <option value="Unidad">Unidad</option>
                <option value="Caja">Caja</option>
                <option value="Paquete">Paquete</option>
                <option value="Litro">Litro</option>
                <option value="Mililitro">Mililitro</option>
                <option value="Gramo">Gramo</option>
                <option value="Kilogramo">Kilogramo</option>
                <option value="Metro">Metro</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado *</label>
              <select name="estado" required value={formData.estado || 'Disponible'} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2">
                <option value="Disponible">Disponible</option>
                <option value="En uso">En uso</option>
                <option value="En préstamo">En préstamo</option>
                <option value="En mantenimiento">En mantenimiento</option>
                <option value="Dañado">Dañado</option>
                <option value="Dado de baja">Dado de baja</option>
                {['Equipo', 'Instrumento de medición', 'Herramienta', 'Otro'].includes(formData.categoria || '') && (
                  <option value="Incompleto">Incompleto</option>
                )}
              </select>
            </div>
          </div>
          
          <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-gray-100">
            <Link to="/admin/inventario" className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Cancelar
            </Link>
            <button type="submit" disabled={loading} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50">
              {loading ? (
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Guardar Elemento
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
