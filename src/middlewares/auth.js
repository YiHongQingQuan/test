const jwt = require('jsonwebtoken');

// JWT认证中间件
const authenticate = (req, res, next) => {
  try {
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('认证失败: 未提供token或格式错误');
      return res.status(401).json({ error: '未提供认证token' });
    }

    const token = authHeader.split(' ')[1];
    console.log('验证token:', token);

    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('token验证成功:', decoded);

    // 将用户信息添加到请求对象
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      console.error('认证失败: 无效的token', error);
      return res.status(401).json({ error: '无效的token' });
    } else if (error.name === 'TokenExpiredError') {
      console.error('认证失败: token已过期', error);
      return res.status(401).json({ error: 'token已过期' });
    }
    console.error('认证错误:', error);
    return res.status(401).json({ error: '认证失败' });
  }
};

module.exports = authenticate;