<template>
	<div class="service">
		<el-tabs
	      v-model="activeName"
	      type="card"
	      class="demo-tabs"
	      @tab-click="handleClick">
	      <el-tab-pane label="服务列表" name="first">
			  <el-form :inline="true" :model="serviceSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
			  		<el-form-item label="服务名称">
			  			<el-input v-model="serviceSearch.name" placeholder="请输入" clearable/>
			  		</el-form-item>
			  		<el-form-item>
			  			<el-button type="primary" @click="reset">重置</el-button>
			  			<el-button type="primary" @click="search">搜索</el-button>
			  		</el-form-item>
			  </el-form>
			  <el-dialog v-model="editDialogVisible" :title="title" style="width: 400px;" class='dialog'>
				  <el-form :model="serviceSave" label-position='right' label-width="70px">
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
			  <el-table :data="service_list.results" class='table'>
				<el-table-column label="序号" width="70" type="index"/>
				<el-table-column label="服务名称" prop="name" min-width="70"/>
				<el-table-column label="创建人" prop="create_by_name"  min-width="50"/>
				<el-table-column label="更新人" prop="update_by_name"  min-width="50"/>
				<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
				<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
				<el-table-column align="center" min-width="180">
					<template #header>
						<el-button  type='primary' @click="addService">新增</el-button>
					</template>
					<template #default="scope">
					  <el-button  :icon="Edit" size="small" type='primary' @click="editService(scope.row)">编辑</el-button
					  >
					  <el-button 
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
			  	  :page-sizes="[15, 20, 30, 50]"
			  	  :small="small"
			  	  :disabled="disabled"
			  	  :background="background"
			  	  :hide-on-single-page="false"
			  	  layout="total, sizes, prev, pager, next, jumper"
			  	  :total="service_list.count"
			  	  @size-change="handleSizeChange"
			  	  @current-change="handleCurrentChange"
			  	/>
			  </div>
		  </el-tab-pane>
<!-- 	      <el-tab-pane label="服务环境列表" name="second">
			<el-form :inline="true" :model="serviceSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
					<el-form-item label="环境名称">
						<el-input v-model="serviceSearch.name" placeholder="请输入" clearable/>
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
			<el-table :data="service_list.results" class='table'>
					<el-table-column label="序号" width="70" type="index"/>
					<el-table-column label="服务名称" prop="name" min-width="70"/>
					<el-table-column label="创建人" prop="create_by_name"  min-width="70"/>
					<el-table-column label="更新人" prop="update_by_name"  min-width="70"/>
					<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
					<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
					<el-table-column align="center" min-width="180">
						<template #header>
							<el-button type='primary' @click="addEnv">新增</el-button>
						</template>
						<template #default="scope">
						  <el-button :icon="Edit" size="small" type='primary' @click="editEnv(scope.row)">编辑</el-button
						  >
						  <el-button 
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
				  :total="service_list.count"
				  @size-change="handleSizeChange"
				  @current-change="handleCurrentChange"
				/>
			</div>
		  </el-tab-pane> -->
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
			page_size_params: {
				page: 1,
				size: 15,
			},
			count: 1,
			title: '新增环境',
			isAdd: true,
			editDialogVisible: false,
			service_list: [],
			ViewVisible: false,
			serviceSave:{
				id: '',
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
			this.getServices()
		},
		handleSizeChange(){
			this.getServices()
		},
		search(){
			this.getServices()
		},
		reset(){
			for(let key in this.serviceSearch){
				this.serviceSearch[key] = ''
			}
		},
		editService(row_data){
			this.isAdd = false
			this.title = '编辑服务'
			this.serviceSave = row_data
			this.editDialogVisible = true
		},
		addService(){
			this.serviceSave = {}
			this.title = '新增服务'
			this.editDialogVisible = true
			this.isAdd = true
		},
		save(){
			if (this.isAdd){
				this.createService()
			}else{
				this.updateService()
			}
		},
		async createService(){
			this.serviceSave.project = this.projectInfo.id
			const response = await this.$api.createService(this.serviceSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getServices()
			}
		},
		async updateService(){
			const response = await this.$api.updateService(this.serviceSave.id, this.serviceSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getServices()
			}
		},
		async deleteService(id){
			const response = await this.$api.deleteService(id)
			if (response.status === 204){
				this.getServices()
			}
		},
		async getServices(){
			this.serviceSearch.project = this.projectInfo.id
			const response = await this.$api.getServices(Object.assign(this.serviceSearch, this.page_size_params))
			if (response.status === 200){
				this.service_list = {...response.data}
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
		this.getServices()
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
	
</style>

