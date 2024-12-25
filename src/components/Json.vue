<template>
	<el-table :data="tableData" highlight-current-row='true'>
		<el-table-column label="序号" width="60" type="index"/>
		<el-table-column label="参数名" prop="name" align="center" width="300px">
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.name"></el-input>
			</template>
		</el-table-column>
		<el-table-column label="参数类型" prop="type" align="center" width="200px">
			<template #default="scope">
				<el-select v-model="scope.row.type" style="width: 100%;">
					<template  v-for="value in type_list">
						<el-option :label="value" :value="value" ></el-option>
					</template>
				</el-select>
			</template>
		</el-table-column>
		<el-table-column label="参数值" prop="value" align="center" width="400px">
			<template #default="scope">
				<el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" :disabled="readOnly" placeholder="请输入预期值"></el-input>
				<el-input v-if="scope.row.type ==='Dynamic'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" :disabled="readOnly" placeholder="请输入预期值"></el-input>
				<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
				<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
				<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/>
				<el-cascader v-if="scope.row.type ==='Obj'" collapse-tags v-model='scope.row.value' :options="loc_list" :props="editProps" clearable style="width: 100%;" filterable/>
			</template>
		</el-table-column>
		<el-table-column label="参数描述" prop="desc" align="center" min-width="500px">
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.desc"></el-input>
			</template>
		</el-table-column>
		<el-table-column align="center" width="400px">
			<template #header>
				<el-button :icon="Plus" size="small" type='primary' @click="pushJsonParams"></el-button>
			</template>
			<!-- <template #default="scope">
			  <el-button :icon="Plus" size="small" type='primary' @click="addApiParams(scope.$index)" :disabled="readOnly">新增</el-button>
			  <el-button :icon="CopyDocument" size="small" type='primary' @click="copyApiParams(scope.$index, scope.row)" :disabled="readOnly" >复制</el-button>
			  <el-button :icon="Top" @click="topApiParams(scope.$index)" size="small" type="primary" :disabled="readOnly">上移</el-button>
			  <el-button :icon="Bottom" @click="bottomApiParams(scope.$index)" size="small" type="primary" :disabled="readOnly">下移</el-button>
			  <el-button :icon="Delete" @click="deleteApiParams(scope.$index)" size="small" type="danger" :disabled="readOnly">删除</el-button>
			</template> -->
		</el-table-column>
	</el-table>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom, Loading, VideoPause} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'

export default{
	computed:{
		...mapState(['projectInfo']),
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			Loading,
			EditPen,
			CopyDocument,
			Top,
			Bottom,
		}
	},
	props: ['tableData'],
	data() {
		return {
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			loc_list: [],
			json_params:{
				name: '' ,//参数名称
				desc: '', //参数描述
				type: 'Str',//参数类型
				value: '' //参数值
			},
			type_list: ['Str', 'Int', 'Float', "Bool", "Dynamic", 'Obj'],
			method: [],
		}
	},
	methods: {
		pushJsonParams(){
			this.tableData.push(JSON.parse(JSON.stringify(this.json_params)))
		},
		async singleRunFunction(){
			console.log(this.keyData, '11111')
			const response = await this.$api.singleRunFunction({function_name: this.function_name, params: this.keyData})
			if (response.status === 200){
				if (response.data.result){
					this.func_run_result = response.data.result
				}
				else{
					this.func_run_result = response.data.results
				}
			}
		},
		pushData(){
			const data = JSON.parse(JSON.stringify(this.json_row_data))
			if (this.keyData.length === 0 && this.step_type === this.StepType.Selenium){
				data.type = 'Obj'
			}
			this.keyData.push(data)
		},
		async getPlantElement(){
			const response = await this.$api.getAllPlantElement({project: this.projectInfo.id})
			if (response.status === 200){
				this.loc_list = response.data.results
			}
		},
		addApiParams(index){
			const row_data = JSON.parse(JSON.stringify(this.json_row_data))
			if (this.keyData.length === 0 && this.step_type === this.StepType.Selenium){
				row_data.type = 'Obj'
			}
			this.keyData.splice(index + 1, 0, row_data)
		},
		deleteApiParams(index){
			this.keyData.splice(index, 1)
		},
		copyApiParams(index, value){
			const row_data = JSON.parse(JSON.stringify(value))
			this.keyData.splice(index + 1, 0, row_data)
		},
		topApiParams(index){
			if(index !=0){
				const row_data = this.keyData[index - 1]
				this.keyData[index - 1] = this.keyData[index]
				this.keyData[index] = row_data

			}
		},
		bottomApiParams(index){
			if(index != this.keyData.length - 1){
				const row_data = this.keyData[index + 1]
				this.keyData[index + 1] = this.keyData[index]
				this.keyData[index] = row_data
			
			}
		},
	},
	created() {
		this.getPlantElement()
	}
}

</script>

<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>