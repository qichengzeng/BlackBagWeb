<template>
	<div class="api">
	  <el-form :inline="true" :model="apiSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="接口名称">
			<el-input v-model="apiSearch.name" placeholder="请输入" clearable/>
		</el-form-item>
		<el-form-item label="接口地址">
			<el-input v-model="apiSearch.url" placeholder="请输入" clearable/>
		</el-form-item>
		<el-form-item label="所属服务">
			<el-select v-model="apiSearch.service" placeholder="请选择" clearable :teleported='false'>
				<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
			</el-select>
		</el-form-item>
		<el-form-item label="所属平台" style="margin-right: 0px;">
		</el-form-item>
		<el-cascader :teleported='false' collapse-tags v-model='apiSearch.module_list' :options="plant_module_list" :props="props" clearable style="margin-bottom: 15px; margin-right: 32px;"/>
		<el-form-item label="请求方法">
			<el-select v-model="apiSearch.method" clearable :teleported='false'>
				<el-option v-for="http_method in methods" :label='method' :value="http_method" />
			</el-select>
		</el-form-item>
		<el-form-item>
			<el-button type="primary" @click="reset">重置</el-button>
			<el-button type="primary" @click="search">搜索</el-button>
		</el-form-item>
	  </el-form>
	  <el-table :data="api_list.results" class='table' :show-overflow-tooltip='true'>
		<el-table-column label="序号" width="70" type="index"/>
		<el-table-column label="接口名称" prop="name" min-width="100" align="center"/>
		<el-table-column label="请求方法" prop="method" width="80" align="center"/>
		<el-table-column label="接口地址" prop="url" min-width="100" align="center"/>
		<el-table-column label="所属服务" prop="service_name" min-width="100" align="center"/>
		<el-table-column label="模块名称" prop="module_name" min-width="100" align="center"/>
		<el-table-column label="平台名称" prop="plant_name" min-width="100" align="center"/>
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" width="180">
			<template #header>
				<el-button v-if='permission.has_add_permission' type='primary' @click="addApi">新增</el-button>
			</template>
			<template #default="scope">
			  <el-button v-if="isCanChoose === true" size="small" type='primary' @click="chooseApiId(scope.row)">选择</el-button>
			  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editApi(scope.row)">编辑</el-button>
			  <el-button v-if="permission.has_delete_permission"
				@click="deleteApi(scope.row.id)"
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
	  	  :page-sizes="[10, 20, 30, 50]"
	  	  :hide-on-single-page="false"
	  	  layout="total, sizes, prev, pager, next, jumper"
	  	  :total="api_list.count"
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
		chooseApiVisible: {
			get(){
				return this.chooseApiVisible
			},
			set(value){
				this.$emit('update:chooseApiVisible', value)
			}
		},
	},
	emits: ['update:chooseApiVisible', 'setApiData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'apiId':{
			type: Infinity,
		}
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
				'HEAD',
				'OPTIONS',
				'PATCH'
			],
			permission: {},
			apiSearch:{
				name: '',
				service: '',
				method: '',
				url: '',
				project: '',
				module_list: []
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			api_list: [],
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
			this.getApis()
		},
		handleSizeChange(){
			this.getApis()
		},
		search(){
			this.getApis()
		},
		reset(){
			for(let key in this.apiSearch){
				if(key === 'module_list'){
					this.apiSearch[key] = []
				}else{
					this.apiSearch[key] = ''
				}
			}
		},
		chooseApiId(apiData){
			this.$emit('update:chooseApiVisible', false)
			this.$emit('setApiData', apiData)
		},
		editApi(row_data){
			this.$router.push({path: '/interface/apiEdit', query: {id: row_data.id}})
		},
		addApi(){
			this.$router.push({name: 'apiCreate'})
		},
		save(){
			if (this.isAdd){
				this.createModule()
			}else{
				this.updateModule()
			}
		},
		async createApi(){
			this.moduleSave.project = this.projectInfo.id
			const response = await this.$api.createModule(this.moduleSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getModules()
				ElMessage({message: "保存成功", type: 'success'})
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
		async deleteApi(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteApi(id)
				  if (response.status === 204){
					  this.getApis()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getApis(){
			this.apiSearch.project = this.projectInfo.id
			const data = Object.assign(this.apiSearch, this.page_size_params)
			this.apiSearch.module = this.apiSearch.module_list.join(',')
			const response = await this.$api.getApis(data)
			if (response.status === 200){
				this.api_list = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getServices()
		this.getApis()
	}
}
</script>

<style scoped>
	.api{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.api .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.api .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.api .table{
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
