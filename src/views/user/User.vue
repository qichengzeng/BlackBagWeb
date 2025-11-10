<template>
	<div class="user">
	  <el-form :inline="true" :model="userSearch" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="用户名称">
			<el-input v-model="userSearch.username" placeholder="请输入用户名称" clearable/>
		</el-form-item>
		<el-form-item label="角色名称">
			<el-input v-model="userSearch.role" placeholder="请输入角色名称" clearable/>
		</el-form-item>
		<el-form-item label="邮箱">
			<el-input v-model="userSearch.email" placeholder="请输入邮箱" clearable/>
		</el-form-item>
	  </el-form>
	  <el-dialog v-model="editDialogVisible" :title="title" width="600">
		  <el-form :model="userSave" label-position='top' label-width="70px" :disabled='readView'>
			<el-form-item label="用户名">
				<el-input v-model="userSave.username" autocomplete="off" placeholder="请输入用户名"/>
			</el-form-item>
			<el-form-item label="邮箱">
				<el-input v-model="userSave.email" autocomplete="off" placeholder="请输入邮箱"/>
			</el-form-item>
			<el-form-item label="密码">
				<el-input v-model="userSave.password" autocomplete="off" placeholder="请输入密码" type="password" show-password/>
			</el-form-item>
			<el-form-item label="确认密码">
				<el-input v-model="userSave.password_confirm" autocomplete="off" placeholder="请输入确认密码" type="password" show-password/>
			</el-form-item>
			<el-form-item label="关联角色" >
				<el-select
					v-model="userSave.role"
					placeholder="请选择关联角色"
					filterable
					clearable
					  >
						<el-option v-for="role_obj in role_names" :label='role_obj.name' :value="role_obj.id" />
				</el-select>
			</el-form-item>
		  </el-form>
		  <template #footer>
		  	<span class="dialog-footer" v-if='!readView'>
		  	  <el-button @click="editDialogVisible = false">取消</el-button>
		  	  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="save">保存</el-button>
		  	</span>
		   </template>
	  </el-dialog>
	  <div style="padding-top: 10px; padding-left: 15px; padding-bottom: 10px; background-color: white;" class='btn_right'>
	  		<el-button type="primary" @click="reset">重置</el-button>
	  		<el-button type="primary" @click="search">查询</el-button>
	  	<el-button v-if='permission.has_add_permission' @click="addUser"  type='primary'>新增</el-button>
	  </div>
	  <el-table :max-height='500' :data="user_list.results" class='table' size='small' :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
		<el-table-column label="序号" width="70" type="index" align="center"/>
		<el-table-column label="用户名称" prop="username" min-width="100" align="center"/>
		<el-table-column label="角色名" prop="role_name" min-width="120" align="center">
			<template #default="scope">
			  <el-link type="primary" @click='editRole(scope.row)'>{{ scope.row.role_name }}</el-link>
			</template>
		</el-table-column>
		<el-table-column label="邮箱" prop="email" min-width="120" align="center"/>
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="最后登录时间" prop="last_login" sortable width="180" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" :width='calcMinWidth' label="操作">
			<template #default="scope">
			  <el-tooltip content="查看用户">
			  	 <el-button v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="ViewUser(scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="编辑用户">
				<el-button v-if="permission.has_edit_permission" :icon="EditPen" style="width: 36px; height: 24px;" @click="editUser(scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除用户">
				  <el-button v-if="permission.has_delete_permission" @click="deleteUser(scope.row.id)" style="width: 36px; height: 24px;" :icon="Delete"></el-button>
			  </el-tooltip>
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
	  	  :total="user_list.count"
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
		...mapState(['pathPermission']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 55);
		}
	},
	data() {
		return {
			readView: false,
			permission: {},
			userSearch:{
				username: '',
				role: '',
				email: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增用户',
			isAdd: true,
			editDialogVisible: false,
			user_list: [],
			ViewVisible: false,
			userSave:{
				id: '',
				username: '',
				email: '',
				password_confirm: '',
				password: '',
				role: '',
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
			this.getUsers()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getUsers()
		},
		search(){
			this.getUsers()
		},
		reset(){
			for(let key in this.userSearch){
				this.userSearch[key] = ''
			}
		},
		editRole(row_data){
			this.$router.push({path: '/user/roleEdit', query: {id: row_data.role}})
		},
		editUser(row_data){
			this.isAdd = false
			this.title = '编辑用户'
			this.userSave = row_data
			this.readView = false
			this.userSave.password = ''
			this.editDialogVisible = true
			this.getRoles()
		},
		ViewUser(row_data){
			this.isAdd = false
			this.title = '查看用户'
			this.userSave = row_data
			this.readView = true
			this.userSave.password = ''
			this.editDialogVisible = true
			this.getRoles()
		},
		addUser(){
			this.userSave = {}
			this.title = '新增用户'
			this.readView = false
			this.editDialogVisible = true
			this.isAdd = true
			this.getRoles()
		},
		save(){
			if (this.isAdd){
				this.createUser()
			}else{
				this.updateUser()
			}
		},
		async createUser(){
			const response = await this.$api.createUser(this.userSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getUsers()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateUser(){
			const response = await this.$api.updateUser(this.userSave.id, this.userSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getUsers()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async deleteUser(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteUser(id)
				  if (response.status === 204){
					  this.getRoles(Object.assign(this.userSearch, this.page_size_params))
					  this.getUsers()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getUsers(){
			const response = await this.$api.getUsers(Object.assign(this.userSearch, this.page_size_params))
			if (response.status === 200){
				this.user_list = {...response.data}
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
		this.getUsers()
	}
}
</script>

<style scoped>
	.user{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.user .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.user .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.user .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 250px;
	}
	.searchForm .el-select{
		width: 250px;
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
