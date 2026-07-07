import { Link } from 'react-router-dom';
import { QrCode, ShieldCheck, Database, Calendar } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center">
        <img 
          src="/banner.png" 
          alt="Colegio Musical Británico" 
          className="mx-auto w-full max-w-lg mb-6 shadow-sm rounded-lg"
        />
        <h1 className="mt-2 text-4xl font-black text-institutional tracking-tight">
          Inventario de Laboratorio
        </h1>
        <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto">
          Sistema para la administración y consulta mediante códigos QR de los materiales de laboratorio de Física y Química.
        </p>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm rounded-xl border border-gray-100 sm:px-10 text-center">
          <Link
            to="/login"
            className="w-full flex justify-center py-3 px-4 rounded-lg shadow-sm text-sm font-bold text-white bg-institutional hover:bg-blue-800 border border-transparent hover:border-gold transition-all"
          >
            <ShieldCheck className="w-5 h-5 mr-2" />
            Ingresar como Administrador
          </Link>
          
          <div className="relative mt-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                Consulta pública
              </span>
            </div>
          </div>
          
          <div className="mt-6 flex flex-col gap-4">
            <Link
              to="/disponibilidad"
              className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-sm text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 transition-all"
            >
              <Calendar className="w-5 h-5 mr-2 text-institutional" />
              Ver Disponibilidad del Laboratorio
            </Link>

            <div className="flex flex-col items-center justify-center text-gray-500 mt-4">
              <QrCode className="w-12 h-12 text-gray-400 mb-2" />
              <p className="text-sm">
                Para consultar un elemento, escanea el código QR físico que se encuentra en el material o equipo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
