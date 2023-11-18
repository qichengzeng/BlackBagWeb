<template>
  <el-table :data="keyData" style="z-index: 1000;">
  		<el-table-column label="序号" width="70" type="index"/>
  		<el-table-column label="步骤描述" prop="desc" align="center">
  			<template #default="scope">
  				<el-input v-model="scope.row.desc" style="width: 100%; box-sizing: border-box;" :disabled="readOnly"></el-input>
  			</template>
  		</el-table-column>
  		<el-table-column label="步骤关键字" prop="key" align="center" width="400px">
  			<template #default="scope">
				<el-cascader collapse-tags v-model='scope.row.key' :options="actionKeys" :props="editProps" clearable style="width: 100%;"/>
  			</template>
  		</el-table-column>
  		<el-table-column align="center" width="500px">
			<template #header>
				<el-button :icon="Plus" size="small" type='primary' @click="keyData.push( JSON.parse(JSON.stringify(this.json_row_data)))" :disabled="readOnly">新增</el-button>
			</template>
  			<template #default="scope">
			  <el-drawer v-model="editDrawerVisible" :title="title" direction="ttb" :show-close='false' :size="600">
			  	<el-tabs :tab-position="position" class="demo-tabs" v-model='activeTable'>
			  		<el-tab-pane label="更新接口查询参数" name='api_params'>
			  			<KeyTable :keyData='scope.row.api_params' :readOnly='false'></KeyTable>
			  		</el-tab-pane>
			  		<el-tab-pane label="更新接口请求参数" name='api_body'>
			  			<el-radio-group v-model="bodyType" style="position: absolute;">
			  				<el-radio label="json">json</el-radio>
			  				<el-radio label="data">data</el-radio>
			  			</el-radio-group>
			  			<BodyEdit v-model='scope.row.api_body'></BodyEdit>
			  		</el-tab-pane>
			  		<el-tab-pane label="新增步骤提取参数" name='extract'>
			  			<Extract :keyData='scope.row.extract' :readOnly='false'></Extract>
			  		</el-tab-pane>
			  		<el-tab-pane label="新增步骤断言参数" name='check'>
			  			<Check :keyData='scope.row.check' :readOnly='false'></Check>
			  		</el-tab-pane>
			  	</el-tabs>
			  </el-drawer>
			  <el-dropdown @command="handleCommand" class='header_user' style="margin-right: 12px; bottom: -1.2px;">
				  <el-button :icon='ArrowDown' size="small" type='primary' :disabled="readOnly">操作</el-button>
				  <template #dropdown>
					<el-dropdown-menu>
					  <el-dropdown-item command="1">更新接口查询参数</el-dropdown-item>
					  <el-dropdown-item command="2" divided>更新接口请求参数</el-dropdown-item>
					  <el-dropdown-item command="3" divided>新增步骤函数入参</el-dropdown-item>
					  <el-dropdown-item command="4" divided>新增步骤提取参数</el-dropdown-item>
					  <el-dropdown-item command="5" divided>新增步骤断言参数</el-dropdown-item>
					</el-dropdown-menu>
				  </template>
			  </el-dropdown>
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
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom, ArrowDown} from '@element-plus/icons-vue'
import BodyEdit from './BodyEdit.vue'
import KeyTable from './KeyTable.vue'
import Extract from './Extract.vue'
import Check from './Check.vue'
export default{
	components: {
		BodyEdit,
		KeyTable,
		Extract,
		Check,
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
			CopyDocument,
			Top,
			ArrowDown,
			Bottom,
		}
	},
	props: ['keyData', 'readOnly', 'actionKeys'],
	data() {
		return {
			activeTable: 'api_params',
			editDrawerVisible: false,
			json_row_data: {
				desc: '',
				key: '',
				api_body: '',
				api_params: [],
				extract: [],
				check: [],
				params: [],
			},
			json_row_data: {
				desc: '',
				key: '',
				api_body: '',
				api_params: [],
				extract: [],
				check: [],
				params: [],
			},
			editProps:{
				emitPath: false,
				label: 'name',
				value: 'name',
			},
			bodyType: 'json',
		}
	},
	methods: {
		handleCommand(command){
			this.editDrawerVisible = true
			if (command === '1'){
				this.activeTable = 'api_params'
			}else if(command === '2'){
				this.activeTable = 'api_body'
			}else if(command === '3'){
				this.activeTable = 'api_params'
			}else if(command ==='4'){
				this.activeTable = 'extract'
			}else if(command === '5'){
				this.activeTable = 'check'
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
	}
}

</script>

<style scoped>
	el-button {
		width: 100px;
	}
	/deep/ .el-drawer__header{
		height: 0px;
		margin-bottom: 0px;
		padding-top: 0px;
	}
	
</style>