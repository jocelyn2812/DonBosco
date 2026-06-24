const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(express.json());

const authRoutes = require('./modules/auth/auth.routes');
const usersRoutes = require('./modules/users/users.routes');
const domainesRoutes = require('./modules/domaines/domaines.routes');
const categoriesRoutes = require('./modules/categories/categories.routes');
const materielsRoutes = require('./modules/materiels/materiels.routes');
const mouvementsRoutes = require('./modules/mouvements/mouvements.routes');
const empruntsRoutes = require('./modules/emprunts/emprunts.routes');
const maintenancesRoutes = require('./modules/maintenances/maintenances.routes');
const fournisseursRoutes = require('./modules/fournisseurs/fournisseurs.routes');
const approvisRoutes = require('./modules/approvisionnements/approvisionnements.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const rapportsRoutes = require('./modules/rapports/rapports.routes');
const searchRoutes = require('./modules/search/search.routes');
const notificationsRoutes = require('./modules/notifications/notifications.routes');

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/domaines', domainesRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/materiels', materielsRoutes);
app.use('/api/mouvements', mouvementsRoutes);
app.use('/api/emprunts', empruntsRoutes);
app.use('/api/maintenances', maintenancesRoutes);
app.use('/api/fournisseurs', fournisseursRoutes);
app.use('/api/approvisionnements', approvisRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/rapports', rapportsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationsRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

module.exports = app;