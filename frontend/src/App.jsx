import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Materiels from './pages/Materiels';
import MaterielForm from './pages/MaterielForm';
import Categories from './pages/Categories';
import Domaines from './pages/Domaines';
import Mouvements from './pages/Mouvements';
import Emprunts from './pages/Emprunts';
import Maintenances from './pages/Maintenances';
import Fournisseurs from './pages/Fournisseurs';
import Approvisionnements from './pages/Approvisionnements';
import Rapports from './pages/Rapports';
import Users from './pages/Users';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/materiels" element={<Materiels />} />
        <Route path="/materiels/nouveau" element={<MaterielForm />} />
        <Route path="/materiels/:id/modifier" element={<MaterielForm />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/domaines" element={<Domaines />} />
        <Route path="/mouvements" element={<Mouvements />} />
        <Route path="/emprunts" element={<Emprunts />} />
        <Route path="/maintenances" element={<Maintenances />} />
        <Route path="/fournisseurs" element={<Fournisseurs />} />
        <Route path="/approvisionnements" element={<Approvisionnements />} />
        <Route path="/rapports" element={<Rapports />} />
        <Route path="/utilisateurs" element={<Users />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default App;