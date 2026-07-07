import React, { useEffect, useState, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LaboratoryItem } from '../types';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: LaboratoryItem[];
}

export default function QRScannerModal({ isOpen, onClose, items }: QRScannerModalProps) {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      isProcessingRef.current = false;
      setError(null);
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { 
          fps: 10, 
          qrbox: { width: window.innerWidth < 400 ? 200 : 250, height: window.innerWidth < 400 ? 200 : 250 } 
        },
        false
      );

      scanner.render(
        (decodedText) => {
          if (isProcessingRef.current) return;
          
          let itemId = decodedText;
          if (decodedText.includes('/ficha/')) {
            const parts = decodedText.split('/ficha/');
            itemId = parts[parts.length - 1].split('?')[0].replace(/\/$/, '');
          }

          const foundItem = items.find(
            (i) => i.id === itemId || i.codigoInterno === itemId
          );

          if (foundItem) {
            isProcessingRef.current = true;
            scanner.clear().then(() => {
              onClose();
              navigate(`/ficha/${foundItem.id}`);
            }).catch((err) => {
              console.error(err);
              onClose();
              navigate(`/ficha/${foundItem.id}`);
            });
          } else {
            if (!isProcessingRef.current) {
              setError(`No se encontró ningún elemento con el código: ${itemId}`);
            }
          }
        },
        (err) => {
          // Ignorar errores de escaneo continuo
        }
      );

      return () => {
        scanner.clear().catch(console.error);
      };
    }
  }, [isOpen, items, onClose, navigate]);

  if (!isOpen) return null;

  return (
    <div className="fixed z-50 inset-0 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={onClose}></div>
        </div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div className="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 relative">
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="sm:flex sm:items-start w-full">
              <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Escanear Código QR
                </h3>
                <div id="qr-reader" className="w-full"></div>
                {error && (
                  <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
                    {error}
                  </div>
                )}
                <p className="mt-4 text-sm text-gray-500 text-center">
                  Apunta la cámara al código QR del elemento para ver su ficha técnica.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
