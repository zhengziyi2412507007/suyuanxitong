import { syQingqiu } from './syQingqiu.js';

/**
 * 提交一条流转事件：后端校验角色权限 -> Ed25519 签名 -> 路由到对应节点上链
 */
function tijiaoLiuzhuanShijian(shijianXinxi) {
  return syQingqiu('/suyuan/shijian', { fangfa: 'POST', shuju: shijianXinxi });
}

/**
 * 按溯源码聚合查询完整跨境流转时间轴与链上校验结果
 */
function chaxunSuyuan(suyuanMa) {
  return syQingqiu(`/suyuan/${encodeURIComponent(suyuanMa)}`);
}

export { tijiaoLiuzhuanShijian, chaxunSuyuan };
