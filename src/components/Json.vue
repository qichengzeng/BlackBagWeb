<template>
	<el-table :data="tableData" row-key="id" :default-expand-all='default_expand_all'>
		<!-- <el-table-column width="50" align="center"></el-table-column> -->
		<el-table-column label="参数名" prop="name" align="center" width="300px">
			<template #default="scope">
				<el-input :style="computedStyle(scope.row)" v-model="scope.row.name" placeholder="请输入参数名称"></el-input>
			</template>
		</el-table-column>
		<el-table-column label="参数类型" prop="type" align="center" width="150px">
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
				<el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" placeholder="请输入参数值"></el-input>
				<el-input v-if="scope.row.type ==='Dynamic'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" placeholder="请输入预期值"></el-input>
				<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
				<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
				<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/>
				<el-cascader v-if="scope.row.type ==='Obj'" collapse-tags v-model='scope.row.value' :options="loc_list" :props="editProps" clearable style="width: 100%;" filterable/>
			</template>
		</el-table-column>
		<el-table-column label="参数描述" prop="desc" align="center" min-width="500px" :show-overflow-tooltip='show_overflow_tooltip'>
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.desc" placeholder="请输入参数描述"></el-input>
			</template>
		</el-table-column>
		<el-table-column align="left" width="200px">
			<template #header>
				 <el-tooltip content="新增">
					 <el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				 </el-tooltip>
				 <el-tooltip content="导入">
				 	 <el-button :icon="UploadFilled" size="small"  @click="pushJsonParams"></el-button>
				 </el-tooltip>
			</template>
			<template #default="scope">
			  <el-tooltip content="新增">
				  <el-button v-if="scope.row.type !='Dict' && scope.row.type != 'List'" :icon="Plus" size="small" @click="addJsonParams(scope.$index, scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="新增子字段">
				  <el-button v-if="scope.row.type === 'Dict' || scope.row.type === 'List'" :icon="Connection" size="small" @click="addSubJsonParams(scope.$index, scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除">
				  <el-button :icon="Delete" @click="deleteJsonParams(scope.$index)" size="small"></el-button>
			  </el-tooltip>
			</template>
		</el-table-column>
	</el-table>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, UploadFilled} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'

export default{
	computed:{
		...mapState(['projectInfo']),
	},
	setup() {
		return {
			Delete,
			Plus,
			View,
			EditPen,
			Connection,
			Top,
			Bottom,
			UploadFilled
		}
	},
	props: ['tableData'],
	data() {
		return {
			show_overflow_tooltip: true,
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			loc_list: [],
			json_params:{
				id: 1,
				name: '' ,//参数名称
				desc: '', //参数描述
				type: 'Str',//参数类型
				value: '' ,//参数值
				level: 0,
			},
			type_list: ['Str', 'Int', 'Float', "Bool", 'Dict', 'List', 'Dynamic'],
			method: [],
			default_expand_all: true
		}
	},
	methods: {
		computedStyle(row){
			const width = 300 - row.level * 20
			return {
				"box-sizing": "border-box",
				"float": "right",
				"width": width.toString() + 'px'
			}
		},
		findParentAndIndex(data, childData) {
		  for (let i = 0; i < data.length; i++) {
		    const item = data[i];
		    if (item.children && item.children.length > 0) {
		      const result = findInChildren(item.children, childData);
		      if (result) {
		        return {
		          parentRow: item,
		          index: result.index
		        };
		      }
		    }
		    if (item.id === childData.id) {
		      return {
		        parentRow: item,
		        index: i
		      };
		    }
		  }
		  return null;
		},
		pushJsonParams(){
			this.tableData.push(JSON.parse(JSON.stringify(this.json_params)))
		},
		addJsonParams(index, row){
			this.json_params.id = this.json_params.id + 1
			const obj = this.findParentAndIndex(this.tableData, row)
			if (obj.parentRow === this.tableData){
				this.tableData.splice(obj.index + 1, 0, JSON.parse(JSON.stringify(this.json_params)))
			}else{
				obj.parentRow.children.splice(obj.index + 1, 0, JSON.parse(JSON.stringify(this.json_params)))
			}
		},
		addSubJsonParams(index, row){
			this.json_params.id  = this.json_params.id + 1
			this.json_params.level = this.json_params.level + 1
			if (row.hasOwnProperty("children")){
				row.children.splice(index + 1, 0, JSON.parse(JSON.stringify(this.json_params)))
			}else{
				row.children = []
				row.children.splice(index + 1, 0, JSON.parse(JSON.stringify(this.json_params)))
			}	
			console.log(this.tableData, '111')
		},
		async singleRunFunction(){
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