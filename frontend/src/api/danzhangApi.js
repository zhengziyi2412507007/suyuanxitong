import { jichuDizhi, syQingqiu } from './syQingqiu.js';

/**
 * 查询链下已存证的电子单证元信息列表
 */
function huoquDanzhengLiebiao() {
  return syQingqiu('/danzheng');
}

/**
 * 上传电子单证原件，后端保存原件并返回 SHA-256 存证指纹
 */
function shangchuanDanzheng(wenjian) {
  const biaodan = new FormData();
  biaodan.append('wenjian', wenjian);
  return syQingqiu('/danzheng/shangchuan', { fangfa: 'POST', biaodan });
}

/**
 * 上传电子单证进行防伪验真：重算 SHA-256 与链上存证指纹比对
 */
function heyanDanzheng(wenjian, suyuanMa = '') {
  const biaodan = new FormData();
  biaodan.append('wenjian', wenjian);
  if (suyuanMa) {
    biaodan.append('suyuanMa', suyuanMa);
  }
  return syQingqiu('/danzheng/heyan', { fangfa: 'POST', biaodan });
}

/**
 * 拼接链下原始单证的下载地址
 */
function danzhengXiazaiDizhi(danzhengBianhao) {
  return `${jichuDizhi}/danzheng/xiazai/${encodeURIComponent(danzhengBianhao)}`;
}

export { huoquDanzhengLiebiao, shangchuanDanzheng, heyanDanzheng, danzhengXiazaiDizhi };
