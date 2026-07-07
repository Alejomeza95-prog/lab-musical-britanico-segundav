import React, { useEffect, useState, useRef } from 'react';
import { getInventory, deleteItem, createItem, updateItem } from '../../lib/inventoryService';
import { LaboratoryItem } from '../../types';
import { Search, Edit, Trash2, ExternalLink, QrCode as QrIcon, Download, Printer, Camera } from 'lucide-react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import QRScannerModal from '../../components/QRScannerModal';

import { getChemicalColor } from '../../utils/colors';

export default function InventoryList() {
  const { user } = useAuth();
  const [items, setItems] = useState<LaboratoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<LaboratoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Selected item for QR Modal
  const [qrItem, setQrItem] = useState<LaboratoryItem | null>(null);
  
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [paperSize, setPaperSize] = useState<'letter' | 'legal' | 'A4'>('letter');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterData();
  }, [items, searchTerm, areaFilter, statusFilter, categoryFilter]);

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

  const filterData = () => {
    let result = items;
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(i => 
        i.nombre.toLowerCase().includes(lower) || 
        i.codigoInterno.toLowerCase().includes(lower)
      );
    }
    if (areaFilter) {
      result = result.filter(i => i.area === areaFilter || i.area === 'Ambos');
    }
    if (statusFilter) {
      result = result.filter(i => i.estado === statusFilter);
    }
    if (categoryFilter) {
      result = result.filter(i => i.categoria === categoryFilter);
    }
    setFilteredItems(result);
  };

  // Delete confirmation state
  const [itemToDelete, setItemToDelete] = useState<{id: string, name: string} | null>(null);

  const confirmDelete = async () => {
    if (itemToDelete) {
      try {
        await deleteItem(itemToDelete.id);
        setItems(items.filter(i => i.id !== itemToDelete.id));
        setItemToDelete(null);
      } catch (error) {
        console.error("Error al eliminar el elemento", error);
      }
    }
  };

  const exportToCSV = () => {
    const csvData = filteredItems.map(item => ({
      'Código': item.codigoInterno,
      'Nombre': item.nombre,
      'Área': item.area,
      'Categoría': item.categoria,
      'Cantidad': item.cantidad,
      'Unidad': item.unidadMedida,
      'Laboratorio': item.laboratorio,
      'Ubicación': `${item.estante} - ${item.gaveta} - ${item.caja}`,
      'Estado': item.estado,
      'Nivel de Riesgo': item.nivelRiesgo,
      'Supervisión': item.requiereSupervision ? 'Sí' : 'No',
      'URL Ficha': getFichaUrl(item),
      'Fecha Registro': new Date(item.fechaRegistro).toLocaleDateString(),
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `inventario-cmb-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFichaUrl = (item: LaboratoryItem) => {
    if (item.fichaUrl) return item.fichaUrl;
    return `${window.location.origin}/ficha/${item.id}`;
  };

  const downloadQR = (item: LaboratoryItem) => {
    const svg = document.getElementById(`qr-${item.id}`);
    if (!svg) return;
    
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    
    img.onload = () => {
      const color = getChemicalColor(item.tipoQuimico);
      canvas.width = img.width + 40; // padding
      canvas.height = img.height + (color ? 160 : 120); // space for text + optional color
      
      if (ctx) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 20, 20);
        
        ctx.fillStyle = "black";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(item.nombre.substring(0, 30), canvas.width / 2, img.height + 45);
        
        ctx.font = "14px Arial";
        ctx.fillText(`Cód: ${item.codigoInterno}`, canvas.width / 2, img.height + 65);
        ctx.fillText(`Área: ${item.area}`, canvas.width / 2, img.height + 85);
        ctx.fillText("Colegio Musical Británico", canvas.width / 2, img.height + 105);

        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(canvas.width / 2 - 10, img.height + 115, 20, 20);
          
          ctx.fillStyle = "black";
          ctx.font = "12px Arial";
          ctx.fillText(item.tipoQuimico || '', canvas.width / 2, img.height + 150);
        }
      }
      
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `QR-${item.codigoInterno}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  const downloadQRsAsPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'cm',
      format: paperSize === 'letter' ? 'letter' : paperSize === 'legal' ? 'legal' : 'a4'
    });

    let pageWidth, pageHeight;
    if (paperSize === 'letter') { pageWidth = 21.59; pageHeight = 27.94; }
    else if (paperSize === 'legal') { pageWidth = 21.59; pageHeight = 35.56; }
    else { pageWidth = 21.0; pageHeight = 29.7; }

    const marginX = 1;
    const marginY = 1;
    const qrSize = 2.5;
    const padding = 0.2;
    const cardWidth = 3.5;
    const cardHeight = 4.0;

    let x = marginX;
    let y = marginY;

    filteredItems.forEach((item) => {
      // Move to next row or page
      if (x + cardWidth > pageWidth - marginX) {
        x = marginX;
        y += cardHeight + padding;
      }
      if (y + cardHeight > pageHeight - marginY) {
        doc.addPage();
        x = marginX;
        y = marginY;
      }

      // Draw dashed border
      doc.setDrawColor(200, 200, 200);
      doc.setLineDashPattern([0.1, 0.1], 0);
      doc.rect(x, y, cardWidth, cardHeight);
      doc.setLineDashPattern([], 0);

      // Get QR canvas
      const canvasEl = document.getElementById(`print-qr-canvas-${item.id}`)?.querySelector('canvas');
      if (canvasEl) {
        const imgData = canvasEl.toDataURL('image/png');
        doc.addImage(imgData, 'PNG', x + (cardWidth - qrSize) / 2, y + 0.2, qrSize, qrSize);
      }

      // Draw Text
      doc.setFontSize(6);
      doc.setTextColor(0, 0, 0);
      
      const title = item.nombre.length > 25 ? item.nombre.substring(0, 25) + '...' : item.nombre;
      doc.text(title, x + cardWidth / 2, y + qrSize + 0.5, { align: 'center' });
      
      doc.setFontSize(5);
      doc.setTextColor(100, 100, 100);
      doc.text(item.codigoInterno, x + cardWidth / 2, y + qrSize + 0.8, { align: 'center' });

      // Color indicator
      const colorHex = getChemicalColor(item.tipoQuimico);
      if (colorHex) {
        doc.setFillColor(colorHex);
        doc.rect(x + cardWidth / 2 - 0.15, y + qrSize + 1.0, 0.3, 0.3, 'F');
        doc.setDrawColor(150, 150, 150);
        doc.rect(x + cardWidth / 2 - 0.15, y + qrSize + 1.0, 0.3, 0.3, 'S');
      }

      x += cardWidth + padding;
    });

    doc.save(`Inventario-QRs-${paperSize}.pdf`);
    setIsPrintModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Inventario</h1>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full xl:w-auto">
          <button 
            onClick={() => setIsScannerOpen(true)}
            className="inline-flex justify-center items-center px-4 py-2 border border-blue-200 shadow-sm text-sm font-medium rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none w-full sm:w-auto"
          >
            <Camera className="w-4 h-4 mr-2" />
            Escanear QR
          </button>
          <button 
            onClick={() => setIsPrintModalOpen(true)}
            className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none w-full sm:w-auto"
          >
            <Download className="w-4 h-4 mr-2" />
            Descargar PDF (QRs)
          </button>
          <button 
            onClick={exportToCSV}
            className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none w-full sm:w-auto"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </button>
          <Link 
            to="/admin/nuevo"
            className="inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-900 hover:bg-blue-800 focus:outline-none w-full sm:w-auto"
          >
            Nuevo Elemento
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 shadow rounded-lg border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Buscar por nombre o código"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select
          className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
        >
          <option value="">Todas las áreas</option>
          <option value="Física">Física</option>
          <option value="Química">Química</option>
        </select>

        <select
          className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Todos los estados</option>
          <option value="Disponible">Disponible</option>
          <option value="En uso">En uso</option>
          <option value="En préstamo">En préstamo</option>
          <option value="En mantenimiento">En mantenimiento</option>
          <option value="Dañado">Dañado</option>
          <option value="Dado de baja">Dado de baja</option>
        </select>

        <select
          className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">Todas las categorías</option>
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

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando...</div>
        ) : (
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-wider">
              <tr className="border-b">
                <th scope="col" className="px-6 py-3">Código</th>
                <th scope="col" className="px-6 py-3">Nombre</th>
                <th scope="col" className="px-6 py-3">Área/Cat</th>
                <th scope="col" className="px-6 py-3">Cant</th>
                <th scope="col" className="px-6 py-3">Ubicación</th>
                <th scope="col" className="px-6 py-3">Estado</th>
                <th scope="col" className="px-6 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-600">
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-xs text-blue-800">{item.codigoInterno}</td>
                  <td className="px-6 py-4 max-w-xs truncate" title={item.nombre}>
                    <div className="font-semibold text-gray-800 flex items-center gap-2">
                      {getChemicalColor(item.tipoQuimico) && (
                        <span 
                          className="w-3 h-3 rounded-sm flex-shrink-0 border border-gray-200" 
                          style={{ backgroundColor: getChemicalColor(item.tipoQuimico) }}
                          title={item.tipoQuimico}
                        />
                      )}
                      <span className="truncate">{item.nombre}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span>{item.area}</span>
                      <span className="text-xs text-gray-400">{item.categoria}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.cantidad} {item.unidadMedida}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.laboratorio || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`status-chip 
                      ${item.estado === 'Disponible' ? 'bg-green-100 text-green-700' : 
                        item.estado === 'Dañado' ? 'bg-red-100 text-red-700' : 
                        item.estado === 'En préstamo' ? 'bg-amber-100 text-amber-700' :
                        'bg-gray-100 text-gray-700'}`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => setQrItem(item)} className="text-blue-600 hover:text-blue-800 transition" title="Ver QR">
                        <QrIcon className="w-5 h-5" />
                      </button>
                      <Link to={`/ficha/${item.id}`} target="_blank" className="text-gray-600 hover:text-gray-900 transition" title="Ver Ficha">
                        <ExternalLink className="w-5 h-5" />
                      </Link>
                      <Link to={`/admin/editar/${item.id}`} className="text-amber-600 hover:text-amber-800 transition" title="Editar">
                        <Edit className="w-5 h-5" />
                      </Link>
                      <button onClick={() => setItemToDelete({ id: item.id, name: item.nombre })} className="text-red-600 hover:text-red-800 transition" title="Eliminar">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No se encontraron elementos que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* QR Modal */}
      {qrItem && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setQrItem(null)}></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4" id="modal-title">
                      Código QR: {qrItem.codigoInterno}
                    </h3>
                    <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg border">
                      <QRCodeSVG
                        id={`qr-${qrItem.id}`}
                        value={getFichaUrl(qrItem)}
                        size={200}
                        level={"H"}
                        includeMargin={false}
                      />
                      <div className="mt-4 text-center">
                        <p className="font-bold text-gray-900">{qrItem.nombre}</p>
                        <p className="text-sm text-gray-500">{qrItem.area}</p>
                        {getChemicalColor(qrItem.tipoQuimico) && (
                          <div className="flex flex-col items-center mt-2">
                            <div className="w-5 h-5 border border-gray-300 rounded-sm" style={{ backgroundColor: getChemicalColor(qrItem.tipoQuimico) }}></div>
                            <span className="text-xs text-gray-600 mt-1">{qrItem.tipoQuimico}</span>
                          </div>
                        )}
                        <p className="text-xs text-gray-400 mt-1">Colegio Musical Británico</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-institutional text-base font-medium text-white hover:bg-blue-800 focus:outline-none sm:w-auto sm:text-sm"
                  onClick={() => downloadQR(qrItem)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Descargar PNG
                </button>
                <button
                  type="button"
                  className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:w-auto sm:text-sm"
                  onClick={() => setQrItem(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden QRs for bulk printing */}
      {isPrintModalOpen && (
        <div id="print-qrs-container" style={{ display: 'none' }}>
          {filteredItems.map(item => (
            <div key={item.id} id={`print-qr-canvas-${item.id}`}>
              <QRCodeCanvas value={getFichaUrl(item)} size={100} level="H" includeMargin={false} />
            </div>
          ))}
        </div>
      )}

      {/* Bulk Print Modal */}
      {isPrintModalOpen && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setIsPrintModalOpen(false)}></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                    <Download className="h-6 w-6 text-blue-600" aria-hidden="true" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Descargar PDF de QRs
                    </h3>
                    <div className="mt-2 text-sm text-gray-500 mb-4">
                      Se generará un documento con {filteredItems.length} códigos QR de los elementos actuales (aplicando los filtros).
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tamaño de papel</label>
                      <select 
                        value={paperSize} 
                        onChange={(e) => setPaperSize(e.target.value as any)}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2 text-sm"
                      >
                        <option value="letter">Carta</option>
                        <option value="legal">Oficio</option>
                        <option value="A4">A4</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-institutional text-base font-medium text-white hover:bg-blue-800 focus:outline-none sm:w-auto sm:text-sm"
                  onClick={downloadQRsAsPDF}
                >
                  Descargar PDF
                </button>
                <button
                  type="button"
                  className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:w-auto sm:text-sm"
                  onClick={() => setIsPrintModalOpen(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setItemToDelete(null)}></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <Trash2 className="h-6 w-6 text-red-600" aria-hidden="true" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Eliminar Elemento
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        ¿Estás seguro de que deseas eliminar "{itemToDelete.name}" del inventario? Esta acción no se puede deshacer.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:w-auto sm:text-sm"
                  onClick={confirmDelete}
                >
                  Eliminar
                </button>
                <button
                  type="button"
                  className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:w-auto sm:text-sm"
                  onClick={() => setItemToDelete(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <QRScannerModal 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
        items={items} 
      />
    </div>
  );
}
