import { ref } from 'vue';

// 全网刷新信号：数值变化即触发监控页重新拉取节点与账本数据
const syQuanwangShuaxinXinhao = ref(0);

// 全网刷新中的共享加载态，供侧边栏按钮与页面联动显示 loading
const syQuanwangShuaxinZhong = ref(false);

/**
 * 由侧边栏的「刷新全网状态」按钮触发一次全网刷新
 */
function syChufaQuanwangShuaxin() {
  syQuanwangShuaxinXinhao.value += 1;
}

export {
  syQuanwangShuaxinXinhao,
  syQuanwangShuaxinZhong,
  syChufaQuanwangShuaxin
};
