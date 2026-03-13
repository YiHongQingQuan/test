const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

// 加载环境变量
dotenv.config();

// 连接数据库
mongoose.connect(process.env.DATABASE_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('数据库连接成功'))
.catch((error) => {
  console.error('数据库连接失败:', error);
  process.exit(1);
});

// 创建管理员账号
const createAdmin = async () => {
  try {
    // 检查管理员账号是否已存在
    const existingAdmin = await User.findOne({ username: 'mistake_admin' });
    if (existingAdmin) {
      console.log('管理员账号已存在');
      process.exit(0);
    }

    // 创建管理员账号
    const admin = new User({
      username: 'mistake_admin',
      password: '565656z',
      role: 'admin'
    });

    await admin.save();
    console.log('管理员账号创建成功');
    process.exit(0);
  } catch (error) {
    console.error('创建管理员账号失败:', error);
    process.exit(1);
  }
};

// 执行创建管理员账号
createAdmin();