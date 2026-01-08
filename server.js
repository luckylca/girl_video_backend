const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// 配置CORS
app.use(cors({
  origin: '*', // 允许所有来源，生产环境应指定具体域名
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token'],
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 添加请求日志中间件
app.use((req, res, next) => {
  const originalJson = res.json;
  res.json = function(body) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    console.log('Response:', body);
    originalJson.call(this, body);
  };
  next();
});

const fs = require('fs');
const DATA_FILE = 'data.json';

// 初始化数据
let data = {
  users: {},
  likeLists: {}
};

// 加载数据
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileData = fs.readFileSync(DATA_FILE, 'utf8');
      data = JSON.parse(fileData);
    }
  } catch (error) {
    console.error('加载数据文件失败:', error);
  }
}

// 保存数据
function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('保存数据文件失败:', error);
  }
}

// 初始化时加载数据
loadData();

// 获取QQ名称
async function getQQName(qq) {
  try {
    const response = await axios.get(`https://api.ilingku.com/int/v1/qqname?qq=${qq}`);
    return response.data.name || `用户${qq}`;
  } catch (error) {
    return `用户${qq}`;
  }
}

// 更新点赞列表
app.post('/api/updateLikeList', (req, res) => {
  const { List, account } = req.body;
  if (!List || !account) {
    return res.status(400).json({ code: 400, msg: '参数不能为空' });
  }
  
  data.likeLists[account] = List;
  saveData();
  res.json({ code: 200, msg: '更新成功' });
});

// 登录接口
app.post('/api/login', async (req, res) => {
  const { account, password } = req.body;
  
  if (!account || !password) {
    return res.status(400).json({ code: 400, msg: '请输入账号和密码' });
  }
  
  // 检查用户是否存在
  if (data.users[account]) {
    // 已存在用户
    if (data.users[account].password === password) {
      // 登录成功
      const name = await getQQName(account);
      res.json({
        code: 500,
        name: name,
        account: account,
        password: password,
        list: data.likeLists[account] || []
      });
    } else {
      // 密码错误
      res.json({ code: 302, msg: '账号或者密码错误' });
    }
  } else {
    // 新用户自动注册
     const name = await getQQName(account);
     if (!data.users[account]) {
       data.users[account] = { password, name };
     }
     if (!data.likeLists[account]) {
       data.likeLists[account] = [];
     }
     saveData();
    res.json({
      code: 501,
      name: name,
      list: []
    });
  }
});

const PORT = 1315;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});