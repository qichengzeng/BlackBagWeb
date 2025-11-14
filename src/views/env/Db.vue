<template>
	<div class="service">
		<el-form  :model="envdbSearch" label-width="90px"  class='searchForm' v-if='activeName != "first"'>
			<el-row :gutter='20'>
				<el-col :span='6'>
					<el-form-item label="数据库类型">
						<el-select v-model="envdbSearch.type" placeholder="请选择数据库类型" clearable>
							<el-option label='MySQL' :value="1" />
							<el-option label='PostgreSQL' :value="2" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="名称">
						<el-select v-model="envdbSearch.db" placeholder="请选择数据库名称" clearable>
							<el-option v-for="db_obj in db_list.results" :label='db_obj.name' :value="db_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="环境名称">
						<el-select v-model="envdbSearch.env" placeholder="请选择环境名称" clearable>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="创建人">
						<el-select v-model="envdbSearch.create_by" placeholder="请选择创建人" clearable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="更新人">
						<el-select v-model="envdbSearch.update_by" placeholder="请选择更新人" clearable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					<el-button @click="resetEnv">重置</el-button>
					<el-button type="primary" @click="searchEnv">查询</el-button>
				</div>
			</el-row>
		</el-form>
		<el-form  :model="dbSearch" label-width="90px" class='searchForm' v-if='activeName === "first"'>
			  <el-row :gutter='20'>
				<el-col :span='6'>
					<el-form-item label="数据库名称">
						<el-input v-model="dbSearch.name" placeholder="请输入数据库名称" clearable/>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="创建人">
						<el-select v-model="dbSearch.create_by" placeholder="请选择创建人" clearable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="更新人">
						<el-select v-model="dbSearch.update_by" placeholder="请选择更新人" clearable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					<el-button @click="reset">重置</el-button>
					<el-button type="primary" @click="search">查询</el-button>
				</div>
			  </el-row>
		</el-form>
		<div style='background-color: white;'>
			<el-tabs
			  v-model="activeName"
			  type='card'
			  @tab-click="handleClick" >
			  <el-tab-pane label="数据库列表" name="first">
				  <el-dialog v-model="editDialogVisible" :title="title" width="600">
					  <el-form :model="dbSave" label-position='top' :disabled='dbView' :rules="dbRules" ref='dbRef'>
						<el-form-item label="数据库名称" prop='name'>
							<el-input v-model="dbSave.name" autocomplete="off" placeholder="请输入数据库名称"/>
						</el-form-item>
					  </el-form>
					  <template #footer>
						<span class="dialog-footer" v-if='!dbView'>
						  <el-button @click="editDialogVisible = false">取消</el-button>
						  <el-button type="primary" @click="save" v-if='permission.has_add_permission || has_edit_permission'>保存</el-button>
						</span>
					  </template>
				  </el-dialog>
				   <div style="background-color: white; padding-bottom: 10px;">
					   <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
							<el-button v-if='permission.has_add_permission' @click="addDb"  type='primary'>新增</el-button>
					   </div>
					   <el-table :max-height='550' :data="db_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
							<el-table-column label="序号" width="70" type="index" align="center"/>
							<el-table-column label="数据库名称" prop="name" min-width="100" align="center"/>
							<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
							<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
							<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
							<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
							<el-table-column align="center" :width='calcMinWidth' label="操作">
								<template #default="scope">
								  <el-tooltip content="查看数据库">
									<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewDb(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="编辑数据库">
									<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editDb(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="删除数据库">
									<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteDb(scope.row.id)"></el-button>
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
					   	  :total="db_list.count"
					   	  @size-change="handleSizeChange"
					   	  @current-change="handleCurrentChange"
					   	/>
					   </div>
				   </div>
			  </el-tab-pane>
			  <el-tab-pane label="数据库环境列表" name="second">
				<el-dialog v-model="envEditDialogVisible" :title="title" width="600">
						  <el-form :model="envDbSave" label-position='top' :disabled='dbEnvView' :rules="envDbRules" ref='envDbRef'>
							<el-form-item label="所属环境" prop='env'>
								<el-select v-model="envDbSave.env" placeholder="请选择" clearable>
									<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
								</el-select>
							</el-form-item>
							<el-form-item label="所属数据库" prop='db'>
								<el-select v-model="envDbSave.db" placeholder="请选择" clearable>
									<el-option v-for="db_obj in db_list.results" :label='db_obj.name' :value="db_obj.id" />
								</el-select>
							</el-form-item>
							<el-form-item label="数据库类型" prop='type'>
								<el-select v-model="envDbSave.type" placeholder="请选择数据库类型" clearable>
									<el-option label='MySQL' :value="1" />
									<el-option label='PostgreSQL' :value="2" />
									<el-option label='Redis' :value="3" />
								</el-select>
							</el-form-item>
							<el-form-item label="数据库连接名称" prop='name'>
								<el-input v-model="envDbSave.name" autocomplete="off" placeholder="请输入数据库连接名称"/>
							</el-form-item>
							<el-form-item label="数据库地址" prop='host'>
								<el-input v-model="envDbSave.host" autocomplete="off" placeholder="请输入数据库地址"/>
							</el-form-item>
							<el-form-item label="数据库端口号" prop='port'>
								<el-input-number v-model="envDbSave.port" :step="2" style="width: 100%;"/>
							</el-form-item>
							<el-form-item label="数据库用户名" prop='username'>
								<el-input v-model="envDbSave.username" autocomplete="off" placeholder="请输入数据库用户名"/>
							</el-form-item>
							<el-form-item label="数据库密码" prop='password'>
								<el-input v-model="envDbSave.password" autocomplete="off" placeholder="请输入数据库密码"/>
							</el-form-item>
						  </el-form>
						  <template #footer>
							<span class="dialog-footer" v-if='!dbEnvView'>
							  <el-button @click="envEditDialogVisible = false">取消</el-button>
							  <el-button type="primary" @click="saveEnvDb" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
							</span>
						  </template>
				</el-dialog>
				 <div style="background-color: white; padding-bottom: 10px;">
					 <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
					 	<el-button v-if='permission.has_add_permission' @click="addEnvDb"  type='primary'>新增</el-button>
					 </div>
					 <el-table :max-height='550' :data="envDbList.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
					 	<el-table-column label="序号" width="70" type="index" align="center"/>
					 	<el-table-column label="数据库类型" prop="type_name" min-width="100" align="center"/>
					 	<el-table-column label="数据库名称" prop="db_name" min-width="70" align="center"/>
					 	<el-table-column label="所属环境" prop="env_name" min-width="70" align="center"/>
					 	<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
					 	<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
					 	<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
					 	<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
					 	<el-table-column align="center" :width='calcMinWidth' label="操作">
					 		<template #default="scope">
					 		  <el-tooltip content="查看数据库环境">
					 		  	<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewEnvDb(scope.row)"></el-button>
					 		  </el-tooltip>
					 		  <el-tooltip content="编辑数据库环境">
					 		  	<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editEnvDb(scope.row)"></el-button>
					 		  </el-tooltip>
					 		  <el-tooltip content="删除数据库环境">
					 		  	<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteEnvDb(scope.row.id)"></el-button>
					 		  </el-tooltip>
					 		</template>
					 	</el-table-column>
					 </el-table>
					 <div style="margin: 10px; float: right; padding-top: 10px;">
					 	<el-pagination
					 	  v-model:current-page="page_size_params.page"
					 	  v-model:page-size="page_size_params.size"
					 	  :page-sizes="[10, 20, 30, 50]"
					 	  :small="small"
					 	  :disabled="disabled"
					 	  :background="background"
					 	  :hide-on-single-page="false"
					 	  layout="total, sizes, prev, pager, next, jumper"
					 	  :total="envDbList.count"
					 	  @size-change="handleSizeChange"
					 	  @current-change="handleCurrentChange"
					 	/>
					 </div>
				 </div>
			  </el-tab-pane>
			</el-tabs>
		</div>
		
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'user_id']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		}
	},
	data() {
		return {
			userColor: {},
			dbView: false,
			dbEnvView: false,
			permission: {},
			activeName: 'first',
			user_list: [],
			dbSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: ''
			},
			envdbSearch:{
				project: '',
				type: '',
				env: '',
				db: '',
				create_by: '',
				update_by: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增数据库',
			envTitle: '新增数据库环境',
			isAdd: true,
			isEnvAdd: true,
			editDialogVisible: false,
			envEditDialogVisible: false,
			headerDialogVisible: false,
			db_list: [],
			env_list: [],
			envDbList: [],
			ViewVisible: false,
			dbSave:{
				id: '',
				project: '',
				name: ''
			},
			dbRules: {
				name: [{
					required: true,
					message: '数据库名称不能为空',
					trigger: 'blur',
				}],
			},
			envDbRules: {
				username: [{
					required: true,
					message: '用户名不能为空',
					trigger: 'blur',
				}],
				password: [{
					required: true,
					message: '密码不能为空',
					trigger: 'blur',
				}],
				port: [{
					required: true,
					message: '端口号不能为空',
					trigger: 'blur',
				}],
				name: [{
					required: true,
					message: '数据库连接名称不能为空',
					trigger: 'blur',
				}],
				host: [{
					required: true,
					message: '数据库地址不能为空',
					trigger: 'blur',
				}],
				env: [{
					required: true,
					message: '请选择所属环境',
					trigger: 'change',
				}],
				type: [{
					required: true,
					message: '请选择数据库类型',
					trigger: 'change',
				}],
				db: [{
					required: true,
					message: '请选择所属数据库',
					trigger: 'change',
				}],
			},
			envDbSave:{
				id: '',
				username: '',
				password: '',
				port: 3306,
				name: '',
				host: '',
				env: '',
				type: 1,
				db: '',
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
			this.getDbs()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getDbs()
		},
		search(){
			this.getDbs()
		},
		reset(){
			for(let key in this.dbSearch){
				this.dbSearch[key] = ''
			}
		},
		searchEnv(){
			this.getEnvDbs()
		},
		resetEnv(){
			for(let key in this.envdbSearch){
				this.envdbSearch[key] = ''
			}
		},
		editDb(row_data){
			this.isAdd = false
			this.title = '编辑数据库'
			this.dbView = false
			this.getDb(row_data.id)
			this.editDialogVisible = true
			this.$refs.dbRef.resetFields();
		},
		viewDb(row_data){
			this.isAdd = false
			this.title = '查看数据库'
			this.dbView = true
			this.getDb(row_data.id)
			this.editDialogVisible = true
		},
		addDb(){
			this.dbSave = {}
			this.dbEnvView = false
			this.title = '新增数据库'
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.dbRef.resetFields();
		},
		viewEnvDb(row_data){
			this.isAdd = false
			this.dbEnvView = true
			this.title = '查看数据库环境'
			this.envDbSave = {...row_data}
			this.envEditDialogVisible = true
		},
		editEnvDb(row_data){
			this.isAdd = false
			this.dbEnvView = false
			this.title = '编辑数据库环境'
			this.envDbSave = {...row_data}
			this.envEditDialogVisible = true
			this.$refs.envDbRef.resetFields()
		},
		addEnvDb(){
			this.envDbSave = {}
			this.dbEnvView = false
			this.title = '新增数据库环境'
			this.envEditDialogVisible = true
			this.isAdd = true
			this.$refs.envDbRef.resetFields()
		},
		save(){
			if (this.isAdd){
				this.createDb()
			}else{
				this.updateDb()
			}
		},
		saveEnvDb(){
			if (this.isAdd){
				this.createEnvDb()
			}else{
				this.updateEnvDb()
			}
		},
		async createDb(){
			this.$refs['dbRef'].validate(async (valid, fields)=>{
				if(valid){
					this.dbSave.project = this.projectInfo.id
					const response = await this.$api.createDb(this.dbSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getDbs()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async createEnvDb(){
			this.$refs['envDbRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.createEnvDb(this.envDbSave)
					if(response.status === 201){
						this.envEditDialogVisible = false
						this.getEnvDbs()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateDb(){
			this.$refs['dbRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateDb(this.dbSave.id, this.dbSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getDbs()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateEnvDb(){
			this.$refs['envDbRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateEnvDb(this.envDbSave.id, this.envDbSave)
					if(response.status === 200){
						this.envEditDialogVisible = false
						this.getEnvDbs()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteDb(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteDb(id)
				  if (response.status === 204){
					  this.getDbs()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteEnvDb(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteEnvDb(id)
				  if (response.status === 204){
					  this.getEnvDbs()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getDb(id){
			const response = await this.$api.getDb(id)
			if (response.status === 200){
				this.dbSave = {...response.data.result}
			}
		},
		async getDbs(){
			this.dbSearch.project = this.projectInfo.id
			const response = await this.$api.getDbs(Object.assign(this.dbSearch, this.page_size_params))
			if (response.status === 200){
				this.db_list = {...response.data}
			}
		},
		async getEnvDbs(){
			this.envdbSearch.project = this.projectInfo.id
			const response = await this.$api.getEnvDbs(Object.assign(this.envdbSearch, this.env_page_size_params))
			if (response.status === 200){
				this.envDbList = {...response.data}
			}
		},
		async getRoles(params){
			const response = await this.$api.getRoles(params)
			if (response.status === 200){
				this.role_names = response.data.results
			}
		},
		async getEnvs(params){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getDbs()
		this.getEnvDbs()
		this.getEnvs()
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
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
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.service .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.table{
		background-color: white;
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

