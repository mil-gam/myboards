const express = require('express');
const router = express.Router();

//
const postController = require('../controllers/postController'); 

// 아래 함수 이름들도 postController.js에 정의된 이름(listPosts, createPost 등)과 일치해야 합니다.
router.get('/', postController.listPosts);            // 목록 조회
router.get('/new', postController.showNewForm);       // 글쓰기 
router.post('/', postController.createPost);          // 글 등록
router.get('/:id', postController.showPost);          // 상세 조회
router.get('/:id/edit', postController.showEditForm); // 수정 
router.post('/:id/update', postController.updatePost);// 수정 처리
router.post('/:id/delete', postController.deletePost);// 삭제 처리

module.exports = router;