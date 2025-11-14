<template>
	<div class="case">
		<el-dialog v-model="editDialogVisible" :title="title" width="600" >
		  <el-form :model="tagSave" label-position='top' :disabled='tagView' :rules="tagRules" ref='tagRef'>
			<el-form-item label="标签名称" prop='name'>
			  <el-input v-model="tagSave.name" autocomplete="off" placeholder="请输入标签名称"/>
			</el-form-item>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!tagView'>
			  <el-button @click="editDialogVisible = false">取消</el-button>
			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
			</span>
		  </template>
		</el-dialog>
	  <el-form  :model="tagSearch" label-width="80px" class='searchForm'>
		<el-row :gutter="20">
			<el-col :span='6'>
				<el-form-item label="标签名称">
					<el-input v-model="tagSearch.name" placeholder="请输入标签名称" clearable/>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="tagSearch.create_by" placeholder="请选择创建人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="tagSearch.update_by" placeholder="请选择更新人" clearable filterable>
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
	  <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
	  	<el-button v-if='permission.has_add_permission' @click="addTag" type="primary" >新增</el-button>
	  </div>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <el-table :max-height='550' :data="tag_list.results" class='table'  :header-row-style="headerRowStyle">
		   		<el-table-column label="序号" width="70" type="index" align="center"/>
		   		<el-table-column label="标签名称" prop="name" min-width="100" align="center"/>
		   		<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
		   		<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		   		<el-table-column align="center" :width='calcMinWidth' label="操作">
		   			<template #default="scope">
		   			    <el-tooltip content="查看用例" >
		   			    	 <el-button v-if="permission.has_read_permission" :icon="View" @click="viewTag(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			    </el-tooltip>
		   			    <el-tooltip content="编辑用例" >
		   			    	 <el-button v-if="permission.has_edit_permission" :icon="EditPen" @click="editTag(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			    </el-tooltip>
		   			    <el-tooltip content="删除用例">
		   			  	  <el-button v-if="permission.has_delete_permission" @click="deleteTag(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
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
		   	  :total="tag_list.count"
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
			tagView: false,
			permission: {},
			tagSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
			},
			page_size_params: {

				page: 1,

				size: 10,

			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			tag_list: [],
			service_list: [],
			ViewVisible: false,
			tagSave:{
				project: '',
				name: ''
			},
			user_list: [],
			tagRules: {
				name: [{
					required: true,
					message: '标签名称不能为空',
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
			this.getTags()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getTags()
		},
		search(){
			this.getTags()
		},
		reset(){
			for(let key in this.tagSearch){
				if(key === 'module_list'){
					this.tagSearch[key] = []
				}else{
					this.tagSearch[key] = ''
				}
			}
		},
		editTag(row_data){
			this.isAdd = false
			this.title = '编辑标签'
			this.tagView = false
			this.getTag(row_data.id)
			this.editDialogVisible = true
			this.$refs.tagRef.resetFields();
		},
		viewTag(row_data){
			this.isAdd = false
			this.tagView = true
			this.title = '查看标签'
			this.getTag(row_data.id)
			this.editDialogVisible = true
		},
		addTag(){
			this.title = '新增标签'
			this.tagView = false
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.tagRef.resetFields();
		},
		save(){
			if (this.isAdd){
				this.createTag()
			}else{
				this.updateTag()
			}
		},
		async getTag(id){
			const response = await this.$api.getTag(id)
			if (response.status === 200){
				this.tagSave = response.data.result
			}
		},
		async createTag(params){
			this.$refs['tagRef'].validate(async (valid, fields)=>{
				if(valid){
					this.tagSave.project = this.projectInfo.id
					const response = await this.$api.createTag(this.tagSave)
					if(response.status === 201){
						this.getTags()
						ElMessage({message: "保存成功", type: 'success'})
						this.editDialogVisible = false
					}
				}
			})
		},
		async updateTag(){
			this.$refs['tagRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateTag(this.tagSave.id, this.tagSave)
					if(response.status === 200){
						this.menuSave = {}
						this.getTags()
						ElMessage({message: "保存成功", type: 'success'})
						this.editDialogVisible = false
					}
				}
			})
		},
		async deleteTag(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteTag(id)
				  if (response.status === 204){
					  this.getTags()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getTags(){
			this.tagSearch.project = this.projectInfo.id
			const data = Object.assign(this.tagSearch, this.page_size_params)
			const response = await this.$api.getTags(data)
			if (response.status === 200){
				this.tag_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getTags()
	}
}
</script>

<style scoped>
	.case{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.case .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.case .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.case .table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-right: 50px;
		margin-left: 20px;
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
