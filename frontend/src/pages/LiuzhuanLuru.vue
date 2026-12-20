<template>
  <div class="liuzhuanluru sy-yemian">
    <div class="sy-yemiantoubu">
      <h2 class="sy-yemianbiaoti">跨境流转与存证</h2>
      <el-tag type="info" effect="plain">商品建档 → 单证存证 → 角色签名上链</el-tag>
    </div>

    <el-row :gutter="16">
      <!-- 左侧：商品批次建档与档案列表 -->
      <el-col :xs="24" :lg="10">
        <el-card shadow="never" class="sy-kapian">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">商品批次建档</span>
              <span class="fuzhuwenzi">溯源码留空由后端自动生成</span>
            </div>
          </template>

          <el-form :model="shangpinBiaodan" label-width="96px" size="default">
            <el-form-item label="商品编码" required>
              <el-input v-model="shangpinBiaodan.shangpinBianma" placeholder="如 SKU-AU-001" clearable />
            </el-form-item>
            <el-form-item label="商品名称" required>
              <el-input
                v-model="shangpinBiaodan.shangpinMingcheng"
                placeholder="如 澳洲进口成人奶粉"
                clearable
              />
            </el-form-item>
            <el-form-item label="原产地">
              <el-input v-model="shangpinBiaodan.yuanchandi" placeholder="默认 澳大利亚" clearable />
            </el-form-item>
            <el-form-item label="规格">
              <el-input v-model="shangpinBiaodan.guige" placeholder="默认 标准包装" clearable />
            </el-form-item>
            <el-form-item label="批次号">
              <el-input v-model="shangpinBiaodan.piciHao" placeholder="默认按时间自动生成" clearable />
            </el-form-item>
            <el-form-item label="溯源码">
              <el-input v-model="shangpinBiaodan.suyuanMa" placeholder="留空则自动生成 FTP-年份-序号" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="jiandangZhong" @click="tijiaoShangpin">
                提交建档
              </el-button>
              <el-button :disabled="jiandangZhong" @click="chongzhiShangpin">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card shadow="never" class="sy-kapian sy-jianju-shang">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">商品批次档案</span>
              <el-button link type="primary" :loading="jiazaiShangpin" @click="jiazaiShangpinLiebiao">
                刷新
              </el-button>
            </div>
          </template>

          <el-table
            :data="shangpinLiebiao"
            size="small"
            stripe
            border
            max-height="300"
            empty-text="暂无商品档案，请先建档"
            @row-click="xuanzhongShangpin"
          >
            <el-table-column prop="suyuanMa" label="溯源码" width="150">
              <template #default="{ row }">
                <span class="suyuanma sy-dengkuan">{{ row.suyuanMa }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="shangpinMingcheng" label="商品名称" min-width="150" show-overflow-tooltip />
            <el-table-column prop="yuanchandi" label="原产地" width="100" show-overflow-tooltip />
          </el-table>
          <div class="biaoqian-tishi">点击任意一行可把该溯源码填入右侧流转表单</div>
        </el-card>
      </el-col>

      <!-- 右侧：流转事件签名上链 -->
      <el-col :xs="24" :lg="14">
        <el-card shadow="never" class="sy-kapian">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">流转事件签名上链</span>
              <el-tag size="small" type="success" effect="plain">Ed25519 角色签名</el-tag>
            </div>
          </template>

          <el-form :model="liuzhuanBiaodan" label-width="96px" size="default">
            <el-form-item label="溯源码" required>
              <el-input v-model="liuzhuanBiaodan.suyuanMa" placeholder="如 FTP-2026-0001" clearable />
            </el-form-item>

            <el-form-item label="操作角色" required>
              <el-radio-group v-model="liuzhuanBiaodan.caozuoJuese" @change="qiehuanJuese">
                <el-radio-button
                  v-for="juese in jueseXuanxiang"
                  :key="juese.juese"
                  :value="juese.juese"
                >
                  {{ juese.mingcheng }}
                </el-radio-button>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="流转环节" required>
              <el-select v-model="liuzhuanBiaodan.huanjie" placeholder="请选择该角色可提交的环节" style="width: 100%">
                <el-option
                  v-for="huanjie in huanjieXuanxiang"
                  :key="huanjie.huanjie"
                  :label="`${huanjie.huanjieMingcheng}（${huanjie.huanjie}）`"
                  :value="huanjie.huanjie"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="操作地点" required>
              <el-input v-model="liuzhuanBiaodan.didian" placeholder="如 墨尔本工厂" clearable />
            </el-form-item>

            <el-form-item label="电子单证">
              <div class="danzheng-qu">
                <el-upload
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="chuliDanzhengXuanze"
                  :disabled="danzhengShangchuanZhong"
                >
                  <el-button :loading="danzhengShangchuanZhong" :icon="Paperclip">上传单证存证</el-button>
                </el-upload>
                <el-tag v-if="liuzhuanBiaodan.danzhengHash" type="success" size="small" effect="plain">
                  {{ liuzhuanBiaodan.danzhengMingcheng }}
                </el-tag>
                <span v-else class="fuzhuwenzi">可选：上传后自动计算 SHA-256 指纹并随事件上链</span>
              </div>
              <div v-if="liuzhuanBiaodan.danzhengHash" class="danzheng-haxi sy-dengkuan">
                SHA-256：{{ liuzhuanBiaodan.danzhengHash }}
              </div>
            </el-form-item>

            <el-form-item label="备注">
              <el-input
                v-model="liuzhuanBiaodan.beizhu"
                type="textarea"
                :rows="2"
                maxlength="120"
                show-word-limit
                placeholder="可选补充说明"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="tijiaoZhong" @click="tijiaoLiuzhuan">
                角色签名并上链
              </el-button>
              <el-button :disabled="tijiaoZhong" @click="chongzhiLiuzhuan">重置</el-button>
            </el-form-item>
          </el-form>

          <el-descriptions
            v-if="zuijinJieguo"
            :column="1"
            border
            size="small"
            title="最近一次上链结果"
            class="jieguo-qu"
          >
            <el-descriptions-item label="区块高度">
              <span class="sy-shuzidenkuan">#{{ zuijinJieguo.index }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="出块节点">
              {{ zuijinJieguo.jiedianMingcheng }}
            </el-descriptions-item>
            <el-descriptions-item label="区块哈希">
              <span class="sy-dengkuan">{{ zuijinJieguo.hash }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Paperclip } from '@element-plus/icons-vue';
import { chuangjianShangpin, huoquShangpinLiebiao } from '../api/shangpinApi.js';
import { shangchuanDanzheng } from '../api/danzhangApi.js';
import { tijiaoLiuzhuanShijian } from '../api/suyuanApi.js';
import {
  juesePeizhi,
  syHuoquJueseHuanjie,
  syHuoquJuesePeizhi
} from '../peizhi/jueseZidian.js';

const shangpinLiebiao = ref([]);
const jiazaiShangpin = ref(false);
const jiandangZhong = ref(false);
const tijiaoZhong = ref(false);
const danzhengShangchuanZhong = ref(false);
const zuijinJieguo = ref(null);

const shangpinBiaodan = reactive({
  suyuanMa: '',
  shangpinBianma: '',
  shangpinMingcheng: '',
  yuanchandi: '',
  guige: '',
  piciHao: ''
});

const liuzhuanBiaodan = reactive({
  suyuanMa: '',
  caozuoJuese: 'gongyingshang',
  huanjie: 'chuchang_beian',
  didian: '墨尔本工厂',
  beizhu: '',
  danzhengMingcheng: '',
  danzhengHash: ''
});

// 三个角色按节点顺序展示为单选按钮
const jueseXuanxiang = computed(() => Object.values(juesePeizhi));

// 当前角色允许提交的环节（与后端权限校验保持一致）
const huanjieXuanxiang = computed(() => syHuoquJueseHuanjie(liuzhuanBiaodan.caozuoJuese));

// 各角色默认操作地点，切换角色时自动带出
const morenDidian = {
  gongyingshang: '墨尔本工厂',
  wuliu: '海口自贸港保税仓',
  haiguan: '海口综合保税区查验场'
};

async function jiazaiShangpinLiebiao() {
  jiazaiShangpin.value = true;
  try {
    const jieguo = await huoquShangpinLiebiao();
    shangpinLiebiao.value = jieguo?.shuju || [];
  } catch (err) {
    ElMessage.error(err.message || '加载商品档案失败');
  } finally {
    jiazaiShangpin.value = false;
  }
}

async function tijiaoShangpin() {
  if (!shangpinBiaodan.shangpinBianma.trim() || !shangpinBiaodan.shangpinMingcheng.trim()) {
    ElMessage.warning('请填写商品编码与商品名称');
    return;
  }

  jiandangZhong.value = true;
  try {
    const jieguo = await chuangjianShangpin({ ...shangpinBiaodan });
    const xinShangpin = jieguo?.shuju || {};
    ElMessage.success(`建档成功，溯源码 ${xinShangpin.suyuanMa}`);
    liuzhuanBiaodan.suyuanMa = xinShangpin.suyuanMa || liuzhuanBiaodan.suyuanMa;
    chongzhiShangpin();
    await jiazaiShangpinLiebiao();
  } catch (err) {
    ElMessage.error(err.message || '商品建档失败');
  } finally {
    jiandangZhong.value = false;
  }
}

function chongzhiShangpin() {
  shangpinBiaodan.suyuanMa = '';
  shangpinBiaodan.shangpinBianma = '';
  shangpinBiaodan.shangpinMingcheng = '';
  shangpinBiaodan.yuanchandi = '';
  shangpinBiaodan.guige = '';
  shangpinBiaodan.piciHao = '';
}

function xuanzhongShangpin(hang) {
  if (!hang?.suyuanMa) {
    return;
  }
  liuzhuanBiaodan.suyuanMa = hang.suyuanMa;
  ElMessage.success(`已填入溯源码 ${hang.suyuanMa}`);
}

// 切换角色时重置环节为该角色的首个可用环节，并带出默认地点
function qiehuanJuese(juese) {
  const huanjieLiebiao = syHuoquJueseHuanjie(juese);
  liuzhuanBiaodan.huanjie = huanjieLiebiao[0]?.huanjie || '';
  liuzhuanBiaodan.didian = morenDidian[juese] || '';
}

// 选择本地单证后立即上传存证，拿到 SHA-256 指纹供上链使用
async function chuliDanzhengXuanze(shangchuanWenjian) {
  const yuanshiWenjian = shangchuanWenjian?.raw;
  if (!yuanshiWenjian) {
    return;
  }

  danzhengShangchuanZhong.value = true;
  try {
    const jieguo = await shangchuanDanzheng(yuanshiWenjian);
    const danzhengXinxi = jieguo?.shuju || {};
    liuzhuanBiaodan.danzhengMingcheng = danzhengXinxi.danzhengMingcheng || yuanshiWenjian.name;
    liuzhuanBiaodan.danzhengHash = danzhengXinxi.danzhengHash || '';
    ElMessage.success('单证已存证，SHA-256 指纹已生成');
  } catch (err) {
    liuzhuanBiaodan.danzhengMingcheng = '';
    liuzhuanBiaodan.danzhengHash = '';
    ElMessage.error(err.message || '单证上传失败');
  } finally {
    danzhengShangchuanZhong.value = false;
  }
}

async function tijiaoLiuzhuan() {
  if (!liuzhuanBiaodan.suyuanMa.trim()) {
    ElMessage.warning('请填写溯源码');
    return;
  }
  if (!liuzhuanBiaodan.huanjie) {
    ElMessage.warning('请选择流转环节');
    return;
  }
  if (!liuzhuanBiaodan.didian.trim()) {
    ElMessage.warning('请填写操作地点');
    return;
  }

  tijiaoZhong.value = true;
  try {
    const jieguo = await tijiaoLiuzhuanShijian({ ...liuzhuanBiaodan });
    const qukuai = jieguo?.qukuai || {};
    const juesePeizhiXiang = syHuoquJuesePeizhi(liuzhuanBiaodan.caozuoJuese);

    zuijinJieguo.value = {
      index: qukuai.index,
      hash: qukuai.hash,
      jiedianMingcheng: juesePeizhiXiang?.mingcheng || liuzhuanBiaodan.caozuoJuese
    };

    ElMessage.success(`流转事件已签名上链，区块 #${qukuai.index}`);
    liuzhuanBiaodan.beizhu = '';
    liuzhuanBiaodan.danzhengMingcheng = '';
    liuzhuanBiaodan.danzhengHash = '';
  } catch (err) {
    ElMessage.error(err.message || '流转事件上链失败');
  } finally {
    tijiaoZhong.value = false;
  }
}

function chongzhiLiuzhuan() {
  liuzhuanBiaodan.suyuanMa = '';
  liuzhuanBiaodan.caozuoJuese = 'gongyingshang';
  liuzhuanBiaodan.huanjie = 'chuchang_beian';
  liuzhuanBiaodan.didian = morenDidian.gongyingshang;
  liuzhuanBiaodan.beizhu = '';
  liuzhuanBiaodan.danzhengMingcheng = '';
  liuzhuanBiaodan.danzhengHash = '';
  zuijinJieguo.value = null;
}

onMounted(() => {
  jiazaiShangpinLiebiao();
});
</script>

<style scoped>
.fuzhuwenzi {
  font-size: 12px;
  color: var(--sy-cizi);
}

.suyuanma {
  color: var(--sy-zhuse);
  font-weight: 600;
}

.biaoqian-tishi {
  margin-top: 10px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.danzheng-qu {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.danzheng-haxi {
  margin-top: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  background-color: rgba(0, 122, 255, 0.06);
  font-size: 12px;
  color: #31506f;
}

.jieguo-qu {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed var(--sy-biankuang);
}
</style>
