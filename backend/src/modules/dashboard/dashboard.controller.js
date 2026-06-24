const dashboardService = require('./dashboard.service');

const getStats = async (req, res) => {
  try {
    const data = await dashboardService.getStats();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAlertes = async (req, res) => {
  try {
    const data = await dashboardService.getAlertes();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getActiviteRecente = async (req, res) => {
  try {
    const data = await dashboardService.getActiviteRecente();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const getStatsGraphiques = async (req, res) => {
  try {
    const data = await dashboardService.getStatsGraphiques();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats, getAlertes, getActiviteRecente, getStatsGraphiques };