<template>
	<div class="common-layout" style="width: 100%;">
		<el-container>
		      <el-header class='header' style="margin: 10px 20px; background-color: white; padding-top: 15px">
				<el-form :inline="true" :model="menuSearch" label-width="70px" style="min-width: 1200px;"> 
				  <el-form-item label="菜单名称">
					<el-input v-model="menuSearch.name" placeholder="请输入菜单名称" clearable/>
				  </el-form-item>
				  <el-form-item label="菜单等级">
					<el-select
							v-model="menuSearch.level"
							placeholder="请选择"
							clearable
						  >
							<el-option v-for="menu_obj in menu_level" :label='menu_obj.name' :value="menu_obj.id" />
					</el-select>
				  </el-form-item>
				  <el-form-item label="父菜单" >
						<el-select
							v-model="menuSearch.parent"
							placeholder="请选择"
							filterable
							clearable
							  >
								<el-option v-for="main_menu in mainMenu" :label='main_menu.name' :value="main_menu.id" />
						</el-select>
				  </el-form-item>
				  <el-form-item label="菜单图标">
					  <el-input v-model="menuSearch.icon" placeholder="请输入菜单图标" clearable/>
				  </el-form-item>
				  <el-form-item label="菜单路径">
				  	  <el-input v-model="menuSearch.path" placeholder="请输入菜单路径" clearable/>
				  </el-form-item>
				  <el-form-item>
					<el-button type="primary" @click="reset">重置</el-button>
					<el-button type="primary" @click="search">搜索</el-button>
				  </el-form-item>
				</el-form>
			  </el-header>
		      <el-main style="background-color: white; margin: 0 20px 20px 20px;">
				<el-dialog v-model="editDialogVisible" title="编辑项目" style="width: 400px;" class='dialog'>
				    <el-form :model="menuSave" label-position='right'>
				      <el-form-item label="菜单名称">
				        <el-input v-model="menuSave.name" autocomplete="off" placeholder="请输入"/>
				      </el-form-item>
					  <el-form-item label="菜单等级">
					    <el-select
					    		v-model="menuSave.level"
					    		placeholder="请选择"
					    		clearable
					    	  >
					    		<el-option v-for="menu_obj in menu_level" :label='menu_obj.name' :value="menu_obj.id" />
					    </el-select>
					  </el-form-item>
					  <el-form-item label="菜单图标">
					    <el-input v-model="menuSave.icon" autocomplete="off" placeholder="请输入"/>
					  </el-form-item>
					  <el-form-item label="菜单路径">
					    <el-input v-model="menuSave.path" autocomplete="off" placeholder="请输入"/>
					  </el-form-item>
					  <el-form-item label="父菜单名" >
							<el-select v-if='menuSave.level === 1'
								v-model="menuSave.parent"
								placeholder="请选择"
								filterable
								disabled
								clearable
								  >
									<el-option v-for="main_menu in mainMenu" :label='main_menu.name' :value="main_menu.id" />
							</el-select>
							<el-select else
								v-model="menuSave.parent"
								placeholder="请选择"
								filterable
								clearable
								  >
									<el-option v-for="main_menu in mainMenu" :label='main_menu.name' :value="main_menu.id" />
							</el-select>
					  </el-form-item>
				    </el-form>
				    <template #footer>
				      <span class="dialog-footer">
				        <el-button @click="editDialogVisible = false">取消</el-button>
				        <el-button type="primary" @click="updateProject">
				          确认
				        </el-button>
				      </span>
				    </template>
				</el-dialog>
				<el-table :data="menu_list" style="width: 100%; height: calc(100vh - 282px);">
					<el-table-column label="序号" width="70" type="index"/>
					<el-table-column label="菜单名称" prop="name" min-width="100"/>
					<el-table-column label="菜单路径" prop="path" min-width="100"/>
					<el-table-column label="菜单图标" prop="icon" min-width="100"/>
					<el-table-column label="菜单等级" prop="level" min-width="100" :formatter="formatterLevel"/>
					<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
					<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
					<el-table-column align="center" min-width="180">
						<template #header>
						<el-button type='primary' @click="this.$router.push({name: 'testCreate'})">新增</el-button>
						</template>
						<template #default="scope">
						  <el-button :icon="Edit" size="small" type='primary' @click="editMenu(scope.row)">编辑</el-button
						  >
						  <el-button
						    @click="deleteTestCase(scope.row.id)"
							size="small"
							type="danger"
						  :icon="Delete"
							>删除</el-button
						  >
						</template>
					</el-table-column>
				</el-table>
			</el-main>
		</el-container>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed: {
		mainMenu: function() {
			return this.menu_list.filter((item)=>{
				return item.level === 1
			})
		}
	},
	data() {
		return {
			editDialogVisible: false,
			menu_level: [
				{name: '主菜单', id: 1},
				{name: '子菜单', id: 2}
				
			],
			menu_list: [],
			ViewVisible: false,
			menuSearch: {
				name: '',
				path: '',
				icon: '',
				parent: '',
				level:''
			},
			menuSave: {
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
		formatterLevel(row, column, cellValue, index){
			if (row.level === 1)
				return '主菜单'
			else{
				return '子菜单'
			}
		},
		search(){
			this.getPermssions()
		},
		reset(){
			for(let key in this.menuSearch){
				this.menuSearch[key] = ''
			}
		},
		async editMenu(row_data){
			this.editDialogVisible = true
			this.menuSave = {...row_data}
			
		},
		async updateInterface(){
			this.interfaceForm.project = this.projectInfo.id
			const response = await this.$api.updateInterface(this.interfaceForm.id, this.interfaceForm)
			if(response.status === 200){
				this.getInterfaces(this.page_size_params)
				ElMessage({
				  type: 'success',
				  message: '更新成功',
				})
			}
		},
		async deleteTestCase(id){
			const response = await this.$api.deleteTestCase(id)
			if (response.status === 204){
				this.getTestCases(this.page_size_params)
				ElMessage({
				  type: 'success',
				  message: '删除成功',
				})
			}
		},
		async getTestCases(params){
				params.project = this.projectInfo.id
				const response = await this.$api.getTestCases(params)
			    if (response.status === 200){
					this.testCases = response.data
			    }
		},
		async getInterfaces(){
				const response = await this.$api.getInterfaces({project: this.projectInfo.id})
			    if (response.status === 200){
					this.interfaces = response.data
			    }
		},
		async getPermssions(){
				  const response = await this.$api.getPermissions(Object.assign(this.menuSearch, {back_list: true}))
				  if (response.status === 200){
					  this.menu_list = response.data.results
				  }
		}
	},
	created() {
		this.getPermssions()
	}
}
</script>

<style>
	.header .el-input{
		width: 150px;
	}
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
	
</style>
