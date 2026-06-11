import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { 
  ArrowLeft, Edit, Trash2, Droplets, 
  Leaf, RefreshCcw, Calendar, History 
} from 'lucide-react';
import { format } from 'date-fns';

const PlantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPlant = async () => {
    try {
      const response = await api.get(`/plants/${id}`);
      setPlant(response.data);
    } catch (err) {
      console.error('Error fetching plant', err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlant();
  }, [id]);

  const handleAction = async (action) => {
    try {
      await api.post(`/plants/${id}/log`, { action });
      fetchPlant();
    } catch (err) {
      alert('Error logging action');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this plant?')) {
      try {
        await api.delete(`/plants/${id}`);
        navigate('/');
      } catch (err) {
        alert('Error deleting plant');
      }
    }
  };

  if (loading) return <div className="text-center py-12">Loading...</div>;
  if (!plant) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-green-700 font-semibold hover:underline">
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>
        <div className="flex gap-2">
          <Link to={`/plants/${id}/edit`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition">
            <Edit size={20} />
          </Link>
          <button onClick={handleDelete} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition">
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <img 
          src={plant.photo_url || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600'} 
          alt={plant.name} 
          className="w-full h-96 md:h-full object-cover"
        />
        <div className="p-8">
          <h1 className="text-3xl font-bold mb-2">{plant.name}</h1>
          <p className="text-lg text-gray-600 italic mb-6">{plant.species}</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-green-50 p-4 rounded-xl">
              <p className="text-xs text-green-800 uppercase font-bold mb-1">Room</p>
              <p className="font-semibold">{plant.room || 'Not specified'}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl">
              <p className="text-xs text-green-800 uppercase font-bold mb-1">Light</p>
              <p className="font-semibold">{plant.light_requirements}</p>
            </div>
          </div>

          <h2 className="font-bold mb-4 flex items-center gap-2">
            <RefreshCcw size={18} />
            Care Actions
          </h2>
          <div className="space-y-3">
            <button 
              onClick={() => handleAction('watering')}
              className="w-full flex items-center justify-between p-4 border border-blue-200 rounded-xl hover:bg-blue-50 transition"
            >
              <div className="flex items-center gap-3 text-blue-700">
                <Droplets size={24} />
                <span className="font-bold text-lg">Water Plant</span>
              </div>
              <span className="text-sm text-gray-500">Every {plant.watering_frequency} days</span>
            </button>
            <button 
              onClick={() => handleAction('fertilizing')}
              className="w-full flex items-center justify-between p-4 border border-orange-200 rounded-xl hover:bg-orange-50 transition"
            >
              <div className="flex items-center gap-3 text-orange-700">
                <Leaf size={24} />
                <span className="font-bold text-lg">Fertilize</span>
              </div>
              <span className="text-sm text-gray-500">Every {plant.fertilizing_frequency} days</span>
            </button>
            <button 
              onClick={() => handleAction('repotting')}
              className="w-full flex items-center justify-between p-4 border border-amber-200 rounded-xl hover:bg-amber-50 transition"
            >
              <div className="flex items-center gap-3 text-amber-900">
                <RefreshCcw size={24} />
                <span className="font-bold text-lg">Repot</span>
              </div>
              <span className="text-sm text-gray-500">Every {plant.repotting_frequency} days</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <History size={24} />
          Care History
        </h2>
        {plant.logs?.length === 0 ? (
          <p className="text-gray-500">No care history logged yet.</p>
        ) : (
          <div className="relative border-l-2 border-green-100 pl-6 space-y-6">
            {plant.logs?.map((log, index) => (
              <div key={log.id} className="relative">
                <div className="absolute -left-[31px] bg-white p-1">
                  <div className={`w-3 h-3 rounded-full ${
                    log.action === 'watering' ? 'bg-blue-500' : 
                    log.action === 'fertilizing' ? 'bg-green-500' : 'bg-amber-700'
                  }`} />
                </div>
                <div className="flex justify-between items-center">
                  <p className="font-bold capitalize">{log.action}</p>
                  <p className="text-sm text-gray-500">{format(new Date(log.timestamp), 'MMM d, yyyy h:mm a')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlantDetail;
