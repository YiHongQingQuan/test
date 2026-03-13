const express = require('express');
const router = express.Router();
const mistakeController = require('../controllers/mistakeController');
const authenticate = require('../middlewares/auth');

// 所有错题相关路由都需要认证
router.use(authenticate);

// 创建错题
router.post('/', mistakeController.createMistake);

// 获取用户的错题列表
router.get('/', mistakeController.getMistakes);

// 获取单个错题
router.get('/:id', mistakeController.getMistake);

// 更新错题
router.put('/:id', mistakeController.updateMistake);

// 删除错题
router.delete('/:id', mistakeController.deleteMistake);

// 获取用户的错题统计
router.get('/stats/summary', mistakeController.getMistakeStats);

module.exports = router;