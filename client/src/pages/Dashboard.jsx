import { useAuth } from '../context/AuthContext';
import AdminDashboard from './dashboards/AdminDashboard';
import SupervisorDashboard from './dashboards/SupervisorDashboard';
import OperatorDashboard from './dashboards/OperatorDashboard';
import CitizenDashboard from './dashboards/CitizenDashboard';

/**
 * NagarSwach Central Dashboard Gateway
 * Renders role-differentiated dashboard views:
 * - Admin: Executive Municipal City Overview, Macro KPIs, Environmental Impact
 * - Supervisor: Zonal Operations Command, Fleet Deployment, Ward Tracking
 * - Operator: Field Data Entry Workstation, Fast Logging, Today's Summary
 * - Citizen: Green Resident Hub, Eco-Stats, Grievance Tracker, Segregation Guide
 */
export default function Dashboard() {
  const { user } = useAuth();

  switch (user?.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'supervisor':
      return <SupervisorDashboard />;
    case 'operator':
      return <OperatorDashboard />;
    case 'citizen':
      return <CitizenDashboard />;
    default:
      return <AdminDashboard />;
  }
}
