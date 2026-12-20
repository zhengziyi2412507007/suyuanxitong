<template>
  <div class="suyuanchaxun sy-yemian">
    <div class="sy-yemiantoubu">
      <h2 class="sy-yemianbiaoti">扫码溯源与验真</h2>
      <el-tag type="info" effect="plain">链上聚合时间轴 · 数字签名与单证指纹校验</el-tag>
    </div>

    <el-card shadow="never" class="sy-kapian">
      <div class="chaxun-hang">
        <el-input
          v-model="suyuanMa"
          placeholder="请输入溯源码，如 FTP-2026-0001"
          clearable
          size="large"
          class="chaxun-shuru"
          @keyup.enter="chaxunSuyuanJilu"
        />
        <el-button type="primary" size="large" :loading="chaxunZhong" :icon="Search" @click="chaxunSuyuanJilu">
          查询溯源
        </el-button>
      </div>
      <div class="suyuan-ma-tishi">支持链下商品档案与链上历史区块的联合检索，历史无签名旧数据会单独标注。</div>
    </el-card>

    <template v-if="jieguo">
      <!-- 商品基础信息与链状态 -->
      <el-card shadow="never" class="sy-kapian">
        <template #header>
          <div class="sy-mokuaitoubu">
            <span class="sy-mokuaibiaoti">商品批次档案</span>
            <div class="tongji-biaoqian">
              <el-tag size="small" effect="plain">流转记录 {{ jieguo.tongji?.zongJiluShu ?? 0 }} 条</el-tag>
              <el-tag size="small" type="success" effect="plain">已验签 {{ jieguo.tongji?.yiQianmingShu ?? 0 }} 条</el-tag>
              <el-tag size="small" type="warning" effect="plain">含单证 {{ jieguo.tongji?.danzhengShu ?? 0 }} 条</el-tag>
            </div>
          </div>
        </template>

        <el-alert
          :title="lianZhuangtaiWenben"
          :type="jieguo.lianZhuangtai?.lianYouxiao ? 'success' : 'warning'"
          show-icon
          :closable="false"
          class="sy-jianju-xia"
        />

        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="溯源码">
            <span class="suyuanma sy-dengkuan">{{ jieguo.suyuanMa }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="商品编码">{{ jieguo.shangpinXinxi?.shangpinBianma || '-' }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ jieguo.shangpinXinxi?.shangpinMingcheng || '-' }}</el-descriptions-item>
          <el-descriptions-item label="原产地">{{ jieguo.shangpinXinxi?.yuanchandi || '-' }}</el-descriptions-item>
          <el-descriptions-item label="规格">{{ jieguo.shangpinXinxi?.guige || '-' }}</el-descriptions-item>
          <el-descriptions-item label="批次号">{{ jieguo.shangpinXinxi?.piciHao || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 跨境流转时间轴 -->
      <el-card shadow="never" class="sy-kapian">
        <template #header>
          <div class="sy-mokuaitoubu">
            <span class="sy-mokuaibiaoti">跨境流转时间轴</span>
            <span class="fuzhuwenzi">数据源：{{ jieguo.lianZhuangtai?.laiyuanMingcheng || '-' }}</span>
          </div>
        </template>

        <el-empty v-if="!(jieguo.shijianzhou || []).length" description="该溯源码暂无上链流转记录" />

        <el-timeline v-else>
          <el-timeline-item
            v-for="shijian in jieguo.shijianzhou"
            :key="shijian.shijianBianhao"
            :timestamp="syGeshihuaShijian(shijian.shijianchuo)"
            placement="top"
            :type="huoquJiedianLeixing(shijian)"
            :hollow="shijian.qianmingYouxiao !== true"
          >
            <div class="shijian-ka">
              <div class="shijian-toubu">
                <strong class="huanjieming">{{ shijian.huanjieMingcheng || shijian.huanjie }}</strong>
                <el-tag size="small" effect="plain">{{ shijian.jueseMingcheng || shijian.caozuoJuese }}</el-tag>
                <el-tag
                  v-if="shijian.qianmingYouxiao === true"
                  size="small"
                  type="success"
                  effect="dark"
                >
                  Ed25519 已验签
                </el-tag>
                <el-tag v-else-if="shijian.qianmingYouxiao === false" size="small" type="danger" effect="dark">
                  签名校验失败
                </el-tag>
                <el-tag v-else size="small" type="info" effect="plain">历史无签名</el-tag>
              </div>

              <div class="shijian-hang">
                <span class="hang-biaoqian">操作地点</span>
                <span>{{ shijian.didian || '-' }}</span>
              </div>
              <div class="shijian-hang">
                <span class="hang-biaoqian">区块链证据</span>
                <span class="sy-dengkuan haxiwenzi">
                  区块 #{{ shijian.qukuaiSuoyin }} · {{ syDuanHaxi(shijian.qukuaiHash, 12, 10) }}
                </span>
              </div>
              <div v-if="shijian.danzhengMingcheng || shijian.danzhengHash" class="shijian-hang">
                <span class="hang-biaoqian">电子单证</span>
                <span>{{ shijian.danzhengMingcheng || '未命名单证' }}</span>
              </div>
              <div v-if="shijian.danzhengHash" class="shijian-hang">
                <span class="hang-biaoqian">单证指纹</span>
                <span class="sy-dengkuan haxiwenzi">{{ syDuanHaxi(shijian.danzhengHash, 16, 12) }}</span>
              </div>
              <div v-if="shijian.beizhu" class="shijian-hang">
                <span class="hang-biaoqian">备注</span>
                <span>{{ shijian.beizhu }}</span>
              </div>
              <div v-if="shijian.qianmingShuoming" class="qianming-shuoming">{{ shijian.qianmingShuoming }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </template>

    <!-- 单证防伪验真 -->
    <el-card shadow="never" class="sy-kapian">
      <template #header>
        <div class="sy-mokuaitoubu">
          <span class="sy-mokuaibiaoti">电子单证防伪验真</span>
          <span class="fuzhuwenzi">重新计算文件 SHA-256，与链上存证指纹比对</span>
        </div>
      </template>

      <div class="yanzhen-hang">
        <el-input
          v-model="yanzhenSuyuanMa"
          placeholder="可选：限定溯源码，如 FTP-2026-0001"
          clearable
          class="yanzhen-shuru"
        />
        <el-upload
          :auto-upload="false"
          :show-file-list="false"
          :on-change="chuliYanzhenXuanze"
          :disabled="yanzhenZhong"
        >
          <el-button :loading="yanzhenZhong" :icon="UploadFilled">选择文件并验真</el-button>
        </el-upload>
      </div>

      <el-alert
        v-if="yanzhenJieguo"
        :title="yanzhenJieguo.xiaoxi"
        :type="yanzhenJieguo.heyanTongguo ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="yanzhen-jieguo"
      >
        <div class="yanzhen-xinxi">
          <div>待检文件：{{ yanzhenJieguo.shangchuanWenjianming || '-' }}</div>
          <div class="sy-dengkuan">文件指纹：{{ yanzhenJieguo.shangchuanHash || '-' }}</div>
          <div v-if="(yanzhenJieguo.pipeiJilu || []).length">
            命中区块：
            <span class="sy-dengkuan">
              {{ yanzhenJieguo.pipeiJilu.map((xiang) => `#${xiang.qukuaiSuoyin}`).join('、') }}
            </span>
          </div>
        </div>
      </el-alert>
    </el-card>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Search, UploadFilled } from '@element-plus/icons-vue';
import { chaxunSuyuan } from '../api/suyuanApi.js';
import { heyanDanzheng } from '../api/danzhangApi.js';
import { syDuanHaxi, syGeshihuaShijian } from '../gongju/syGeshihua.js';

const suyuanMa = ref('');
const chaxunZhong = ref(false);
const jieguo = ref(null);

const yanzhenSuyuanMa = ref('');
const yanzhenZhong = ref(false);
const yanzhenJieguo = ref(null);

const lianZhuangtaiWenben = computed(() => {
  const zhuangtai = jieguo.value?.lianZhuangtai;
  if (!zhuangtai) {
    return '链状态未知';
  }
  const jichu = `链状态：${zhuangtai.lianYouxiao ? '整链校验通过' : '账本校验异常'} · 共 ${zhuangtai.zongQukuaiShu} 块 · 数据源 ${zhuangtai.laiyuanMingcheng || '-'}`;
  return zhuangtai.jiaoyanYuanyin ? `${jichu}（${zhuangtai.jiaoyanYuanyin}）` : jichu;
});

// 签名验真通过的节点标记为实心，其余保持空心
function huoquJiedianLeixing(shijian) {
  if (shijian.qianmingYouxiao === true) {
    return 'success';
  }
  if (shijian.qianmingYouxiao === false) {
    return 'danger';
  }
  return 'info';
}

async function chaxunSuyuanJilu() {
  const ma = suyuanMa.value.trim();
  if (!ma) {
    ElMessage.warning('请输入溯源码');
    return;
  }

  chaxunZhong.value = true;
  try {
    jieguo.value = await chaxunSuyuan(ma);
    ElMessage.success(`已加载 ${ma} 的溯源记录`);
  } catch (err) {
    jieguo.value = null;
    ElMessage.error(err.message || '查询溯源记录失败');
  } finally {
    chaxunZhong.value = false;
  }
}

async function chuliYanzhenXuanze(shangchuanWenjian) {
  const yuanshiWenjian = shangchuanWenjian?.raw;
  if (!yuanshiWenjian) {
    return;
  }

  yanzhenZhong.value = true;
  try {
    yanzhenJieguo.value = await heyanDanzheng(yuanshiWenjian, yanzhenSuyuanMa.value.trim());
    if (yanzhenJieguo.value.heyanTongguo) {
      ElMessage.success('单证验真通过');
    } else {
      ElMessage.warning(yanzhenJieguo.value.xiaoxi || '单证验真未通过');
    }
  } catch (err) {
    yanzhenJieguo.value = null;
    ElMessage.error(err.message || '单证验真失败');
  } finally {
    yanzhenZhong.value = false;
  }
}
</script>

<style scoped>
.chaxun-hang {
  display: flex;
  gap: 12px;
  align-items: center;
}

.chaxun-shuru {
  flex: 1;
}

.suyuan-ma-tishi {
  margin-top: 10px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.tongji-biaoqian {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.fuzhuwenzi {
  font-size: 12px;
  color: var(--sy-cizi);
}

.suyuanma {
  color: var(--sy-zhuse);
  font-weight: 600;
}

.shijian-ka {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--sy-biankuang);
  background-color: rgba(250, 252, 255, 0.85);
}

.shijian-toubu {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.huanjieming {
  font-size: 14px;
  color: var(--sy-zhuzi);
}

.shijian-hang {
  display: flex;
  gap: 10px;
  font-size: 13px;
  line-height: 1.8;
  color: #3d4757;
}

.hang-biaoqian {
  flex-shrink: 0;
  width: 76px;
  color: var(--sy-cizi);
}

.haxiwenzi {
  color: #31506f;
}

.qianming-shuoming {
  margin-top: 8px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.yanzhen-hang {
  display: flex;
  gap: 12px;
  align-items: center;
}

.yanzhen-shuru {
  max-width: 360px;
}

.yanzhen-jieguo {
  margin-top: 14px;
}

.yanzhen-xinxi {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.9;
  color: #3d4757;
}
</style>
