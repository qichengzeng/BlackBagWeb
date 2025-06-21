<template>
	<div class="task_plan">
	  <el-form :inline="true" :model="taskSearch" label-width="100px" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="套件名称">
			<el-input v-model="taskSearch.suite_name" placeholder="请输入套件名称" clearable/>
		</el-form-item>
		<el-form-item label="环境名称">
			<el-input v-model="taskSearch.env_name" placeholder="请输入环境名称" clearable/>
		</el-form-item>
		<el-form-item>
			<el-button type="primary" @click="reset">重置</el-button>
			<el-button type="primary" @click="search">搜索</el-button>
		</el-form-item>
	  </el-form>
	  <el-dialog v-model="editDialogVisible" direction="rtl" :show-close="false" :title="title" width="600">
		  <el-form :model="TaskSave" label-position='top' label-width="100px">
			<el-form-item label="定时策略">
				<el-input v-model="TaskSave.crontab" autocomplete="off" placeholder="请输入定时策略"/>
			</el-form-item>
			<el-form-item label="定时策略">				
				<el-input type='textarea' v-model="TaskSave.desc" autocomplete="off" placeholder="请输入定时策略描述"/>
			</el-form-item>
			<el-form-item label="是否启用">
				<el-switch v-model="TaskSave.enabled" />
			</el-form-item>
			<el-form-item label="环境名称">
				<el-select v-model="TaskSave.env" placeholder="请选择环境" style="width: 100%;">
					<el-option v-for="item in env_list" :label="item.name" :value="item.id"/>
				</el-select>
			</el-form-item>
			<el-form-item label="套件名称">
				<el-select v-model="TaskSave.suite" placeholder="请选择套件" style="width: 100%;">
					<el-option v-for="item in suite_list" :label="item.name" :value="item.id"/>
				</el-select>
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
	  <el-table :data="task_list.results" class='table' size='small' :header-row-style="headerRowStyle">
		<el-table-column label="序号" width="70" type="index" align="center"/>
		<el-table-column label="任务策略" prop="crontab" width="100" align="center"/>
		<el-table-column label="策略描述" prop="desc" min-width="100" align="center"/>
		<el-table-column label="是否启用" width="100" align="center">
			<template #default="scope">
			    <el-switch v-model="scope.row.enabled" @change='change(scope.row)' />
			</template>
		</el-table-column>
		<el-table-column label="套件名称" prop="suite_name" min-width="100" align="center"/>
		<el-table-column label="环境名称" prop="env_name" width="100"  align="center"/>
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" width="180">
			<template #header>
				<el-button v-if='permission.has_add_permission' type='primary' @click="addTask">新增</el-button>
			</template>
			<template #default="scope">
			  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editTask(scope.row)">编辑</el-button>
			  <el-button v-if="permission.has_delete_permission"
				@click="deleteTask(scope.row.id)"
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
	  	  :total="task_list.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
	  </div>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, Cpu} from '@element-plus/icons-vue'
import SuiteCondition from '../../components/SuiteCondition.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id']),
	},
	components: {
		SuiteCondition
	},
	data() {
		return {
			permission: {},
			env_list: '',
			taskSearch:{
				suite_name: '',
				env_name: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增请求头',
			isAdd: true,
			editDialogVisible: false,
			task_list: [],
			ViewVisible: false,
			suite_list: '',
			TaskSave:{
				project: '',
				suite: '',
				env: '',
				desc: '',
				crontab: '',
				enabled: true,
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
			Cpu
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		async change(data){
			const response = await this.$api.updateTask(data.id, data)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getTasks()
			}
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleCurrentChange(){
			this.getTasks()
		},
		handleSizeChange(){
			this.getTasks()
		},
		search(){
			this.getTasks()
		},
		reset(){
			for(let key in this.taskSearch){
				this.taskSearch[key] = ''
			}
		},
		editTask(row_data){
			this.isAdd = false
			this.title = '编辑定时任务'
			this.getTask(row_data.id)
			this.editDialogVisible = true
		},
		addTask(){
			this.title = '新增定时任务'
			this.editDialogVisible = true
			this.isAdd = true
		},
		save(){
			if (this.isAdd){
				this.createTask()
			}else{
				this.updateTask()
			}
		},
		async createTask(){
			this.TaskSave.project = this.projectInfo.id
			const response = await this.$api.createTask(this.TaskSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getTasks()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateTask(){
			this.TaskSave.project = this.projectInfo.id
			const response = await this.$api.updateTask(this.TaskSave.id, this.TaskSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getTasks()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async deleteTask(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteTask(id)
				  if (response.status === 204){
					  this.getTasks()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getTask(id){
			const response = await this.$api.getTask(id)
			if (response.status === 200){
				this.TaskSave = {...response.data.result}
			}
		},
		async getTasks(){
			this.taskSearch.project = this.projectInfo.id
			this.TaskSave.project = this.projectInfo.id
			const response = await this.$api.getTasks(Object.assign(this.taskSearch, this.page_size_params))
			if (response.status === 200){
				this.task_list = {...response.data}
			}
		},
		async getEnvs(){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = response.data.results
			}
		},
		async getSuites(){
			const response = await this.$api.getSuites({project: this.projectInfo.id})
			if (response.status === 200){
				this.suite_list = response.data.results
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getTasks()
		this.getEnvs()
		this.getSuites()
		
	}
}
</script>

<style scoped>
	.task_plan{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.task_plan .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.task_plan .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.task_plan .table{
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
	/deep/ .dialog .el-input__wrapper{
		width: 270px;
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
