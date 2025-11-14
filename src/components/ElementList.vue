<template>
	<div class="element">
	  <el-form  :model="elementSearch"   class='searchForm' label-width="80px">
		  <el-row :gutter='20'>
		  	<el-col :span='6' >
		  		<el-form-item label="元素ID" >
		  			<el-input v-model="elementSearch.id" placeholder="请输入元素ID" clearable />
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="元素名称">
		  			<el-input v-model="elementSearch.name" placeholder="请输入元素名称" clearable/>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="元素类型">
		  			<el-select v-model="elementSearch.type"  clearable placeholder="请选择元素类型">
		  				<el-option label="web" value="web" ></el-option>
		  				<el-option label="app" value="app" ></el-option>
		  			</el-select>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="所属页面" >
		  			<el-cascader collapse-tags :show-all-levels="false" v-model='elementSearch.page_list' :options="module_page_list" :props="props" clearable  style="width: 100%;"/>
		  		</el-form-item>
		  	</el-col>
		  </el-row>
		  <el-row :gutter='20'>
			 <el-col :span='6'>
			 	<el-form-item label="创建人">
			 		<el-select v-model="elementSearch.create_by" placeholder="请选择创建人" clearable filterable>
			 			<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
			 		</el-select>
			 	</el-form-item>
			 </el-col>
			 <el-col :span='6'>
			 	<el-form-item label="更新人">
			 		<el-select v-model="elementSearch.update_by" placeholder="请选择更新人" clearable filterable>
			 			<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
			 		</el-select>
			 	</el-form-item>
			 </el-col>
			  <div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
			  	<el-button  @click="reset">重置</el-button>
			  	<el-button type="primary" @click="search">查询</el-button>
			  </div>
		  </el-row>

		<!-- <el-form-item label="定位方式">
			<el-select v-model="elementSearch.by"  clearable>
				<el-option v-for="value in by_list" :label="value" :value="value" ></el-option>
			</el-select>
		</el-form-item> -->
		
	  </el-form>
	  <el-dialog v-model="editDialogVisible" :title="title" width="960">
		  <el-form :model="elementSave" label-position='top' label-width="70px" :disabled='elementView' :rules="locRules" ref='locRef'>
			<el-form-item label="元素名称" prop='name'>
				<el-input v-model="elementSave.name" autocomplete="off" placeholder="请输入元素名称"/>
			</el-form-item>
			<el-form-item label="所属页面" prop='page'> 
				<el-cascader placeholder="请选择所属页面" collapse-tags v-model='elementSave.page' :options="module_page_list" :props="editProps" clearable style="width: 100%;"/>
			</el-form-item>
			<el-form-item label="元素类型" prop='type'>
				<el-select v-model="elementSave.type" placeholder="请选择元素类型">
					<el-option label="web" value="web" ></el-option>
					<el-option label="app" value="app" ></el-option>
				</el-select>
			</el-form-item>
			<template v-if="elementSave.type === 'web'">
			  <el-form-item label="Web元素" prop='web'>
			    <Loc :tableData="elementSave.web" />
			  </el-form-item>
			</template>
			<template v-else-if="elementSave.type === 'app'">
			  <el-form-item label="Android元素" prop='android'>
			    <Loc :tableData="elementSave.android" />
			  </el-form-item>
			  <el-form-item label="Ios元素" prop='ios'>
			    <Loc :tableData="elementSave.ios" />
			  </el-form-item>
			</template>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!elementView'>
			  <el-button @click="editDialogVisible = false">取消</el-button>
			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
			</span>
		  </template>
	  </el-dialog>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
		   	<el-button v-if='permission.has_add_permission' @click="addElement"  type='primary'>新增</el-button>
		   </div>
		   <el-table :max-height="550" :data="page_list.results" class='table' :show-overflow-tooltip='true':header-row-style="headerRowStyle">
		   		<el-table-column label="ID" width="70" prop="id"/>
		   		<el-table-column label="元素名称" prop="name" min-width="100" align="center"/>
		   		<el-table-column label="元素类型" prop="type" width="100" align="center"/>
		   		<el-table-column label="页面名称" prop="page_name" width="100" align="center"/>
		   		<el-table-column label="模块名称" prop="module_name" width="100" align="center"/>
		   		<el-table-column label="产品名称" prop="plant_name" min-width="100" align="center"/>
		   		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		   		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		   		<el-table-column align="center" :width='calcMinWidth' label="操作">
		   			<template #default="scope">
		   			  <el-tooltip content="查看元素">
		   			  	 <el-button v-if="permission.has_read_permission" :icon="View" size="small" @click="viewElement(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="编辑元素">
		   			  	<el-button v-if="permission.has_edit_permission" :icon="EditPen" size="small" @click="editElement(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="删除元素">
		   			  	<el-button v-if="permission.has_delete_permission" @click="deleteElement(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="选择元素">
		   				  <el-button v-if="isCanChoose === true" size="small"  :icon="Pointer" @click="chooseElementId(scope.row)" style="width: 36px; height: 24px;"></el-button>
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
import { View, Delete, Edit, Plus, EditPen, Pointer} from '@element-plus/icons-vue'
import { number } from 'echarts'
import Loc from './Loc.vue'
import * as common from '../utils/common.js'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseElementVisible: {
			get(){
				return this.chooseElementVisible
			},
			set(value){
				this.$emit('update:chooseElementVisible', value)
			}
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  if (this.isCanChoose) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		}
	},
	components: {
		Loc
	},
	emits: ['update:chooseElementVisible', 'setElementData'],
	data() {
		return {
			user_list: [],
			elementView: false,
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			permission: {},
			elementSearch:{
				id: '',
				name: '',
				project: '',
				page_id: '',
				page_list: [],
				type: '',
				create_by: '',
				update_by: '',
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
			module_page_list: [],
			ViewVisible: false,
			tmpElementSave: {},
			elementSave:{
				project: '',
				name: '',
				page: '',
				type: 'web',
				web: [],
				android: [],
				ios: [],
			},
			locRules: {
				name: [{
					required: true,
					message: '元素名称不能为空',
					trigger: 'blur',
				}],
				page: [{
					required: true,
					message: '请选择所属页面',
					trigger: 'change',
				}],
				type: [{
					required: true,
					message: '请选择元素类型',
					trigger: 'change',
				}],
				// web: [{
				// 	required: true,
				// 	message: 'web元素值不能为空',
				// 	trigger: 'blur',
				// }],
				ios: [{
					required: true,
					message: 'ios元素值不能为空',
					trigger: 'blur',
				}],
				android: [{
					required: true,
					message: 'android元素值不能为空',
					trigger: 'blur',
				}],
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
			Pointer
		}
	},
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'obj':{
			type: Object,
			defalut: {
				value: null
			}
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		chooseElementId(data){
			this.$emit('setElementData', data)
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleCurrentChange(){
			this.getElements()
		},
		handleSizeChange(){
			this.getElements()
		},
		search(){
			this.getElements()
		},
		reset(){
			for(let key in this.elementSearch){
				if(key === 'page_list'){
					this.elementSearch[key] = []
				}else{
					this.elementSearch[key] = ''
				}
				
			}
		},
		editElement(row_data){
			this.isAdd = false
			this.title = '编辑元素'
			this.elementView = false
			this.getElement(row_data.id)
			this.editDialogVisible = true
			this.$refs.locRef.resetFields();
		},
		viewElement(row_data){
			this.isAdd = false
			this.title = '查看元素'
			this.elementView = true
			this.getElement(row_data.id)
			this.editDialogVisible = true
		},
		addElement(){
			this.elementSave = {...this.tmpElementSave}
			this.elementSave.type = 'web'
			this.title = '新增元素'
			this.elementView = false
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.locRef.resetFields();
		},
		save(){
			if (this.elementSave.type ==='web' && common.hasEmptyValues(this.elementSave.web, ['by', 'value'])){
				ElMessage({message: "请完善Web元素定位表格，所有字段都必填", type: 'error'})
			}else if(this.elementSave.type ==='app' && common.hasEmptyValues(this.elementSave.android, ['by', 'value'])){
				ElMessage({message: "请完善Android元素定位表格，所有字段都必填", type: 'error'})
			}else if(this.elementSave.type ==='app' && common.hasEmptyValues(this.elementSave.ios, ['by', 'value'])){
				ElMessage({message: "请完善IOS元素定位表格，所有字段都必填", type: 'error'})
			}else if (this.isAdd){
				this.createElement()
			}else{
				this.updateElement()
			}
		},
		async createElement(){
			this.$refs['locRef'].validate(async (valid, fields)=>{
				if(valid){
					this.elementSave.project = this.projectInfo.id
					const response = await this.$api.createElement(this.elementSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getElements()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateElement(){
			this.$refs['locRef'].validate(async (valid, fields)=>{
				if(valid){
					this.elementSave.project = this.projectInfo.id
					const response = await this.$api.updateElement(this.elementSave.id, this.elementSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getElements()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteElement(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteElement(id)
				  if (response.status === 204){
					  this.getElements()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getElement(id){
			const response = await this.$api.getElement(id)
			if (response.status === 200){
				this.elementSave = {...response.data.result}
			}
		},
		async getModulePage(){
			const response = await this.$api.getAllModulePage({project: this.projectInfo.id})
			if (response.status === 200){
				this.module_page_list = response.data.results
			}
		},
		async getElements(){
			this.elementSearch.project = this.projectInfo.id
			this.elementSave.project = this.projectInfo.id
			this.elementSearch.page_id = this.elementSearch.page_list.join(',')
			const response = await this.$api.getElements(Object.assign(this.elementSearch, this.page_size_params))
			if (response.status === 200){
				this.page_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		if(this.obj && !this.isCanChoose){
			this.elementSearch.id = this.obj['value']
		}
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getModulePage()
		this.getElements()
		this.tmpElementSave = {...this.elementSave}
	},
}
</script>

<style scoped>
	.element{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.element .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.element .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.element .table{
		 background-color: white;
		/* width: calc(100vw - 260px); */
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
	/* ::v-deep .searchForm .el-form-item__label, ::v-deep .body .el-form-item__label{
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
