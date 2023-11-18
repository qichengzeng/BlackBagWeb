<template>
	<div class="step">
	  <el-form :inline="true" :model="stepSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="步骤名称">
			<el-input v-model="stepSearch.name" placeholder="请输入" clearable/>
		</el-form-item>
		<el-form-item label="所属模块" style="margin-right: 0px;">
		</el-form-item>
		<el-cascader collapse-tags v-model='stepSearch.module_list' :options="plant_module_list" :props="props" clearable style="margin-bottom: 15px; margin-right: 32px;"/>
		<el-form-item>
			<el-button type="primary" @click="reset">重置</el-button>
			<el-button type="primary" @click="search">搜索</el-button>
		</el-form-item>
	  </el-form>
	  <el-table :data="step_list.results" class='table'>
		<el-table-column label="序号" width="70" type="index"/>
		<el-table-column label="步骤名称" prop="name" min-width="100"/>
		<el-table-column label="平台名称" prop="plant_name" min-width="100"/>
		<el-table-column label="模块名称" prop="module_name" min-width="100"/>
		<el-table-column label="创建人" prop="create_by_name"  min-width="70"/>
		<el-table-column label="更新人" prop="update_by_name"  min-width="70"/>
		<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
		<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
		<el-table-column align="center" min-width="180">
			<template #header>
				<el-button v-if='permission.has_add_permission' type='primary' @click="addApi">新增</el-button>
			</template>
			<template #default="scope">
			  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editApi(scope.row)">编辑</el-button
			  >
			  <el-button v-if="permission.has_delete_permission"
				@click="deleteStep(scope.row.id)"
				size="small"
				type="danger"
			  :icon="Delete"
				>删除</el-button
			  >
			</template>
		</el-table-column>
	  </el-table>
	  <div style="margin: 10px">
	  	<el-pagination
	  	  v-model:current-page="page_size_params.page"
	  	  v-model:page-size="page_size_params.size"
	  	  :page-sizes="[15, 20, 30, 50]"
	  	  :small="small"
	  	  :disabled="disabled"
	  	  :background="background"
	  	  :hide-on-single-page="false"
	  	  layout="total, sizes, prev, pager, next, jumper"
	  	  :total="step_list.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
	  </div>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
	},
	data() {
		return {
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
			],
			permission: {},
			stepSearch:{
				name: '',
				service: '',
				method: '',
				url: '',
				project: '',
				module_list: []
			},
			page_size_params: {
				page: 1,
				size: 15,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			step_list: [],
			service_list: [],
			ViewVisible: false,
			plant_module_list: [],
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				module: '',
			},
			role_names: [],
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getSteps()
		},
		handleSizeChange(){
			this.getSteps()
		},
		search(){
			this.getSteps()
		},
		reset(){
			for(let key in this.stepSearch){
				if(key === 'module_list'){
					this.stepSearch[key] = []
				}else{
					this.stepSearch[key] = ''
				}
			}
		},
		editApi(row_data){
			this.$router.push({path: '/test/stepCreate', query: {id: row_data.id}})
		},
		addApi(){
			this.$router.push({name: 'stepCreate'})
		},
		save(){
			if (this.isAdd){
				this.createModule()
			}else{
				this.updateModule()
			}
		},
		async createStep(){
			this.moduleSave.project = this.projectInfo.id
			const response = await this.$api.createStep(this.moduleSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getModules()
			}
		},
		async updateModule(){
			this.moduleSave.project = this.projectInfo.id
			const response = await this.$api.updateModule(this.moduleSave.id, this.moduleSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getModules()
			}
		},
		async deleteStep(id){
			const response = await this.$api.deleteStep(id)
			if (response.status === 204){
				this.getSteps()
			}
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule()
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getSteps(){
			this.stepSearch.project = this.projectInfo.id
			const data = Object.assign(this.stepSearch, this.page_size_params)
			this.stepSearch.module = this.stepSearch.module_list.join(',')
			const response = await this.$api.getSteps(data)
			if (response.status === 200){
				this.step_list = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getServices()
		this.getSteps()
	}
}
</script>

<style scoped>
	.step{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.step .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.step .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.step .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	
</style>
