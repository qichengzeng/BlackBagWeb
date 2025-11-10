<template>
	<el-dialog v-model="editDialogVisible" :title="title" width="500" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="FileSave" :disabled='fileView' class='serachForm' :rules="fileRules" ref='fileRef' label-position='top'>
			<el-form-item label="文件描述" prop="desc">
				<el-input v-model="FileSave.desc" type='textarea'></el-input>
			</el-form-item>
			<el-form-item label="上传文件" v-if='isAdd'>
				<el-upload
				   style="width: 470px;"
				   :limit='1'
				   :on-remove="handleRemove(file)"
				   :auto-upload="false"
				   :show-file-list="true"
				   :on-change="(file) => handleChange(file)"
				 >
				   <el-button style="width: 470px;">请选择文件</el-button>
				 </el-upload>
			</el-form-item>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer" v-if='!fileView'>
				<el-button @click="editDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
			</span>
	    </template>
	</el-dialog>
	<div class="enum">
	  <el-form :inline="true" :model="fileSearch" label-width="100px" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="文件名称">
			<el-input v-model="fileSearch.name" placeholder="请输入文件名称" clearable/>
		</el-form-item>
	  </el-form>
	  <div style="padding-top: 10px; padding-left: 15px; padding-bottom: 10px; background-color: white;" class='btn_right'>
	  	<el-button type="primary" @click="reset">重置</el-button>
	  	<el-button type="primary" @click="search">查询</el-button>
	  	<el-button v-if='permission.has_add_permission' @click="addFile"  type='primary'>新增</el-button>
	  </div>
	  <el-table :max-height='500' :data="file_list.results" class='table' size='small' :header-row-style="headerRowStyle">
		<el-table-column label="序号" width="70" type="index" align="center"/>
		<el-table-column label="文件名称" prop="name" width="200" align="center"/>
		<el-table-column label="文件描述" prop="desc" min-width="200" align="center"/>
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" width="180">
			<template #default="scope">
			  <el-tooltip content="查看文件">
			  	 <el-button v-if="permission.has_read_permission" :icon="View" size="small" @click="viewFile(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="编辑文件">
			  	<el-button v-if="permission.has_edit_permission" :icon="EditPen" size="small" @click="editFile(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除文件">
			  	<el-button v-if="permission.has_delete_permission" @click="deleteFile(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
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
	  	  :total="file_list.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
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
	},
	data() {
		return {
			fileView: false,
			show_close: false,
			permission: {},
			fileSearch:{
				name: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			title: '新增文件',
			file_list: [],
			isAdd: true,
			editDialogVisible: false,
			ViewVisible: false,
			FileSaveTmp:{
				project: '',
				name: '',
				desc: '',
				raw: ''
			},
			FileSave:{
				project: '',
				name: '',
				desc: '',
				raw: ''
			},
			fileRules: {
				desc: [{
					required: true,
					message: '请输入文件描述',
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
			this.getFiles()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		async handleChange(file) {
		   this.FileSave.name = file.name
		   const f = file.raw;
		   const buffer = await f.arrayBuffer();
		   const base64 = btoa(
		       new Uint8Array(buffer)
		         .reduce((data, byte) => data + String.fromCharCode(byte), '')
		     );
		   this.FileSave.name = file.name
		   this.FileSave.raw = base64
		   console.log(this.FileSave, '111')
		},
		handleRemove(file) {
		   this.FileSave.name = ''
		   this.FileSave.type = ''
		},
		handleSizeChange(){
			this.getFiles()
		},
		search(){
			this.getFiles()
		},
		reset(){
			for(let key in this.fileSearch){
				this.fileSearch[key] = ''
			}
		},
		editFile(row_data){
			this.isAdd = false
			this.title = '编辑文件'
			this.fileView = false
			this.getFile(row_data.id)
			this.editDialogVisible = true
			this.$refs.fileRef.resetFields();
		},
		viewFile(row_data){
			this.isAdd = false
			this.title = '查看文件'
			this.fileView = true
			this.getFile(row_data.id)
			this.editDialogVisible = true
			this.$refs.fileRef.resetFields();
		},
		addFile(){
			this.FileSave = {...this.FileSaveTmp}
			this.fileView = false
			this.title = '新增文件'
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.fileRef.resetFields();
		},
		save(){
			if(this.FileSave.name === ''){
				ElMessage({message: "请上传文件", type: 'error'})
			}else if (this.isAdd){
				this.createFile()
			}else{
				this.updateFile()
			}
		},
		async createFile(){
			this.$refs['fileRef'].validate(async (valid, fields)=>{
				if(valid){
					this.FileSave.project = this.projectInfo.id
					const response = await this.$api.createFile(this.FileSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getFiles()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateFile(){
			if(this.FileSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['fileRef'].validate(async (valid, fields)=>{
				if(valid){
					this.FileSave.project = this.projectInfo.id
					const response = await this.$api.updateFile(this.FileSave.id, this.FileSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getFiles()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteFile(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteFile(id)
				  if (response.status === 204){
					  this.getFiles()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getFile(id){
			const response = await this.$api.getFile(id)
			if (response.status === 200){
				this.FileSave = {...response.data.result}
			}
		},
		async getFiles(){
			this.fileSearch.project = this.projectInfo.id
			this.FileSave.project = this.projectInfo.id
			const response = await this.$api.getFiles(Object.assign(this.fileSearch, this.page_size_params))
			if (response.status === 200){
				this.file_list = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getFiles()
		
	}
}
</script>

<style scoped>
	.enum{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.enum .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.enum .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.enum .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 300px;
	}
	.searchForm .el-select{
		width: 300px;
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
