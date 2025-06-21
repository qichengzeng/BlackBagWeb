<template>
	<div class="common-layout">
	    <el-container>
	      <el-aside width="300px" style="margin-top: 20px; margin-left: 10px; height: 800px; background-color: white;">
			   <vxe-tree
			         ref="treeRef"
					 @current-change='currentChange'
					 :show-line="true"
					 :node-config="{isHover: true, isCurrent: true}"
			         transform
			         title-field="name"
			         key-field="id"
			         parent-field="parent_id"
			         :data="moduleTree">
					 <template #title="{ node }">
						 <vxe-icon status="primary" name="folder"></vxe-icon>
						 <span>{{ node.name }}</span>
					 </template>
			    </vxe-tree>
		  </el-aside>
	      <el-main>
			  <div class="module">
			    <el-form :inline="true" :model="moduleSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
			  	<el-form-item label="模块名称">
			  		<el-input v-model="moduleSearch.name" placeholder="请输入模块名称" clearable/>
			  	</el-form-item>
			  	<el-form-item label="平台名称">
			  		<el-select v-model="moduleSearch.plant" placeholder="请选择" clearable>
			  			<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
			  		</el-select>
			  	</el-form-item>
			  	<el-form-item>
			  		<el-button type="primary" @click="reset">重置</el-button>
			  		<el-button type="primary" @click="search">搜索</el-button>
			  	</el-form-item>
			    </el-form>
			    <el-dialog v-model="editDialogVisible" :title="title" width='600'>
			  	  <el-form :model="moduleSave" label-position='top' label-width="70px">
			  		<el-form-item label="模块名称">
			  			<el-input v-model="moduleSave.name" autocomplete="off" placeholder="请输入模块名称"/>
			  		</el-form-item>
			  		<!-- <el-form-item label="所属平台">
			  			<el-select v-model="moduleSave.plant" placeholder="请选择" clearable>
			  				<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
			  			</el-select>
			  		</el-form-item> -->
			  	  </el-form>
			  	  <template #footer>
			  		<span class="dialog-footer">
			  		  <el-button @click="editDialogVisible = false">取消</el-button>
			  		  <el-button type="primary" @click="save">
			  			确认
			  		  </el-button>
			  		</span>
			  	  </template>
			    </el-dialog>
			    <el-table :data="module_list.results" class='table' size='small' :header-row-style="headerRowStyle">
			  	<el-table-column label="序号" width="70" type="index" align="center"/>
			  	<el-table-column label="模块名称" prop="name" min-width="100" align="center"/>
			  	<el-table-column label="平台名称" prop="plant_name" min-width="100" align="center"/>
			  	<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
			  	<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
			  	<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
			  	<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
			  	<el-table-column align="center" width="180">
			  		<template #header>
			  			<el-button v-if='permission.has_add_permission' type='primary' @click="addEnv">新增</el-button>
			  		</template>
			  		<template #default="scope">
			  		  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editEnv(scope.row)">编辑</el-button
			  		  >
			  		  <el-button v-if="permission.has_delete_permission"
			  			@click="deleteModule(scope.row.id)"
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
			    	  :total="module_list.count"
			    	  @size-change="handleSizeChange"
			    	  @current-change="handleCurrentChange"
			    	/>
			    </div>
			  </div>
		  </el-main>
	    </el-container>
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
			moduleTree: [],
			permission: {},
			moduleSearch:{
				name: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			module_list: [],
			plant_list: [],
			ViewVisible: false,
			currentNode: {},
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				parent: 0,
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
			this.getModules()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getModules()
		},
		search(){
			this.getModules()
		},
		reset(){
			for(let key in this.moduleSearch){
				this.moduleSearch[key] = ''
			}
		},
		editEnv(row_data){
			this.isAdd = false
			this.title = '编辑模块'
			this.getModule(row_data.id)
			this.editDialogVisible = true
		},
		currentChange(event){
			this.currentNode = {...event.node}
		},
		addEnv(){
			if (Object.keys(this.currentNode).length === 0){
				ElMessage({
				  type: 'error',
				  message: '请先选择左侧树节点',
				})
			}else{
				this.moduleSave = {}
				this.title = '新增模块'
				this.editDialogVisible = true
				this.isAdd = true
			}
		},
		save(){
			if (this.isAdd){
				this.createModule()
			}else{
				this.updateModule()
			}
		},
		async createModule(){
			//=-1代表是平台非模块
			if (this.currentNode.parent_id === 0){
				this.moduleSave.plant = -this.currentNode.id
				this.moduleSave.parent = null
			}else{
				this.moduleSave.plant = this.currentNode.plant_id
				this.moduleSave.parent = this.currentNode.id
			}
			this.moduleSave.project = this.projectInfo.id
			const response = await this.$api.createModule(this.moduleSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getModules()
				this.getPlantModuleTwo()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateModule(){
			this.moduleSave.project = this.projectInfo.id
			const response = await this.$api.updateModule(this.moduleSave.id, this.moduleSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getModules()
				this.getPlantModuleTwo()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async deleteModule(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteModule(id)
				  if (response.status === 204){
					  this.getModules()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getModule(id){
			const response = await this.$api.getModule(id)
			if (response.status === 200){
				this.moduleSave = {...response.data.result}
			}
		},
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = {...response.data}
			}
		},
		async getPlantModuleTwo(){
			const response = await this.$api.getAllPlantModuleTwo({project: this.projectInfo.id})
			if (response.status === 200){
				this.moduleTree = response.data.results
			}
		},
		async getModules(){
			this.moduleSearch.project = this.projectInfo.id
			this.moduleSave.project = this.projectInfo.id
			const response = await this.$api.getModules(Object.assign(this.moduleSearch, this.page_size_params))
			if (response.status === 200){
				this.module_list = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlants()
		this.getModules()
		this.getPlantModuleTwo()
	}
}
</script>

<style scoped>
	.module{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.module .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.module .el-form--inline .el-form-item{
		margin-bottom: 10px;
	}
	.module .table{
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
