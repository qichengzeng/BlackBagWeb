<template>
	<div class="service">
		<el-form  :model="envServiceSearch"  class='searchForm' label-width="80px" v-if='activeName==="second"'>
			<el-row :gutter='20'>
				<el-col :span='6'>
					<el-form-item label="所属环境">
						<el-select v-model="envServiceSearch.env" placeholder="请选择所属环境" clearable filterable>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="所属服务">
						<el-select v-model="envServiceSearch.service" placeholder="请选择所属服务" clearable filterable>
							<el-option v-for="service_obj in service_list_no_limit.results" :label='service_obj.name' :value="service_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="所属产品">
						<el-select v-model="envServiceSearch.plant" placeholder="请选择所属产品" clearable filterable>
							<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="创建人">
						<el-select v-model="envServiceSearch.create_by" placeholder="请选择创建人" clearable filterable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="更新人">
						<el-select v-model="envServiceSearch.update_by" placeholder="请选择更新人" clearable filterable>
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
		<el-form  :model="serviceSearch"  class='searchForm' label-width="80px" v-if='activeName ==="first"'>
		  <el-row :gutter='20'>
			<el-col :span='6'>
				<el-form-item label="服务名称">
					<el-input v-model="serviceSearch.name" placeholder="请输入服务名称" clearable/>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="serviceSearch.create_by" placeholder="请选择创建人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="serviceSearch.update_by" placeholder="请选择更新人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
				<el-button  @click="reset">重置</el-button>
				<el-button type="primary" @click="search">查询</el-button>
			</div>
		  </el-row>
		</el-form>
		<div style='background-color: white;'>
			<el-tabs
			  v-model="activeName"
			  type="border-card"
			  @tab-click="handleClick" >
			  <el-tab-pane label="服务列表" name="first">
				  <el-dialog v-model="editDialogVisible" :title="title" width="600">
					  <el-form :model="serviceSave" label-position='top' :disabled='serviceView' :rules="serviceRules" ref='serviceRef'>
						<el-form-item label="服务名称" prop='name'>
							<el-input v-model="serviceSave.name" autocomplete="off" placeholder="请输入服务名称"/>
						</el-form-item>
					  </el-form>
					  <template #footer>
						<span class="dialog-footer" v-if='!serviceView'>
						  <el-button @click="editDialogVisible = false">取消</el-button>
						  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="save">保存</el-button>
						</span>
					  </template>
				  </el-dialog>
				   <div style="background-color: white; padding-bottom: 10px;">
					   <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
							<el-button v-if='permission.has_add_permission' @click="addService"  type='primary'>新增</el-button>
					   </div>
					   <el-table :data="service_list.results" class='table'  :header-row-style="headerRowStyle" :max-height='550' :show-overflow-tooltip='true'>
							<el-table-column label="序号" width="70" type="index" align="center"/>
							<el-table-column label="服务名称" prop="name" min-width="100" align="center"/>
							<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
							<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
							<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
							<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
							<el-table-column align="center" :width='calcMinWidth' label="操作">
								<template #default="scope">
								  <el-tooltip content="查看服务">
									<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewService(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="编辑服务">
									<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editService(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="删除服务">
									<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteService(scope.row.id)"></el-button>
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
					   	  :total="service_list.count"
					   	  @size-change="handleSizeChange"
					   	  @current-change="handleCurrentChange"
					   	/>
					   </div>
				   </div>
			  </el-tab-pane>
			  <el-tab-pane label="接口域名配置" name="second">
				<el-dialog v-model="envEditDialogVisible" :title="title" width="1000">
				  <el-form :model="envServiceSave" label-position='top' :disabled='envServiceView' :rules="envServiceRules" ref='envServiceRef'>
					<el-row :gutter="20">
						<el-col :span="8">
							<el-form-item label="环境名称" prop="env">
								<el-select v-model="envServiceSave.env" placeholder="请选择所属环境" clearable>
									<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span="8">
							<el-form-item label="服务名称" prop="service">
								<el-select v-model="envServiceSave.service" placeholder="请选择所属服务" clearable>
									<el-option v-for="service_obj in service_list_no_limit.results" :label='service_obj.name' :value="service_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span="8">
							<el-form-item label="所属产品" prop="plant">
								<el-select v-model="envServiceSave.plant" placeholder="请选择所属产品" clearable>
									<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
					</el-row>
					<el-form-item label="服务域名匹配规则" prop="host_rules">
						<template #label>
							<span>服务域名匹配规则</span>
							<el-tooltip placement="left" effect="light">
							  <template #content>
									<ul>
										<li>匹配规则：步骤匹配到的域名是通过用例执行时选择的环境，以及步骤本身所属的产品，和接口所属服务去唯一匹配到一条接口域名配置，在通过接口的路径去匹配对应域名地址</li>
										<li>可通过配置【通配符】匹配接口文档中填写的 URL 路径，赋予不同的域名地址。默认第一行匹配规则的优先级最低，最后一行的优先级最高。** 默认匹配全局规则</li>
										<li>如果你想为/api/user开头的匹配域名，匹配规则可以填写为 /api/user/, 匹配方法选择前缀匹配 </li>
										<li>如果你想/api/user/login的匹配域名，匹配规则可以填写为 /api/user/login, 匹配方法选择精准匹配 </li>
									</ul>
								</template>
							     <el-icon color='green' style="position: absolute; margin-top: 4px;"><InfoFilled /></el-icon>
							</el-tooltip>
						</template>
						<HostRules :tableData='envServiceSave.host_rules'></HostRules>
					</el-form-item>
				  </el-form>
				  <template #footer>
					<span class="dialog-footer" v-if='!envServiceView'>
					  <el-button @click="envEditDialogVisible = false">取消</el-button>
					  <el-button type="primary" v-if='permission.has_add_permission || permission.has_edit_permission' @click="saveEnvService">保存</el-button>
					</span>
				  </template>
				</el-dialog>
				<div style="background-color: white; padding-bottom: 10px;">
				   <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
						<el-button v-if='permission.has_add_permission' @click="addEnvService"  type='primary'>新增</el-button>
				   </div>
					<el-table :data="envServiceList.results" class='table'  :header-row-style="headerRowStyle" :max-height='550' :show-overflow-tooltip='true'>
							<el-table-column label="序号" width="70" type="index" align="center"/>
							<el-table-column label="所属环境" prop="env_name" min-width="100" align="center"/>
							<el-table-column label="所属服务" prop="service_name" min-width="100" align="center"/>
							<el-table-column label="所属产品" prop="plant_name" min-width="100" align="center"/>
							<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
							<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
							<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
							<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
							<el-table-column :width='calcMinWidth' label="操作" align="center">
								<template #default="scope">
								  <el-tooltip content="查看服务环境">
								  	<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewEnvService(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="编辑服务环境">
								  	<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editEnvService(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="删除服务环境">
								  	<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteEnvService(scope.row.id)"></el-button>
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
						  :total="envServiceList.count"
						  @size-change="handleSizeEnvChange"
						  @current-change="handleCurrentEnvChange"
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
import HostRules from '../../components/HostRules.vue'
import * as common from '../../utils/common.js'
export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'user_id']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 55);
		}
	},
	components: {
		HostRules
	},
	data() {
		return {
			userColor: {},
			permission: {},
			serviceView: false,
			envServiceView: false,
			activeName: 'first',
			serviceSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
			},
			envServiceSearch:{
				project: '',
				plant: '',
				env: '',
				service: '',
				create_by: '',
				update_by: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增环境',
			envTitle: '新增环境服务',
			isAdd: true,
			isEnvAdd: true,
			editDialogVisible: false,
			envEditDialogVisible: false,
			headerDialogVisible: false,
			service_list: [],
			service_list_no_limit: [],
			env_list: [],
			plant_list: [],
			envServiceList: [],
			ViewVisible: false,
			serviceSave:{
				id: '',
				project: '',
				name: ''
			},
			serviceRules: {
				name: [{
					required: true,
					message: '服务名称不能为空',
					trigger: 'blur',
				}],
			},
			envServiceSave:{
				id: '',
				host_rules: [],
				env: '',
				service: '',
				plant: '',
			},
			envServiceRules: {
				host_rules: [{
					required: true,
					message: '服务域名匹配规则不能为空',
					trigger: 'blur',
				}],
				env: [{
					required: true,
					message: '请选择所属环境',
					trigger: 'change',
				}],
				service: [{
					required: true,
					message: '请选择所属服务',
					trigger: 'change',
				}],
				plant: [{
					required: true,
					message: '请选择所属产品',
					trigger: 'change',
				}],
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
		handleCurrentEnvChange(){
			this.getEnvServices()
		},
		handleSizeEnvChange(){
			this.getEnvServices()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		search(){
			this.getServices()
		},
		reset(){
			for(let key in this.serviceSearch){
				this.serviceSearch[key] = ''
			}
		},
		searchEnv(){
			this.getEnvServices()
		},
		resetEnv(){
			for(let key in this.envServiceSearch){
				this.envServiceSearch[key] = ''
			}
		},
		editService(row_data){
			this.isAdd = false
			this.title = '编辑服务'
			this.serviceView = false
			this.getService(row_data.id)
			this.editDialogVisible = true
			this.$refs.serviceRef.clearValidate();
		},
		viewService(row_data){
			this.isAdd = false
			this.title = '查看服务'
			this.serviceView = true
			this.getService(row_data.id)
			this.editDialogVisible = true
		},
		addService(){
			this.serviceSave = {}
			this.serviceView = false
			this.title = '新增服务'
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.serviceRef.resetFields();
		},
		editEnvService(row_data){
			this.isAdd = false
			this.title = '编辑环境服务'
			this.envServiceView = false
			this.envServiceSave = {...row_data}
			this.envEditDialogVisible = true
			this.$refs.envServiceRef.clearValidate();
		},
		viewEnvService(row_data){
			this.isAdd = false
			this.title = '查看环境服务'
			this.envServiceView = true
			this.envServiceSave = {...row_data}
			this.envEditDialogVisible = true
		},
		addEnvService(){
			this.envServiceSave = {}
			this.envServiceSave.host_rules = []
			this.title = '新增环境服务'
			this.envServiceView = false
			this.envEditDialogVisible = true
			this.isAdd = true
			this.$refs.envServiceRef.resetFields();
		},
		save(){
			if (this.isAdd){
				this.createService()
			}else{
				this.updateService()
			}
		},
		saveEnvService(){
			if(common.hasEmptyValues(this.envServiceSave.host_rules, ['host', 'rule', 'method'])){
				ElMessage({message: "请完善服务域名匹配规则表格，所有字段都必填", type: 'error'})
			}else if (this.isAdd){
				this.createEnvService()
			}else{
				this.updateEnvService()
			}
		},
		async createService(){
			this.$refs['serviceRef'].validate(async (valid, fields)=>{
				if(valid){
					this.serviceSave.project = this.projectInfo.id
					const response = await this.$api.createService(this.serviceSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getServices()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
			
		},
		async createEnvService(){
			this.$refs['envServiceRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.createEnvService(this.envServiceSave)
					if(response.status === 201){
						this.envEditDialogVisible = false
						this.getEnvServices()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateService(){
			this.$refs['serviceRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateService(this.serviceSave.id, this.serviceSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getServices()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
			
		},
		async updateEnvService(){
			this.$refs['envServiceRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateEnvService(this.envServiceSave.id, this.envServiceSave)
					if(response.status === 200){
						this.envEditDialogVisible = false
						this.getEnvServices()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
			
		},
		async deleteService(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteService(id)
				  if (response.status === 204){
					  this.getServices()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteEnvService(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteEnvService(id)
				  if (response.status === 204){
					  this.getEnvServices()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getService(id){
			const response = await this.$api.getService(id)
			if (response.status === 200){
				this.serviceSave = {...response.data.result}
			}
		},
		async getServices(){
			this.serviceSearch.project = this.projectInfo.id
			const response = await this.$api.getServices(Object.assign(this.serviceSearch, this.page_size_params))
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getServicesNoLimit(){
			this.serviceSearch.project = this.projectInfo.id
			const response = await this.$api.getServices(this.serviceSearch)
			if (response.status === 200){
				this.service_list_no_limit = {...response.data}
			}
		},
		async getEnvServices(){
			this.envServiceSearch.project = this.projectInfo.id
			const response = await this.$api.getEnvServices(Object.assign(this.envServiceSearch, this.page_size_params))
			if (response.status === 200){
				this.envServiceList = {...response.data}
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
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getServicesNoLimit()
		this.getServices()
		this.getPlants()
		this.getEnvServices()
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
	.service .table{
		background-color: white;
		flex: 1;
		margin-right: 20px;
		/* margin-left: 20px; */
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
	::v-deep .el-tabs--border-card> .el-tabs__header{
		background-color: white;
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

