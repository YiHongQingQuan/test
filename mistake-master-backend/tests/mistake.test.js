const request = require('supertest');
const app = require('../index');
const User = require('../src/models/User');
const Mistake = require('../src/models/Mistake');

// 测试前清空数据库
beforeEach(async () => {
  await User.deleteMany({});
  await Mistake.deleteMany({});
});

// 测试错题管理
describe('Mistake Management', () => {
  let token;
  let userId;

  beforeEach(async () => {
    // 注册并登录获取token
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });

    token = registerResponse.body.token;
    userId = registerResponse.body.user.id;
  });

  // 测试创建错题
  it('should create a new mistake successfully', async () => {
    const response = await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题',
        notes: '注意基本运算',
        image: 'base64image'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('错题创建成功');
    expect(response.body.mistake.questionId).toBe('q1');
    expect(response.body.mistake.userId).toBe(userId);
  });

  // 测试获取错题列表
  it('should get mistakes list successfully', async () => {
    // 创建两个错题
    await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q2',
        questionStem: '2 + 2 = ?',
        correctAnswer: '4',
        userAnswer: '5',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    const response = await request(app)
      .get('/api/mistakes')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.total).toBe(2);
    expect(response.body.mistakes.length).toBe(2);
  });

  // 测试获取单个错题
  it('should get a single mistake successfully', async () => {
    // 创建一个错题
    const createResponse = await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    const mistakeId = createResponse.body.mistake.id;

    const response = await request(app)
      .get(`/api/mistakes/${mistakeId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.mistake.id).toBe(mistakeId);
    expect(response.body.mistake.questionId).toBe('q1');
  });

  // 测试更新错题
  it('should update a mistake successfully', async () => {
    // 创建一个错题
    const createResponse = await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    const mistakeId = createResponse.body.mistake.id;

    const response = await request(app)
      .put(`/api/mistakes/${mistakeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '粗心大意',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('错题更新成功');
    expect(response.body.mistake.errorReason).toBe('粗心大意');
  });

  // 测试删除错题
  it('should delete a mistake successfully', async () => {
    // 创建一个错题
    const createResponse = await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    const mistakeId = createResponse.body.mistake.id;

    const response = await request(app)
      .delete(`/api/mistakes/${mistakeId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('错题删除成功');

    // 验证错题已删除
    const getResponse = await request(app)
      .get(`/api/mistakes/${mistakeId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(getResponse.statusCode).toBe(404);
  });

  // 测试数据隔离
  it('should not allow access to other user\'s mistakes', async () => {
    // 创建第一个用户的错题
    const createResponse = await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    const mistakeId = createResponse.body.mistake.id;

    // 注册第二个用户
    const registerResponse2 = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser2',
        email: 'test2@example.com',
        password: 'password123'
      });

    const token2 = registerResponse2.body.token;

    // 尝试访问第一个用户的错题
    const response = await request(app)
      .get(`/api/mistakes/${mistakeId}`)
      .set('Authorization', `Bearer ${token2}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toBe('错题不存在');
  });

  // 测试获取错题统计
  it('should get mistake stats successfully', async () => {
    // 创建两个数学错题
    await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q1',
        questionStem: '1 + 1 = ?',
        correctAnswer: '2',
        userAnswer: '3',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q2',
        questionStem: '2 + 2 = ?',
        correctAnswer: '4',
        userAnswer: '5',
        errorReason: '计算错误',
        subject: '数学',
        knowledgePoint: '基础运算',
        questionType: '选择题'
      });

    // 创建一个语文错题
    await request(app)
      .post('/api/mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionId: 'q3',
        questionStem: '下列哪个字是错别字？',
        correctAnswer: '选项A',
        userAnswer: '选项B',
        errorReason: '字形辨析错误',
        subject: '语文',
        knowledgePoint: '字形',
        questionType: '选择题'
      });

    const response = await request(app)
      .get('/api/mistakes/stats/summary')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.stats.length).toBe(2);
    expect(response.body.stats.find(stat => stat._id === '数学').count).toBe(2);
    expect(response.body.stats.find(stat => stat._id === '语文').count).toBe(1);
  });
});