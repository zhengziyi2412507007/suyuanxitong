import { syQingqiu } from './syQingqiu.js';

/**
 * 查询跨境商品批次档案列表（可选按溯源码关键字筛选）
 */
function huoquShangpinLiebiao(suyuanMa = '') {
  const jiansuo = suyuanMa ? `?suyuanMa=${encodeURIComponent(suyuanMa)}` : '';
  return syQingqiu(`/shangpin${jiansuo}`);
}

/**
 * 登记新的跨境商品批次档案，返回 { xiaoxi, shuju }
 */
function chuangjianShangpin(shangpinXinxi) {
  return syQingqiu('/shangpin', { fangfa: 'POST', shuju: shangpinXinxi });
}

export { huoquShangpinLiebiao, chuangjianShangpin };
