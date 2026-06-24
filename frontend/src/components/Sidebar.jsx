import { NavLink } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import {
  LayoutDashboard, Package, Tag, Globe,
  ArrowLeftRight, BookOpen, Wrench,
  Truck, ShoppingCart, FileText, Users
} from 'lucide-react';

const linksComplet = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/materiels', label: 'Matériels', icon: Package },
  { to: '/categories', label: 'Catégories', icon: Tag },
  { to: '/domaines', label: 'Domaines', icon: Globe },
  { to: '/mouvements', label: 'Mouvements', icon: ArrowLeftRight },
  { to: '/emprunts', label: 'Emprunts', icon: BookOpen },
  { to: '/maintenances', label: 'Maintenances', icon: Wrench },
  { to: '/fournisseurs', label: 'Fournisseurs', icon: Truck },
  { to: '/approvisionnements', label: 'Approvisionnements', icon: ShoppingCart },
  { to: '/rapports', label: 'Rapports', icon: FileText },
];

const linksConsultant = [
  { to: '/', label: 'Mon espace', icon: LayoutDashboard },
  { to: '/emprunts', label: 'Mes emprunts', icon: BookOpen },
  { to: '/mouvements', label: 'Mes mouvements', icon: ArrowLeftRight },
];

const Sidebar = () => {
  const { user } = useAuth();
  const links = user?.role === 'consultant' ? linksConsultant : linksComplet;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>Don Bosco</h2>
        <span>Gestion Stock</span>
      </div>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink to="/utilisateurs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Users size={18} />
            <span>Utilisateurs</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;