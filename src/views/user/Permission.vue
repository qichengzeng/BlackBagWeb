<template>
	<div class="common-layout">
	  <el-card style='margin-bottom: 10px;'>
		  <el-form  :model="menuSearch"  class='searchForm' label-width="80px">
		  		  <el-row :gutter='20'>
		  			  <el-col :span='6'>
		  				  <el-form-item label="菜单名称">
		  				  	<el-input v-model="menuSearch.name" placeholder="请输入菜单名称" clearable/>
		  				  </el-form-item>
		  			  </el-col>
		  			  <el-col :span='6'>
		  				  <el-form-item label="菜单等级">
		  				  	<el-select v-model="menuSearch.level" placeholder="请选择菜单等级" clearable>
		  				  		<el-option v-for="menu_obj in menu_level" :label='menu_obj.name' :value="menu_obj.id" />
		  				      </el-select>
		  				  </el-form-item>
		  			  </el-col>
		  			  <el-col :span='6'>
		  			  		<el-form-item label="父菜单" >
		  			  			<el-select v-model="menuSearch.parent" placeholder="请选择父菜单名" filterable clearable>
		  			  				<el-option v-for="main_menu in mainMenu" :label='main_menu.name' :value="main_menu.id" />
		  			  			</el-select>
		  			  		</el-form-item>		  
		  			  </el-col>
		  			  <el-col :span='6'>
		  			  		<el-form-item label="菜单图标">
		  			  		  <el-input v-model="menuSearch.icon" placeholder="请输入菜单图标" clearable/>
		  			  		</el-form-item>		  
		  			  </el-col>
		  		  </el-row>
		  		  <el-row :gutter="20">
		  			  <el-col :span='6'>
		  				  <el-form-item label="菜单路径">
		  				  	  <el-input v-model="menuSearch.path" placeholder="请输入菜单路径" clearable/>
		  				  </el-form-item>
		  			  </el-col>
		  			  <el-col :span='6'>
		  			  	<el-form-item label="创建人">
		  			  		<el-select v-model="menuSearch.create_by" placeholder="请选择创建人" clearable filterable>
		  			  			<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			  		</el-select>
		  			  	</el-form-item>
		  			  </el-col>
		  			  <el-col :span='6'>
		  			  	<el-form-item label="更新人">
		  			  		<el-select v-model="menuSearch.update_by" placeholder="请选择更新人" clearable filterable>
		  			  			<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			  		</el-select>
		  			  	</el-form-item>
		  			  </el-col>
		  			  <div style="margin-left: auto; margin-right: 20px;">
		  				  <el-button @click="reset" >重置</el-button>
		  				  <el-button type="primary" @click="search">查询</el-button>
		  			  </div>
		  		  </el-row>
		  </el-form>
	  </el-card>
	  
	  <el-dialog v-model="editDialogVisible" :title="title" width="600" size='small'>
		  <el-form :model="menuSave" label-position='top' :disabled='permissionView'>
			<el-form-item label="菜单名称">
			  <el-input v-model="menuSave.name" autocomplete="off" placeholder="请输入菜单名称"/>
			</el-form-item>
		  <el-form-item label="菜单等级">
			<el-select
					v-model="menuSave.level"
					placeholder="请选择菜单等级"
					clearable
				  >
					<el-option v-for="menu_obj in menu_level" :label='menu_obj.name' :value="menu_obj.id" />
			</el-select>
		  </el-form-item>
		  <el-form-item label="菜单图标">
			<el-input v-model="menuSave.icon" autocomplete="off" placeholder="请输入菜单图标"/>
		  </el-form-item>
		  <el-form-item label="菜单路径">
			<el-input v-model="menuSave.path" autocomplete="off" placeholder="请输入菜单路径"/>
		  </el-form-item>
		  <el-form-item label="父菜单名"  v-if='menuSave.level!=1'>
				<el-select v-model="menuSave.parent" placeholder="请选择父菜单名" filterable clearable>
					<el-option v-for="main_menu in mainMenu" :label='main_menu.name' :value="main_menu.id" />
				</el-select>
		  </el-form-item>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!permissionView'>
			  <el-button @click="editDialogVisible = false">取消</el-button>
			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存
			  </el-button>
			</span>
		  </template>
	  </el-dialog>
	  	
	  <el-card style='margin-bottom: 10px;'>
	  	<div style="background-color: white; padding-bottom: 10px;">
	  			   <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end;" class='btn_right'>
	  			   	<el-button v-if='permission.has_add_permission' @click="addMenu"  type='primary'>新增</el-button>
	  			   </div>
	  			   <el-table :max-height='550' :data="menu_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
	  			   		<el-table-column label="序号" width="70" type="index" align="center"/>
	  			   		<el-table-column label="菜单名称" prop="name" min-width="100" align="center"/>
	  			   		<el-table-column label="菜单路径" prop="path" min-width="100" align="center"/>
	  			   		<el-table-column label="菜单图标" prop="icon" min-width="100" align="center"/>
	  			   		<el-table-column label="菜单等级" prop="level" min-width="100" :formatter="formatterLevel" align="center"/>
	  			   		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
	  			   		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
	  			   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
	  			   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
	  			   		<el-table-column align="center" :width='calcMinWidth' label="操作">
	  			   			<template #default="scope">
	  			   			  <el-tooltip content="查看权限">
	  			   			  	 <el-button type='success' v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="viewMenu(scope.row)"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="编辑权限">
	  			   			  	<el-button type='warning' abort=""v-if="permission.has_edit_permission" :icon="EditPen" style="width: 36px; height: 24px;" @click="editMenu(scope.row)"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="删除权限">
	  			   			  	<el-button type="danger" v-if="permission.has_delete_permission" @click="deletePermission(scope.row.id)" style="width: 36px; height: 24px;" :icon="Delete"></el-button>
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
	  			   	  :total="menu_list.count"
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
			user_list: [],
			permissionView: false,
			permission: '',
			mainMenu: [],
			title: '编辑菜单权限',
			editDialogVisible: false,
			menu_level: [
				{name: '主菜单', id: 1},
				{name: '子菜单', id: 2}
				
			],
			page_size_params: {
				page: 1,
				size: 10,
			},
			menu_list: [],
			ViewVisible: false,
			menuSearch: {
				name: '',
				path: '',
				icon: '',
				parent: '',
				level:'',
				create_by: '',
				update_by: ''
			},
			menuSave: {
				id: '',
				name: '',
				path: '',
				icon: '',
				parent: '',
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
		formatterLevel(row, column, cellValue, index){
			if (row.level === 1)
				return '主菜单'
			else{
				return '子菜单'
			}
		},
		handleCurrentChange(){
			this.getPermssions()
		},
		handleSizeChange(){
			this.getPermssions()
		},
		search(){
			this.getPermssions()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		reset(){
			for(let key in this.menuSearch){
				this.menuSearch[key] = ''
			}
		},
		editMenu(row_data){
			this.editDialogVisible = true
			this.permissionView = false
			this.title = '编辑菜单权限'
			this.menuSave = {...row_data}
			
		},
		viewMenu(row_data){
			this.title = '查看菜单权限'
			this.permissionView = true
			this.editDialogVisible = true
			this.menuSave = {...row_data}
			
		},
		addMenu(){
			this.title = '新增菜单权限'
			this.permissionView = false
			this.editDialogVisible = true
		},
		save(){
			this.editDialogVisible = false
			if (this.menuSave.id){
				this.updatePermission()
			}else{
				this.createPermission()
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
		async deletePermission(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deletePermission(id)
				  if (response.status === 204){
					  this.getPermssions()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getInterfaces(){
				const response = await this.$api.getInterfaces({project: this.projectInfo.id})
			    if (response.status === 200){
					this.interfaces = response.data
			    }
		},
		async getPermssions(){
			  const params = Object.assign({back_list: true}, this.page_size_params)
			  const response = await this.$api.getPermissions(Object.assign(this.menuSearch, params))
			  if (response.status === 200){
				  this.menu_list = {...response.data}
			  }
		},
		async getMainPermssions(){
			  const response = await this.$api.getPermissions({back_list: true, level: 1})
			  if (response.status === 200){
				  this.mainMenu = [...response.data.results]
			  }
		}
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
	    this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPermssions()
		this.getMainPermssions()
	}
}
</script>

<style scoped>
	.common-layout{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	::v-deep .el-card__body{
		padding: 0px;
	}
	.searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-right: 20px;
		margin-left: 20px;
	}
	/* .searchForm .el-input{
		width: 250px;
	}
	.searchForm .el-select{
		width: 250px;
	} */
	.dialog .form{
		width: 400px;
		margin: 10px auto;
		
	}
	.dialog .el-select{
		width: 400px;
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
