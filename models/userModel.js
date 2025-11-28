// models/userModel.js
const pool = require('../config/db');

module.exports = {
  // 회원가입
  async create(name, pw) {
    const [result] = await pool.query('INSERT INTO users (name, pw) VALUES (?, ?)', [name, pw]);
    return result.insertId;
  },
  
  // 로그인용 (이름으로 찾기)
  async findByName(name) {
    const [rows] = await pool.query('SELECT * FROM users WHERE name = ?', [name]);
    return rows[0];
  }
};