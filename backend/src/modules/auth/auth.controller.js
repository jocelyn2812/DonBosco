const authService = require('./auth.service');

const login = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;

    if (!email || !mot_de_passe) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    const data = await authService.login(email, mot_de_passe);
    res.status(200).json(data);

  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};

const logout = (req, res) => {
  res.status(200).json({ message: 'Déconnexion réussie' });
};

module.exports = { login, logout };