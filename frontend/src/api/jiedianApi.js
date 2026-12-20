import { syQingqiu } from './syQingqiu.js';

/**
 * 巡检 3 个自贸港节点：返回 { quanwangYizhi, jiedianLiebiao }
 */
function huoquJiedianZhuangtai() {
  return syQingqiu('/jiedian/zhuangtai');
}

/**
 * 从健康节点读取完整区块链账本：返回 { laiyuanJiedian, laiyuanMingcheng, lianYouxiao, qukuaiLiebiao }
 */
function huoquQukuaiLiebiao() {
  return syQingqiu('/jiedian/qukuai');
}

/**
 * 触发指定角色节点向邻居发起同步恢复
 */
function chufaJiedianTongbu(juese) {
  return syQingqiu(`/jiedian/tongbu/${encodeURIComponent(juese)}`, { fangfa: 'POST' });
}

export { huoquJiedianZhuangtai, huoquQukuaiLiebiao, chufaJiedianTongbu };
