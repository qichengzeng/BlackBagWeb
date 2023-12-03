<template>
  <el-table :data="keyData">
  		<el-table-column label="序号" width="70" type="index"/>
  		<el-table-column label="用例过滤方式" prop="method" align="center">
  			<template #default="scope">
				<el-select v-model="scope.row.method" style="width: 100%;">
					<el-option v-for="obj in method" :label="obj.lable" :value="obj.id" ></el-option>
				</el-select>
  			</template>
  		</el-table-column>
  		<el-table-column label="用例过滤值" prop="value" align="center">
  			<template #default="scope">
				<el-select v-model="scope.row.value" style="width: 100%;" v-if="scope.row.method ===1">
					<el-option v-for="obj in [{id: 1, lable: 'API'}, {id:2, 'lable': 'UI'}]" :label="obj.lable" :value="obj.id" ></el-option>
				</el-select>
				<el-select v-model="scope.row.value" style="width: 100%;" v-if="scope.row.method ===3">
					<el-option v-for="obj in tag_list" :label="obj.name" :value="obj.id" ></el-option>
				</el-select>
				<el-cascader collapse-tags v-model='scope.row.value' :options="plant_module_list" :props="props" clearable style="width: 100%;" v-if="scope.row.method ===2"/>
  			</template>
  		</el-table-column>
		<el-table-column label="与或非" prop="andOr" align="center" width="200px">
			<template #default="scope">
				<el-select v-model="scope.row.andOr" style="width: 100%;">
					<el-option v-for="value in and_or_list" :label="value" :value="value" ></el-option>
				</el-select>
			</template>
		</el-table-column>
  		<el-table-column align="center" width="400px">
			<template #header>
				<el-button :icon="Plus" size="small" type='primary' @click="keyData.push(JSON.parse(JSON.stringify(this.json_row_data)))" :disabled="readOnly">新增</el-button>
			</template>
  			<template #default="scope">
  			  <el-button :icon="Plus" size="small" type='primary' @click="addApiParams(scope.$index)" :disabled="readOnly">新增</el-button>
  			  <el-button :icon="CopyDocument" size="small" type='primary' @click="copyApiParams(scope.$index, scope.row)" :disabled="readOnly" >复制</el-button>
  			  <el-button :icon="Top" @click="topApiParams(scope.$index)" size="small" type="primary" :disabled="readOnly">上移</el-button>
  			  <el-button :icon="Bottom" @click="bottomApiParams(scope.$index)" size="small" type="primary" :disabled="readOnly">下移</el-button>
  			  <el-button :icon="Delete" @click="deleteApiParams(scope.$index)" size="small" type="danger" :disabled="readOnly">删除</el-button>
  			</template>
  		</el-table-column>
  </el-table>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import {mapState} from 'vuex'
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom, Loading} from '@element-plus/icons-vue'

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
	props: ['keyData', 'readOnly'],
	data() {
		return {
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			and_or_list: ["And", "Or"],
			plant_module_list: [],
			method: [
				{
				id: 1,
				lable: '按用例类型过滤',
				},
				{
				id: 2,
				lable: '按用例模块过滤',
				},
				{
				id: 3,
				lable: '按用例标签过滤',
				},
			],
			tag_list: [],
			json_row_data: {
				method: 1,
				value: '',
				andOr: 'And'
				
			},
			bodyType: 'json',
		}
	},
	methods: {
		async getTags(){
			const response = await this.$api.getTags({project: this.projectInfo.id})
			if (response.status === 200){
				this.tag_list = response.data.results
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		addApiParams(index){
			const row_data = JSON.parse(JSON.stringify(this.json_row_data))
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
		this.getPlantModule()
		this.getTags()
	}
}

</script>

<style scoped>
	
</style>