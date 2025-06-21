<template>
	<div class="element">
	  <el-form :inline="true" :model="elementSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
	  <el-form-item label="元素ID"  v-if="isCanChoose === true">
	  	<el-input v-model="elementSearch.id" placeholder="请输入元素ID" clearable />
	  </el-form-item>
		<el-form-item label="元素名称">
			<el-input v-model="elementSearch.name" placeholder="请输入元素名称" clearable/>
		</el-form-item>
		<el-form-item label="元素类型">
			<el-select v-model="elementSearch.type" style="width: 150px;" clearable placeholder="请选择元素类型">
				<el-option label="web" value="web" ></el-option>
				<el-option label="app" value="app" ></el-option>
			</el-select>
		</el-form-item>
		<el-form-item label="定位方式">
			<el-select v-model="elementSearch.by" style="width: 150px;" clearable>
				<el-option v-for="value in by_list" :label="value" :value="value" ></el-option>
			</el-select>
		</el-form-item>
		<el-form-item label="所属页面" style="margin-right: 0px;">
		</el-form-item>
		<el-cascader collapse-tags v-model='elementSearch.page_list' :options="module_page_list" :props="props" clearable style="margin-bottom: 15px; margin-right: 32px;"/>
		<el-form-item>
			<el-button type="primary" @click="reset">重置</el-button>
			<el-button type="primary" @click="search">搜索</el-button>
		</el-form-item>
	  </el-form>
	  <el-dialog v-model="editDialogVisible" :title="title" width="600">
		  <el-form :model="elementSave" label-position='top' label-width="70px">
			<el-form-item label="元素名称">
				<el-input v-model="elementSave.name" autocomplete="off" placeholder="请输入元素名称"/>
			</el-form-item>
			<el-form-item label="元素类型">
				<el-select v-model="elementSave.type" placeholder="请选择元素类型">
					<el-option label="web" value="web" ></el-option>
					<el-option label="app" value="app" ></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="定位方式" v-if='elementSave.type === "web"'>
				<el-select v-model="elementSave.by" style="width: 100%;" placeholder="请选择定位方式">
					<el-option v-for="value in by_list" :label="value" :value="value" ></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="元素值"  v-if='elementSave.type === "web"'>
				<el-input v-model="elementSave.value" autocomplete="off" placeholder="请输入元素值"/>
			</el-form-item>
			<el-form-item label="android定位方式" v-if='elementSave.type === "app"'>
				<el-select v-model="elementSave.by" style="width: 100%;" placeholder="请选择定位方式">
					<el-option v-for="value in by_list" :label="value" :value="value" ></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="元素值"  v-if='elementSave.type === "app"'>
				<el-input v-model="elementSave.value" autocomplete="off" placeholder="请输入元素值"/>
			</el-form-item>
			<el-form-item label="ios定位方式" v-if='elementSave.type === "app"'>
				<el-select v-model="elementSave.ios_by" style="width: 100%;" placeholder="请选择定位方式">
					<el-option v-for="value in by_list" :label="value" :value="value" ></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="元素值"  v-if='elementSave.type === "app"'>
				<el-input v-model="elementSave.ios_value" autocomplete="off" placeholder="请输入元素值"/>
			</el-form-item>
			<el-form-item label="所属页面">
				<el-cascader placeholder="请选择所属页面" collapse-tags v-model='elementSave.page' :options="module_page_list" :props="editProps" clearable style="margin-bottom: 15px; width: 100%;"/>
			</el-form-item>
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
	  <el-table :data="page_list.results" class='table' :show-overflow-tooltip='true' size='small' :header-row-style="headerRowStyle">
		<el-table-column label="ID" width="70" prop="id"/>
		<el-table-column label="元素名称" prop="name" min-width="100" align="center"/>
		<el-table-column label="元素类型" prop="type" width="100" align="center"/>
		<el-table-column label="定位方式" prop="by" width="100" align="center"/>
		<el-table-column label="页面名称" prop="page_name" width="100" align="center"/>
		<el-table-column label="模块名称" prop="module_name" width="100" align="center"/>
		<el-table-column label="平台名称" prop="plant_name" min-width="100" align="center"/>
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" width="180">
			<template #header>
				<el-button v-if='permission.has_add_permission' type='primary' @click="addElement">新增</el-button>
			</template>
			<template #default="scope">
			  <el-button v-if="isCanChoose === true" size="small" type='primary' @click="chooseElementId(scope.row)">选择</el-button>
			  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editElement(scope.row)">编辑</el-button
			  >
			  <el-button v-if="permission.has_delete_permission"
				@click="deleteElement(scope.row.id)"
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
	  	  :total="page_list.count"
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
import { number } from 'echarts'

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
	},
	emits: ['update:chooseElementVisible', 'setElementData'],
	data() {
		return {
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			by_list:[
				'id',
				'xpath',
				'link text',
				'partial link text',
				'name',
				'tag name',
				'class name',
				'css selector',
				'-ios predicate string',
				'-ios class chain',
				'-android uiautomator',
				'-android viewtag',
				'-android datamatcher',
				'-android viewmatcher',
				'accessibility id',
				'-image',
				'-custom',
				'-flutter semantics label',
				'-flutter type',
				'-flutter key',
				'-flutter text',
				'-flutter text containing'
			],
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
				by: '',
				page_id: '',
				page_list: [],
				type: '',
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
			elementSave:{
				project: '',
				name: '',
				page: '',
				by: '',
				value: '',
				type: 'web',
				ios_value: '',
				ios_by: ''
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
			this.getElement(row_data.id)
			this.editDialogVisible = true
		},
		addElement(){
			this.elementSave = {}
			this.elementSave.type = 'web'
			this.title = '新增元素'
			this.editDialogVisible = true
			this.isAdd = true
		},
		save(){
			if (this.isAdd){
				this.createElement()
			}else{
				this.updateElement()
			}
		},
		async createElement(){
			this.elementSave.project = this.projectInfo.id
			const response = await this.$api.createElement(this.elementSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getElements()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateElement(){
			this.elementSave.project = this.projectInfo.id
			const response = await this.$api.updateElement(this.elementSave.id, this.elementSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getElements()
				ElMessage({message: "保存成功", type: 'success'})
			}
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
		if(this.obj && !this.isCanChoose){
			this.elementSearch.id = this.obj['value']
		}
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getModulePage()
		this.getElements()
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
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.element .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.element .table{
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
	
</style>
