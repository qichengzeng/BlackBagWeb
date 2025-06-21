<template>
	<div class="service">
		<el-tabs
	      v-model="activeName"
	      type="card"
	      class="demo-tabs"
	      @tab-click="handleClick">
	      <el-tab-pane label="服务列表" name="first">
			  <el-form :inline="true" :model="serviceSearch" style="min-width: 1200px;" class='searchForm'>
			  		<el-form-item label="服务名称">
			  			<el-input v-model="serviceSearch.host" placeholder="请输入服务名称" clearable/>
			  		</el-form-item>
			  		<el-form-item>
			  			<el-button type="primary" @click="reset">重置</el-button>
			  			<el-button type="primary" @click="search">搜索</el-button>
			  		</el-form-item>
			  </el-form>
			  <el-dialog v-model="editDialogVisible" :title="title" width="600">
				  <el-form :model="serviceSave" label-position='top' label-width="70px">
					<el-form-item label="服务名称">
						<el-input v-model="serviceSave.name" autocomplete="off" placeholder="请输入"/>
					</el-form-item>
				  </el-form>
				  <template #footer>
					<span class="dialog-footer">
					  <el-button @click="editDialogVisible = false">取消</el-button>
					  <el-button type="primary" @click="save">
						确认
					  </el-button>
					</span>
				  </template>
			  </el-dialog>
			  <el-table :data="service_list.results" class='table' size='small' :header-row-style="headerRowStyle">
				<el-table-column label="序号" width="70" type="index" align="center"/>
				<el-table-column label="服务名称" prop="name" min-width="100" align="center"/>
				<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
				<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
				<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
				<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
				<el-table-column align="center" width="180">
					<template #header>
						<el-button v-if='permission.has_add_permission' type='primary' @click="addService">新增</el-button>
					</template>
					<template #default="scope">
					  <el-button v-if='permission.has_edit_permission' :icon="Edit" size="small" type='primary' @click="editService(scope.row)">编辑</el-button
					  >
					  <el-button v-if='permission.has_delete_permission'
						@click="deleteService(scope.row.id)"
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
			  	  :total="service_list.count"
			  	  @size-change="handleSizeChange"
			  	  @current-change="handleCurrentChange"
			  	/>
			  </div>
		  </el-tab-pane>
	      <el-tab-pane label="服务环境列表" name="second">
			<el-form :inline="true" :model="envServiceSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
					<el-form-item label="服务域名">
						<el-input v-model="envServiceSearch.host" placeholder="请输入服务域名" clearable/>
					</el-form-item>
					<el-form-item label="服务名称">
						<el-select v-model="envServiceSearch.service" placeholder="请选择服务名称" clearable>
							<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
						</el-select>
					</el-form-item>
					<el-form-item label="环境名称">
						<el-select v-model="envServiceSearch.env" placeholder="请选择环境名称" clearable>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
					</el-form-item>
					<el-form-item>
						<el-button type="primary" @click="resetEnv">重置</el-button>
						<el-button type="primary" @click="searchEnv">搜索</el-button>
					</el-form-item>
			</el-form>
			<el-dialog v-model="envEditDialogVisible" :title="title" width="600">
					  <el-form :model="envServiceSave" label-position='top'>
						<el-form-item label="服务域名">
							<el-input v-model="envServiceSave.host" autocomplete="off" placeholder="请输入"/>
						</el-form-item>
						<el-form-item label="服务名称">
							<el-select v-model="envServiceSave.service" placeholder="请选择" clearable>
								<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
							</el-select>
						</el-form-item>
						<el-form-item label="环境名称">
							<el-select v-model="envServiceSave.env" placeholder="请选择" clearable>
								<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
							</el-select>
						</el-form-item>
					  </el-form>
					  <template #footer>
						<span class="dialog-footer">
						  <el-button @click="envEditDialogVisible = false">取消</el-button>
						  <el-button type="primary" @click="saveEnvService">
							确认
						  </el-button>
						</span>
					  </template>
			</el-dialog>
			<el-table :data="envServiceList.results" class='table'>
					<el-table-column label="序号" width="70" type="index" align="center"/>
					<el-table-column label="域名" prop="host" min-width="100" align="center"/>
					<el-table-column label="所属服务" prop="service_name" min-width="70" align="center"/>
					<el-table-column label="所属环境" prop="env_name" min-width="70" align="center"/>
					<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
					<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
					<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
					<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
					<el-table-column align="center" width="180">
						<template #header>
							<el-button type='primary' v-if='permission.has_add_permission' @click="addEnvService">新增</el-button>
						</template>
						<template #default="scope">
						  <el-button v-if='permission.has_edit_permission' :icon="Edit" size="small" type='primary' @click="editEnvService(scope.row)">编辑</el-button
						  >
						  <el-button v-if='permission.has_delete_permission'
							@click="deleteEnvService(scope.row.id)"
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
				  :small="small"
				  :disabled="disabled"
				  :background="background"
				  :hide-on-single-page="false"
				  layout="total, sizes, prev, pager, next, jumper"
				  :total="envServiceList.count"
				  @size-change="handleSizeChange"
				  @current-change="handleCurrentChange"
				/>
			</div>
		  </el-tab-pane>
		</el-tabs>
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
			permission: {},
			activeName: 'first',
			serviceSearch:{
				name: '',
				project: '',
			},
			envServiceSearch:{
				project: '',
				host: '',
				env: '',
				service: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增环境',
			envTitle: '新增环境服务',
			isAdd: true,
			isEnvAdd: true,
			editDialogVisible: false,
			envEditDialogVisible: false,
			headerDialogVisible: false,
			service_list: [],
			env_list: [],
			envServiceList: [],
			ViewVisible: false,
			serviceSave:{
				id: '',
				project: '',
				name: ''
			},
			envServiceSave:{
				id: '',
				host: '',
				env: '',
				service: '',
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
			this.getServices()
		},
		handleSizeChange(){
			this.getServices()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		search(){
			this.getServices()
		},
		reset(){
			for(let key in this.serviceSearch){
				this.serviceSearch[key] = ''
			}
		},
		searchEnv(){
			this.getEnvServices()
		},
		resetEnv(){
			for(let key in this.envServiceSearch){
				this.envServiceSearch[key] = ''
			}
		},
		editService(row_data){
			this.isAdd = false
			this.title = '编辑服务'
			this.getService(row_data.id)
			this.editDialogVisible = true
		},
		addService(){
			this.serviceSave = {}
			this.title = '新增服务'
			this.editDialogVisible = true
			this.isAdd = true
		},
		editEnvService(row_data){
			this.isAdd = false
			this.title = '编辑环境服务'
			this.envServiceSave = {...row_data}
			this.envEditDialogVisible = true
		},
		addEnvService(){
			this.envServiceSave = {}
			this.title = '新增环境服务'
			this.envEditDialogVisible = true
			this.isAdd = true
		},
		save(){
			if (this.isAdd){
				this.createService()
			}else{
				this.updateService()
			}
		},
		saveEnvService(){
			if (this.isAdd){
				this.createEnvService()
			}else{
				this.updateEnvService()
			}
		},
		async createService(){
			this.serviceSave.project = this.projectInfo.id
			const response = await this.$api.createService(this.serviceSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getServices()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async createEnvService(){
			const response = await this.$api.createEnvService(this.envServiceSave)
			if(response.status === 201){
				this.envEditDialogVisible = false
				this.getEnvServices()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateService(){
			const response = await this.$api.updateService(this.serviceSave.id, this.serviceSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getServices()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateEnvService(){
			const response = await this.$api.updateEnvService(this.envServiceSave.id, this.envServiceSave)
			if(response.status === 200){
				this.envEditDialogVisible = false
				this.getEnvServices()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async deleteService(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteService(id)
				  if (response.status === 204){
					  this.getServices()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteEnvService(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteEnvService(id)
				  if (response.status === 204){
					  this.getEnvServices()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getService(id){
			const response = await this.$api.getService(id)
			if (response.status === 200){
				this.serviceSave = {...response.data.result}
			}
		},
		async getServices(){
			this.serviceSearch.project = this.projectInfo.id
			const response = await this.$api.getServices(Object.assign(this.serviceSearch, this.page_size_params))
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getEnvServices(){
			this.envServiceSearch.project = this.projectInfo.id
			const response = await this.$api.getEnvServices(Object.assign(this.envServiceSearch, this.env_page_size_params))
			if (response.status === 200){
				this.envServiceList = {...response.data}
			}
		},
		async getRoles(params){
			const response = await this.$api.getRoles(params)
			if (response.status === 200){
				this.role_names = response.data.results
			}
		},
		async getEnvs(params){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
	},
	created() {
		this.getServices()
		this.getEnvServices()
		this.getEnvs()
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
	}
}
</script>

<style scoped>
	.service{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.service .aside_btn{
		margin-top: 15px;
		margin-left: 20px;
	}
	.service .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.service .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.service .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
	}
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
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
	::v-deep .searchForm .el-form-item__label{
		width: 100px;
		border-top: 1px solid #dcdfe6;
		border-left: 1px solid #dcdfe6;
		border-bottom: 1px solid #dcdfe6;
		border-radius: 3px;
		align-items: center;
		background-color: var(--el-fill-color-light);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
	}
	
</style>

