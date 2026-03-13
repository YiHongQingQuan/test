const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticate = require('../middlewares/auth');

// 注册
router.post('/register', authController.register);

// 登录
router.post('/login', authController.login);

// 获取当前用户信息（需要认证）
router.get('/me', authenticate, authController.getCurrentUser);

// 修改密码（需要认证）
router.put('/password', authenticate, authController.updatePassword);

// 修改用户信息（需要认证）
router.put('/profile', authenticate, authController.updateUser);

module.exports = router;