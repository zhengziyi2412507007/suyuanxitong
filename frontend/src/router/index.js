import { createRouter, createWebHistory } from 'vue-router';
import JiedianJiankong from '../pages/jiedianJiankong.vue';
import LiuzhuanLuru from '../pages/LiuzhuanLuru.vue';
import SuyuanChaxun from '../pages/SuyuanChaxun.vue';

// 三条业务主线：节点监控 / 流转存证 / 溯源验真
const luyouBiao = [
  {
    path: '/',
    redirect: '/jiankong'
  },
  {
    path: '/jiankong',
    name: 'jiedianJiankong',
    component: JiedianJiankong,
    meta: { biaoti: '联盟链节点监控' }
  },
  {
    path: '/luru',
    name: 'liuzhuanLuru',
    component: LiuzhuanLuru,
    meta: { biaoti: '跨境流转与存证' }
  },
  {
    path: '/chaxun',
    name: 'suyuanChaxun',
    component: SuyuanChaxun,
    meta: { biaoti: '扫码溯源与验真' }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes: luyouBiao
});

router.afterEach((mubiao) => {
  document.title = mubiao.meta?.biaoti
    ? `${mubiao.meta.biaoti} · 自贸港跨境溯源链`
    : '自贸港跨境溯源链';
});

export default router;
