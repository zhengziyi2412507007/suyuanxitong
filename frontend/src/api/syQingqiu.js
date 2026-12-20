// 业务后端统一基础地址（backend 默认监听 4000 端口）
const jichuDizhi = 'http://127.0.0.1:4000/api';

/**
 * 统一请求封装：自动处理 JSON 序列化、FormData 上传与后端 cuowu 错误字段
 */
async function syQingqiu(lujing, xuanxiang = {}) {
  const { fangfa = 'GET', shuju, biaodan } = xuanxiang;
  const qingqiuPeizhi = { method: fangfa, headers: {} };

  if (biaodan instanceof FormData) {
    // 表单上传交给浏览器自动设置 multipart 边界
    qingqiuPeizhi.body = biaodan;
  } else if (shuju !== undefined) {
    qingqiuPeizhi.headers['Content-Type'] = 'application/json';
    qingqiuPeizhi.body = JSON.stringify(shuju);
  }

  let xiangying;
  try {
    xiangying = await fetch(`${jichuDizhi}${lujing}`, qingqiuPeizhi);
  } catch (err) {
    throw new Error('无法连接业务后端 4000 端口，请确认后端已启动');
  }

  const wenben = await xiangying.text();
  let jieguo = null;
  if (wenben) {
    try {
      jieguo = JSON.parse(wenben);
    } catch (err) {
      jieguo = { cuowu: wenben };
    }
  }

  if (!xiangying.ok) {
    throw new Error(jieguo?.cuowu || `请求失败（状态码 ${xiangying.status}）`);
  }

  return jieguo;
}

/**
 * 检测业务后端健康状态（侧边栏底部连接指示灯使用）
 */
function jianchaHouduanJiankang() {
  return syQingqiu('/jiankang');
}

export { jichuDizhi, syQingqiu, jianchaHouduanJiankang };
