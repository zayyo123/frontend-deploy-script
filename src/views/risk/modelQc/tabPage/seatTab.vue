<template>
    <div>
        <el-form inline label-width="100px" :class="{ 'form-h50': !showSearch }" ref="queryRef">
            <el-form-item prop="" label="模型名称">
                <el-input v-model="queryParams.aa" style="width:240px" placeholder="请输入模型名称" />
            </el-form-item>
            <el-form-item prop="" label="标签">
                <el-input v-model="queryParams.aa" style="width:240px" placeholder="请输入标签" />
            </el-form-item>
            <el-form-item prop="" label="邮箱">
                <el-input v-model="queryParams.aa" style="width:240px" placeholder="请输入邮箱" />
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button @click="antiShake(resetQuery)">重置</el-button>
            <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
        </div>
        <div class="operation-revealing-area mb20">
            <el-button type="warning" @click="update()">添加</el-button>
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
        </div>
        <div class="table-box">
            <el-table :data="dataList" :loading="loading">
                <el-table-column v-if="columns[0].visible" align="center" width="120" prop="id" sortable label="模型ID" />
                <el-table-column v-if="columns[1].visible" align="center" width="180" prop="modleName" sortable label="模型名称" />
                <el-table-column v-if="columns[2].visible" align="center" prop="email" sortable width="180" label="预警邮箱" />
                <el-table-column v-if="columns[3].visible" align="center" prop="label" sortable label="标签">
                    <template #default="{ row }">
                        <Tooltip :content="row.label" :length="35" />
                    </template>
                </el-table-column>
                <el-table-column v-if="columns[4].visible" align="center" width="200" prop="" sortable label="更新人/时间">
                    <template #default="{ row }">
                        <div>{{ `${row.createBy}/${row.createTime}` }}</div>
                    </template>
                </el-table-column>
                <el-table-column v-if="columns[5].visible" align="center" prop="status" sortable
                    :formatter="row => switchStatusEnum[row.status]" width="100" label="状态" />
                <el-table-column fixed="right" width="140" label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="text" @click="update(row)">编辑</el-button>
                            <el-button type="text" @click="remove(row)">删除</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
        <updateInfo ref="updateInfoRef" :getList="getList" />
    </div>
</template>

<script setup>
import updateInfo from '../dialog/updateInfo';
import {switchStatusEnum} from '@/utils/enum.js'
const { proxy } = getCurrentInstance()
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 20,
    }
})
const dataList = ref([
    { "createBy": "admin", "createTime": "2024-08-17 16:11:37", "id": 71, "modleName": "敏感标签1", "label": "你妈的，去你的", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 13, "modleName": "敏感标签", "label": "公安,法院,检察院,律师,公检法,政府机关,银监会,投诉,起诉,报警,花圈,出殡,骨灰盒,送葬,坟墓,车祸,送终,出事,被撞,白痴,智障,脑残,败类,扑街,娘娘腔,三八,老母鸡,货色,窝囊,垃圾,弱者,进水,死,洞,粪,屎,尿,屁,臭,丑,滚,操,草,叼,逼,废,爆,曝,蠢,蛋,穴,傻,赖,货,笨,贱,畜,渣,装,神经,病,脸,屌,骚,猪,贼,妓,狗,衰,嗨,狗日的,奶奶个熊,共享单车,公共厕所,公交车,装孙子,律所", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 12, "modleName": "辱骂债务人", "label": "老赖,操你妈,傻逼,傻子,不要脸,有病,草包,怂货,垃圾,辣鸡,蠢蛋,傻蛋,傻B,2B,智障,禽兽,低能,无赖,白痴,脑残,蠢货,笨蛋,贱人,败类,畜生,人渣,扑街,娘娘腔,装B,舔着个B脸,神经病,穷逼,老赖,傻屌,鸡婆,弱智,孙子,贱货,骚货,妓女,死/臭不要脸,狗东西,狗日的,操你妈逼,操你大爷,变态,我叼你个嗨（西）,我叼你老味,死女人,渣男,渣女,死全家,缩头乌龟,烂人,全家都有病,卖身,死三八", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 11, "modleName": "恐吓威胁", "label": "去死,吃屎,撒泡尿,穷逼,耳聋,哑巴,丑逼,滚吧,爆通讯录,曝光,打爆手机,群发照片,上门,找你父母,不要出门,属狗的,穷逼,你妈在我上面,父债子偿,子债父偿,你给我等着,有病,狗日的,奶奶个熊,我叼你个嗨（西）,我叼你老味,做鸡,货色,残废,有病,没吃药,发神经,打爆,有种你别挂,说你位置,挂在墙上,叫爸爸,叫爷爷,你给我试试,教你怎么做人,打你一顿,送葬,有种别还,弄死你,打公司电话,打单位电话,上门拿东西,不要脸,被车撞", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 10, "modleName": "挖苦讽刺", "label": "你爸妈怎么教你的,你有什么用,你没上过学吗,舔着个B脸,神经病,傻逼,废人,无赖,垃圾,窝囊,脑残,弱者,有病,傻子,畜生,毛病,色狼,脑子有问题,算什么东西,没教养,没家教", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 9, "modleName": "催收名义违规", "label": "我是我来贷的,我是我来贷的工作人员,我是我来贷平台的,这里是我来贷法务部,我是给你花的,我是给你花的工作人员,我是给你花平台的,这里是给你花法务部,我是人品贷的,我是人品贷的工作人员,我是人品贷平台的,这里是人品贷法务部,这里是快贷平台,我是快贷的工作人员,我是快贷的,这里是快贷法务部,我这里是**律师事务所,这里是**法务部,这里是**征信中心,这里是**派出所/公安局的,这里是律师事务所", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 8, "modleName": "怂恿债务人或第三方投诉", "label": "去公安局投诉,去法院起诉,检察院递交资料,去政府机关投诉,到银监会投诉,去聚投诉平台投诉,起诉我,去报警,打客服投诉,投诉我", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 7, "modleName": "疑似私收代还", "label": "发红包,给现金,微信转账,支付宝转账,还到我的账户,转我支付宝,发红包过来,转我微信,红包", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 6, "modleName": "714高炮", "label": "快易借,速贷宝,小肥羊,天天花,机有米,闪到,钱太太,金蝉钱包,复星宝,向钱贷,皮皮花,丁丁猫,易乐贷,蛋花花,轻松花,喵喵袋,零时口袋,宇宙白卡,信鸽钱包,金葫芦,幸运草,小米袋子,掌上应急,节气猫", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 5, "modleName": "备案的签名", "label": "诚誉,鑫泽,智瑞,小赢,我来数科,富登小贷,及贷,花鸭,中信银行,民生银行,马上消费金融,捷信,给你花,人品贷,我来贷,小花钱包,中腾信,小安时代,飞贷,钱伴,快贷", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 4, "modleName": "无违规", "label": "录音无问题", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 3, "modleName": "运营商小号黑名单", "label": "微众,微粒贷,微业贷,微车贷,微信号", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 2, "modleName": "线路违规业务", "label": "抖音,股票,炒股,pos机,价格,教育,地产,企业不良征信消除,债务优化", "status": 0, "delFlag": 0, "type": 0, },
    { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 1, "modleName": "涉嫌冒充公检法", "label": "政务中心,街道办事处,政府人员,调解中心,综合管理中心,县综合办,快递,村委,服务中心,调查办,资料审核室,诉前调查租,调解办,调解办公室,调解委员会", "status": 0, "delFlag": 0, "type": 0, }
])
const loading = ref(false)
const showSearch = ref(false)
const total = ref(14)
const { queryParams } = toRefs(data)
const columns = ref([
    { "key": 0, "label": "模型ID", "visible": true },
    { "key": 1, "label": "模型名称", "visible": true },
    { "key": 2, "label": "预警邮箱", "visible": true },
    { "key": 3, "label": "标签", "visible": true },
    { "key": 4, "label": "更新人/时间", "visible": true },
    { "key": 5, "label": "状态", "visible": true }
])

function getList() {

}
function resetQuery() {
    queryParams.value = { pageNum: 1, pageSize: 10 }
    getList()
}
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}
function update(row) {
    const title = row ? '编辑模型库' : '添加模型库'
    proxy.$refs['updateInfoRef'].openDialog({ title, row })
}

function remove(row) {

}
</script>

<style lang="scss" scoped></style>