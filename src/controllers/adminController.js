const User = require('../models/User');
const Mistake = require('../models/Mistake');
const AdminLog = require('../models/AdminLog');
const Joi = require('joi');

// 验证规则
const userSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').optional()
});

// 记录管理员操作
const logAdminAction = async (adminId, action, targetId, details, req) => {
  try {
    const log = new AdminLog({
      adminId,
      action,
      targetId,
      details,
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown'
    });
    await log.save();
  } catch (error) {
    console.error('记录管理员操作失败:', error);
  }
};

// 获取所有用户
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({ users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 创建用户
const createUser = async (req, res) => {
  try {
    const { error } = userSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, password, role = 'user' } = req.body;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: '用户名已存在' });
    }

    // 创建新用户
    const user = new User({ username, password, role });
    await user.save();

    // 记录操作
    await logAdminAction(req.user.id, 'createUser', user._id, `创建用户: ${username}, 角色: ${role}`, req);

    res.status(201).json({ message: '用户创建成功', user: { id: user._id, username: user.username, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 更新用户
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = userSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, password, role } = req.body;

    // 检查用户是否存在
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 检查用户名是否被其他用户使用
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ error: '用户名已存在' });
      }
    }

    // 更新用户信息
    if (username) user.username = username;
    if (password) user.password = password;
    if (role) user.role = role;
    user.updatedAt = Date.now();

    await user.save();

    // 记录操作
    await logAdminAction(req.user.id, 'updateUser', user._id, `更新用户: ${user.username}`, req);

    res.status(200).json({ message: '用户更新成功', user: { id: user._id, username: user.username, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 删除用户
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查用户是否存在
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 禁止删除管理员账号
    if (user.username === 'mistake_admin') {
      return res.status(400).json({ error: '禁止删除管理员账号' });
    }

    // 删除用户的所有错题
    await Mistake.deleteMany({ userId: id });

    // 删除用户
    await user.deleteOne();

    // 记录操作
    await logAdminAction(req.user.id, 'deleteUser', id, `删除用户: ${user.username}`, req);

    res.status(200).json({ message: '用户删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 获取所有错题
const getAllMistakes = async (req, res) => {
  try {
    const { page = 1, limit = 20, userId } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (userId) {
      query.userId = userId;
    }

    const mistakes = await Mistake.find(query)
      .skip(skip)
      .limit(limit)
      .populate('userId', 'username');

    const total = await Mistake.countDocuments(query);

    res.status(200).json({
      mistakes,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 管理错题
const manageMistake = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查错题是否存在
    const mistake = await Mistake.findById(id);
    if (!mistake) {
      return res.status(404).json({ error: '错题不存在' });
    }

    // 更新错题
    Object.assign(mistake, req.body);
    mistake.updatedAt = Date.now();
    await mistake.save();

    // 记录操作
    await logAdminAction(req.user.id, 'updateMistake', id, `更新错题: ${mistake.questionStem.substring(0, 50)}...`, req);

    res.status(200).json({ message: '错题更新成功', mistake });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 删除错题
const deleteMistake = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查错题是否存在
    const mistake = await Mistake.findById(id);
    if (!mistake) {
      return res.status(404).json({ error: '错题不存在' });
    }

    // 删除错题
    await mistake.deleteOne();

    // 记录操作
    await logAdminAction(req.user.id, 'deleteMistake', id, `删除错题: ${mistake.questionStem.substring(0, 50)}...`, req);

    res.status(200).json({ message: '错题删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 获取管理员操作日志
const getAdminLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const logs = await AdminLog.find()
      .skip(skip)
      .limit(limit)
      .populate('adminId', 'username')
      .sort({ createdAt: -1 });

    const total = await AdminLog.countDocuments();

    res.status(200).json({
      logs,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllMistakes,
  manageMistake,
  deleteMistake,
  getAdminLogs
};