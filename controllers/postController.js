const postModel = require('../models/postModel');

/* 
게시글 관련된 기능을 담당하는 코드

라우터에서 발생하는 try-catch에서 발생한 에러를 next(err)로EXpress
전역 에러 핸들러(app.js의 500)로 넘겨주는 에러 처리 자동화 함수
-AI이용-
작동방식: const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
postController.js에서만 사용함
req->요청정보, res->응답객체, next->다음 미들웨어 호출 함수
라우터를 정의 후 res.status().render();로 렌더링 할 페이지 설정함
*/
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

//게시물 목록에 관한내용
exports.listPosts = wrap(async (req, res) => {
  const page = req.query.page || 1;
  const search = req.query.search || '';
  const result = await postModel.findAll(page, search);
  
  res.render('posts/index', { 
    title: '자유 게시판', 
    ...result, // 한번에 변수 여러개를 전달하는 방식의 코드 -> 잘모르겠어서 따로 공부하겠습니다!
    search 
  });
});

//새 글 작성
exports.showNewForm = (req, res) => {
  res.render('posts/new', { title: '새 글 쓰기' });
};

//새 게시물 저장
exports.createPost = wrap(async (req, res) => {
  const { title, content } = req.body;
  if (!req.session.user) {
    //try-catch대신 사용해서 에러->403으로 보내주세요~!
    return res.status(403).send('<script>alert("로그인 필요"); location.href="/auth/login";</script>');
  }
  await postModel.create(title, content, req.session.user.id);
  res.redirect('/posts');
});

//게시물 상세표시
exports.showPost = wrap(async (req, res) => {
  const post = await postModel.findById(req.params.id);
  if (!post) return res.status(404).render('404');
  res.render('posts/show', { title: post.title, post });
});

//게시글 수정
exports.showEditForm = wrap(async (req, res) => {
  const post = await postModel.findById(req.params.id);
  if (!post) return res.status(404).render('404');
  // 본인 확인 로직 추가 가능
  res.render('posts/edit', { title: '글 수정', post });
});

//게시글 수정저장
exports.updatePost = wrap(async (req, res) => {
  const { title, content } = req.body;
  await postModel.update(req.params.id, title, content);
  res.redirect(`/posts/${req.params.id}`);
});

//게시글 삭제
exports.deletePost = wrap(async (req, res) => {
  await postModel.delete(req.params.id);
  res.redirect('/posts');
});