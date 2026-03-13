const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middlewares/auth');
const adminMiddleware = require('../middlewares/admin');

// 管理员路由（需要认证和管理员权限）

// 用户管理
router.get('/users', authMiddleware, adminMiddleware, adminController.getAllUsers);
router.post('/users', authMiddleware, adminMiddleware, adminController.createUser);
router.put('/users/:id', authMiddleware, adminMiddleware, adminController.updateUser);
router.delete('/users/:id', authMiddleware, adminMiddleware, adminController.deleteUser);

// 错题管理
router.get('/mistakes', authMiddleware, adminMiddleware, adminController.getAllMistakes);
router.put('/mistakes/:id', authMiddleware, adminMiddleware, adminController.manageMistake);
router.delete('/mistakes/:id', authMiddleware, adminMiddleware, adminController.deleteMistake);

// 操作日志
router.get('/logs', authMiddleware, adminMiddleware, adminController.getAdminLogs);

module.exports = router;