/*
      CRUD 및 작성자정보
 */
const pool = require('../config/db');

module.exports = {
  //게시글 조회 -> 페이지당 5개, offset이 몇번 째 글부터 가져오는지
  async findAll(page = 1, search = '') {
    const limit = 5;
    const offset = (page - 1) * limit;
    
    let whereClause = '';
    let params = [];
    if (search) {
      whereClause = 'WHERE p.title LIKE ?'; // p는 posts 테이블 별칭
      params.push(`%${search}%`);
    }

    // 전체 개수
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as count FROM posts p ${whereClause}`, 
      params
    );
    const totalCount = countResult[0].count;
    const totalPages = Math.ceil(totalCount / limit);

    // JOIN을 통해 작성자 이름(u.name)을 author라는 별칭으로 가져옴
    params.push(limit, offset);
    const [rows] = await pool.query(
      `SELECT p.*, u.name as author 
       FROM posts p 
       LEFT JOIN users u ON p.user_id = u.id 
       ${whereClause} 
       ORDER BY p.id DESC 
       LIMIT ? OFFSET ?`, 
      params
    );

    return { 
  posts: rows, 
  totalPages, 
  currentPage: Number(page), 
  totalCount 
};
  },
  //단일 게시글 조회
  async findById(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('UPDATE posts SET view_count = view_count + 1 WHERE id = ?', [id]);
      
      // 상세 조회 시에도 작성자 이름 가져오기
      const [rows] = await conn.query(
        `SELECT p.*, u.name as author 
         FROM posts p 
         LEFT JOIN users u ON p.user_id = u.id 
         WHERE p.id = ?`, 
        [id]
      );
      
      await conn.commit();
      return rows[0];
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  //작성자 ID(user_id)를 함께 저장
  async create(title, content, userId) {
    const [result] = await pool.query(
      'INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)', 
      [title, content, userId]
    );
    return result.insertId;
  },

  async update(id, title, content) {
    await pool.query('UPDATE posts SET title = ?, content = ? WHERE id = ?', [title, content, id]);
  },

  async delete(id) {
    await pool.query('DELETE FROM posts WHERE id = ?', [id]);
  }
};