<template>
	<div class="project_list">
	  <el-card style="margin: 5px;">
		  <el-form  :model="projectSearch" label-width="80px"  class='searchForm'>
			  <el-row :gutter='20'>
				<el-col :span='6'>
					<el-form-item label="项目名称">
						<el-input v-model="projectSearch.name" placeholder="请输入项目名称" clearable/>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="项目描述">
						<el-input v-model="projectSearch.desc" placeholder="请输入项目描述" clearable/>
					</el-form-item>
				</el-col>
				<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					<el-button @click="reset">重置</el-button>
					<el-button type="primary" @click="search">查询</el-button>
				</div>
			  </el-row>
		  </el-form>
	  </el-card>
	  <el-dialog v-model="editDialogVisible" :title="title"  width='600'>
		  <el-form :model="projectSave" label-position='top' :disabled='projectView'>
			<el-form-item label="项目名称">
				<el-input v-model="projectSave.name" autocomplete="off" placeholder="请输入项目名称"/>
			</el-form-item>
			<el-form-item label="项目描述">
				<el-input v-model="projectSave.desc" autocomplete="off" placeholder="请输入项目描述" type="textarea"/>
			</el-form-item>
			<el-form-item label="消息推送类型">
				<el-select v-model="projectSave.msg_push_type">
					<el-option  label='飞书' :value="1" />
					<el-option  label='钉钉' :value="2" />
					<el-option  label='邮箱' :value="3" />
				</el-select>
			</el-form-item>
			<el-form-item label="消息地址">
				<el-input v-model="projectSave.url" autocomplete="off" placeholder="请输入消息地址" />
			</el-form-item>
			<el-form-item label="项目成员" >
				<el-select
					v-model="projectSave.user"
					multiple
					placeholder="请选择项目成员"
					filterable
					clearable
					  >
					<el-option v-for="obj in user_list" :label='obj.username' :value="obj.id" />
				</el-select>
			</el-form-item>
			<el-form-item label="创建人" >
				<el-select v-if='isAdd' v-model="projectSave.create_by" disabled>
					<el-option  :label='user_name' :value="user_id" />
				</el-select>
				<el-select v-else
					v-model="projectSave.create_by"
					placeholder="请选择"
					filterable
					clearable
					  >
						<el-option v-for="obj in projectSave.user_names" :label='obj.username' :value="obj.id" />
				</el-select>
			</el-form-item>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!projectView'>
			  <el-button @click="editDialogVisible = false">取消</el-button>
			  <el-button type="primary" @click="save">保存</el-button>
			</span>
		  </template>
	  </el-dialog>
	  <el-card style='margin:5px'>
		  <div style="padding-top: 10px;  padding-bottom: 10px; background-color: white;display: flex; justify-content: flex-end" >
		  	<el-button @click="addProject"  type='primary'>新增</el-button>
		  </div>
		  <el-table :data="project_list.results" class='table' :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
		  		<el-table-column label="序号" width="70" type="index" align="center"/>
		  		<el-table-column label="项目名称" min-width="150" align="center">
		  			<template #default="scope">
		  				<span style="margin-right: 10px;">{{ scope.row.name }}</span>
		  			    <el-tag v-if="scope.row.create_by === user_id"  effect="dark" round size="small">我的</el-tag>
		  				<el-tag v-else-if="scope.row.user.includes(user_id)"  effect="dark" round size="small" type="success">已加入</el-tag>
		  				<el-tag v-else-if="scope.row.has_appeal === false"  effect="dark" round size="small" type="success">已申请</el-tag>
		  				<el-tag v-else  effect="dark" round size="small" type="info">未加入</el-tag>
		  			</template>
		  		</el-table-column>
		  		<el-table-column label="项目描述" prop="desc" min-width="200" align="center"></el-table-column>
		  		<el-table-column label="项目成员" min-width="150" align="center">
		  			<template #default="scope">
		  			  <el-tag v-for="item in scope.row.user_names"  effect="dark" round style="margin-right: 3px;">{{ item.username }}</el-tag>
		  			</template>
		  		</el-table-column>
		  		<el-table-column label="创建人" prop="create_by_name"  min-width="80" align="center"/>
		  		<el-table-column label="更新人" prop="update_by_name"  min-width="80" align="center"/>
		  		<el-table-column label="创建时间" prop="create_time" sortable min-width="150" align="center"/>
		  		<el-table-column label="更新时间" prop="update_time" sortable min-width="150" align="center"/>
		  		<el-table-column align="center" width="250" label="操作">
		  			<template #default="scope">
		  			  <el-tooltip content="申请加入">
		  				<el-button type='primary' v-if='scope.row.has_appeal === "未申请" && user_id !== scope.row.create_by' size="small" :icon="Message" @click="joinProject(scope.row)" style="width: 36px; height: 24px;"></el-button>
		  			  </el-tooltip>
		  			  <el-tooltip content="进入项目">
		  			  	 <el-button type='primary' v-if="scope.row.user.includes(user_id)"  :icon="Pointer" style="width: 36px; height: 24px;" @click="enterProject(scope.row)"></el-button>
		  			  </el-tooltip>
		  			  <el-tooltip content="查看项目">
		  			  	 <el-button type='success' v-if="scope.row.user.includes(user_id)" :icon="View" style="width: 36px; height: 24px;" @click="viewProject(scope.row)"></el-button>
		  			  </el-tooltip>
		  			  <el-tooltip content="编辑项目">
		  			  	 <el-button type='warning' v-if="user_id === scope.row.create_by"  :icon="EditPen" style="width: 36px; height: 24px;" @click="editProject(scope.row)"></el-button>
		  			  </el-tooltip>
		  			  <el-tooltip content="删除项目">
		  			  	<el-button type="danger" v-if="user_id === scope.row.create_by"  @click="deleteProject(scope.row.id)" style="width: 36px; height: 24px;" :icon="Delete"></el-button>
		  			  </el-tooltip>
		  			</template>
		  		</el-table-column>
		  </el-table>
		  <div style="margin: 10px ; display: flex; justify-content: flex-end; padding-top: 10px;">
		  	<el-pagination
		  	  v-model:current-page="page_size_params.page"
		  	  v-model:page-size="page_size_params.size"
		  	  :page-sizes="[10, 20, 30, 50]"
		  	  :hide-on-single-page="false"
		  	  layout="total, sizes, prev, pager, next, jumper"
		  	  :total="project_list.count"
		  	  @size-change="handleSizeChange"
		  	  @current-change="handleCurrentChange"
		  	/>
		  </div>
	  </el-card>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Message, Plus, EditPen, Pointer} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['user_id', 'projectInfo',  'user_name']),
	},
	data() {
		return {
			projectView: false,
			projectSearch:{
				name: '',
				desc: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增用户',
			isAdd: true,
			editDialogVisible: false,
			project_list: [],
			ViewVisible: false,
			projectSave:{
				id: '',
				name: '',
				desc: '',
				user: [],
				msg_push_type: 2,
				url: '',
				user_names: [],
				create_by: '',
			},
			user_list: [],
		}
	},
	setup() {
		return {
			Message,
			Delete,
			Plus,
			View,
			EditPen,
			Pointer,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getProjects()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getProjects()
		},
		search(){
			this.getProjects()
		},
		reset(){
			for(let key in this.projectSearch){
				this.projectSearch[key] = ''
			}
		},
		enterProject(project_info){
			this.$store.commit('saveProjectInfo', project_info)
			this.$store.commit('addTags', {path: '/project/index', name: '项目首页'})
			this.$router.push({name: 'index'})
		},
		editProject(row_data){
			this.isAdd = false
			this.title = '编辑项目'
			this.projectView = false
			this.getProject(row_data.id)
			this.editDialogVisible = true
		},
		viewProject(row_data){
			this.isAdd = false
			this.projectView = true
			this.title = '查看项目'
			this.getProject(row_data.id)
			this.editDialogVisible = true
		},
		async joinProject(row_data){
			const response = await this.$api.createProjectAppeal({project: row_data.id, user: this.user_id})
			if(response.status === 201){
				this.editDialogVisible = false
				this.getProjects()
			}
		},
		addProject(){
			this.projectSave = {}
			this.projectView = false
			this.projectSave.create_by = this.user_id
			this.projectSave.user = [this.user_id]
			this.title = '新增项目'
			this.editDialogVisible = true
			this.isAdd = true
			// this.getRoles()
		},
		save(){
			if (this.isAdd){
				this.createProject()
			}else{
				this.updateProject()
			}
		},
		async createProject(){
			const response = await this.$api.createProject(this.projectSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getProjects()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateProject(){
			const response = await this.$api.updateProject(this.projectSave.id, this.projectSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getProjects()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async deleteProject(id){
			ElMessageBox.confirm(
			    '项目删除后不可恢复，确定删除该项目吗?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  )
			    .then(async() => {
				  const response = await this.$api.deleteProject(id)
				  if (response.status === 204){
					  this.getProjects()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    })
			    .catch(() => {
					
			    })
		},
		async getProjects(){
			const response = await this.$api.getProjects(Object.assign(this.projectSearch, this.page_size_params))
			if (response.status === 200){
				this.project_list = {...response.data}
			}
		},
		async getProject(id){
			const response = await this.$api.getProject(id)
			if (response.status === 200){
				this.projectSave = response.data.result
			}
		},
		async getUsers(){
			const response = await this.$api.getUsers()
			if (response.status === 200){
				this.user_list = response.data.results
				localStorage.setItem('user_list', JSON.stringify(this.user_list))
			}
		},
	},
	created() {
		this.getProjects()
		this.getUsers()
	}
}
</script>

<style scoped>
	.project_list{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.project_list .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.project_list .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.project_list .table{
		background-color: white;
		flex: 1;
	}
	/* .searchForm .el-input{
		width: 300px;
	}
	.searchForm .el-select{
		width: 300px;
	} */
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
	/* ::v-deep .searchForm .el-form-item__label{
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
	} */
	
</style>
