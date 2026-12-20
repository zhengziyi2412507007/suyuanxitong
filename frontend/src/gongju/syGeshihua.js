/**
 * 截断长哈希，保留前 qianChang 位与后 houChang 位，中间用省略号占位
 */
function syDuanHaxi(haxi, qianChang = 10, houChang = 8) {
  if (typeof haxi !== 'string' || !haxi.trim()) {
    return '-';
  }
  const zhengliHou = haxi.trim();
  if (zhengliHou.length <= qianChang + houChang + 3) {
    return zhengliHou;
  }
  return `${zhengliHou.slice(0, qianChang)}...${zhengliHou.slice(-houChang)}`;
}

/**
 * 将毫秒时间戳格式化为 YYYY/MM/DD HH:mm:ss 展示文本
 */
function syGeshihuaShijian(shijianchuo) {
  const shuzi = Number(shijianchuo);
  if (!Number.isFinite(shuzi) || shuzi <= 0) {
    return '-';
  }
  const riqi = new Date(shuzi);
  const buLing = (zhi) => String(zhi).padStart(2, '0');
  return `${riqi.getFullYear()}/${buLing(riqi.getMonth() + 1)}/${buLing(riqi.getDate())} ${buLing(riqi.getHours())}:${buLing(riqi.getMinutes())}:${buLing(riqi.getSeconds())}`;
}

/**
 * 将字节数格式化为 KB / MB 展示文本
 */
function syGeshihuaDaxiao(zijieShu) {
  const shuzi = Number(zijieShu);
  if (!Number.isFinite(shuzi) || shuzi < 0) {
    return '-';
  }
  if (shuzi < 1024) {
    return `${shuzi} B`;
  }
  if (shuzi < 1024 * 1024) {
    return `${(shuzi / 1024).toFixed(1)} KB`;
  }
  return `${(shuzi / 1024 / 1024).toFixed(2)} MB`;
}

/**
 * 统一格式化区块载荷 / 接口返回的 JSON 文本
 */
function syGeshihuaJson(shuju) {
  if (typeof shuju === 'string') {
    return shuju;
  }
  if (shuju === undefined || shuju === null) {
    return '-';
  }
  return JSON.stringify(shuju, null, 2);
}

export { syDuanHaxi, syGeshihuaShijian, syGeshihuaDaxiao, syGeshihuaJson };
