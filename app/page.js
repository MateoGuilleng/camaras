'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [cameras, setCameras] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedCameras = localStorage.getItem('cameras');
      return savedCameras ? JSON.parse(savedCameras) : [];
    }
    return [];
  });
  const [showForm, setShowForm] = useState(false);
  const [cameraName, setCameraName] = useState('');
  const [cameraLink, setCameraLink] = useState('');
  const [controlsLink, setControlsLink] = useState('');
  const [selectedCamera, setSelectedCamera] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cameras', JSON.stringify(cameras));
    }
  }, [cameras]);

  const handleAddCamera = () => setShowForm(true);

  const handleConnect = (e) => {
    e.preventDefault();
    if (cameraName && cameraLink) {
      const newCamera = { id: Date.now(), name: cameraName, camera: cameraLink, controls: controlsLink };
      setCameras([...cameras, newCamera]);
      setCameraName('');
      setCameraLink('');
      setControlsLink('');
      setShowForm(false);
    }
  };

  const handleDeleteCamera = (id) => {
    setCameras(cameras.filter(camera => camera.id !== id));
    if (selectedCamera && selectedCamera.id === id) {
      setSelectedCamera(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6 lg:p-10">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">📹 Sistema de Cámaras</h1>
        <button
          onClick={handleAddCamera}
          className="bg-blue-600 hover:bg-blue-500 transition px-4 py-2 rounded-xl shadow-lg font-medium text-white"
        >
          Añadir Cámara
        </button>
      </header>

      {/* Overlay del Formulario */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleConnect}
            className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
            >
              ✖
            </button>
            <h2 className="text-2xl font-semibold mb-4 text-white">➕ Añadir Nueva Cámara</h2>
            <div>
              <label htmlFor="cameraName" className="block text-sm font-medium mb-1 text-gray-300">
                Nombre de la Cámara
              </label>
              <input
                id="cameraName"
                type="text"
                className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-600 focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"
                value={cameraName}
                onChange={(e) => setCameraName(e.target.value)}
                required
                placeholder="Cámara Sala"
              />
            </div>
            <div>
              <label htmlFor="cameraLink" className="block text-sm font-medium mb-1 text-gray-300">
                Link de la Cámara (Video)
              </label>
              <input
                id="cameraLink"
                type="url"
                className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-600 focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"
                value={cameraLink}
                onChange={(e) => setCameraLink(e.target.value)}
                required
                placeholder="https://192.168.1.77:8080/browserfs.html"
              />
            </div>
            <div>
              <label htmlFor="controlsLink" className="block text-sm font-medium mb-1 text-gray-300">
                Link de Controles (Opcional)
              </label>
              <input
                id="controlsLink"
                type="url"
                className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-600 focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"
                value={controlsLink}
                onChange={(e) => setControlsLink(e.target.value)}
                placeholder="https://192.168.1.77:8080"
              />
            </div>
            <button
              type="submit"
              className="w-full mt-2 bg-green-600 hover:bg-green-500 transition px-4 py-2 rounded-xl shadow-lg font-medium text-white"
            >
              Conectar Cámara
            </button>
          </form>
        </div>
      )}

      {/* Grid de Cámaras */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cameras.map((camera, index) => (
          <div
            key={camera.id}
            className={`relative bg-gray-900 rounded-2xl overflow-hidden shadow-lg border border-gray-700
              ${selectedCamera && selectedCamera.id === camera.id
                ? 'col-span-full row-span-2 md:col-span-2 md:row-span-2 lg:col-span-3 xl:col-span-4 scale-[1.03] shadow-blue-500/80 ring-2 ring-blue-500 z-10'
                : selectedCamera ? 'opacity-30 blur-sm pointer-events-none' : 'hover:shadow-blue-500/50 hover:scale-[1.02] transition-all duration-300 cursor-pointer'}
            `}
            onClick={() => selectedCamera ? setSelectedCamera(null) : setSelectedCamera(camera)}
            style={{ transition: 'all 0.3s ease-in-out' }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation(); // Prevent card click event from firing
                handleDeleteCamera(camera.id);
              }}
              className="absolute top-3 right-3 bg-red-600 hover:bg-red-500 text-white rounded-full p-2 text-xs font-bold z-20"
            >
              ✖
            </button>
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-2 text-white">{camera.name}</h3>
              <div className="aspect-video rounded-lg overflow-hidden mb-3 border border-gray-700">
                <iframe
                  src={camera.camera}
                  title={`Camera ${camera.name}`}
                  className="w-full h-full object-cover"
                  allow="autoplay; camera; microphone"
                  sandbox="allow-scripts allow-same-origin allow-presentation"
                ></iframe>
              </div>
              {camera.controls && (
                <div className="aspect-video rounded-lg overflow-hidden border border-gray-700">
                  <h4 className="text-md font-medium mb-2 text-gray-300">Controles</h4>
                  <iframe
                    src={camera.controls}
                    title={`Controls for ${camera.name}`}
                    className="w-full h-full object-cover"
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                  ></iframe>
                </div>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
