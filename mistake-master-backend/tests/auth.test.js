const request = require('supertest');
const app = require('../index');
const User = require('../src/models/User');

// 测试前清空数据库
beforeEach(async () => {
  await User.deleteMany({});
});

// 测试用户注册
describe('User Registration', () => {
  it('should register a new user successfully', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('注册成功');
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.username).toBe('testuser');
    expect(response.body.user.email).toBe('test@example.com');
  });

  it('should return error if username is already taken', async () => {
    // 先注册一个用户
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test1@example.com',
        password: 'password123'
      });

    // 再次使用相同的用户名注册
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test2@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('用户名已存在');
  });

  it('should return error if email is already registered', async () => {
    // 先注册一个用户
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser1',
        email: 'test@example.com',
        password: 'password123'
      });

    // 再次使用相同的邮箱注册
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser2',
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('邮箱已被注册');
  });

  it('should return error if password is too short', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: '123'
      });

    expect(response.statusCode).toBe(400);
  });
});

// 测试用户登录
describe('User Login', () => {
  beforeEach(async () => {
    // 注册一个测试用户
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
  });

  it('should login successfully with correct credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('登录成功');
    expect(response.body.token).toBeTruthy();
  });

  it('should return error with incorrect email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'wrong@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.error).toBe('邮箱或密码错误');
  });

  it('should return error with incorrect password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'wrongpassword'
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.error).toBe('邮箱或密码错误');
  });
});

// 测试获取当前用户信息
describe('Get Current User', () => {
  let token;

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
  });

  it('should get current user information successfully', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.user.username).toBe('testuser');
    expect(response.body.user.email).toBe('test@example.com');
  });

  it('should return error without token', async () => {
    const response = await request(app)
      .get('/api/auth/me');

    expect(response.statusCode).toBe(401);
    expect(response.body.error).toBe('未提供认证token');
  });

  it('should return error with invalid token', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalidtoken');

    expect(response.statusCode).toBe(401);
  });
});

// 测试修改密码
describe('Update Password', () => {
  let token;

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
  });

  it('should update password successfully', async () => {
    const response = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'password123',
        newPassword: 'newpassword123'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('密码修改成功');
  });

  it('should return error with incorrect current password', async () => {
    const response = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123'
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.error).toBe('当前密码错误');
  });

  it('should return error with short new password', async () => {
    const response = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'password123',
        newPassword: '123'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('新密码长度至少为6位');
  });
});