<template>
	<div class="role">
      <el-card style="margin-bottom: 10px;">
		  <el-form  :model="roleSearch" style="min-width: 1200px;" class='searchForm' label-width="80px">
		  		 <el-row :gutter='20'>
		  			 <el-col :span='6'>
		  				 <el-form-item label="角色名称">
		  				 	<el-input v-model="roleSearch.name" placeholder="请输入角色名称" clearable/>
		  				 </el-form-item>
		  			 </el-col>
		  			 <el-col :span='6'>
		  			 	<el-form-item label="创建人">
		  			 		<el-select v-model="roleSearch.create_by" placeholder="请选择创建人" clearable filterable>
		  			 			<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			 		</el-select>
		  			 	</el-form-item>
		  			 </el-col>
		  			 <el-col :span='6'>
		  			 	<el-form-item label="更新人">
		  			 		<el-select v-model="roleSearch.update_by" placeholder="请选择更新人" clearable filterable>
		  			 			<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			 		</el-select>
		  			 	</el-form-item>
		  			 </el-col>
		  			 <div style="margin-left: auto; margin-right: 20px;">
		  			 	<el-button @click="reset">重置</el-button>
		  			 	<el-button type="primary" @click="search">查询</el-button>
		  			 </div>
		  		 </el-row>
		  </el-form>
	  </el-card>
	  
	  <el-drawer v-model="CreateRoleVisible"  direction="rtl" size="calc(100vw - 200px)" :show-close='true' destroy-on-close :title="roleTitle" >
		  <div class='create_role'>
		  	<el-form class='role_form' :disabled='roleView'>
		  		<el-form-item label="角色名">
		  			<el-input v-model='name' placeholder="请输入角色名"></el-input>
		  		</el-form-item>
		  		<el-divider border-style='solid'/>
		  		<template v-for="permission_obj, _index in permissions">
		  			<el-checkbox @change='handleParentChange(permission_obj)' v-model="permissions[_index].has_permission" :label="permission_obj.name" size="large" />
		  			<div class='top_border'>
		  				<div v-for="children_permission_obj, index in permission_obj.children" class='top_border'>
		  					<el-checkbox @change="handleChange(permission_obj, children_permission_obj)" v-model="permissions[_index].children[index].has_permission" :label="children_permission_obj.name" size="large" />
		  					<el-divider border-style='solid'/> 
		  					<el-checkbox @change="handleReadChange(children_permission_obj, permission_obj)" v-model="permissions[_index].children[index].has_read_permission" label="查看权限" size="large" />
		  					<el-checkbox @change="handleEditChange(permissions[_index].children[index].has_edit_permission, children_permission_obj, permission_obj)" v-model="permissions[_index].children[index].has_edit_permission" label="编辑权限" size="large" />
		  					<el-checkbox @change="handleEditChange(permissions[_index].children[index].has_add_permission, children_permission_obj, permission_obj)" v-model="permissions[_index].children[index].has_add_permission" label="新增权限" size="large" />
		  					<el-checkbox @change="handleEditChange(permissions[_index].children[index].has_delete_permission, children_permission_obj, permission_obj)" v-model="permissions[_index].children[index].has_delete_permission" label="删除权限" size="large" />
		  				</div>
		  			</div>
		  		</template>
		  	</el-form>
		  </div>
		  <template #footer>
		      <div v-if='!roleView'>
		      	<el-button class='action_btn' type="primary" @click="()=>{CreateRoleVisible = fasle}">返回</el-button>
				<el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click='save'>保存</el-button>
		      </div>
		  </template>
	  </el-drawer>
	  <el-card>
		  <div style="background-color: white; padding-bottom: 10px;">
		  		   <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end;" class='btn_right'>
		  		   	<el-button v-if='permission.has_add_permission' @click="addRole"  type='primary'>新增</el-button>
		  		   </div>
		  		   <el-table :max-height='550' :data="roles_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
		  		   		<el-table-column label="序号" width="70" type="index" align="center"/>
		  		   		<el-table-column label="角色名称" prop="name" min-width="100" align="center"/>
		  		   		<el-table-column label="关联用户个数" prop="users" min-width="120" align="center"/>
		  		   		<el-table-column label="关联权限个数" prop="permissions" min-width="120" align="center"/>
		  		   		<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
		  		   		<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
		  		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		  		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		  		   		<el-table-column align="center" :width='calcMinWidth' label="操作">
		  		   			<template #default="scope">
		  		   			  <el-tooltip content="查看角色">
		  		   			  	 <el-button type="success" v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="viewRole(scope.row)"></el-button>
		  		   			  </el-tooltip>
		  		   			  <el-tooltip content="编辑角色">
		  		   			  	<el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen" style="width: 36px; height: 24px;" @click="editRole(scope.row)"></el-button>
		  		   			  </el-tooltip>
		  		   			  <el-tooltip content="删除角色">
		  		   			  	<el-button type="danger" v-if="permission.has_delete_permission" @click="deleteRole(scope.row.id)" style="width: 36px; height: 24px;" :icon="Delete"></el-button>
		  		   			  </el-tooltip>
		  		   			</template>
		  		   		</el-table-column>
		  		   </el-table>
		  		   <div style="margin: 10px; float: right; padding-top: 10px;">
		  		   	<el-pagination
		  		   	  v-model:current-page="page_size_params.page"
		  		   	  v-model:page-size="page_size_params.size"
		  		   	  :page-sizes="[10, 20, 30, 50]"
		  		   	  :hide-on-single-page="false"
		  		   	  layout="total, sizes, prev, pager, next, jumper"
		  		   	  :total="roles_list.count"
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
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed: {
		...mapState(['pathPermission']),
		mainMenu: function() {
			return this.menu_list.filter((item)=>{
				return item.level === 1
			})
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		},
	},
	data() {
		return {
			name: '',
			role_id: '',
			roleView: false,
			permissions: [],
			is_add: false,
			CreateRoleVisible: false,
			roleTitle: '新增角色',
			permission: '',
			roleSearch:{
				name: '',
				create_by: '',
				update_by: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '编辑菜单权限',
			editDialogVisible: false,
			menu_level: [
				{name: '主菜单', id: 1},
				{name: '子菜单', id: 2}
				
			],
			roles_list: [],
			ViewVisible: false,
			menuSearch: {
				name: '',
				path: '',
				icon: '',
				parent: '',
				level:''
			},
			menuSave: {
				id: '',
				name: '',
				path: '',
				icon: '',
				parent: 0,
				level:''
			},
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
			this.getRoles()
		},
		handleSizeChange(){
			this.getRoles()
		},
		setValue(obj, value){
			obj.has_permission = value
			obj.has_read_permission = value
			obj.has_edit_permission = value
			obj.has_delete_permission = value
			obj.has_add_permission = value
		},
		handleReadChange(obj, parent_obj){
			if(obj.has_read_permission == true){
				obj.has_permission = true
				parent_obj.has_permission = true
			}else{
				this.setValue(obj, false)
			}
		},
		handleEditChange(value, obj, parent_obj){
			if (value){
				parent_obj.has_permission = true
				obj.has_permission = true
				obj.has_read_permission = true
			}
		},
		handleChange(parent_obj, obj){
			if(obj.has_permission === true){
				parent_obj.has_permission = true
				this.setValue(obj, true)
			}else{
				this.setValue(obj, false)
			}
			
		},
		handleParentChange(permission_obj){
			if(permission_obj.has_permission===true){
				for(const children_obj of permission_obj.children){
					this.setValue(children_obj, true)
				}
			}else{
				for(const children_obj of permission_obj.children){
					this.setValue(children_obj, false)
				}
			}
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		formatterLevel(row, column, cellValue, index){
			if (row.level === 1)
				return '主菜单'
			else{
				return '子菜单'
			}
		},
		search(){
			this.getRoles()
		},
		reset(){
			for(let key in this.roleSearch){
				this.roleSearch[key] = ''
			}
		},
		editRole(row_data){
			this.CreateRoleVisible = true
			this.is_add = false
			this.roleTitle = '编辑角色'
			this.role_id = row_data.id
			this.roleView = false
			this.getRole(row_data.id)
		},
		viewRole(row_data){
			this.CreateRoleVisible = true
			this.is_add = false
			this.getRole(row_data.id)
			this.role_id = row_data.id
			this.roleView = true
			this.roleTitle = '查看角色'
		},
		addRole(){
			this.roleTitle = '新增角色'
			this.is_add = true
			this.roleView = false
			this.CreateRoleVisible = true
			this.getPermissions()
		},
		save(){
			if(this.is_add){
				this.createRolePermission()
			}else{
				this.updateRolePermission(this.role_id)
			}
		},
		async createPermission(params){
			const response = await this.$api.createPermission(this.menuSave)
			if(response.status === 201){
				this.getPermssions()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updatePermission(){
			const response = await this.$api.updatePermission(this.menuSave.id, this.menuSave)
			if(response.status === 200){
				this.menuSave = {}
				this.getPermssions()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async deleteRole(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteRole(id)
				  if (response.status === 204){
					  this.getRoles()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getRoles(){
			const response = await this.$api.getRoles(Object.assign(this.roleSearch, this.page_size_params))
			if (response.status === 200){
				this.roles_list = {...response.data}
			}
		},
		async getRole(id){
			const response = await this.$api.getRole(id)
			if (response.status === 200){
				this.permissions = response.data.result.role_permissions
				this.name = response.data.result.name
			}
		},
		async getPermissions(){
				const response = await this.$api.getPermissions()
			    if (response.status === 200){
					this.permissions = response.data.result
			    }
		},
		async createRolePermission(){
			const response = await this.$api.createRolePermission({role_name: this.name, items: this.permissions})
			if (response.status === 201){
				  ElMessage({
					type: 'success',
					message: '保存成功',
				  })
			}
			this.CreateRoleVisible = false
			this.getRoles()
		},
		async updateRolePermission(id){
			const response = await this.$api.updateRolePermission(id ,{role_name: this.name, items: this.permissions})
			if (response.status === 201){
			  ElMessage({
				type: 'success',
				message: '保存成功',
			  })
			}
			this.CreateRoleVisible = false
			this.getRoles()
		}
	},
	created(){
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getRoles()
	}
}
</script>

<style scoped>
	.role{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	::v-deep .el-card__body{
		padding: 0px;
	}
	.role .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.role .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.role .table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-right: 20px;
		margin-left: 20px;
	}
	.create_role{
		clear: both;
	}
	.role_form {
		clear: both;
		margin: 18px;
	}
	.top_border{
		border: 1px solid #dcdfe6;
		padding: 10px;
	}
	.action .action_btn{
		float: right;
		margin: 10px;
	}
	.create_role .el-input{
		width: 300px;
	}
	.role_form .el-divider{
		margin: 0px;
	}
	/* .searchForm .el-input{
		width: 300px;
	}
	.searchForm .el-select{
		width: 300px;
	} */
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
