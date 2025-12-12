import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Ticket, 
  FileText, 
  Briefcase, 
  MessageCircle,
  Plus,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Shield,
  Server,
  Activity,
  RefreshCw,
  X
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useAuthStore } from '../../stores/authStore';
import api from '../../services/api';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    openTickets: 0,
    pendingInvoices: 0,
    totalPendingAmount: 0,
    activeServices: 0
  });
  const [recentTickets, setRecentTickets] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [ticketsByMonth, setTicketsByMonth] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Cargar tickets
      const ticketsData = await api.getTickets({ limit: 10 });
      const tickets = ticketsData.tickets || [];
      setRecentTickets(tickets.slice(0, 5));
      
      // Calcular tickets abiertos
      const openTickets = tickets.filter(t => 
        ['OPEN', 'IN_PROGRESS', 'WAITING_CLIENT'].includes(t.status)
      ).length;

      // Cargar facturas
      let invoices = [];
      let pendingInvoices = 0;
      let totalPendingAmount = 0;
      let paidCount = 0;
      let overdueCount = 0;
      
      try {
        const invoicesData = await api.getInvoices();
        invoices = invoicesData.invoices || [];
        pendingInvoices = invoices.filter(i => i.status === 'PENDING').length;
        totalPendingAmount = invoices
          .filter(i => i.status === 'PENDING')
          .reduce((sum, i) => sum + i.amount, 0);
        paidCount = invoices.filter(i => i.status === 'PAID').length;
        overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;
      } catch (e) {
        console.log('No invoices yet');
      }

      // Cargar servicios
      let activeServices = 0;
      try {
        const servicesData = await api.getMyServices();
        activeServices = (servicesData.services || []).filter(s => s.status === 'ACTIVE').length;
      } catch (e) {
        console.log('No services yet');
      }

      setStats({
        openTickets,
        pendingInvoices,
        totalPendingAmount,
        activeServices
      });

      // Datos para gráfico de pagos
      setPaymentStatus([
        { name: 'Pagadas', value: paidCount || 0, color: '#10b981' },
        { name: 'Pendientes', value: pendingInvoices || 0, color: '#f59e0b' },
        { name: 'Vencidas', value: overdueCount || 0, color: '#ef4444' },
      ]);

      // Calcular tickets por mes (últimos 6 meses)
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const now = new Date();
      const monthsData = [];
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthTickets = tickets.filter(t => {
          const ticketDate = new Date(t.createdAt);
          return ticketDate.getMonth() === date.getMonth() && 
                 ticketDate.getFullYear() === date.getFullYear();
        });
        const resolvedTickets = monthTickets.filter(t => 
          ['RESOLVED', 'CLOSED'].includes(t.status)
        );
        
        monthsData.push({
          month: monthNames[date.getMonth()],
          tickets: monthTickets.length,
          resolved: resolvedTickets.length
        });
      }
      setTicketsByMonth(monthsData);

      // Actividad reciente basada en tickets reales
      const activity = tickets.slice(0, 5).map(t => ({
        id: t.id,
        type: 'ticket',
        action: `Ticket: ${t.title}`,
        time: formatTimeAgo(t.updatedAt),
        icon: t.status === 'RESOLVED' || t.status === 'CLOSED' ? CheckCircle : Ticket,
        color: t.status === 'RESOLVED' || t.status === 'CLOSED' ? 'text-green-400' : 'text-yellow-400'
      }));
      setRecentActivity(activity);

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `Hace ${diffMins} minutos`;
    if (diffHours < 24) return `Hace ${diffHours} horas`;
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return date.toLocaleDateString('es');
  };

  const statCards = [
    {
      label: 'Tickets Abiertos',
      value: stats.openTickets,
      icon: Ticket,
      trend: stats.openTickets === 0 ? 'Sin tickets pendientes' : `${stats.openTickets} pendiente${stats.openTickets > 1 ? 's' : ''}`,
      trendUp: stats.openTickets === 0,
      iconColor: 'text-yellow-400',
      link: '/portal/tickets'
    },
    {
      label: 'Facturas Pendientes',
      value: stats.pendingInvoices,
      icon: FileText,
      trend: stats.totalPendingAmount > 0 ? `$${stats.totalPendingAmount.toFixed(2)} total` : 'Al día',
      trendUp: stats.pendingInvoices === 0,
      iconColor: 'text-red-400',
      link: '/portal/invoices'
    },
    {
      label: 'Servicios Activos',
      value: stats.activeServices,
      icon: Briefcase,
      trend: stats.activeServices > 0 ? 'Todo operacional' : 'Sin servicios',
      trendUp: stats.activeServices > 0,
      iconColor: 'text-green-400',
      link: '/portal/services'
    },
    {
      label: 'Uptime del Mes',
      value: '99.9%',
      icon: Activity,
      trend: 'Excelente',
      trendUp: true,
      iconColor: 'text-cyan-400',
      link: '/portal/services'
    }
  ];

  const getStatusBadge = (status) => {
    const styles = {
      OPEN: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
      IN_PROGRESS: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
      WAITING_CLIENT: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
      RESOLVED: 'bg-green-500/20 text-green-300 border border-green-500/30',
      CLOSED: 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
    };
    const labels = {
      OPEN: 'Abierto',
      IN_PROGRESS: 'En Progreso',
      WAITING_CLIENT: 'Esperando',
      RESOLVED: 'Resuelto',
      CLOSED: 'Cerrado'
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/70">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">
            {getGreeting()}, {user?.name?.split(' ')[0]} 
          </h1>
          <p className="text-white/60">Aquí tienes el resumen de tu cuenta</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={loadDashboardData}
            className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white transition-all"
            title="Actualizar datos"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <Link 
            to="/portal/tickets/new"
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#1a237e] rounded-lg font-semibold hover:bg-white/90 transition-all shadow-lg"
          >
            <Plus className="w-5 h-5" />
            NUEVO TICKET
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link 
              key={index}
              to={stat.link}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-white/60 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center ${stat.iconColor}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                {stat.trendUp !== null && (
                  stat.trendUp 
                    ? <TrendingUp className="w-4 h-4 text-green-400" />
                    : <TrendingDown className="w-4 h-4 text-red-400" />
                )}
                <span className={`text-sm ${stat.trendUp ? 'text-green-400' : stat.trendUp === false ? 'text-red-400' : 'text-white/60'}`}>
                  {stat.trend}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Tickets Chart */}
        <div className="lg:col-span-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">Tickets por Mes</h3>
              <p className="text-sm text-white/50">Últimos 6 meses</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-cyan-500" />
                <span className="text-white/60">Creados</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-white/60">Resueltos</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={ticketsByMonth}>
              <defs>
                <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Area type="monotone" dataKey="tickets" stroke="#06b6d4" fillOpacity={1} fill="url(#colorTickets)" strokeWidth={2} />
              <Area type="monotone" dataKey="resolved" stroke="#10b981" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Status Pie Chart */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-2">Estado de Pagos</h3>
          <p className="text-sm text-white/50 mb-4">Distribución de facturas</p>
          {paymentStatus.some(p => p.value > 0) ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={paymentStatus.filter(p => p.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {paymentStatus.filter(p => p.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px',
                      color: '#fff'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {paymentStatus.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-white/60">{item.name} ({item.value})</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-[200px] text-white/50">
              <FileText className="w-12 h-12 mb-2 opacity-50" />
              <p className="text-sm">Sin facturas todavía</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4">Actividad Reciente</h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 ${activity.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{activity.action}</p>
                      <p className="text-xs text-white/50">{activity.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-white/50">
              <Activity className="w-12 h-12 mb-2 opacity-50" />
              <p className="text-sm">Sin actividad reciente</p>
            </div>
          )}
          {recentActivity.length > 0 && (
            <Link 
              to="/portal/tickets" 
              className="block w-full mt-4 py-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors text-center"
            >
              Ver todos los tickets
            </Link>
          )}
        </div>

        {/* Services Summary */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Mis Servicios</h3>
            <Calendar className="w-5 h-5 text-white/50" />
          </div>
          {stats.activeServices > 0 ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl border bg-green-500/10 border-green-500/30">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{stats.activeServices} servicio{stats.activeServices > 1 ? 's' : ''} activo{stats.activeServices > 1 ? 's' : ''}</p>
                    <p className="text-xs text-white/50 mt-1">Todo operacional</p>
                  </div>
                  <span className="text-sm font-semibold text-green-400">✓</span>
                </div>
              </div>
              <Link 
                to="/portal/services"
                className="block w-full py-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors text-center"
              >
                Ver detalles
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-white/50">
              <Server className="w-12 h-12 mb-2 opacity-50" />
              <p className="text-sm mb-4">Sin servicios activos</p>
              <Link 
                to="/portal/services"
                className="text-sm text-cyan-400 hover:text-cyan-300"
              >
                Explorar servicios
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-4">Acciones Rápidas</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link 
              to="/portal/tickets/new"
              className="p-4 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all"
            >
              <Ticket className="w-6 h-6 text-cyan-400 mb-2" />
              <p className="text-sm font-medium text-white">Nuevo Ticket</p>
            </Link>
            <Link 
              to="/portal/support"
              className="p-4 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all"
            >
              <MessageCircle className="w-6 h-6 text-cyan-400 mb-2" />
              <p className="text-sm font-medium text-white">Chat AI</p>
            </Link>
            <Link 
              to="/portal/invoices"
              className="p-4 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all"
            >
              <DollarSign className="w-6 h-6 text-cyan-400 mb-2" />
              <p className="text-sm font-medium text-white">Pagar Factura</p>
            </Link>
            <Link 
              to="/portal/services"
              className="p-4 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all"
            >
              <Shield className="w-6 h-6 text-cyan-400 mb-2" />
              <p className="text-sm font-medium text-white">Servicios</p>
            </Link>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-white/50 mb-3">Certificaciones</p>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-xs text-cyan-400">HIPAA</span>
              <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-xs text-cyan-400">FedRAMP</span>
              <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-xs text-cyan-400">CJIS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tickets Table */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h3 className="font-semibold text-white">Tickets Recientes</h3>
            <p className="text-sm text-white/50">Últimas solicitudes de soporte</p>
          </div>
          <Link to="/portal/tickets" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            Ver todos
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentTickets.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-8 h-8 text-white/40" />
            </div>
            <p className="text-white/60 mb-4">No tienes tickets todavía</p>
            <Link 
              to="/portal/tickets/new" 
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#1a237e] rounded-lg font-semibold hover:bg-white/90 transition-all"
            >
              <Plus className="w-4 h-4" />
              Crear Primer Ticket
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-white/50 border-b border-white/10">
                  <th className="px-6 py-3 font-medium">Ticket</th>
                  <th className="px-6 py-3 font-medium">Categoría</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium">Fecha</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{ticket.title}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/60">{ticket.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(ticket.status)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/50">
                        {new Date(ticket.createdAt).toLocaleDateString('es')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Link 
                        to={`/portal/tickets/${ticket.id}`}
                        className="text-cyan-400 hover:text-cyan-300 text-sm"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}