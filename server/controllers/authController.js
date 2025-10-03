const User = require('../models/User');

// 회원가입
exports.signup = async (req, res) => {
    const { username, password, password_2, userbirth, userid, useraddress, email } = req.body;

    if (!username || !password || !password_2 || !userbirth || !userid || !useraddress || !email) {
        return res.status(400).json({ message: '모든 필드를 입력해주세요.' });
    }
    if (password !== password_2) {
        return res.status(400).json({ message: '비밀번호가 일치하지 않습니다.' });
    }

    try {
        const existingUser = await User.findOne({ $or: [{ userid }, { email }] });
        if (existingUser) {
            return res.status(400).json({ message: '이미 등록된 아이디 또는 이메일입니다.' });
        }

        const newUser = new User({ username, password, userbirth, userid, useraddress, email });
        await newUser.save();

        res.status(201).json({ message: '회원가입이 완료되었습니다. 로그인해주세요.' });
    } catch (error) {
        res.status(500).json({ message: '서버 오류 발생', error: error.message });
    }
};

// 로그인
exports.login = async (req, res) => {
    const { userid, password } = req.body;
    try {
        const user = await User.findOne({ userid });
        if (!user) return res.status(401).json({ message: '존재하지 않는 아이디입니다.' });

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(401).json({ message: '비밀번호가 올바르지 않습니다.' });

        req.session.userId = user._id;
        req.session.username = user.username;
        req.session.userid = user.userid;

        res.status(200).json({ message: '로그인 성공', user: { username: user.username, userid: user.userid } });
    } catch (error) {
        res.status(500).json({ message: '서버 오류 발생', error: error.message });
    }
};

// 로그아웃
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ message: '로그아웃 실패' });
        res.clearCookie('connect.sid');
        res.status(200).json({ message: '로그아웃 성공' });
    });
};

// 세션 확인
exports.checkUser = (req, res) => {
    if (req.session.userId) {
        res.json({ user: { id: req.session.userId, username: req.session.username, userid: req.session.userid } });
    } else {
        res.status(401).json({ user: null });
    }
};

// 아이디 중복 체크
exports.checkUserId = async (req, res) => {
    const { userid } = req.body;
    if (!userid) {
        return res.status(400).json({ message: '아이디를 입력해주세요.' });
    }
    try {
        const user = await User.findOne({ userid });
        res.json({ available: !user });
    } catch (error) {
        res.status(500).json({ message: '서버 오류 발생', error: error.message });
    }
};

// 아이디 찾기
exports.findId = async (req, res) => {
    const { username, userbirth } = req.body;
    if (!username || !userbirth) {
        return res.status(400).json({ message: '이름과 생년월일을 입력해주세요.' });
    }
    try {
        const user = await User.findOne({ username, userbirth });
        if (!user) {
            return res.status(404).json({ message: '일치하는 사용자 정보가 없습니다.' });
        }
        res.json({ userid: user.userid });
    } catch (error) {
        res.status(500).json({ message: '서버 오류 발생', error: error.message });
    }
};

// 비밀번호 찾기
exports.findPassword = async (req, res) => {
    const { userid, email } = req.body;
    if (!userid || !email) {
        return res.status(400).json({ message: '아이디와 이메일을 입력해주세요.' });
    }
    try {
        const user = await User.findOne({ userid, email });
        if (!user) {
            return res.status(404).json({ message: '일치하는 사용자 정보가 없습니다.' });
        }
        // 실제 서비스라면 이메일 발송 로직 필요
        res.json({
            message: '일치하는 정보를 찾았습니다. 실제 서비스라면 이메일로 비밀번호 재설정 링크가 전송됩니다.',
        });
    } catch (error) {
        res.status(500).json({ message: '서버 오류 발생', error: error.message });
    }
};
