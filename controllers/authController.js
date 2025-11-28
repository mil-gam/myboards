/*
회원가입, 로그인, 로그아웃 기능을 담당
추후 개발시 pw -> 암호화하여 저장 요망
*/
const userModel = require('../models/userModel');


// 회원가입 폼
exports.showRegister = (req, res) => {
  res.render('auth/register', { title: '회원가입' });
};

// 회원가입 처리
exports.register = async (req, res) => {
  const { name, pw } = req.body;
  try {
    // userModel에 있는 insert문 처리
    await userModel.create(name, pw);
    res.redirect('/auth/login'); // 가입 성공 시 로그인 페이지로
  } catch (err) {
    console.error(err);
    res.status(500).send('회원가입 오류 (중복된 닉네임일 수 있습니다)');
  }
};

// 로그인 폼
exports.showLogin = (req, res) => {
  res.render('auth/login', { title: '로그인' });
};

// 로그인 처리
exports.login = async (req, res) => {
  const { name, pw } = req.body;
  try {
    //userModel에 있는 select구문을 처리. 비교를위함
    const user = await userModel.findByName(name);
    if (user && user.pw === pw) {
      // 로그인 성공: 세션에 유저 정보 저장
      req.session.user = { id: user.id, name: user.name };
      req.session.save(() => {
        res.redirect('/');
      });
    } else {
      res.status(401).send('<script>alert("아이디 또는 비번이 틀렸습니다."); history.back();</script>');
    }
  } catch (err) {
    res.status(500).render('500');
  }
};

// 로그아웃
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};