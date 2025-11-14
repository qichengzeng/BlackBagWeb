<template>
	<el-dialog v-model="editDialogVisible" :title="title" width="1100" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="HeaderSave" label-width="100px" :disabled='headerView' :rules="headerRules" ref='headerRef'>
			<el-row :gutter="20">
				<el-col :span="8">
					<el-form-item label="请求头名称:" prop='name'>
						<el-input v-model="HeaderSave.name" autocomplete="off" placeholder="请输入请求头名称" style="width: 960px;"/>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="所属产品:" prop='plant' >
						<el-select v-model="HeaderSave.plant" clearable v-if='isAdd'>
							<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
						</el-select>
						<el-select v-model="HeaderSave.plant" clearable v-if='!isAdd' disabled>
							<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="所属环境" prop="env">
						<el-select v-model="HeaderSave.env" placeholder="请选择所属环境" clearable v-if='isAdd'>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
						<el-select v-model="HeaderSave.env" placeholder="请选择所属环境" clearable v-if='!isAdd' disabled>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="是否批跑:" prop='is_all_run'>
						<el-select v-model="HeaderSave.is_all_run" clearable v-if='isAdd'>
							<el-option label='是' :value="true" />
							<el-option label='否' :value="false" />
						</el-select>
						<el-select v-model="HeaderSave.is_all_run" clearable v-if='!isAdd' disabled>
							<el-option label='是' :value="true" />
							<el-option label='否' :value="false" />
						</el-select>
					</el-form-item>
				</el-col>
			</el-row>
			<Header :bind_case_data='[]':tableData='HeaderSave.value'></Header>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer" v-if='!headerView'>
				<el-button @click="editDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-dialog v-model="editDialogVisibleCookie" :title="title" width="1200" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="CookieSave" label-width="110px" :disabled='cookieView' :rules="cookieRules" ref='cookieRef'>
			<el-row :gutter="20">
				<el-col :span="8">
					<el-form-item label="Cookie名称:" prop='name'>
						<el-input v-model="CookieSave.name" autocomplete="off" placeholder="请输入Cookie名称" style="width: 960px;"/>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="Cookie类型:" prop='type'>
						<el-select v-model="CookieSave.type" clearable>
							<el-option label='Cookie' :value="1" />
							<el-option label='Session' :value="2" />
							<el-option label='LocalStorage' :value="3" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="环境名称" prop="env">
						<el-select v-model="CookieSave.env" placeholder="请选择所属环境" clearable v-if='isAdd'>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
						<el-select v-model="CookieSave.env" placeholder="请选择所属环境" clearable v-if='!isAdd' disabled>
							<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="所属产品:" prop='plant'>
						<el-select v-model="CookieSave.plant" clearable v-if='isAdd'>
							<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
						</el-select>
						<el-select v-model="CookieSave.plant" clearable v-if='!isAdd' disabled>
							<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="8">
					<el-form-item label="是否批跑:" prop='is_all_run'>
						<el-select v-model="CookieSave.is_all_run" clearable v-if='isAdd'>
							<el-option label='是' :value="true" />
							<el-option label='否' :value="false" />
						</el-select>
						<el-select v-model="CookieSave.is_all_run" clearable v-if='!isAdd' disabled>
							<el-option label='是' :value="true" />
							<el-option label='否' :value="false" />
						</el-select>
					</el-form-item>
				</el-col>
			</el-row>
			<Header :bind_case_data='[]' :tableData='CookieSave.value'></Header>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer" v-if='!cookieView'>
				<el-button @click="editDialogVisibleCookie = false">取消</el-button>
				<el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="saveCookie">保存</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-form  :model="headerSearch" class='searchForm' label-width="80px" v-if='activeName ==="first"'>
		<el-row :gutter='20'>
			<el-col :span='6'>
				<el-form-item label="所属产品">
					<el-select v-model="headerSearch.plant" clearable>
						<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="环境名称" prop="env">
					<el-select v-model="headerSearch.env" placeholder="请选择所属环境" clearable>
						<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label='是否批跑'>
					<el-select v-model="headerSearch.is_all_run" clearable>
						<el-option label='是' :value="true" />
						<el-option label='否' :value="false" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="headerSearch.create_by" placeholder="请选择创建人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="headerSearch.update_by" placeholder="请选择更新人" clearable filterable>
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
	<el-form  :model="cookieSearch"   class='searchForm' label-width="80px" v-if='activeName!= "first"'>
		<el-row :gutter='20'>
			<el-col :span='6'>
				<el-form-item label="所属产品">
					<el-select v-model="cookieSearch.plant" clearable>
						<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="环境名称" prop="env">
					<el-select v-model="cookieSearch.env" placeholder="请选择所属环境" clearable>
						<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label='是否批跑'>
					<el-select v-model="cookieSearch.is_all_run" clearable>
						<el-option label='是' :value="true" />
						<el-option label='否' :value="false" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="cookieSearch.create_by" placeholder="请选择创建人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="cookieSearch.update_by" placeholder="请选择更新人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
				<el-button  @click="resetCookie">重置</el-button>
				<el-button type="primary" @click="searchCookie">查询</el-button>
			</div>
		</el-row>
	</el-form>
	<div style='background-color: white;'>
		<el-tabs
		  v-model="activeName"
		   type="border-card" style="background-color: white;">
		  <el-tab-pane label="Header列表" name="first" lazy >
			 <div style="background-color: white; padding-bottom: 10px;">
				 <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
					<el-button v-if='permission.has_add_permission' @click="addHeader"  type='primary'>新增</el-button>
				 </div>
				 <el-table :max-height='550' :data="header_list.results" class='table'  :header-row-style="headerRowStyle"  :show-overflow-tooltip='true'>
				 <el-table-column label="序号" width="70" type="index" align="center"/>
				 <el-table-column label="请求头名称" prop="name" min-width="100" align="center"/>
				 <el-table-column label="是否批跑" prop="is_all_run_tag" min-width="100" align="center"/>
				 <el-table-column label="所属产品" prop="plant_name" min-width="100" align="center"/>
				 <el-table-column label="所属环境" prop="env_name" min-width="100" align="center"/>
				 <el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
				 <el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
				 <el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
				 <el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
				 <el-table-column align="center" :width='calcMinWidth' label="操作">
					<template #default="scope">
					  <el-tooltip content="查看请求头">
						<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewHeader(scope.row)"></el-button>
					  </el-tooltip>
					  <el-tooltip content="编辑请求头">
						<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editHeader(scope.row)"></el-button>
					  </el-tooltip>
					  <el-tooltip content="删除请求头">
						<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteHeader(scope.row.id)"></el-button>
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
					  :total="header_list.count"
					  @size-change="handleSizeChange"
					  @current-change="handleCurrentChange"
					/>
				 </div>
			  </div>
		  </el-tab-pane>
		  <el-tab-pane label="Cookie列表" name="second" lazy>
				 <div style="background-color: white; padding-bottom: 10px;">
					 <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
						<el-button v-if='permission.has_add_permission' @click="addCookie"  type='primary'>新增</el-button>
					 </div>
					 <el-table :max-height='550' :data="cookie_list.results" class='table'  :header-row-style="headerRowStyle"  :show-overflow-tooltip='true'>
					 <el-table-column label="序号" width="70" type="index" align="center"/>
					 <el-table-column label="Cookie名称" prop="name" min-width="100" align="center"/>
					 <el-table-column label="Cookie类型" prop="type_name" min-width="100" align="center"/>
					 <el-table-column label="是否批跑" prop="is_all_run_tag" min-width="100" align="center"/>
					 <el-table-column label="所属产品" prop="plant_name" min-width="100" align="center"/>
					 <el-table-column label="所属环境" prop="env_name" min-width="100" align="center"/>
					 <el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
					 <el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
					 <el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
					 <el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
					 <el-table-column align="center" width="180">
						<template #default="scope">
						  <el-tooltip content="查看Cookie">
							<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewCookie(scope.row)"></el-button>
						  </el-tooltip>
						  <el-tooltip content="编辑Cookie">
							<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editCookie(scope.row)"></el-button>
						  </el-tooltip>
						  <el-tooltip content="删除Cookie">
							<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteCookie(scope.row.id)"></el-button>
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
						  :total="header_list.count"
						  @size-change="handleSizeChange"
						  @current-change="handleCurrentChange"
						/>
					 </div>
		  		  </div>
		  </el-tab-pane>
		</el-tabs>
	</div>

	
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import Header from '../../components/Header.vue'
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
		Header
	},
	data() {
		return {
			userColor: {},
			headerView: false,
			cookieView: false,
			show_close: false,
			permission: {},
			headerSearch:{
				plant: '',
				env: '',
				project: '',
				create_by: '',
				is_all_run: '',
				update_by: ''
			},
			cookieSearch:{
				plant: '',
				project: '',
				env: '',
				is_all_run: '',
				create_by: '',
				update_by: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			activeName: 'first',
			count: 1,
			title: '新增请求头',
			plant_list: [],
			env_list: [],
			isAdd: true,
			editDialogVisible: false,
			editDialogVisibleCookie: false,
			header_list: [],
			cookie_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			HeaderSave:{
				project: '',
				env: '',
				name: '',
				is_all_run: false,
				service: '',
				value: [],
			},
			headerRules: {
				name: [{
					required: true,
					message: '请求头名称不能为空',
					trigger: 'blur',
				}],
				plant: [{
					required: true,
					message: '请选择所属产品',
					trigger: 'change',
				}],
				env: [{
					required: true,
					message: '请选择所属环境',
					trigger: 'change',
				}],
				is_all_run: [{
					required: true,
					message: '请选择批跑类型',
					trigger: 'change',
				}],
			},
			CookieSave:{
				project: '',
				name: '',
				plant: '',
				env: '',
				is_all_run: false,
				value: [],
				type: 1
			},
			cookieRules: {
				name: [{
					required: true,
					message: 'cookie名称不能为空',
					trigger: 'blur',
				}],
				plant: [{
					required: true,
					message: '请选择所属产品',
					trigger: 'change',
				}],
				env: [{
					required: true,
					message: '请选择所属环境',
					trigger: 'change',
				}],
				type: [{
					required: true,
					message: '请选择cookie类型',
					trigger: 'change',
				}],
				is_all_run: [{
					required: true,
					message: '请选择批跑类型',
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
			this.getHeaders()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getHeaders()
		},
		search(){
			this.getHeaders()
		},
		reset(){
			for(let key in this.headerSearch){
				this.headerSearch[key] = ''
			}
		},
		searchCookie(){
			this.getCookies()
		},
		resetCookie(){
			for(let key in this.cookieSearch){
				this.cookieSearch[key] = ''
			}
		},
		editHeader(row_data){
			this.isAdd = false
			this.title = '编辑请求头'
			this.headerView = false
			this.getHeader(row_data.id)
			this.editDialogVisible = true
			this.$refs.headerRef.resetFields();
		},
		viewHeader(row_data){
			this.isAdd = false
			this.title = '查看请求头'
			this.headerView = true
			this.getHeader(row_data.id)
			this.editDialogVisible = true
		},
		editCookie(row_data){
			this.isAdd = false
			this.title = '编辑Cookie'
			this.cookieView = false
			this.getCookie(row_data.id)
			this.editDialogVisibleCookie = true
			this.$refs.cookieRef.resetFields();
		},
		viewCookie(row_data){
			this.isAdd = false
			this.title = '查看Cookie'
			this.cookieView = true
			this.getCookie(row_data.id)
			this.editDialogVisibleCookie = true
		},
		addHeader(){
			this.title = '新增请求头'
			this.headerView = false
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.headerRef.resetFields();
		},
		addCookie(){
			this.title = '新增Cookie'
			this.cookieView = false
			this.editDialogVisibleCookie = true
			this.isAdd = true
			this.$refs.cookieRef.resetFields();
		},
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = response.data.results
			}
		},
		save(){
			if(common.hasEmptyValues(this.HeaderSave.value, ['name', 'type', 'value'])){
				ElMessage({message: "请完善请求头表格，所有字段都必填", type: 'error'})
			}else if (this.isAdd){
				this.createHeader()
			}else{
				this.updateHeader()
			}
		},
		saveCookie(){
			if(common.hasEmptyValues(this.CookieSave.value, ['name', 'type', 'value'])){
				ElMessage({message: "请完善Cookie表格，所有字段都必填", type: 'error'})
			}else if (this.isAdd){
				this.createCookie()
			}else{
				this.updateCookie()
			}
		},
		async createHeader(){
			this.$refs['headerRef'].validate(async (valid, fields)=>{
				if(valid){
					this.HeaderSave.project = this.projectInfo.id
					const response = await this.$api.createHeader(this.HeaderSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getHeaders()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async createCookie(){
			this.$refs['cookieRef'].validate(async (valid, fields)=>{
				if(valid){
					this.CookieSave.project = this.projectInfo.id
					const response = await this.$api.createCookie(this.CookieSave)
					if(response.status === 201){
						this.editDialogVisibleCookie = false
						this.getCookies()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateHeader(){
			this.$refs['headerRef'].validate(async (valid, fields)=>{
				if(valid){
					this.HeaderSave.project = this.projectInfo.id
					const response = await this.$api.updateHeader(this.HeaderSave.id, this.HeaderSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getHeaders()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateCookie(){
			this.$refs['cookieRef'].validate(async (valid, fields)=>{
				if(valid){
					this.CookieSave.project = this.projectInfo.id
					const response = await this.$api.updateCookie(this.CookieSave.id, this.CookieSave)
					if(response.status === 200){
						this.editDialogVisibleCookie = false
						this.getCookies()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteHeader(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteHeader(id)
				  if (response.status === 204){
					  this.getHeaders()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteCookie(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteCookie(id)
				  if (response.status === 204){
					  this.getCookies()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getHeader(id){
			const response = await this.$api.getHeader(id)
			if (response.status === 200){
				this.HeaderSave = {...response.data.result}
			}
		},
		async getCookie(id){
			const response = await this.$api.getCookie(id)
			if (response.status === 200){
				this.CookieSave = {...response.data.result}
			}
		},
		async getHeaders(){
			this.headerSearch.project = this.projectInfo.id
			this.HeaderSave.project = this.projectInfo.id
			const response = await this.$api.getHeaders(Object.assign(this.headerSearch, this.page_size_params))
			if (response.status === 200){
				this.header_list = {...response.data}
			}
		},
		async getCookies(){
			this.cookieSearch.project = this.projectInfo.id
			this.CookieSave.project = this.projectInfo.id
			const response = await this.$api.getCookies(Object.assign(this.cookieSearch, this.page_size_params))
			if (response.status === 200){
				this.cookie_list = {...response.data}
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
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getHeaders()
		this.getCookies()
		this.getPlants()
		this.getEnvs()
	}
}
</script>

<style scoped>
	.searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.el-form--inline .el-form-item{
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
