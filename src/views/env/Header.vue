<template>
	<el-dialog v-model="editDialogVisible" :title="title" width="1100" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="HeaderSave" label-width="100px">
			<el-row :gutter="20">
				<el-col :span="10">
					<el-form-item label="请求头名称:">
						<el-input v-model="HeaderSave.name" autocomplete="off" placeholder="请输入" style="width: 960px;"/>
					</el-form-item>
				</el-col>
				<el-col :span="9">
					<el-form-item label="所属服务:">
						<el-select v-model="HeaderSave.service" clearable>
							<el-option v-for="service in service_list" :label='service.name' :value="service.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="5">
					<el-form-item label="是否批跑:">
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
			<Header :tableData='HeaderSave.value'></Header>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer">
				<el-button @click="editDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="save">确认</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-dialog v-model="editDialogVisibleCookie" :title="title" width="1100" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="HeaderSave" label-width="100px">
			<el-row :gutter="20">
				<el-col :span="7">
					<el-form-item label="Cookie名称:">
						<el-input v-model="CookieSave.name" autocomplete="off" placeholder="请输入" style="width: 960px;"/>
					</el-form-item>
				</el-col>
				<el-col :span="6">
					<el-form-item label="Cookie类型:">
						<el-select v-model="CookieSave.type" clearable>
							<el-option label='Cookie' :value="1" />
							<el-option label='Session' :value="2" />
							<el-option label='LocalStorage' :value="3" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="6">
					<el-form-item label="所属平台:">
						<el-select v-model="CookieSave.plant" clearable>
							<el-option v-for="plant in plant_list" :label='plant.name' :value="plant.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="5">
					<el-form-item label="是否批跑:">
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
			<Header :tableData='CookieSave.value'></Header>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer">
				<el-button @click="editDialogVisibleCookie = false">取消</el-button>
				<el-button type="primary" @click="saveCookie">确认</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-tabs
	  v-model="activeName"
	  type="card">
	  <el-tab-pane label="请求头列表" name="first" lazy>
		  <div class="header">
		    <el-form :inline="true" :model="headerSearch" label-width="100px" style="min-width: 1200px;" class='searchForm'>
		  	<el-form-item label="请求头名称">
		  		<el-input v-model="headerSearch.name" placeholder="请输入" clearable/>
		  	</el-form-item>
		  	<el-form-item>
		  		<el-button type="primary" @click="reset">重置</el-button>
		  		<el-button type="primary" @click="search">搜索</el-button>
		  	</el-form-item>
		    </el-form>
		    <el-table :data="header_list.results" class='table'>
		  	<el-table-column label="序号" width="70" type="index" align="center"/>
		  	<el-table-column label="请求头名称" prop="name" min-width="100" align="center"/>
			<el-table-column label="是否批跑" prop="is_all_run_tag" min-width="100" align="center"/>
		  	<el-table-column label="所属服务" prop="service_name" min-width="100" align="center"/>
		  	<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		  	<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		  	<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		  	<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		  	<el-table-column align="center" width="180">
		  		<template #header>
		  			<el-button v-if='permission.has_add_permission' type='primary' @click="addHeader">新增</el-button>
		  		</template>
		  		<template #default="scope">
		  		  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editHeader(scope.row)">编辑</el-button
		  		  >
		  		  <el-button v-if="permission.has_delete_permission"
		  			@click="deleteHeader(scope.row.id)"
		  			size="small"
		  			type="danger"
		  		  :icon="Delete"
		  			>删除</el-button
		  		  >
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
		    	  :total="header_list.count"
		    	  @size-change="handleSizeChange"
		    	  @current-change="handleCurrentChange"
		    	/>
		    </div>
		  </div>
	  </el-tab-pane>
	  <el-tab-pane label="Cookie列表" name="second" lazy>
	  		  <div class="Cookies">
	  		    <el-form :inline="true" :model="cookieSearch" label-width="100px" style="min-width: 1200px;" class='searchForm'>
	  		  	<el-form-item label="Cookie名称">
	  		  		<el-input v-model="cookieSearch.name" placeholder="请输入" clearable/>
	  		  	</el-form-item>
	  		  	<el-form-item>
	  		  		<el-button type="primary" @click="resetCookie">重置</el-button>
	  		  		<el-button type="primary" @click="searchCookie">搜索</el-button>
	  		  	</el-form-item>
	  		    </el-form>
	  		    <el-table :data="cookie_list.results" class='table'>
	  		  	<el-table-column label="序号" width="70" type="index" align="center"/>
	  		  	<el-table-column label="Cookie名称" prop="name" min-width="100" align="center"/>
				<el-table-column label="Cookie类型" prop="type_name" min-width="100" align="center"/>
				<el-table-column label="是否批跑" prop="is_all_run_tag" min-width="100" align="center"/>
				<el-table-column label="所属平台" prop="plant_name" min-width="100" align="center"/>
	  		  	<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
	  		  	<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
	  		  	<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
	  		  	<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
	  		  	<el-table-column align="center" width="180">
	  		  		<template #header>
	  		  			<el-button v-if='permission.has_add_permission' type='primary' @click="addCookie">新增</el-button>
	  		  		</template>
	  		  		<template #default="scope">
	  		  		  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editCookie(scope.row)">编辑</el-button
	  		  		  >
	  		  		  <el-button v-if="permission.has_delete_permission"
	  		  			@click="deleteCookie(scope.row.id)"
	  		  			size="small"
	  		  			type="danger"
	  		  		  :icon="Delete"
	  		  			>删除</el-button
	  		  		  >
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
	  		    	  :total="header_list.count"
	  		    	  @size-change="handleSizeChange"
	  		    	  @current-change="handleCurrentChange"
	  		    	/>
	  		    </div>
	  		  </div>
	  </el-tab-pane>
	</el-tabs>
	
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import Header from '../../components/Header.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
	},
	components: {
		Header
	},
	data() {
		return {
			show_close: false,
			permission: {},
			headerSearch:{
				name: '',
				project: '',
			},
			cookieSearch:{
				name: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			activeName: 'first',
			count: 1,
			title: '新增请求头',
			service_list: [],
			plant_list: [],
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
				name: '',
				is_all_run: false,
				service: '',
				value: [],
			},
			CookieSave:{
				project: '',
				name: '',
				plant: '',
				is_all_run: false,
				value: [],
				type: 1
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
			this.getHeader(row_data.id)
			this.editDialogVisible = true
		},
		editCookie(row_data){
			this.isAdd = false
			this.title = '编辑Cookie'
			this.getCookie(row_data.id)
			this.editDialogVisibleCookie = true
		},
		addHeader(){
			this.title = '新增请求头'
			this.editDialogVisible = true
			this.isAdd = true
		},
		addCookie(){
			this.title = '新增Cookie'
			this.editDialogVisibleCookie = true
			this.isAdd = true
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = response.data.results
			}
		},
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = response.data.results
			}
		},
		save(){
			if (this.isAdd){
				this.createHeader()
			}else{
				this.updateHeader()
			}
		},
		saveCookie(){
			if (this.isAdd){
				this.createCookie()
			}else{
				this.updateCookie()
			}
		},
		async createHeader(){
			this.HeaderSave.project = this.projectInfo.id
			const response = await this.$api.createHeader(this.HeaderSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getHeaders()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async createCookie(){
			this.CookieSave.project = this.projectInfo.id
			const response = await this.$api.createCookie(this.CookieSave)
			if(response.status === 201){
				this.editDialogVisibleCookie = false
				this.getCookies()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateHeader(){
			this.HeaderSave.project = this.projectInfo.id
			const response = await this.$api.updateHeader(this.HeaderSave.id, this.HeaderSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getHeaders()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateCookie(){
			this.CookieSave.project = this.projectInfo.id
			const response = await this.$api.updateCookie(this.CookieSave.id, this.CookieSave)
			if(response.status === 200){
				this.editDialogVisibleCookie = false
				this.getCookies()
				ElMessage({message: "保存成功", type: 'success'})
			}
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
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getHeaders()
		this.getCookies()
		this.getServices()
		this.getPlants()
		
	}
}
</script>

<style scoped>
	.header{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.header .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.header .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.header .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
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
