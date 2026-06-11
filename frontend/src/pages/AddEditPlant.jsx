import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { ArrowLeft, Save } from 'lucide-react';

const AddEditPlant = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    species: '',
    room: '',
    watering_frequency: 7,
    fertilizing_frequency: 30,
    repotting_frequency: 365,
    light_requirements: 'Bright Indirect',
    photo_url: ''
  });
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      const fetchPlant = async () => {
        try {
          const response = await api.get(`/plants/${id}`);
          setFormData(response.data);
        } catch (err) {
          setError('Failed to fetch plant details');
        } finally {
          setLoading(false);
        }
      };
      fetchPlant();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('frequency') ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await api.put(`/plants/${id}`, formData);
      } else {
        await api.post('/plants', formData);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save plant');
    }
  };

  if (loading) return <div className="text-center py-12">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-green-700 font-semibold mb-6 hover:underline"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="bg-white p-8 rounded-xl shadow-md">
        <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Plant' : 'Add New Plant'}</h1>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Plant Name*</label>
              <input 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Bessie"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Species</label>
              <input 
                name="species"
                value={formData.species}
                onChange={handleChange}
                placeholder="e.g. Monstera Deliciosa"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Room</label>
              <input 
                name="room"
                value={formData.room}
                onChange={handleChange}
                placeholder="e.g. Living Room"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Light Requirements</label>
              <select 
                name="light_requirements"
                value={formData.light_requirements}
                onChange={handleChange}
                className="w-full p-2 border rounded-md mt-1"
              >
                <option>Low Light</option>
                <option>Partial Shade</option>
                <option>Bright Indirect</option>
                <option>Full Sun</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium">Water every (days)</label>
              <input 
                type="number"
                name="watering_frequency"
                value={formData.watering_frequency}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Fertilize every (days)</label>
              <input 
                type="number"
                name="fertilizing_frequency"
                value={formData.fertilizing_frequency}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Repot every (days)</label>
              <input 
                type="number"
                name="repotting_frequency"
                value={formData.repotting_frequency}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">Photo URL</label>
            <input 
              name="photo_url"
              value={formData.photo_url}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>

          <div className="pt-6">
            <button type="submit" className="btn-primary flex items-center justify-center gap-2">
              <Save size={20} />
              {isEdit ? 'Update Plant' : 'Save Plant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditPlant;
