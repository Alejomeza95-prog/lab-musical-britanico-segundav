export type Area = 'Física' | 'Química' | 'Ambos';

export type Category = 
  | 'Material de vidrio'
  | 'Equipo'
  | 'Instrumento de medición'
  | 'Reactivo químico'
  | 'Material metálico'
  | 'Material plástico'
  | 'Herramienta'
  | 'Otro';

export type Unit = 
  | 'Unidad'
  | 'Caja'
  | 'Paquete'
  | 'Litro'
  | 'Mililitro'
  | 'Gramo'
  | 'Kilogramo'
  | 'Metro'
  | 'Otro';

export type ItemStatus = 
  | 'Disponible'
  | 'En uso'
  | 'En préstamo'
  | 'En mantenimiento'
  | 'Dañado'
  | 'Dado de baja'
  | 'Incompleto';

export type RiskLevel = 'Bajo' | 'Medio' | 'Alto' | '';

export type ChemicalType = 'Activo' | 'Reactivo' | 'Ácido' | 'Base' | 'Solución' | 'Gas (Azul)' | 'Gas (Verde)' | 'Gas (Rojo)' | 'Gas (Naranja)' | 'Gas (Amarillo)' | '';

export interface LaboratoryItem {
  id: string; // Document ID
  codigoInterno: string;
  nombre: string;
  area: Area;
  categoria: Category;
  descripcion: string;
  cantidad: number;
  unidadMedida: Unit;
  laboratorio: string;
  estante: string;
  gaveta: string;
  caja: string;
  observacionUbicacion: string;
  estado: ItemStatus;
  nivelRiesgo: RiskLevel;
  tipoQuimico?: ChemicalType;
  requiereSupervision: boolean;
  indicacionesUso: string;
  precauciones: string;
  elementosProteccion: string;
  observaciones: string;
  imagenUrl: string;
  fichaUrl: string;
  creadoPor: string;
  creadoPorEmail: string;
  fechaRegistro: string;
  fechaActualizacion: string;
}
