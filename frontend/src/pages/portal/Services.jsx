import { useState, useEffect } from 'react';
import { Briefcase, Server, Shield, Headphones, Clock, CheckCircle, ArrowRight } from 'lucide-react';
import api from '../../services/api';

export default function Services() {
  const [services, setServices] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const [userServices, allServices] = await Promise.all([
        api.getMyServices(),
        api.getServices()
      ]);
      setServices(userServices.services || []);
      setAvailableServices(allServices.services || []);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Mis Servicios</h1>
        <p className="text-white/60 text-sm">Gestiona tus servicios contratados</p>
      </div>

      {/* Active Services */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
        {services.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8 text-white/40" />
            </div>
            <p className="text-white/60 mb-2">No tienes servicios activos</p>
            <p className="text-white/40 text-sm">Explora nuestros servicios disponibles abajo</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {services.map((service) => (
              <div key={service.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                    <Server className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{service.name}</h3>
                    <p className="text-sm text-white/50">{service.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">${service.price}/mes</p>
                  <span className="inline-flex items-center gap-1 text-xs text-green-400">
                    <CheckCircle className="w-3 h-3" /> Activo
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Services */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Servicios Disponibles</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableServices.map((service) => (
            <div key={service.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all">
              <h3 className="font-semibold text-white mb-2">{service.name}</h3>
              <p className="text-sm text-white/50 mb-4 line-clamp-2">{service.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-cyan-400">${service.price}<span className="text-sm text-white/50">/{service.billingCycle === 'MONTHLY' ? 'mes' : 'hora'}</span></span>
                <button className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                  Contratar <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
