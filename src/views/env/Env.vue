<template>
	<div class="env">
	  <el-tabs
	    v-model="activeName"
	    type="card"
	    class="demo-tabs"
	    @tab-click="handleClick">
	    <el-tab-pane label="环境列表" name="first">
	  	  <el-form :inline="true" :model="envSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
	  	  		<el-form-item label="环境名称">
	  	  			<el-input v-model="envSearch.name" placeholder="请输入" clearable/>
	  	  		</el-form-item>
	  	  		<el-form-item>
	  	  			<el-button type="primary" @click="reset">重置</el-button>
	  	  			<el-button type="primary" @click="search">搜索</el-button>
	  	  		</el-form-item>
	  	  </el-form>
	  	  <el-dialog v-model="editDialogVisible" :title="title" style="width: 400px;" class='dialog'>
	  	  		  <el-form :model="envSave" label-position='right' label-width="70px">
	  	  			<el-form-item label="环境名称">
	  	  				<el-input v-model="envSave.name" autocomplete="off" placeholder="请输入"/>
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
	  	  <el-table :data="env_list.results" class='table'>
	  	  		<el-table-column label="序号" width="70" type="index"/>
	  	  		<el-table-column label="环境名称" prop="name" min-width="100"/>
	  	  		<el-table-column label="创建人" prop="create_by_name"  min-width="150"/>
	  	  		<el-table-column label="更新人" prop="update_by_name"  min-width="150"/>
	  	  		<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
	  	  		<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
	  	  		<el-table-column align="center" min-width="180">
	  	  			<template #header>
	  	  				<el-button v-if='permission.has_add_permission' type='primary' @click="addEnv">新增</el-button>
	  	  			</template>
	  	  			<template #default="scope">
	  	  			  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editEnv(scope.row)">编辑</el-button
	  	  			  >
	  	  			  <el-button v-if="permission.has_delete_permission"
	  	  				@click="deleteEnv(scope.row.id)"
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
	  	  	  :total="env_list.count"
	  	  	  @size-change="handleSizeChange"
	  	  	  @current-change="handleCurrentChange"
	  	  	/>
	  	  </div>
	    </el-tab-pane>
	    <el-tab-pane label="全局环境变量" name="second">
			<el-form :inline="true" :model="paramsSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
				    <el-form-item label="环境名称">
				    	<el-select v-model="paramsSearch.env" placeholder="请选择" @change="changeEnv">
				    		<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
				    	</el-select>
				    </el-form-item>
					<el-form-item label="变量名称">
						<el-input v-model="paramsSearch.name" placeholder="请输入" clearable/>
					</el-form-item>
					<el-form-item label="变量备注">
						<el-input v-model="paramsSearch.remark" placeholder="请输入" clearable/>
					</el-form-item>
					<el-form-item>
						<el-button type="primary" @click="resetParams">重置</el-button>
						<el-button type="primary" @click="searchParams">搜索</el-button>
					</el-form-item>
			</el-form>
			<el-dialog v-model="editDialogVisible" :title="params_title" style="width: 400px;" class='dialog'>
					  <el-form :model="paramsSave" label-position='right' label-width="70px">
						<el-form-item label="环境名称">
							<el-select v-model="paramsSave.env" placeholder="请选择">
								<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
							</el-select>
						</el-form-item>
						<el-form-item label="变量名称">
							<el-input v-model="paramsSave.name" autocomplete="off" placeholder="请输入"/>
						</el-form-item>
						<el-form-item label="变量值">
							<el-input v-model="paramsSave.value" autocomplete="off" placeholder="请输入"/>
						</el-form-item>
						<el-form-item label="备注">
							<el-input v-model="paramsSave.remark" autocomplete="off" placeholder="请输入"/>
						</el-form-item>
					  </el-form>
					  <template #footer>
						<span class="dialog-footer">
						  <el-button @click="editDialogVisible = false">取消</el-button>
						  <el-button type="primary" @click="saveParams">
							确认
						  </el-button>
						</span>
					  </template>
			</el-dialog>
			<el-table :data="params_list.results" class='table'>
					<el-table-column label="序号" width="70" type="index"/>
					<el-table-column label="所属环境" prop="env_name" min-width="100"/>
					<el-table-column label="变量名称" prop="name" min-width="100"/>
					<el-table-column label="变量值" prop="value" min-width="100"/>
					<el-table-column label="变量备注" prop="remark" min-width="100"/>
					<el-table-column label="创建人" prop="create_by_name"  min-width="150"/>
					<el-table-column label="更新人" prop="update_by_name"  min-width="150"/>
					<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
					<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
					<el-table-column align="center" min-width="180">
						<template #header>
							<el-button v-if='permission.has_add_permission' type='primary' @click="addParams">新增</el-button>
						</template>
						<template #default="scope">
						  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editParams(scope.row)">编辑</el-button
						  >
						  <el-button v-if="permission.has_delete_permission"
							@click="deleteParams(scope.row.id)"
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
				  :total="env_list.count"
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
		...mapState(['pathPermission', 'projectInfo', 'env_id', 'env_name']),
	},
	data() {
		return {
			activeName: 'first',
			permission: {},
			envSearch:{
				name: '',
				project: '',
			},
			paramsSearch:{
				env: '',
				name: '',
				remark: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			env_name: '',
			title: '新增环境',
			params_title: '新增全局环境变量',
			isAdd: true,
			default_env_id: '',
			editDialogVisible: false,
			env_list: [],
			params_list: [],
			ViewVisible: false,
			envSave:{
				project: '',
				name: ''
			},
			paramsSave:{
				project: '',
				name: '',
				env: '',
				value: '',
				remark: ''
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
		...mapActions(['getRolePermission', 'getEnvName']),
		handleCurrentChange(){
			this.getEnvs()
		},
		handleSizeChange(){
			this.getEnvs()
		},
		changeEnv(value){
			this.paramsSearch.env = value
			this.getPars()
		},
		search(){
			this.getEnvs()
		},
		searchParams(){
			this.getPars()
		},
		reset(){
			for(let key in this.envSearch){
				this.envSearch[key] = ''
			}
		},
		resetParams(){
			for(let key in this.paramsSearch){
				if (key != 'env'){
					this.paramsSearch[key] = ''
				}
			}
		},
		editEnv(row_data){
			this.isAdd = false
			this.title = '编辑环境'
			this.envSave = row_data
			this.editDialogVisible = true
		},
		editParams(row_data){
			this.isAdd = false
			this.params_title = '新增全局环境变量'
			this.paramsSave = {...row_data}
			this.editDialogVisible = true
			this.paramsSave.env = this.paramsSearch.env
		},
		addEnv(){
			this.envSave = {}
			this.editDialogVisible = true
			this.isAdd = true
		},
		addParams(){
			this.editDialogVisible = true
			this.paramsSave = {}
			this.paramsSave.env = this.paramsSearch.env
			this.isAdd = true
		},
		save(){
			if (this.isAdd){
				this.createEnv()
			}else{
				this.updateEnv()
			}
		},
		saveParams(){
			if (this.isAdd){
				this.createPar()
			}else{
				this.updatePar()
			}
		},
		async createEnv(){
			this.envSave.project = this.projectInfo.id
			const response = await this.$api.createEnv(this.envSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getEnvs()
			}
		},
		async createPar(){
			this.paramsSearch.env = this.paramsSave.env
			this.paramsSave.project = this.projectInfo.id
			const response = await this.$api.createPar(this.paramsSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getPars()
			}
		},
		async updateEnv(){
			this.envSave.project = this.projectInfo.id
			const response = await this.$api.updateEnv(this.envSave.id, this.envSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getEnvs()
			}
		},
		async updatePar(){
			this.paramsSave.project = this.projectInfo.id
			const response = await this.$api.updatePar(this.paramsSave.id, this.paramsSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getPars()
			}
		},
		async deleteEnv(id){
			const response = await this.$api.deleteEnv(id)
			if (response.status === 204){
				this.getEnvs()
			}
		},
		async deleteParams(id){
			const response = await this.$api.deletePar(id)
			if (response.status === 204){
				this.getPars()
			}
		},
		async getEnvs(){
			this.envSearch.project = this.projectInfo.id
			this.envSave.project = this.projectInfo.id
			const response = await this.$api.getEnvs(Object.assign(this.envSearch, this.page_size_params))
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		async getPars(){
			this.paramsSearch.project = this.projectInfo.id
			this.paramsSave.project = this.projectInfo.id
			const response = await this.$api.getPars(Object.assign(this.paramsSearch, this.page_size_params))
			if (response.status === 200){
				this.params_list = {...response.data}
			}
		},
		async getRoles(params){
			const response = await this.$api.getRoles(params)
			if (response.status === 200){
				this.role_names = response.data.results
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getEnvs()
		this.default_env_id = this.env_id
		this.paramsSearch.env = this.default_env_id
		this.getPars()
	}
}
</script>

<style scoped>
	.env{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.env .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.env .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.env .table{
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
	
</style>
