// 管理员权限中间件
const authorizeAdmin = (req, res, next) => {
  try {
    // 检查用户是否登录
    if (!req.user) {
      return res.status(401).json({ error: '未认证' });
    }

    // 检查用户是否为管理员
    if (req.user.role !== 'admin') {
      console.error('权限错误: 用户', req.user.username, '尝试访问管理员功能');
      return res.status(403).json({ error: '无权限访问' });
    }

    next();
  } catch (error) {
    console.error('管理员权限验证错误:', error);
    return res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = authorizeAdmin;