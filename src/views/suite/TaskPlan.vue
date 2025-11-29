<template>
	<div class="task_plan">
		<el-card style='margin-bottom: 10px;'>
			<el-form  :model="taskSearch" label-width="80px"  class='searchForm'>
					<el-row :gutter='20'>
						<el-col :span='6'>
							<el-form-item label="执行套件">
								<el-select v-model="taskSearch.suite" placeholder="请选择执行套件" clearable filterable>
									<el-option v-for="suite_obj in suite_list" :label='suite_obj.name' :value="suite_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="执行环境">
								<el-select v-model="taskSearch.env" placeholder="请选择执行环境" clearable filterable>
									<el-option v-for="env_obj in env_list" :label='env_obj.name' :value="env_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="创建人">
								<el-select v-model="taskSearch.create_by" placeholder="请选择创建人" clearable filterable>
									<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="更新人">
								<el-select v-model="taskSearch.update_by" placeholder="请选择更新人" clearable filterable>
									<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
								</el-select>
							</el-form-item>
							
						</el-col>
					</el-row>
					<el-row>
						<div style="margin-left: auto; margin-right: 6px; margin-bottom: 20px;">
							<el-button  @click="reset">重置</el-button>
							<el-button type="primary" @click="search">查询</el-button>
						</div>
					</el-row>
			</el-form>	  
		</el-card>
	  <el-card style='margin-bottom: 10px;'>
	  	<div style="padding-top: 10px; padding-right: 20px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end;" class='btn_right'>
	  		<el-button v-if='permission.has_add_permission' @click="addTask" type="primary" >新增</el-button>
	  	</div>
	  	<el-dialog v-model="editDialogVisible" direction="rtl" :show-close="false" :title="title" width="600">
	  			  <el-form :model="TaskSave" label-position='top' :disabled='taskView'>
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
	  				<el-form-item label="定时策略">
	  					<el-input v-model="TaskSave.crontab" autocomplete="off" placeholder="请输入定时策略"/>
	  				</el-form-item>
	  				<el-row style="margin-bottom: 10px;">
	  					<el-col :span="7">
	  						<span>是否启用&nbsp;&nbsp;<el-switch size="large" v-model="TaskSave.enabled"/></span>
	  					</el-col>
	  					<el-col :span="7">
	  						<span>是否并发执行&nbsp;&nbsp;<el-switch size="large" v-model="TaskSave.is_async"/></span>
	  					</el-col>
	  					<el-col :span="10">
	  						<span style="position: absolute; margin-top: 4px;" v-if='TaskSave.is_async'>并发数&nbsp;&nbsp;<el-input-number v-model="TaskSave.count" :min="1" :max="4"/></span>
	  					</el-col>
	  				</el-row>
	  				<el-form-item label="定时策略说明">				
	  					<el-input type='textarea' v-model="TaskSave.desc" autocomplete="off" placeholder="请输入定时策略描述"/>
	  				</el-form-item>
	  			  </el-form>
	  			  <template #footer>
	  			  			<span class="dialog-footer" v-if='!taskView'>
	  			  			  <el-button @click="editDialogVisible = false">取消</el-button>
	  			  			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>
	  			  				保存
	  			  			  </el-button>
	  			  			</span>
	  			  </template>
	  	</el-dialog>
	  	 <div style="background-color: white; padding-bottom: 10px;">
	  			   <el-table :max-height='550' :data="task_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
	  			   		<el-table-column label="序号" width="70" type="index" align="center"/>
	  			   		<el-table-column label="任务策略" prop="crontab" width="100" align="center"/>
	  			   		<el-table-column label="策略描述" prop="desc" min-width="100" align="center"/>
	  			   		<el-table-column label="是否启用" width="100" align="center" >
	  			   			<template #default="scope">
	  			   			    <el-switch v-model="scope.row.enabled" @change='change(scope.row)' :disabled='!permission.has_edit_permission'/>
	  			   			</template>
	  			   		</el-table-column>
	  			   		<el-table-column label="所属套件" prop="suite_name" min-width="100" align="center"/>
	  			   		<el-table-column label="所属环境" prop="env_name" width="100"  align="center"/>
	  			   		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
	  			   		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
	  			   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
	  			   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
	  			   		<el-table-column align="center" :width='calcMinWidth' label="操作">
	  			   			<template #default="scope">
	  			   			  <el-tooltip content="查看任务" >
	  			   			  	 <el-button type="success" v-if="permission.has_read_permission" :icon="View" @click="viewTask(scope.row)" style="width: 36px; height: 24px;"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="编辑任务" >
	  			   			  	 <el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen" @click="editTask(scope.row)" style="width: 36px; height: 24px;"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="删除任务">
	  			   			    <el-button type="danger" v-if="permission.has_delete_permission" @click="deleteTask(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
	  			   			  </el-tooltip>
	  			   			</template>
	  			   		</el-table-column>
	  			   </el-table>
	  			   <div style="margin: 10px;float: right; padding-top: 10px;">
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
	  		  
	  </el-card>
	  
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
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		}
	},
	components: {
		SuiteCondition
	},
	data() {
		return {
			taskView: false,
			permission: {},
			env_list: [],
			taskSearch:{
				suite_name: '',
				env: '',
				project: '',
				create_by: '',
				update_by: ''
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
			suite_list: [],
			TaskSave:{
				project: '',
				suite: '',
				env: '',
				desc: '',
				crontab: '',
				enabled: true,
				is_async: true,
				count: 1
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
			this.taskView = false
			this.getTask(row_data.id)
			this.editDialogVisible = true
		},
		viewTask(row_data){
			this.isAdd = false
			this.title = '查看定时任务'
			this.taskView = true
			this.getTask(row_data.id)
			this.editDialogVisible = true
		},
		addTask(){
			this.title = '新增定时任务'
			this.taskView = false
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
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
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
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.task_plan .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.task_plan .table{
		background-color: white;
		flex: 1;
		
		margin-right: 20px;
		margin-left: 20px;
	}
	::v-deep .el-card__body{
			padding: 0px;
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
