<template>
	<!-- <div class="service">
	  <el-container>
		<el-aside width="200px" style="border-right: 1px solid rgb(204, 204, 204); height: 100vh; position: fixed;">
			<el-button v-if='permission.has_add_permission' type='primary' @click="addEnv" style="float: right;">新增</el-button>
			<el-tree :data="service_list" :props="defaultProps" @node-click="handleNodeClick" />
		</el-aside>
		<el-main style="overflow-x: hidden; overflow-y: hidden; margin-left: 200px;">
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
					<el-table-column label="环境名称" prop="name" min-width="70"/>
					<el-table-column label="域名" prop="name" min-width="70"/>
					<el-table-column label="创建人" prop="create_by_name"  min-width="50"/>
					<el-table-column label="更新人" prop="update_by_name"  min-width="50"/>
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
				  :page-sizes="[15, 20, 30, 50]"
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
		</el-main>
	  </el-container>
	</div> -->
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
			envSearch:{
				name: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 15,
			},
			count: 1,
			title: '新增环境',
			isAdd: true,
			editDialogVisible: false,
			service_list: [{label: '服务列表', children:[]}],
			ViewVisible: false,
			envSave:{
				project: '',
				name: ''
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
			this.getEnvs()
		},
		handleSizeChange(){
			this.getEnvs()
		},
		search(){
			this.getEnvs()
		},
		reset(){
			for(let key in this.envSearch){
				this.envSearch[key] = ''
			}
		},
		editEnv(row_data){
			this.isAdd = false
			this.title = '编辑环境'
			this.envSave = row_data
			this.editDialogVisible = true
			this.getEnvs()
		},
		addEnv(){
			this.envSave = {}
			this.title = '新增用户'
			this.editDialogVisible = true
			this.isAdd = true
			this.getEnvs()
		},
		save(){
			if (this.isAdd){
				this.createEnv()
			}else{
				this.updateEnv()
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
		async updateEnv(){
			this.envSave.project = this.projectInfo.id
			const response = await this.$api.updateEnv(this.envSave.id, this.envSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getEnvs()
			}
		},
		async deleteEnv(id){
			const response = await this.$api.deleteEnv(id)
			if (response.status === 204){
				this.getEnvs()
			}
		},
		async getServices(){
			this.envSearch.project = this.projectInfo.id
			this.envSave.project = this.projectInfo.id
			const response = await this.$api.getEnvs(Object.assign(this.envSearch, this.page_size_params))
			if (response.status === 200){
				this.env_list = {...response.data}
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
		// this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
		// 	this.permission = {...res.result}
		// })
		// this.getEnvs()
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
	
</style>

