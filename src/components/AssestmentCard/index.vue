<template>
    <div class="assestment">
        <div class="assest-card">
            <div class="card-id">
                <span class="text">ID:{{props.caseItem.id}}  ({{props.caseItem.appraiserName}})</span>
                <div class="card-button">
                    <el-tooltip content="下载导入数据" placement="top" v-if="checkPermi(['assessment:card:down'])">
                      <el-button  type="text" icon="Download" @click="downTpl(props.caseItem.fileUrl)"></el-button>
                    </el-tooltip>
                    <el-tooltip content="删除" placement="top" v-if="checkPermi(['assessment:card:del'])">
                      <el-button  type="text" icon="Delete" @click="deleteTpl(props.caseItem.id)"></el-button>
                    </el-tooltip>
                </div>
            </div>
            <div class="card-content">
                <div class="introduce">
                    <div class="card-name"><span class="label">资产名称:</span> {{props.caseItem.assetName}}</div>
                    <div class="card-name"><span class="label">项目名称:</span> {{props.caseItem.entryName}}</div>
                    <div class="card-date"><span class="label">导入时间:</span> {{props.caseItem.createTime}}</div>
                </div>
                <div class="card-connt">
                    <div class="count">
                        <span class="num"> {{props.caseItem.caseTotal}}</span>
                        <span>案件总数</span>
                    </div>
                </div>
            </div>
        </div>
         <el-row class="opeartion">
            <el-button
                text 
                type="primary"
                v-if="checkPermi(['assessment:card:params'])"
                @click="setParams(props.caseItem.id)"
                >参数设置</el-button
            >
                <el-button
                 text 
                 type="primary"
                 v-if="checkPermi(['assessment:card:result'])"
                 :disabled="props.caseItem.modify == 0"
                 @click="viewEvaluationResult(props.caseItem.id)"
                >查看模型结果</el-button
            >
                <el-button
                text 
                type="primary"
                :disabled="props.caseItem.modify == 0"
                v-if="checkPermi(['assessment:card:report'])"
                @click="downloadEvaluation(props.caseItem.id,props.caseItem.appraiserId)"
                >下载评估表</el-button
            >
        </el-row>
    </div>
</template>
<script setup>
import {  deleteData } from '@/api/assessment/assessment'
import { checkPermi } from "@/utils/permission";
//全局数据
const { proxy } = getCurrentInstance();
const emit = defineEmits();
const router = useRouter();
const route = useRoute();
const props = defineProps({
    caseItem: {
        type: Object,
        required: true,
    },
})

//下载评估表
function downloadEvaluation(id,appraiserId){
    emit("downloadEva",{id,appraiserId});
}
//跳转参数设置
function setParams(id){
    router.push(`/assessment/set-parameter/operate/${id}`)
}
//查看评估结果
function viewEvaluationResult(id){
    router.push(`/assessment/view-evaluation/operate/${id}`)
}
//删除数据
function deleteTpl(id){
    let req = {
        recordId:id
    }
    proxy.$modal
      .confirm("此操作将删除导入的数据, 是否继续?")
      .then(function () {
        return deleteData(req);
      })
      .then(() => {
        emit('getList');
        proxy.$modal.msgSuccess("操作成功！");
      })
      .catch((err) => {});
}
//下载导入模数据
function downTpl(fileUrl){
   window.open(fileUrl, "_blank");
}
</script>
<style lang="scss" scoped>
.assestment{
    margin:20px 10px;
    background-color:#fff;
    color:#333;
    padding: 15px;
    border-radius: 5px;
    box-shadow: 0px 0px 6px  #a0b0c3;
    .assest-card{
        width: 100%;
        .card-id{
            border-bottom: 1px solid #ddd;
            padding-bottom: 15px;
            .text{
                width: 80%;
                font-size: 18px;
            }
            .card-button{
                display: inline-block;
                width: 20%;
                float: right;
                text-align: right;
            }
        }
        .card-content{
            padding: 10px 0px 20px 0px;
            display: flex;
            font-size: 15px;
            border-bottom: 1px solid #ddd;
             .introduce{
                flex: 3;
                div{
                    margin-top: 10px;
                    width: 275px;
                    .label{
                        color: #999;
                        margin-right: 10px;
                    }
                }
            }
            .card-connt{
                flex: 1;
                .count{
                    padding: 10px;
                    margin-bottom: 15px;
                    background-color: #fff;
                    border-radius: 20px;
                    span{
                        display: block;
                        text-align: center;
                        margin-top: 10px;
                    }
                    .num{
                        font-size: 20px;
                        color:var(--theme);
                    }
                }
                .card-button{
                    height: 20%;
                    color: #333;
                    text-align: center;
                }
            }
        }
    }
    .opeartion{
        margin-top: 10px;
        display: flex;
        .el-button{
            flex: 1;
            border-right: 1px solid #ddd;
            font-size: 15px;
        }
        .el-button:last-child{
            border-right: none;
        }
    }
}
:deep(.opeartion .el-button--primary){
    --el-button-bg-color:#6aaff7 
}
</style>
