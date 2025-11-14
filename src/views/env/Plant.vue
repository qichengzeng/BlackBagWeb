<template>
	<div class="plant">
		<el-form  :model="plantSearch"  class='searchForm' label-width="80px" v-if='activeName === "first"'>
		  <el-row :gutter='20'>
			<el-col :span='6'>
				<el-form-item label="产品名称">
					<el-input v-model="plantSearch.name" placeholder="请输入产品名称" clearable/>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="plantSearch.create_by" placeholder="请选择创建人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="plantSearch.update_by" placeholder="请选择更新人" clearable filterable>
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
		<el-form  :model="envPlantSearch" label-width="80px"  class='searchForm'  v-if='activeName != "first"'>
			<el-row :gutter='20'>
				<el-col :span='6'>
					<el-form-item label="产品名称">
						<el-select v-model="envPlantSearch.plant" placeholder="请选择" clearable>
							<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="环境名称">
						<el-select v-model="envPlantSearch.env" placeholder="请选择" clearable>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="创建人">
						<el-select v-model="envPlantSearch.create_by" placeholder="请选择创建人" clearable filterable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="更新人">
						<el-select v-model="envPlantSearch.update_by" placeholder="请选择更新人" clearable filterable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					<el-button  @click="resetEnv">重置</el-button>
					<el-button type="primary" @click="searchEnv">查询</el-button>
				</div>
			</el-row>
		</el-form>
		<div style="background-color: white;">
			<el-tabs
			  v-model="activeName"
			  type="border-card"
			  @tab-click="handleClick" >
			  <el-tab-pane label="产品列表" name="first">
				  <el-dialog v-model="editDialogVisible" :title="title" width='600' >
					  <el-form :model="plantSave" label-position='top' label-width="70px" :disabled='plantView' :rules="plantRules" ref='plantRef'>
						<el-form-item label="产品名称" prop='name'>
							<el-input v-model="plantSave.name" autocomplete="off" placeholder="请输入产品名称"/>
						</el-form-item>
						<el-form-item label="产品类型" prop='type'>
							<el-select v-model="plantSave.type" placeholder="请选择产品类型" clearable>
								<el-option label='WEB' :value="1" />
								<el-option label='PHONE_APP' :value="2" />
								<el-option label='H5' :value="3" />
								<el-option label='MINI' :value="4" />
								<el-option label='DESKTOP_APP' :value="5" />
							</el-select>
						</el-form-item>
					  </el-form>
					  <template #footer>
						<span class="dialog-footer" v-if='!plantView'>
						  <el-button @click="editDialogVisible = false">取消</el-button>
						  <el-button type="primary" v-if='permission.has_add_permission || permission.has_edit_permission' @click="save">保存</el-button>
						</span>
					  </template>
				  </el-dialog>
				   <div style="background-color: white; padding-bottom: 10px;">
					   <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
							<el-button v-if='permission.has_add_permission' @click="addPlant"  type='primary'>新增</el-button>
					   </div>
					   <el-table :max-height='550' :data="plant_list.results" class='table' :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
							<el-table-column label="序号" width="70" type="index" align="center"/>
							<el-table-column label="产品名称" prop="name" min-width="100" align="center"/>
							<el-table-column label="产品类型" prop="type_name" width="160" align="center"/>
							<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
							<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
							<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
							<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
							<el-table-column align="center" :width='calcMinWidth' label="操作">
								<template #default="scope">
								  <el-tooltip content="查看产品">
									<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewPlant(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="编辑产品">
									<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editPlant(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="删除产品">
									<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deletePlant(scope.row.id)"></el-button>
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
					   	  :total="plant_list.count"
					   	  @size-change="handleSizeChange"
					   	  @current-change="handleCurrentChange"
					   	/>
					   </div>
				   </div>
			  </el-tab-pane>
			  <el-tab-pane label="产品环境列表" name="second">
				<el-dialog v-model="envEditDialogVisible" :title="title" width="600">
					  <el-form :model="envPlantSave" label-position='top' :disabled='envPlantView' :rules="plantEnvRules" ref='plantEnvRef'>
						<el-form-item label="产品类型"  prop="type">
							<el-select v-model="envPlantSave.type" placeholder="请选择产品类型" clearable>
								<el-option label='WEB' :value="0" />
								<el-option label='APP' :value="1" />
							</el-select>
						</el-form-item>
						<el-form-item label="所属环境" prop="env">
							<el-select v-model="envPlantSave.env" placeholder="请选择所属环境" clearable>
								<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
							</el-select>
						</el-form-item>
						<el-form-item label="所属产品" prop="plant">
							<el-select v-model="envPlantSave.plant" placeholder="请选择所属产品" clearable>
								<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
							</el-select>
						</el-form-item>
						<el-form-item label="WEB产品域名" v-if='envPlantSave.type === 0' prop="host">
							<el-input v-model="envPlantSave.host" autocomplete="off" placeholder="WEB产品域名"/>
						</el-form-item>
						<el-form-item label="APP产品包名" v-if='envPlantSave.type === 1' prop="package">
							<el-input v-model="envPlantSave.package" autocomplete="off" placeholder="WEB产品域名"/>
						</el-form-item>
						<el-form-item label="APP主入口Activity" v-if='envPlantSave.type === 1' prop="activity">
							<el-input v-model="envPlantSave.activity" autocomplete="off" placeholder="请输入主入口activity名"/>
						</el-form-item>
					  </el-form>
					  <template #footer>
						<span class="dialog-footer" v-if='!envPlantView'>
						  <el-button @click="envEditDialogVisible = false">取消</el-button>
						  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="saveEnvPlant">保存</el-button>
						</span>
					  </template>
				</el-dialog>
				<div style="background-color: white; padding-bottom: 10px;">
					<div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
						<el-button v-if='permission.has_add_permission' @click="addEnvPlant"  type='primary'>新增</el-button>
					</div>
					<el-table :max-height='550' :data="envPlantList.results" class='table' :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
							<el-table-column label="序号" width="70" type="index" align="center"/>
							<el-table-column label="产品类型" prop="type_name" min-width="100" align="center"/>
							<el-table-column label="WEB产品域名" prop="host" min-width="100" align="center" :formatter="(row) => row.host || '-'"/>
							<el-table-column label="APP产品包名" prop="package" min-width="100" align="center" :formatter="(row) => row.package || '-'"/>
							<el-table-column label="所属产品" prop="plant_name" min-width="70" align="center"/>
							<el-table-column label="所属环境" prop="env_name" min-width="70" align="center"/>
							<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
							<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
							<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
							<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
							<el-table-column align="center" :width='calcMinWidth' label="操作">
								<template #default="scope">
								  <el-tooltip content="查看产品环境">
								  	<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewEnvPlant(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="编辑产品环境">
								  	<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editEnvPlant(scope.row)"></el-button>
								  </el-tooltip>
								  <el-tooltip content="删除产品环境">
								  	<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteEnvPlant(scope.row.id)"></el-button>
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
						  :total="envPlantList.count"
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
		  return Math.max(10, visibleButtons * 55);
		}
	},
	data() {
		return {
			userColor: {},
			permission: {},
			plantView: false,
			envPlantView: false,
			activeName: 'first',
			plantSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: ''
			},
			envPlantSearch:{
				project: '',
				env: '',
				plant: '',
				create_by: '',
				update_by: ''
			},
			user_list: [],
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增平台',
			envTitle: '新增环境平台',
			isAdd: true,
			isEnvAdd: true,
			editDialogVisible: false,
			envEditDialogVisible: false,
			plant_list: [],
			env_list: [],
			envPlantList: [],
			ViewVisible: false,
			plantSave:{
				id: '',
				project: '',
				name: '',
				type: '',
			},
			plantRules: {
				name: [{
					required: true,
					message: '平台名称不能为空',
					trigger: 'blur',
				}],
				type: [{
					required: true,
					message: '请选择平台类型',
					trigger: 'change',
				}],
			},
			envPlantSave:{
				id: '',
				host: '',
				type: null,
				package: '',
				env: '',
				plant: '',
				activity: '',
			},
			plantEnvRules: {
				type: [{
					required: true,
					message: '请选择平台类型',
					trigger: 'change',
				}],
				host: [{
					required: true,
					message: 'WEB平台域名不能为空',
					trigger: 'blur',
				}],
				package: [{
					required: true,
					message: 'APP平台包名不能为空',
					trigger: 'blur',
				}],
				env: [{
					required: true,
					message: '请选择所属环境',
					trigger: 'change',
				}],
				plant: [{
					required: true,
					message: '请选择所属平台',
					trigger: 'change',
				}],
				activity: [{
					required: true,
					message: 'APP平台主入口activity不能为空',
					trigger: 'blur',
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
			this.getPlants()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getPlants()
		},
		search(){
			this.getPlants()
		},
		reset(){
			for(let key in this.plantSearch){
				this.plantSearch[key] = ''
			}
		},
		searchEnv(){
			this.getEnvPlants()
		},
		resetEnv(){
			for(let key in this.envPlantSearch){
				this.envPlantSearch[key] = ''
			}
		},
		editPlant(row_data){
			this.editDialogVisible = true
			this.plantView = false
			this.isAdd = false
			this.title = '编辑平台'
			this.getPlant(row_data.id)
			this.$refs.plantRef.clearValidate();
		},
		viewPlant(row_data){
			this.editDialogVisible = true
			this.isAdd = false
			this.plantView = true
			this.title = '查看平台'
			this.getPlant(row_data.id)
		},
		addPlant(){
			this.plantSave = {}
			this.title = '新增平台'
			this.plantView = false
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.plantRef.resetFields();
		},
		editEnvPlant(row_data){
			this.isAdd = false
			this.title = '编辑平台环境'
			this.envPlantView = false
			this.envEditDialogVisible = true
			this.getEnvPlant(row_data.id)
			this.$refs.plantEnvRef.clearValidate();
		},
		viewEnvPlant(row_data){
			this.isAdd = false
			this.title = '查看平台环境'
			this.envPlantView = true
			this.envEditDialogVisible = true
			this.getEnvPlant(row_data.id)
		},
		addEnvPlant(){
			this.envEditDialogVisible = true
			this.envPlantSave = {}
			this.title = '新增平台环境'
			this.envPlantView = false
			this.isAdd = true
			this.$refs.plantEnvRef.resetFields();
		},
		save(){
			if (this.isAdd){
				this.createPlant()
			}else{
				this.updatePlant()
			}
		},
		saveEnvPlant(){
			if (this.isAdd){
				this.createEnvPlant()
			}else{
				this.updateEnvPlant()
			}
		},
		async createPlant(){
			this.$refs['plantRef'].validate(async (valid, fields)=>{
				if(valid){
					this.plantSave.project = this.projectInfo.id
					const response = await this.$api.createPlant(this.plantSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getPlants()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
			
		},
		async createEnvPlant(){
			this.$refs['plantEnvRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.createEnvPlant(this.envPlantSave)
					if(response.status === 201){
						this.envEditDialogVisible = false
						this.getEnvPlants()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updatePlant(){
			this.$refs['plantRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updatePlant(this.plantSave.id, this.plantSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getPlants()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateEnvPlant(){
			this.$refs['plantEnvRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateEnvPlant(this.envPlantSave.id, this.envPlantSave)
					if(response.status === 200){
						this.envEditDialogVisible = false
						this.getEnvPlants()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
			
		},
		async deletePlant(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deletePlant(id)
				  if (response.status === 204){
					  this.getPlants()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteEnvPlant(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteEnvPlant(id)
				  if (response.status === 204){
					  this.getEnvPlants()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getPlants(){
			this.plantSearch.project = this.projectInfo.id
			const response = await this.$api.getPlants(Object.assign(this.plantSearch, this.page_size_params))
			if (response.status === 200){
				this.plant_list = {...response.data}
			}
		},
		async getEnvPlants(){
			this.envPlantSearch.project = this.projectInfo.id
			const response = await this.$api.getEnvPlants(Object.assign(this.envPlantSearch, this.env_page_size_params))
			if (response.status === 200){
				this.envPlantList = {...response.data}
			}
		},
		async getEnvs(params){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		async getPlant(id){
			const response = await this.$api.getPlant(id)
			if (response.status === 200){
				this.plantSave = {...response.data.result}
			}
		},
		async getEnvPlant(id){
			const response = await this.$api.getEnvPlant(id)
			if (response.status === 200){
				this.envPlantSave = {...response.data.result}
			}
		},
		
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getPlants()
		this.getEnvPlants()
		this.getEnvs()
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
	}
}
</script>

<style scoped>
	.plant{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.plant .aside_btn{
		margin-top: 15px;
		margin-left: 20px;
	}
	.plant .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.plant .el-form--inline .el-form-item{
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

