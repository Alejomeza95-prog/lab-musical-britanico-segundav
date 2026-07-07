export const getChemicalColor = (type?: string): string => {
  switch (type) {
    case 'Ácido': return '#EF4444'; // Red
    case 'Base': return '#3B82F6'; // Blue
    case 'Reactivo': return '#EAB308'; // Yellow
    case 'Activo': return '#10B981'; // Green
    case 'Solución': return '#8B5CF6'; // Purple
    case 'Gas (Azul)': return '#2563EB'; // Blue
    case 'Gas (Verde)': return '#059669'; // Green
    case 'Gas (Rojo)': return '#DC2626'; // Red
    case 'Gas (Naranja)': return '#F97316'; // Orange
    case 'Gas (Amarillo)': return '#EAB308'; // Yellow
    default: return '';
  }
};
