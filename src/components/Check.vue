<template>
  <el-table :data="keyData">
  		<el-table-column label="序号" width="70" type="index"/>
  		<el-table-column label="断言方式" prop="method" align="center">
  			<template #default="scope">
				<el-select v-model="scope.row.method" style="width: 100%;">
					<el-option v-for="value in method" :label="value" :value="value" ></el-option>
				</el-select>
  			</template>
  		</el-table-column>
  		<el-table-column label="预期值" prop="exp" align="center">
  			<template #default="scope">
  				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.exp" :disabled="readOnly" placeholder="请输入预期值"></el-input>
  			</template>
  		</el-table-column>
		<el-table-column label="实际值" prop="act" align="center">
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.act" :disabled="readOnly" placeholder="请输入实际值"></el-input>
			</template>
		</el-table-column>
		<el-table-column label="Reverse" prop="reverse" align="center" width="100px">
			<template #default="scope">
				<el-checkbox v-model="scope.row.reverse" :disabled="readOnly" placeholder="请输入实际值"></el-checkbox>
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
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom} from '@element-plus/icons-vue'

export default{
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
			CopyDocument,
			Top,
			Bottom,
		}
	},
	props: ['keyData', 'readOnly'],
	data() {
		return {
			method: ['=', '<', '>', '<=', '>=', '!='],
			json_row_data: {
				method: '',
				exp: '',
				act: '',
				reverse: 'false'
				
			},
			bodyType: 'json',
		}
	},
	methods: {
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
	}
}

</script>

<style scoped>
	
</style>