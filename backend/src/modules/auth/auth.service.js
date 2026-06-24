const pool = require('../../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const login = async (email, mot_de_passe) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1 AND actif = true`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error('Utilisateur introuvable ou inactif');
  }

  const user = result.rows[0];

  const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
  if (!valid) {
    throw new Error('Mot de passe incorrect');
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      domaine_id: user.domaine_id
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      domaine_id: user.domaine_id
    }
  };
};

module.exports = { login };