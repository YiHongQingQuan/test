const express = require('express');
const router = express.Router();
const mistakeController = require('../controllers/mistakeController');
const authMiddleware = require('../middlewares/auth');

// 创建错题
router.post('/', authMiddleware, mistakeController.createMistake);

// 获取当前用户的错题列表
router.get('/', authMiddleware, mistakeController.getMistakes);

// 获取单个错题详情
router.get('/:id', authMiddleware, mistakeController.getMistake);

// 更新错题
router.put('/:id', authMiddleware, mistakeController.updateMistake);

// 删除错题
router.delete('/:id', authMiddleware, mistakeController.deleteMistake);

// 获取错题统计
router.get('/stats', authMiddleware, mistakeController.getMistakeStats);

module.exports = router;