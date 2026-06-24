const rapportsService = require('./rapports.service');

const getInventaire = async (req, res) => {
  try {
    const data = await rapportsService.getInventaire(req.query);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMouvements = async (req, res) => {
  try {
    const data = await rapportsService.getMouvements(req.query);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const exportPDF = async (req, res) => {
  try {
    await rapportsService.exportPDF(res, req.query);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const exportExcel = async (req, res) => {
  try {
    await rapportsService.exportExcel(res, req.query);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getInventaire, getMouvements, exportPDF, exportExcel };