import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Droplets, Thermometer, Calendar, Plus } from 'lucide-react';
import { formatDistanceToNow, addDays, isPast } from 'date-fns';

const PlantCard = ({ plant, onAction }) => {
  const needsWatering = plant.last_watering 
    ? isPast(addDays(new Date(plant.last_watering), plant.watering_frequency))
    : true;

  return (
    <div className="plant-card">
      <Link to={`/plants/${plant.id}`}>
        <img 
          src={plant.photo_url || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=400'} 
          alt={plant.name} 
          className="plant-img"
        />
      </Link>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-bold text-lg">{plant.name}</h3>
            <p className="text-sm text-gray-600">{plant.species}</p>
          </div>
          <span className={`status-badge ${needsWatering ? 'status-due' : 'status-ok'}`}>
            {needsWatering ? 'Needs Water' : 'Hydrated'}
          </span>
        </div>
        
        <div className="space-y-2 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <Droplets size={16} className="text-blue-500" />
            <span>Water every {plant.watering_frequency} days</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-green-600" />
            <span>Last watered: {plant.last_watering ? formatDistanceToNow(new Date(plant.last_watering), { addSuffix: true }) : 'Never'}</span>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <button 
            onClick={() => onAction(plant.id, 'watering')}
            className="flex-1 bg-blue-100 text-blue-700 py-2 rounded-md font-semibold text-sm hover:bg-blue-200 transition"
          >
            Watered
          </button>
          <Link 
            to={`/plants/${plant.id}`}
            className="flex-1 text-center border border-gray-200 py-2 rounded-md font-semibold text-sm hover:bg-gray-50 transition"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPlants = async () => {
    try {
      const response = await api.get('/plants');
      setPlants(response.data);
    } catch (err) {
      console.error('Error fetching plants', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await api.post(`/plants/${id}/log`, { action });
      fetchPlants();
    } catch (err) {
      console.error('Error logging action', err);
    }
  };

  if (loading) return <div className="text-center py-12">Loading your jungle...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-green-900">My Plants</h1>
          <p className="text-gray-600">You have {plants.length} plants in your collection.</p>
        </div>
        <Link to="/plants/add" className="btn-primary flex items-center gap-2" style={{ width: 'auto' }}>
          <Plus size={20} />
          <span>Add New Plant</span>
        </Link>
      </div>

      {plants.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center border-2 border-dashed border-gray-200">
          <div className="flex justify-center mb-4 text-gray-300">
            <Plus size={64} />
          </div>
          <h2 className="text-xl font-semibold mb-2">No plants yet</h2>
          <p className="text-gray-500 mb-6">Start your collection by adding your first houseplant.</p>
          <Link to="/plants/add" className="btn-primary" style={{ width: 'auto', display: 'inline-block' }}>
            Add Your First Plant
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plants.map(plant => (
            <PlantCard key={plant.id} plant={plant} onAction={handleAction} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
