const Mistake = require('../models/Mistake');
const Joi = require('joi');

// 错题验证规则
const mistakeSchema = Joi.object({
  questionId: Joi.string().required(),
  questionStem: Joi.string().required(),
  correctAnswer: Joi.string().required(),
  userAnswer: Joi.string().required(),
  errorReason: Joi.string().required(),
  subject: Joi.string().required(),
  knowledgePoint: Joi.string().required(),
  questionType: Joi.string().required(),
  errorTime: Joi.date(),
  notes: Joi.string(),
  image: Joi.string()
});

// 创建错题
const createMistake = async (req, res) => {
  try {
    // 验证请求数据
    const { error } = mistakeSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const mistake = new Mistake({
      ...req.body,
      userId: req.user.id
    });

    await mistake.save();
    res.status(201).json({ message: '错题创建成功', mistake });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 获取用户的错题列表
const getMistakes = async (req, res) => {
  try {
    const { subject, knowledgePoint, page = 1, limit = 20 } = req.query;

    const query = { userId: req.user.id };

    if (subject) {
      query.subject = subject;
    }

    if (knowledgePoint) {
      query.knowledgePoint = knowledgePoint;
    }

    const total = await Mistake.countDocuments(query);
    const mistakes = await Mistake.find(query)
      .sort({ errorTime: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      mistakes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 获取单个错题
const getMistake = async (req, res) => {
  try {
    const { id } = req.params;

    const mistake = await Mistake.findOne({ _id: id, userId: req.user.id });
    if (!mistake) {
      return res.status(404).json({ error: '错题不存在' });
    }

    res.status(200).json({ mistake });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 更新错题
const updateMistake = async (req, res) => {
  try {
    const { id } = req.params;

    // 验证请求数据
    const { error } = mistakeSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const mistake = await Mistake.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );

    if (!mistake) {
      return res.status(404).json({ error: '错题不存在' });
    }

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

    const mistake = await Mistake.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!mistake) {
      return res.status(404).json({ error: '错题不存在' });
    }

    res.status(200).json({ message: '错题删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

// 获取用户的错题统计
const getMistakeStats = async (req, res) => {
  try {
    const stats = await Mistake.aggregate([
      { $match: { userId: req.user.id } },
      { $group: { _id: '$subject', count: { $sum: 1 } } }
    ]);

    res.status(200).json({ stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  createMistake,
  getMistakes,
  getMistake,
  updateMistake,
  deleteMistake,
  getMistakeStats
};