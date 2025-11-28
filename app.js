const express = require('express');
const path = require('path');
const morgan = require('morgan');
const session = require('express-session'); // 세션 미들웨어

// [변경] homeRoutes 삭제됨 -> 불러오지 않음
// [변경] 홈 화면에서 게시글 개수를 세기 위해 모델 직접 불러오기
const postModel = require('./models/postModel'); 

const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 뷰 엔진 설정
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 미들웨어
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 세션 설정
app.use(session({
  secret: 'my-secret-key', // 배포 시엔 복잡한 값으로 변경
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// 전역 유저 설정 (모든 뷰에서 user 변수 사용 가능하게)
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// [중요] 홈 라우트('/') 처리 로직을 여기로 통합
app.get('/', async (req, res, next) => {
  try {
    // 게시글 전체 개수만 가져와서 홈 화면에 전달
    const { totalCount } = await postModel.findAll(1, '');
    res.render('home', { title: '홈', notesCount: totalCount });
  } catch (err) {
    next(err); // 에러 발생 시 500 핸들러로 이동
  }
});

// 라우터 등록
app.use('/posts', postRoutes);
app.use('/auth', authRoutes);

// 404 핸들러
app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Not Found' });
});

// 500 핸들러
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('500', { title: '서버 오류', error: err });
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});