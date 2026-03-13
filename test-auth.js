const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// 测试用例
const testCases = {
  // 测试用户注册
  register: async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, {
        username: 'testuser',
        password: 'password123'
      });
      console.log('✅ 注册成功:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('❌ 注册失败:', error.response?.data?.error || error.message);
      return null;
    }
  },

  // 测试用户登录（正确凭据）
  login: async (username, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username,
        password
      });
      console.log('✅ 登录成功:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('❌ 登录失败:', error.response?.data?.error || error.message);
      return null;
    }
  },

  // 测试用户登录（错误凭据）
  loginWithWrongPassword: async (username) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username,
        password: 'wrongpassword'
      });
      console.error('❌ 应该登录失败，但成功了');
      return null;
    } catch (error) {
      console.log('✅ 登录失败（预期行为）:', error.response?.data?.error || error.message);
      return error.response?.data;
    }
  },

  // 测试普通用户访问错题列表
  getMistakes: async (token) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/mistakes`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('✅ 获取错题列表成功:', response.data.mistakes.length, '条错题');
      return response.data;
    } catch (error) {
      console.error('❌ 获取错题列表失败:', error.response?.data?.error || error.message);
      return null;
    }
  },

  // 测试普通用户访问管理员接口（应该失败）
  accessAdminEndpoint: async (token) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.error('❌ 普通用户应该无法访问管理员接口，但成功了');
      return null;
    } catch (error) {
      console.log('✅ 普通用户无法访问管理员接口（预期行为）:', error.response?.data?.error || error.message);
      return error.response?.data;
    }
  },

  // 测试管理员访问管理员接口
  adminAccessAdminEndpoint: async (token) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('✅ 管理员访问管理员接口成功:', response.data.users.length, '个用户');
      return response.data;
    } catch (error) {
      console.error('❌ 管理员访问管理员接口失败:', error.response?.data?.error || error.message);
      return null;
    }
  }
};

// 运行测试
const runTests = async () => {
  console.log('🧪 开始测试用户认证与权限系统\n');

  // 1. 测试注册
  console.log('1. 测试用户注册');
  const registerResult = await testCases.register();
  if (!registerResult) return;

  // 2. 测试普通用户登录
  console.log('\n2. 测试普通用户登录');
  const loginResult = await testCases.login('testuser', 'password123');
  if (!loginResult) return;

  // 3. 测试普通用户登录（错误密码）
  console.log('\n3. 测试普通用户登录（错误密码）');
  await testCases.loginWithWrongPassword('testuser');

  // 4. 测试普通用户访问错题列表
  console.log('\n4. 测试普通用户访问错题列表');
  await testCases.getMistakes(loginResult.token);

  // 5. 测试普通用户访问管理员接口
  console.log('\n5. 测试普通用户访问管理员接口');
  await testCases.accessAdminEndpoint(loginResult.token);

  // 6. 测试管理员登录
  console.log('\n6. 测试管理员登录');
  const adminLoginResult = await testCases.login('mistake_admin', '565656z');
  if (!adminLoginResult) return;

  // 7. 测试管理员访问管理员接口
  console.log('\n7. 测试管理员访问管理员接口');
  await testCases.adminAccessAdminEndpoint(adminLoginResult.token);

  console.log('\n🎉 所有测试完成！');
};

// 运行测试
runTests().catch(console.error);