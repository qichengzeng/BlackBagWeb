<template>
	<div class="page">
	  <el-form  :model="pageSearch" label-width="80px"  class='searchForm'>
		  <el-row :gutter='20'>
		  	<el-col :span='6'>
		  		<el-form-item label="页面名称">
		  			<el-input v-model="pageSearch.name" placeholder="请输入页面名称" clearable/>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="所属模块" >
		  			<el-cascader :show-all-levels="false" collapse-tags v-model='pageSearch.module_list' :options="plant_module_list" :props="props" clearable style="width: 250px;"/>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="创建人">
		  			<el-select v-model="pageSearch.create_by" placeholder="请选择创建人" clearable filterable>
		  				<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			</el-select>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="更新人">
		  			<el-select v-model="pageSearch.update_by" placeholder="请选择更新人" clearable filterable>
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
	  <el-dialog v-model="editDialogVisible" :title="title" width="600">
		  <el-form :model="PageSave" label-position='top' :disabled='pageView' :rules="pageRules" ref='pageRef'>
			<el-form-item label="页面名称" prop='name'>
				<el-input v-model="PageSave.name" autocomplete="off" placeholder="请输入"/>
			</el-form-item>
			<el-form-item label="页面地址或Activity" prop='url'>
				<el-input v-model="PageSave.url" autocomplete="off" placeholder="请输入"/>
			</el-form-item>
			<el-form-item label="所属模块" prop='module'>
				<el-cascader collapse-tags  v-model='PageSave.module' :options="plant_module_list" :props="editProps" clearable style="width:100%"/>
			</el-form-item>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!pageView'>
			  <el-button @click="editDialogVisible = false">取消</el-button>
			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
			</span>
		  </template>
	  </el-dialog>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end;" class='btn_right'>
		   	<el-button v-if='permission.has_add_permission' @click="addPage"  type='primary'>新增</el-button>
		   </div>
		   <el-table :max-height='550' :data="page_list.results" class='table' :header-row-style="headerRowStyle">
		   		<el-table-column label="序号" width="70" type="index"/>
		   		<el-table-column label="页面名称" prop="name" min-width="70" align="center"/>
		   		<el-table-column label="页面地址或Activity" prop="url" min-width="100" align="center"/>
		   		<el-table-column label="模块名称" prop="module_name" min-width="70" align="center"/>
		   		<el-table-column label="产品名称" prop="plant_name" min-width="70" align="center"/>
		   		<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
		   		<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		   		<el-table-column align="center" :width='calcMinWidth' label="操作">
		   			<template #default="scope">
		   			  <el-tooltip content="查看页面">
		   			  	<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewPage(scope.row)"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="编辑页面">
		   			  	<el-button v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editPage(scope.row)"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="删除页面">
		   			  	<el-button v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deletePage(scope.row.id)"></el-button>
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
		   	  :total="page_list.count"
		   	  @size-change="handleSizeChange"
		   	  @current-change="handleCurrentChange"
		   	/>
		   </div>
	   </div>
	  
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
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
			pageView: false,
			props: {
				multiple: true,
				emitPath: true,
				value: 'id',
				label: 'name',
			},
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
				checkStrictly: true,
			},
			permission: {},
			pageSearch:{
				name: '',
				project: '',
				module: '',
				module_list: [],
				update_by: '',
				create_by: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增页面',
			isAdd: true,
			editDialogVisible: false,
			page_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			PageSave:{
				project: '',
				url: '',
				name: '',
				module: '',
			},
			pageRules: {
				name: [{
					required: true,
					message: '页面名称不能为空',
					trigger: 'blur',
				}],
				module: [{
					required: true,
					message: '请选择所属模块',
					trigger: 'change',
				}],
				url: [{
					required: true,
					message: '页面地址不能为空',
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
			this.getPages()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getPages()
		},
		search(){
			this.getPages()
		},
		reset(){
			for(let key in this.pageSearch){
				if(key === 'module_list'){
					this.pageSearch[key] = []
				}else{
					this.pageSearch[key] = ''
				}
				
			}
		},
		viewPage(row_data){
			this.isAdd = false
			this.title = '查看页面'
			this.pageView = true
			this.getPage(row_data.id)
			this.editDialogVisible = true
		},
		editPage(row_data){
			this.isAdd = false
			this.pageView = false
			this.title = '编辑页面'
			this.getPage(row_data.id)
			this.editDialogVisible = true
			this.$refs.pageRef.resetFields();
		},
		addPage(){
			this.PageSave = {}
			this.pageView = false
			this.title = '新增页面'
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.pageRef.resetFields();
		},
		save(){
			if (this.isAdd){
				this.createPage()
			}else{
				this.updatePage()
			}
		},
		async createPage(){
			if(this.PageSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['pageRef'].validate(async (valid, fields)=>{
				if(valid){
					this.PageSave.project = this.projectInfo.id
					const response = await this.$api.createPage(this.PageSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getPages()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updatePage(){
			if(this.PageSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['pageRef'].validate(async (valid, fields)=>{
				if(valid){
					this.PageSave.project = this.projectInfo.id
					const response = await this.$api.updatePage(this.PageSave.id, this.PageSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getPages()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deletePage(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deletePage(id)
				  if (response.status === 204){
					  this.getPages()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getPage(id){
			const response = await this.$api.getPage(id)
			if (response.status === 200){
				this.PageSave = {...response.data.result}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getPages(){
			this.pageSearch.project = this.projectInfo.id
			this.PageSave.project = this.projectInfo.id
			this.pageSearch.module = this.pageSearch.module_list.join(',')
			const response = await this.$api.getPages(Object.assign(this.pageSearch, this.page_size_params))
			if (response.status === 200){
				this.page_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getPages()
		
	}
}
</script>

<style scoped>
	.page{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.page .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.page .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.page .table{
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
	}
	.searchForm .el-cascader{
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
