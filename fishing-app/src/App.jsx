import React, { useState, useEffect } from 'react';
import { fishDatabase, regionCoordinates } from './fishData.js';

const FishingApp = () => {
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedFish, setSelectedFish] = useState('');
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  const [fishInfo, setFishInfo] = useState(null);

  useEffect(() => {
    // Initialize map
    if (!map) {
      const leafletMap = L.map('map').setView([40.0, -100.0], 2);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(leafletMap);

      leafletMap.on('click', function(e) {
        handleMapClick(e.latlng);
      });

      setMap(leafletMap);
    }
  }, []);

  const handleMapClick = (latlng) => {
    // Remove existing marker
    if (marker) {
      map.removeLayer(marker);
    }

    // Add new marker
    const newMarker = L.marker([latlng.lat, latlng.lng]).addTo(map);
    setMarker(newMarker);

    // Determine region based on coordinates
    const region = getRegionFromCoordinates(latlng);
    setSelectedRegion(region);
    setSelectedFish('');
    setFishInfo(null);
  };

  const getRegionFromCoordinates = (latlng) => {
    if (latlng.lat > 20 && latlng.lat < 70 && latlng.lng > -170 && latlng.lng < -50) {
      return 'North America';
    } else if (latlng.lat > 35 && latlng.lat < 70 && latlng.lng > -10 && latlng.lng < 40) {
      return 'Europe';
    } else if (latlng.lat > -10 && latlng.lat < 50 && latlng.lng > 60 && latlng.lng < 150) {
      return 'Asia';
    }
    return 'North America'; // Default
  };

  const handleFishSelection = (fishName) => {
    setSelectedFish(fishName);
    if (selectedRegion && fishDatabase[selectedRegion][fishName]) {
      setFishInfo(fishDatabase[selectedRegion][fishName]);
    }
  };

  const getFishForRegion = () => {
    if (!selectedRegion || !fishDatabase[selectedRegion]) return [];
    return Object.keys(fishDatabase[selectedRegion]);
  };

  const focusOnRegion = (region) => {
    if (map && regionCoordinates[region]) {
      const coords = regionCoordinates[region];
      map.setView([coords.lat, coords.lng], coords.zoom);
    }
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8 wave-animation">
          <h1 className="text-5xl font-bold text-blue-300 mb-2">🎣 Fishing Companion</h1>
          <p className="text-blue-200 text-lg">Click on the map to select your fishing area</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Map Section */}
          <div className="glass-effect rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-blue-300 mb-4">📍 Select Fishing Location</h2>
            <div id="map" className="mb-4"></div>
            
            {selectedRegion && (
              <div className="mt-4 p-4 bg-blue-900/30 rounded-lg">
                <p className="text-blue-200 mb-2">
                  <span className="font-semibold">Selected Region:</span> {selectedRegion}
                </p>
                <button
                  onClick={() => focusOnRegion(selectedRegion)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Focus on {selectedRegion}
                </button>
              </div>
            )}
          </div>

          {/* Fish Selection Section */}
          <div className="glass-effect rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-blue-300 mb-4">🐟 Select Fish Species</h2>
            
            {selectedRegion ? (
              <div>
                <select
                  value={selectedFish}
                  onChange={(e) => handleFishSelection(e.target.value)}
                  className="w-full p-3 bg-slate-800 text-blue-200 border border-blue-500/30 rounded-lg focus:outline-none focus:border-blue-400"
                >
                  <option value="">Choose a fish species...</option>
                  {getFishForRegion().map(fish => (
                    <option key={fish} value={fish}>{fish}</option>
                  ))}
                </select>

                {selectedFish && fishInfo && (
                  <div className="mt-6 space-y-4">
                    <div className="p-4 bg-blue-800/20 rounded-lg">
                      <h3 className="text-xl font-semibold text-blue-300 mb-3">🎯 {selectedFish}</h3>
                      
                      {/* Best Times */}
                      <div className="mb-4">
                        <h4 className="text-lg font-medium text-blue-200 mb-2">⏰ Best Times to Fish</h4>
                        <ul className="list-disc list-inside text-blue-100">
                          {fishInfo.bestTimes.map((time, index) => (
                            <li key={index}>{time}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Best Temperatures */}
                      <div className="mb-4">
                        <h4 className="text-lg font-medium text-blue-200 mb-2">🌡️ Optimal Water Temperatures</h4>
                        <div className="grid grid-cols-2 gap-2 text-blue-100">
                          {Object.entries(fishInfo.bestTemperatures).map(([season, temp]) => (
                            <div key={season} className="text-sm">
                              <span className="font-medium capitalize">{season}:</span> {temp}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Lures */}
                      <div className="mb-4">
                        <h4 className="text-lg font-medium text-blue-200 mb-2">🎣 Recommended Lures</h4>
                        <ul className="list-disc list-inside text-blue-100 text-sm">
                          {fishInfo.lures.map((lure, index) => (
                            <li key={index}>{lure}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Bait */}
                      <div>
                        <h4 className="text-lg font-medium text-blue-200 mb-2">🪱 Best Bait Options</h4>
                        <ul className="list-disc list-inside text-blue-100 text-sm">
                          {fishInfo.bait.map((bait, index) => (
                            <li key={index}>{bait}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-blue-200">📍 Please select a location on the map first</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-8 glass-effect rounded-lg p-6">
          <h2 className="text-2xl font-semibold text-blue-300 mb-4">💡 Quick Fishing Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-800/20 rounded-lg">
              <h3 className="font-medium text-blue-200 mb-2">🌅 Early Morning</h3>
              <p className="text-sm text-blue-100">Fish are often most active during low light conditions when they feed.</p>
            </div>
            <div className="p-4 bg-blue-800/20 rounded-lg">
              <h3 className="font-medium text-blue-200 mb-2">🌡️ Water Temperature</h3>
              <p className="text-sm text-blue-100">Different fish species prefer different temperature ranges for optimal feeding.</p>
            </div>
            <div className="p-4 bg-blue-800/20 rounded-lg">
              <h3 className="font-medium text-blue-200 mb-2">🎯 Match the Hatch</h3>
              <p className="text-sm text-blue-100">Use lures and bait that mimic the natural food sources in your fishing area.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FishingApp;
