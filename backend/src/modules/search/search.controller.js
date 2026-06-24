const searchService = require('./search.service');

const search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(200).json({
        materiels: [], emprunts: [],
        maintenances: [], fournisseurs: [], total: 0
      });
    }
    const results = await searchService.searchGlobal(q.trim());
    res.status(200).json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { search };