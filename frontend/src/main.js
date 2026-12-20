import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import 'element-plus/dist/index.css';
import './style.css';
import App from './App.vue';
import router from './router/index.js';

const app = createApp(App);

// 全量注册 Element Plus 图标，供侧边栏与各页面直接按名称使用
for (const [tuxiangMing, tuxiangZujian] of Object.entries(ElementPlusIconsVue)) {
  app.component(tuxiangMing, tuxiangZujian);
}

app.use(ElementPlus, { locale: zhCn });
app.use(router);
app.mount('#app');
