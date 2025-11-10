import React, { useState, useRef } from 'react';
import { playSound } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageUpload: (base64Image: string) => void;
  onReset: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onImageUpload, onReset }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1920;
          const MAX_HEIGHT = 1080;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Compress to 70% quality JPEG to save space in localStorage
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            resolve(dataUrl);
          } else {
            reject(new Error("Could not get canvas context"));
          }
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      try {
        const compressedImage = await compressImage(file);
        setSelectedImage(compressedImage);
      } catch (error) {
        console.error("Error processing image:", error);
        alert("Error al procesar la imagen. Intenta con otra.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSave = () => {
    if (selectedImage) {
      playSound('confirm');
      onImageUpload(selectedImage);
      onClose();
    }
  };

  const handleReset = () => {
    playSound('click');
    onReset();
    setSelectedImage(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
    onClose();
  };

  const handleClose = () => {
    playSound('click');
    setSelectedImage(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md text-center p-8 border-2 border-purple-500 animate-fade-in">
        <h2 className="text-2xl font-bold text-purple-400 mb-6">Personalizar Apariencia</h2>
        
        <div className="space-y-4 mb-8">
            <p className="text-gray-300">Cambiar imagen de fondo del menú</p>
            <input 
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                id="bg-upload"
            />
            <label 
                htmlFor="bg-upload"
                className={`cursor-pointer w-full inline-block py-2 px-4 rounded-md font-bold transition-colors ${isLoading ? 'bg-gray-600 cursor-wait' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
                {isLoading ? "Procesando..." : "Seleccionar Imagen"}
            </label>
            {selectedImage && (
                <div className="mt-4 border border-gray-600 rounded-md p-2">
                    <p className="text-sm text-gray-400 mb-2">Vista Previa:</p>
                    <img src={selectedImage} alt="Vista previa" className="max-h-40 mx-auto rounded-md" />
                </div>
            )}
        </div>
        
        <div className="flex flex-col gap-4">
            <button 
              onClick={handleSave}
              disabled={!selectedImage || isLoading}
              className="w-full py-2 bg-purple-600 hover:bg-purple-500 rounded-md font-bold transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              Guardar Cambios
            </button>
            <button 
              onClick={handleReset}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 rounded-md font-bold transition-colors"
            >
              Restablecer por Defecto
            </button>
            <button 
              type="button"
              onClick={handleClose}
              className="w-full py-2 bg-gray-600 hover:bg-gray-500 rounded-md font-bold transition-colors"
            >
              Cerrar
            </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default SettingsModal;